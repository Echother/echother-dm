/// <reference path="../pb_data/types.d.ts" />

// Rutas y tareas de Echother DM.
// Cada handler corre aislado: por eso los require() van dentro.

// ---------- Webhook de Meta ----------

// Meta verifica la URL del webhook con un GET.
routerAdd("GET", "/api/edm/webhook", (e) => {
  const store = require(`${__hooks}/lib/store.js`);
  const q = e.request.url.query();
  const app = store.getApp();
  if (q.get("hub.mode") === "subscribe" && q.get("hub.verify_token") === app.verify_token) {
    store.log("info", "Meta verificó el webhook");
    return e.string(200, q.get("hub.challenge"));
  }
  return e.string(403, "verify token incorrecto");
});

routerAdd("POST", "/api/edm/webhook", (e) => {
  const store = require(`${__hooks}/lib/store.js`);
  const engine = require(`${__hooks}/lib/engine.js`);
  const app = store.getApp();
  const raw = toString(e.request.body);

  // Solo aceptamos avisos firmados por Meta con el secreto de tu app.
  const sig = e.request.header.get("X-Hub-Signature-256") || "";
  if (!app.ig_app_secret) {
    store.log("warn", "Llegó un aviso de Meta pero falta el secreto de la app en Ajustes");
    return e.string(401, "missing secret");
  }
  const expected = "sha256=" + $security.hs256(raw, app.ig_app_secret);
  if (!$security.equal(sig, expected)) {
    store.log("warn", "Aviso rechazado: la firma no coincide con el secreto de la app");
    return e.string(401, "bad signature");
  }

  let body;
  try {
    body = JSON.parse(raw);
  } catch (_) {
    return e.string(400, "bad json");
  }

  for (const entry of body.entry || []) {
    for (const change of entry.changes || []) {
      if (change.field !== "comments" && change.field !== "live_comments") continue;
      try {
        engine.handleComment(change.value || {});
      } catch (err) {
        store.log("error", "Error procesando un comentario: " + err, change.value);
      }
    }
    for (const m of entry.messaging || []) {
      try {
        engine.handleMessaging(m);
      } catch (err) {
        store.log("error", "Error procesando un mensaje: " + err);
      }
    }
  }
  return e.string(200, "EVENT_RECEIVED");
});

// ---------- Conexión con Instagram ----------

routerAdd(
  "GET",
  "/api/edm/oauth/start",
  (e) => {
    const store = require(`${__hooks}/lib/store.js`);
    const ig = require(`${__hooks}/lib/ig.js`);
    const app = store.getApp();
    const missing = [];
    if (!app.public_url) missing.push("la dirección pública");
    if (!app.ig_app_id) missing.push("el ID de la app");
    if (!app.ig_app_secret) missing.push("la clave secreta de la app");
    if (missing.length) return e.json(400, { message: "Falta " + missing.join(", ") + " en Ajustes." });
    const state = $security.randomString(32);
    store.setSetting("oauth_state", { state: state, at: Date.now() });
    return e.json(200, { url: ig.authorizeUrl(state) });
  },
  $apis.requireSuperuserAuth(),
);

routerAdd("GET", "/api/edm/oauth/callback", (e) => {
  const store = require(`${__hooks}/lib/store.js`);
  const ig = require(`${__hooks}/lib/ig.js`);
  const app = store.getApp();
  const q = e.request.url.query();
  const back = (app.public_url || "") + "/#/conectar";

  const saved = store.getSetting("oauth_state", null);
  if (!saved || !q.get("state") || saved.state !== q.get("state") || Date.now() - saved.at > 30 * 60 * 1000) {
    return e.redirect(302, back + "?error=" + encodeURIComponent("El enlace de conexión venció. Vuelve a intentarlo."));
  }
  store.setSetting("oauth_state", null);
  if (q.get("error")) {
    return e.redirect(302, back + "?error=" + encodeURIComponent(q.get("error_description") || q.get("error")));
  }

  try {
    const t = ig.exchangeCode(q.get("code"));
    const profile = ig.me(t.token);
    store.setSetting("account", {
      ig_user_id: String(profile.user_id || profile.id),
      username: profile.username,
      name: profile.name || "",
      picture: profile.profile_picture_url || "",
      token: t.token,
      token_expires: t.expiresIn ? Date.now() + t.expiresIn * 1000 : 0,
      mode: ig.isUnified() ? "unified" : "instagram",
      token_refreshed: Date.now(),
      connected_at: Date.now(),
    });
    try {
      ig.subscribe(t.token, String(profile.user_id || profile.id));
    } catch (err) {
      store.log("warn", "Cuenta conectada, pero falló la suscripción a avisos: " + err.message);
    }
    store.log("info", "Instagram conectado: @" + profile.username);
    return e.redirect(302, back + "?ok=1");
  } catch (err) {
    store.log("error", "No se pudo conectar Instagram: " + err.message, err.body || null);
    return e.redirect(302, back + "?error=" + encodeURIComponent(err.message));
  }
});

