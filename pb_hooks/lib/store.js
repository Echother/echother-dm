/// <reference path="../../pb_data/types.d.ts" />

// Ajustes, registro de eventos y utilidades compartidas.
// Los hooks de PocketBase corren cada uno en su propio contexto,
// por eso cada handler hace require() de este archivo.

const DEFAULT_APP = {
  ig_app_id: "",
  ig_app_secret: "",
  verify_token: "",
  public_url: "",
  api_version: "v26.0",
  per_hour: 180,
  per_minute: 20,
  gap_min_sec: 2,
  gap_max_sec: 8,
};

function getSetting(key, fallback) {
  try {
    const rec = $app.findFirstRecordByData("settings", "key", key);
    const raw = rec.getString("value");
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (_) {
    return fallback;
  }
}

function setSetting(key, value) {
  let rec;
  try {
    rec = $app.findFirstRecordByData("settings", "key", key);
  } catch (_) {
    rec = new Record($app.findCollectionByNameOrId("settings"));
    rec.set("key", key);
  }
  rec.set("value", value);
  $app.save(rec);
  return value;
}

// Ajustes de la app de Meta. Genera el token de verificación la primera vez.
function getApp() {
  const app = Object.assign({}, DEFAULT_APP, getSetting("app", {}));
  if (!app.verify_token) {
    app.verify_token = "edm_" + $security.randomString(24);
    setSetting("app", app);
  }
  // Variables de entorno, si existen, ganan (útil en un VPS).
  const envMap = {
    ig_app_id: "EDM_IG_APP_ID",
    ig_app_secret: "EDM_IG_APP_SECRET",
    public_url: "EDM_PUBLIC_URL",
  };
  for (const k in envMap) {
    const v = $os.getenv(envMap[k]);
    if (v) app[k] = v;
  }
  app.public_url = String(app.public_url || "").replace(/\/+$/, "");
  return app;
}

function getAccount() {
  return getSetting("account", null);
}

function log(level, message, data) {
  try {
    const rec = new Record($app.findCollectionByNameOrId("events"));
    rec.set("level", level);
    rec.set("message", String(message).slice(0, 2000));
    if (data !== undefined) rec.set("data", data);
    $app.save(rec);
  } catch (err) {
    console.log("[echother-dm] no se pudo registrar el evento:", err);
  }
}

// Fecha en el formato que guarda PocketBase.
function pbDate(ms) {
  return new Date(ms).toISOString().replace("T", " ");
}

function randInt(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  if (max <= min) return min;
  return min + Math.floor(Math.random() * (max - min + 1));
}

function jsonField(rec, key, fallback) {
  try {
    const raw = rec.getString(key);
    if (!raw) return fallback;
    const v = JSON.parse(raw);
    return v === null ? fallback : v;
  } catch (_) {
    return fallback;
  }
}

module.exports = { getSetting, setSetting, getApp, getAccount, log, pbDate, randInt, jsonField, DEFAULT_APP };
