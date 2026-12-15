/// <reference path="../../pb_data/types.d.ts" />

// Llamadas a la API de Instagram. Soporta dos formas de conectar:
// - "unificado" (apps de Meta nuevas): inicio de sesión de Facebook para empresas con config_id,
//   token de usuario del sistema y graph.facebook.com con el ID de la cuenta en la ruta.
// - "instagram" (apps creadas antes de oct. 2026): inicio de sesión de Instagram y graph.instagram.com.

const store = require(`${__hooks}/lib/store.js`);

const SCOPES = [
  "instagram_business_basic",
  "instagram_business_manage_messages",
  "instagram_business_manage_comments",
].join(",");

function isUnified() {
  return !!store.getApp().config_id;
}

function graphBase() {
  const app = store.getApp();
  const host = isUnified() ? "https://graph.facebook.com/" : "https://graph.instagram.com/";
  return host + (app.api_version || "v26.0");
}

// Con el inicio unificado, las llamadas llevan el ID de la cuenta; con el de Instagram, "me".
function selfPath() {
  if (!isUnified()) return "/me";
  const acc = store.getAccount();
  if (!acc || !acc.ig_user_id) throw new Error("No hay una cuenta de Instagram conectada.");
  return "/" + enc(acc.ig_user_id);
}

function enc(v) {
  return encodeURIComponent(String(v));
}

function parse(res) {
  let body = null;
  try {
    body = res.json;
    if (body === undefined || body === null) body = JSON.parse(toString(res.body));
  } catch (_) {
    try {
      body = { raw: toString(res.body) };
    } catch (__) {
      body = null;
    }
  }
  return body;
}

// Lanza un error legible si Meta responde con error.
function request(opts) {
  // Modo prueba: no llama a Meta, solo registra lo que enviaría.
  if ($os.getenv("EDM_DRY_RUN") === "1") {
    store.log("info", "[prueba] " + (opts.method || "GET") + " " + String(opts.url).split("?")[0], {
      body: opts.body ? String(opts.body).slice(0, 3000) : "",
    });
    return {
      dry: true,
      id: "dry_" + $security.randomString(8),
      message_id: "dry",
      username: "persona_prueba",
      is_user_follow_business: $os.getenv("EDM_DRY_FOLLOWS") === "1",
      data: [],
    };
  }
  const res = $http.send({
    url: opts.url,
    method: opts.method || "GET",
    headers: opts.headers || {},
    body: opts.body || "",
    timeout: opts.timeout || 20,
  });
  const body = parse(res);
  if (res.statusCode >= 400 || (body && body.error)) {
    const e = (body && body.error) || {};
    const msg = e.message || e.error_message || (body && body.error_message) || "HTTP " + res.statusCode;
    const err = new Error(msg);
    err.status = res.statusCode;
    err.code = e.code;
    err.subcode = e.error_subcode;
    err.body = body;
    throw err;
  }
  return body;
}

function redirectUri() {
  return store.getApp().public_url + "/api/edm/oauth/callback";
}

function webhookUrl() {
  return store.getApp().public_url + "/api/edm/webhook";
}

function authorizeUrl(state) {
  const app = store.getApp();
  if (isUnified()) {
    return (
      "https://www.facebook.com/dialog/oauth?response_type=code" +
      "&client_id=" + enc(app.ig_app_id) +
      "&config_id=" + enc(app.config_id) +
      "&redirect_uri=" + enc(redirectUri()) +
      "&state=" + enc(state)
    );
  }
  return (
    "https://www.instagram.com/oauth/authorize?enable_fb_login=0&force_authentication=1" +
    "&client_id=" + enc(app.ig_app_id) +
    "&redirect_uri=" + enc(redirectUri()) +
    "&response_type=code&scope=" + enc(SCOPES) +
    "&state=" + enc(state)
  );
}