// ---------- API del panel (solo administrador) ----------

routerAdd(
  "GET",
  "/api/edm/status",
  (e) => {
    const store = require(`${__hooks}/lib/store.js`);
    const ig = require(`${__hooks}/lib/ig.js`);
    const engine = require(`${__hooks}/lib/engine.js`);
    const app = store.getApp();
    const acc = store.getAccount();
    const pending = $app.countRecords("jobs", $dbx.hashExp({ status: "pending" }));
    return e.json(200, {
      app: {
        ig_app_id: app.ig_app_id,
        config_id: app.config_id || "",
        login_mode: ig.isUnified() ? "unified" : "instagram",
        has_secret: !!app.ig_app_secret,
        verify_token: app.verify_token,
        public_url: app.public_url,
        api_version: app.api_version,
        per_hour: app.per_hour,
        per_minute: app.per_minute,
        webhook_url: app.public_url ? ig.webhookUrl() : "",
        redirect_uri: app.public_url ? ig.redirectUri() : "",
        privacy_url: app.public_url ? app.public_url + "/privacidad.html" : "",
        deletion_url: app.public_url ? app.public_url + "/eliminar-datos.html" : "",
      },
      account: acc
        ? {
            username: acc.username,
            name: acc.name,
            picture: acc.picture,
            ig_user_id: acc.ig_user_id,
            token_expires: acc.token_expires,
            connected_at: acc.connected_at,
          }
        : null,
      queue: { pending: pending, budget_now: acc ? engine.budget() : 0 },
      dry_run: $os.getenv("EDM_DRY_RUN") === "1",
    });
  },
  $apis.requireSuperuserAuth(),
);

routerAdd(
  "POST",
  "/api/edm/settings",
  (e) => {
    const store = require(`${__hooks}/lib/store.js`);
    const body = e.requestInfo().body || {};
    const app = store.getApp();
    const saved = Object.assign({}, store.getSetting("app", {}));
    for (const k of ["ig_app_id", "config_id", "public_url", "api_version", "per_hour", "per_minute"]) {
      if (body[k] !== undefined && body[k] !== null) saved[k] = body[k];
    }
    // El secreto solo se cambia si mandan uno nuevo.
    if (body.ig_app_secret) {
      const secret = String(body.ig_app_secret).trim();
      // La clave secreta de la app son 32 caracteres (0-9, a-f). Un token de acceso (EA..., IG...) es mucho más largo.
      if (!/^[0-9a-f]{32}$/i.test(secret)) {
        return e.json(400, {
          message:
            "Eso no parece la clave secreta de la app de Instagram. Son 32 letras y números (aparece al pulsar Mostrar junto a «Clave secreta de la app de Instagram»). No pegues un token de acceso.",
        });
      }
      saved.ig_app_secret = secret;
    }
    if (body.config_id && !/^\d{10,20}$/.test(String(body.config_id).trim())) {
      return e.json(400, { message: "El identificador de configuración son solo números." });
    }
    if (saved.config_id) saved.config_id = String(saved.config_id).trim();
    if (body.ig_app_id !== undefined && body.ig_app_id !== null && !/^\d{10,20}$/.test(String(body.ig_app_id).trim())) {
      return e.json(400, { message: "El ID de la app de Instagram son solo números." });
    }
    if (saved.public_url) saved.public_url = String(saved.public_url).trim().replace(/\/+$/, "");
    if (saved.ig_app_id) saved.ig_app_id = String(saved.ig_app_id).trim();
    saved.per_hour = Math.max(1, Math.min(750, Number(saved.per_hour) || 180));
    saved.per_minute = Math.max(1, Math.min(60, Number(saved.per_minute) || 20));
    saved.verify_token = app.verify_token;
    store.setSetting("app", saved);
    return e.json(200, { ok: true });
  },
  $apis.requireSuperuserAuth(),
);

routerAdd(
  "GET",
  "/api/edm/media",
  (e) => {
    const ig = require(`${__hooks}/lib/ig.js`);
    try {
      const r = ig.listMedia(40);
      return e.json(200, { items: r.data || [] });
    } catch (err) {
      return e.json(400, { message: err.message });
    }
  },
  $apis.requireSuperuserAuth(),
);

