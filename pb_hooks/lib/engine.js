/// <reference path="../../pb_data/types.d.ts" />

// Motor: comentario -> DM con botón -> (pedir seguir) -> link.

const store = require(`${__hooks}/lib/store.js`);
const ig = require(`${__hooks}/lib/ig.js`);

const PAYLOAD_PREFIX = "EDM|";

const DEFAULTS = {
  opening_text: "¡Hola! Gracias por comentar 🙌 Toca el botón y te paso el link.",
  opening_button: "Enviar link",
  follow_text: "Para enviarte el link, primero sígueme. Cuando lo hagas, toca el botón 👇",
  follow_button: "Ya te sigo",
  link_text: "Aquí lo tienes 👇",
  link_button: "Abrir link",
};

function txt(auto, field) {
  const v = auto.getString(field).trim();
  return v || DEFAULTS[field];
}

// Minúsculas y sin tildes, para que "Guía" y "guia" sean lo mismo.
function normalize(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[áàäâ]/g, "a")
    .replace(/[éèëê]/g, "e")
    .replace(/[íìïî]/g, "i")
    .replace(/[óòöô]/g, "o")
    .replace(/[úùüû]/g, "u")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesKeywords(text, keywords) {
  const t = " " + normalize(text).replace(/[^a-z0-9ñ#@ ]/g, " ") + " ";
  for (const k of keywords) {
    const nk = normalize(k);
    if (!nk) continue;
    if (t.indexOf(" " + nk + " ") >= 0) return true;
    if (nk.indexOf(" ") >= 0 && t.indexOf(nk) >= 0) return true;
  }
  return false;
}

function findAutomation(mediaId, text) {
  const list = $app.findRecordsByFilter("automations", "active = true", "created", 200, 0);
  let general = null;
  for (const a of list) {
    const media = store.jsonField(a, "media_ids", []);
    const keywords = store.jsonField(a, "keywords", []);
    const hit = a.getBool("match_any") || matchesKeywords(text, keywords);
    if (!hit) continue;
    if (media.length) {
      if (media.indexOf(mediaId) >= 0) return a; // las de una publicación concreta ganan
    } else if (!general) {
      general = a;
    }
  }
  return general;
}

function upsertContact(igsid, fields) {
  let c;
  try {
    c = $app.findFirstRecordByData("contacts", "igsid", igsid);
  } catch (_) {
    c = new Record($app.findCollectionByNameOrId("contacts"));
    c.set("igsid", igsid);
  }
  for (const k in fields) {
    if (fields[k] !== undefined && fields[k] !== null && fields[k] !== "") c.set(k, fields[k]);
  }
  c.set("last_seen", store.pbDate(Date.now()));
  $app.save(c);
  return c;
}

function bump(auto, field) {
  try {
    $app.db()
      .newQuery("UPDATE automations SET " + field + " = COALESCE(" + field + ", 0) + 1 WHERE id = {:id}")
      .bind({ id: auto.id })
      .execute();
  } catch (err) {
    store.log("warn", "No se pudo actualizar la estadística " + field, { error: String(err) });
  }
}

function sentSince(ms) {
  return $app.countRecords(
    "jobs",
    $dbx.hashExp({ kind: "opening", status: "sent" }),
    $dbx.exp("sent_at >= {:t}", { t: store.pbDate(Date.now() - ms) }),
  );
}

// Cuántos primeros DMs se pueden enviar ahora sin pasar los límites.
function budget() {
  const app = store.getApp();
  const hour = Number(app.per_hour) - sentSince(3600 * 1000);
  const minute = Number(app.per_minute) - sentSince(60 * 1000);
  return Math.max(0, Math.min(hour, minute));
}

function newJob(fields) {
  const job = new Record($app.findCollectionByNameOrId("jobs"));
  for (const k in fields) job.set(k, fields[k]);
  job.set("attempts", 0);
  $app.save(job); // índice único (comment_id, kind): si Meta repite el aviso, aquí falla
  return job;
}

// ---------- Comentarios ----------

function handleComment(value) {
  const acc = store.getAccount();
  if (!acc) return store.log("warn", "Llegó un comentario pero no hay cuenta conectada");
  const from = value.from || {};
  if (!value.id || !from.id) return;
  if (String(from.id) === String(acc.ig_user_id)) return; // comentarios propios

  const mediaId = (value.media && value.media.id) || "";
  const text = value.text || "";
  const auto = findAutomation(mediaId, text);
  upsertContact(String(from.id), { username: from.username, last_comment: text.slice(0, 2000) });
  if (!auto) return;

  const now = Date.now();
  const base = {
    automation: auto.id,
    comment_id: String(value.id),
    comment_text: text.slice(0, 2000),
    igsid: String(from.id),
    username: from.username || "",
    media_id: mediaId,
  };

  let repeat = false;
  if (auto.getBool("skip_repeat")) {
    repeat =
      $app.countRecords(
        "jobs",
        $dbx.hashExp({ automation: auto.id, igsid: String(from.id), kind: "opening", status: "sent" }),
      ) > 0;
  }

  let job;
  try {
    job = newJob(
      Object.assign({}, base, {
        kind: "opening",
        status: repeat ? "skipped" : "pending",
        run_after: store.pbDate(now + 120 * 1000),
        error: repeat ? "Ya había recibido esta automatización" : "",
      }),
    );
  } catch (_) {
    return; // aviso repetido
  }
  bump(auto, "stat_comments");

  const replies = store.jsonField(auto, "public_replies", []).filter((r) => String(r).trim());
  if (replies.length) {
    try {
      newJob(
        Object.assign({}, base, {
          kind: "public",
          status: "pending",
          run_after: store.pbDate(now + store.randInt(15, 60) * 1000),
        }),
      );
    } catch (_) {}
  }

  if (repeat) return;
  if (budget() > 0) {
    processOpening(job);
  } else {
    job.set("run_after", store.pbDate(now));
    $app.save(job);
  }
}

function isRateLimit(err) {
  return [4, 17, 32, 613].indexOf(Number(err.code)) >= 0 || Number(err.subcode) === 2534022;
}

function failJob(job, err, retryMs) {
  const attempts = job.getInt("attempts") + 1;
  job.set("attempts", attempts);
  job.set("error", String(err.message || err).slice(0, 2000));
  if (retryMs && attempts < 4) {
    job.set("status", "pending");
    job.set("run_after", store.pbDate(Date.now() + retryMs));
  } else {
    job.set("status", "failed");
  }
  $app.save(job);
}

function processOpening(job) {
  let auto;
  try {
    auto = $app.findRecordById("automations", job.getString("automation"));
  } catch (_) {
    job.set("status", "skipped");
    job.set("error", "La automatización ya no existe");
    return $app.save(job);
  }
  try {
    const recipient = { comment_id: job.getString("comment_id") };
    const openingButton = auto.getString("opening_button").trim();
    if (!openingButton && !auto.getBool("require_follow")) {
      // Sin botón de apertura: el link va directo en el primer DM.
      ig.sendWithButtons(recipient, txt(auto, "link_text"), [
        { type: "web_url", url: auto.getString("link_url"), title: txt(auto, "link_button") },
      ]);
      bump(auto, "stat_links");
    } else {
      ig.sendWithButtons(recipient, txt(auto, "opening_text"), [
        { type: "postback", title: openingButton || DEFAULTS.opening_button, payload: PAYLOAD_PREFIX + auto.id + "|OPEN" },
      ]);
    }
    job.set("status", "sent");
    job.set("sent_at", store.pbDate(Date.now()));
    job.set("error", "");
    $app.save(job);
    bump(auto, "stat_dms");
  } catch (err) {
    store.log("error", "No se pudo enviar el DM a @" + job.getString("username") + ": " + err.message, {
      code: err.code,
      subcode: err.subcode,
    });
    failJob(job, err, isRateLimit(err) ? 15 * 60 * 1000 : 3 * 60 * 1000);
  }
}

function processPublic(job) {
  let auto;
  try {
    auto = $app.findRecordById("automations", job.getString("automation"));
  } catch (_) {
    job.set("status", "skipped");
    return $app.save(job);
  }
  const replies = store.jsonField(auto, "public_replies", []).filter((r) => String(r).trim());
  if (!replies.length) {
    job.set("status", "skipped");
    return $app.save(job);
  }
  try {
    ig.replyToComment(job.getString("comment_id"), replies[store.randInt(0, replies.length - 1)]);
    job.set("status", "sent");
    job.set("sent_at", store.pbDate(Date.now()));
    $app.save(job);
  } catch (err) {
    store.log("warn", "No se pudo responder en público a @" + job.getString("username") + ": " + err.message);
    failJob(job, err, isRateLimit(err) ? 15 * 60 * 1000 : 5 * 60 * 1000);
  }
}

// Cron cada minuto: envía lo pendiente respetando los límites.
function processQueue() {
  if (!store.getAccount()) return;
  const now = store.pbDate(Date.now());
  const app = store.getApp();

  const publics = $app.findRecordsByFilter(
    "jobs",
    "kind = 'public' && status = 'pending' && run_after <= {:now}",
    "run_after",
    10,
    0,
    { now: now },
  );
  for (const j of publics) processPublic(j);

  let allowed = budget();
  if (allowed <= 0) return;
  const openings = $app.findRecordsByFilter(
    "jobs",
    "kind = 'opening' && status = 'pending' && run_after <= {:now}",
    "run_after",
    Math.min(allowed, 30),
    0,
    { now: now },
  );
  const started = Date.now();
  for (let i = 0; i < openings.length; i++) {
    if (Date.now() - started > 45 * 1000) break; // que no se cruce con el siguiente minuto
    processOpening(openings[i]);
    if (i < openings.length - 1) sleep(store.randInt(app.gap_min_sec, app.gap_max_sec) * 1000);
  }
}

// ---------- Mensajes y botones ----------

function sendFollowRequest(auto, igsid, again) {
  const text = (again ? "Todavía no veo que me sigas 👀 " : "") + txt(auto, "follow_text");
  ig.sendWithButtons({ id: igsid }, text, [
    { type: "postback", title: txt(auto, "follow_button"), payload: PAYLOAD_PREFIX + auto.id + "|CHECK" },
  ]);
}

function sendLink(auto, igsid) {
  ig.sendWithButtons({ id: igsid }, txt(auto, "link_text"), [
    { type: "web_url", url: auto.getString("link_url"), title: txt(auto, "link_button") },
  ]);
  bump(auto, "stat_links");
}

function handleMessaging(m) {
  const acc = store.getAccount();
  if (!acc || !m.sender) return;
  if (m.message && m.message.is_echo) return;
  const igsid = String(m.sender.id);
  if (igsid === String(acc.ig_user_id)) return;

  const payload =
    (m.postback && m.postback.payload) || (m.message && m.message.quick_reply && m.message.quick_reply.payload) || "";

  // Lo que promete la política de privacidad: "borrar mis datos" por DM.
  if (!payload && m.message && normalize(m.message.text).indexOf("borrar mis datos") >= 0) {
    $app.db().newQuery("DELETE FROM jobs WHERE igsid = {:id}").bind({ id: igsid }).execute();
    $app.db().newQuery("DELETE FROM contacts WHERE igsid = {:id}").bind({ id: igsid }).execute();
    store.log("info", "Datos de un contacto borrados a pedido suyo");
    try {
      ig.sendMessage({ id: igsid }, { text: "Listo, borramos tus datos de nuestro sistema." });
    } catch (_) {}
    return;
  }
  if (payload.indexOf(PAYLOAD_PREFIX) !== 0) return;

  const parts = payload.split("|");
  let auto;
  try {
    auto = $app.findRecordById("automations", parts[1]);
  } catch (_) {
    return;
  }
  const step = parts[2];
  if (step === "OPEN") bump(auto, "stat_clicks");

  try {
    if (!auto.getBool("require_follow")) {
      upsertContact(igsid, {});
      return sendLink(auto, igsid);
    }
    let follows = true;
    try {
      const p = ig.userProfile(igsid);
      follows = p.is_user_follow_business === true;
      upsertContact(igsid, { username: p.username, follows: follows });
    } catch (err) {
      // Si Instagram no deja ver si sigue, mejor entregar el link que dejar a la persona atascada.
      store.log("warn", "No se pudo comprobar si te sigue; se envía el link igual: " + err.message);
    }
    if (follows) sendLink(auto, igsid);
    else sendFollowRequest(auto, igsid, step === "CHECK");
  } catch (err) {
    store.log("error", "No se pudo responder al botón: " + err.message, { code: err.code });
  }
}

module.exports = { handleComment, handleMessaging, processQueue, matchesKeywords, normalize, budget };