// Cambia el código de OAuth por un token de larga duración (60 días).
function exchangeCode(code) {
  const app = store.getApp();
  if (isUnified()) {
    // Devuelve un token de usuario del sistema; su duración la define la configuración (puede no vencer).
    const r = request({
      url:
        graphBase() + "/oauth/access_token" +
        "?client_id=" + enc(app.ig_app_id) +
        "&client_secret=" + enc(app.ig_app_secret) +
        "&redirect_uri=" + enc(redirectUri()) +
        "&code=" + enc(code),
    });
    return { token: r.access_token, expiresIn: Number(r.expires_in) || 0 };
  }
  const form =
    "client_id=" + enc(app.ig_app_id) +
    "&client_secret=" + enc(app.ig_app_secret) +
    "&grant_type=authorization_code" +
    "&redirect_uri=" + enc(redirectUri()) +
    "&code=" + enc(code);
  let short = request({
    url: "https://api.instagram.com/oauth/access_token",
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: form,
  });
  if (short && short.data && short.data.length) short = short.data[0];
  const long = request({
    url:
      "https://graph.instagram.com/access_token?grant_type=ig_exchange_token" +
      "&client_secret=" + enc(app.ig_app_secret) +
      "&access_token=" + enc(short.access_token),
  });
  return { token: long.access_token, expiresIn: long.expires_in || 5184000 };
}

function refreshToken(token) {
  const r = request({
    url: "https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=" + enc(token),
  });
  return { token: r.access_token, expiresIn: r.expires_in || 5184000 };
}

function me(token) {
  if (isUnified()) {
    const r = request({
      url:
        graphBase() +
        "/me/assigned_instagram_accounts?fields=id,username,name,profile_picture_url&access_token=" + enc(token),
    });
    const list = (r && r.data) || [];
    if (!list.length) {
      throw new Error(
        "Meta no devolvió ninguna cuenta de Instagram. Al conectar, elige tu cuenta de Instagram cuando te pregunte qué activos compartir.",
      );
    }
    if (list.length > 1) store.log("warn", "Hay varias cuentas de Instagram; se usa @" + list[0].username);
    return list[0];
  }
  return request({
    url: graphBase() + "/me?fields=user_id,username,name,profile_picture_url&access_token=" + enc(token),
  });
}

function subscribe(token, igUserId) {
  const path = isUnified() ? "/" + enc(igUserId) : "/me";
  return request({
    url:
      graphBase() +
      path + "/subscribed_apps?subscribed_fields=comments,messages,messaging_postbacks&access_token=" + enc(token),
    method: "POST",
  });
}

function token() {
  const acc = store.getAccount();
  if (!acc || !acc.token) throw new Error("No hay una cuenta de Instagram conectada.");
  return acc.token;
}

function listMedia(limit) {
  return request({
    url:
      graphBase() +
      selfPath() + "/media?fields=id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp" +
      "&limit=" + (limit || 40) +
      "&access_token=" + enc(token()),
  });
}

function sendMessage(recipient, message) {
  return request({
    url: graphBase() + selfPath() + "/messages",
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer " + token() },
    body: JSON.stringify({ recipient: recipient, message: message }),
  });
}

function replyToComment(commentId, text) {
  return request({
    url: graphBase() + "/" + enc(commentId) + "/replies",
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer " + token() },
    body: JSON.stringify({ message: text }),
  });
}

// Solo funciona cuando la persona ya interactuó con la cuenta por DM.
function userProfile(igsid) {
  return request({
    url: graphBase() + "/" + enc(igsid) + "?fields=username,name,is_user_follow_business&access_token=" + enc(token()),
  });
}

// Mensaje con botones. Si Instagram rechaza la plantilla, se usa texto + respuestas rápidas.
function buttonMessage(text, buttons) {
  return {
    attachment: {
      type: "template",
      payload: { template_type: "button", text: text, buttons: buttons },
    },
  };
}

function quickReplyMessage(text, buttons) {
  const qr = [];
  let extra = "";
  for (const b of buttons) {
    if (b.type === "postback") qr.push({ content_type: "text", title: b.title, payload: b.payload });
    if (b.type === "web_url") extra += "\n\n" + b.url;
  }
  const msg = { text: text + extra };
  if (qr.length) msg.quick_replies = qr;
  return msg;
}

function sendWithButtons(recipient, text, buttons) {
  try {
    return sendMessage(recipient, buttonMessage(text, buttons));
  } catch (err) {
    // Errores de ventana de 24 h o de límite no se arreglan cambiando el formato.
    if (err.code === 10 || err.code === 4 || err.code === 613 || err.code === 551) throw err;
    store.log("warn", "Instagram rechazó el mensaje con botones; se envía con respuestas rápidas", {
      error: err.message,
    });
    return sendMessage(recipient, quickReplyMessage(text, buttons));
  }
}

module.exports = {
  SCOPES,
  isUnified,
  redirectUri,
  webhookUrl,
  authorizeUrl,
  exchangeCode,
  refreshToken,
  me,
  subscribe,
  listMedia,
  sendMessage,
  sendWithButtons,
  replyToComment,
  userProfile,
};