routerAdd(
  "POST",
  "/api/edm/resubscribe",
  (e) => {
    const store = require(`${__hooks}/lib/store.js`);
    const ig = require(`${__hooks}/lib/ig.js`);
    const acc = store.getAccount();
    if (!acc) return e.json(400, { message: "No hay una cuenta conectada." });
    try {
      ig.subscribe(acc.token, acc.ig_user_id);
      store.log("info", "Suscripción a avisos renovada");
      return e.json(200, { ok: true });
    } catch (err) {
      return e.json(400, { message: err.message });
    }
  },
  $apis.requireSuperuserAuth(),
);

routerAdd(
  "POST",
  "/api/edm/disconnect",
  (e) => {
    const store = require(`${__hooks}/lib/store.js`);
    store.setSetting("account", null);
    store.log("info", "Instagram desconectado");
    return e.json(200, { ok: true });
  },
  $apis.requireSuperuserAuth(),
);

// Prueba qué automatización respondería a un comentario, sin enviar nada.
routerAdd(
  "POST",
  "/api/edm/try",
  (e) => {
    const store = require(`${__hooks}/lib/store.js`);
    const engine = require(`${__hooks}/lib/engine.js`);
    const body = e.requestInfo().body || {};
    const list = $app.findRecordsByFilter("automations", "active = true", "created", 200, 0);
    const hits = [];
    for (const a of list) {
      const media = store.jsonField(a, "media_ids", []);
      if (body.media_id && media.length && media.indexOf(body.media_id) < 0) continue;
      if (a.getBool("match_any") || engine.matchesKeywords(body.text || "", store.jsonField(a, "keywords", []))) {
        hits.push({ id: a.id, name: a.getString("name") });
      }
    }
    return e.json(200, { hits: hits });
  },
  $apis.requireSuperuserAuth(),
);

// ---------- Tareas programadas ----------

cronAdd("edm-queue", "* * * * *", () => {
  const engine = require(`${__hooks}/lib/engine.js`);
  const store = require(`${__hooks}/lib/store.js`);
  try {
    engine.processQueue();
  } catch (err) {
    store.log("error", "Error en la cola: " + err);
  }
});

// Renueva el token de Instagram (dura 60 días) y limpia registros viejos.
cronAdd("edm-daily", "17 * * * *", () => {
  const store = require(`${__hooks}/lib/store.js`);
  const ig = require(`${__hooks}/lib/ig.js`);
  const acc = store.getAccount();
  const day = 24 * 3600 * 1000;
  // Con el inicio unificado no hay renovación: si la configuración da un token que vence, se reconecta.
  if (acc && acc.token && acc.mode !== "unified") {
    const left = (acc.token_expires || 0) - Date.now();
    const age = Date.now() - (acc.token_refreshed || 0);
    if (left < 20 * day && age > day) {
      try {
        const t = ig.refreshToken(acc.token);
        acc.token = t.token;
        acc.token_expires = Date.now() + t.expiresIn * 1000;
        acc.token_refreshed = Date.now();
        store.setSetting("account", acc);
        store.log("info", "Token de Instagram renovado");
      } catch (err) {
        store.log("error", "No se pudo renovar el token de Instagram: " + err.message);
      }
    }
  }
  try {
    $app.db()
      .newQuery("DELETE FROM events WHERE created < {:t}")
      .bind({ t: store.pbDate(Date.now() - 14 * day) })
      .execute();
  } catch (_) {}
});

// ---------- Comando para la instalación ----------
// bin/pocketbase edm-url https://tu-pc.tu-red.ts.net
$app.rootCmd.addCommand(
  new Command({
    use: "edm-url",
    short: "Guarda la dirección pública de Echother DM",
    run: (cmd, args) => {
      const store = require(`${__hooks}/lib/store.js`);
      const url = String(args[0] || "").trim().replace(/\/+$/, "");
      if (url.indexOf("https://") !== 0) {
        console.log("Uso: pocketbase edm-url https://tu-direccion-publica");
        return;
      }
      const saved = Object.assign({}, store.getSetting("app", {}));
      saved.public_url = url;
      store.setSetting("app", saved);
      const app = store.getApp();
      console.log("Dirección pública guardada: " + url);
      console.log("Webhook:            " + url + "/api/edm/webhook");
      console.log("Token verificación: " + app.verify_token);
      console.log("Redirección OAuth:  " + url + "/api/edm/oauth/callback");
      console.log("Privacidad:         " + url + "/privacidad.html");
      console.log("Eliminar datos:     " + url + "/eliminar-datos.html");
    },
  }),
);
