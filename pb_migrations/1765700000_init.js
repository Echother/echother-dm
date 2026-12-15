/// <reference path="../pb_data/types.d.ts" />

// Colecciones de Echother DM. Todas son solo para el administrador
// (reglas en null = solo superusuarios), porque el panel entra como superusuario.
migrate(
  (app) => {
    const settings = new Collection({
      type: "base",
      name: "settings",
      fields: [
        { name: "key", type: "text", required: true, max: 100 },
        { name: "value", type: "json", maxSize: 200000 },
        { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
      ],
      indexes: ["CREATE UNIQUE INDEX idx_settings_key ON settings (key)"],
    });
    app.save(settings);

    const automations = new Collection({
      type: "base",
      name: "automations",
      fields: [
        { name: "name", type: "text", required: true, max: 200 },
        { name: "active", type: "bool" },
        // IDs de publicaciones de Instagram. Vacío = cualquier publicación.
        { name: "media_ids", type: "json", maxSize: 20000 },
        // Miniaturas para mostrar en el panel: [{id, thumb, caption}]
        { name: "media_preview", type: "json", maxSize: 200000 },
        { name: "keywords", type: "json", maxSize: 5000 },
        { name: "match_any", type: "bool" }, // true = cualquier comentario dispara
        // Respuestas públicas al comentario (se elige una al azar). Vacío = no responde.
        { name: "public_replies", type: "json", maxSize: 20000 },
        { name: "opening_text", type: "text", max: 1000 },
        { name: "opening_button", type: "text", max: 20 },
        { name: "require_follow", type: "bool" },
        { name: "follow_text", type: "text", max: 1000 },
        { name: "follow_button", type: "text", max: 20 },
        { name: "link_text", type: "text", max: 1000 },
        { name: "link_button", type: "text", max: 20 },
        { name: "link_url", type: "url" },
        { name: "skip_repeat", type: "bool" }, // no repetir a quien ya recibió esta automatización
        { name: "stat_comments", type: "number" },
        { name: "stat_dms", type: "number" },
        { name: "stat_clicks", type: "number" },
        { name: "stat_links", type: "number" },
        { name: "created", type: "autodate", onCreate: true, onUpdate: false },
        { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
      ],
    });
    app.save(automations);

    const contacts = new Collection({
      type: "base",
      name: "contacts",
      fields: [
        { name: "igsid", type: "text", required: true, max: 100 },
        { name: "username", type: "text", max: 200 },
        { name: "follows", type: "bool" },
        { name: "last_comment", type: "text", max: 2000 },
        { name: "last_seen", type: "date" },
        { name: "created", type: "autodate", onCreate: true, onUpdate: false },
        { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
      ],
      indexes: ["CREATE UNIQUE INDEX idx_contacts_igsid ON contacts (igsid)"],
    });
    app.save(contacts);

    const jobs = new Collection({
      type: "base",
      name: "jobs",
      fields: [
        // opening = primer DM (respuesta privada al comentario), public = respuesta pública
        { name: "kind", type: "select", required: true, maxSelect: 1, values: ["opening", "public"] },
        { name: "status", type: "select", required: true, maxSelect: 1, values: ["pending", "sent", "failed", "skipped"] },
        { name: "automation", type: "relation", maxSelect: 1, collectionId: automations.id, cascadeDelete: true },
        { name: "comment_id", type: "text", required: true, max: 100 },
        { name: "comment_text", type: "text", max: 2000 },
        { name: "igsid", type: "text", max: 100 },
        { name: "username", type: "text", max: 200 },
        { name: "media_id", type: "text", max: 100 },
        { name: "attempts", type: "number" },
        { name: "run_after", type: "date" },
        { name: "sent_at", type: "date" },
        { name: "error", type: "text", max: 2000 },
        { name: "created", type: "autodate", onCreate: true, onUpdate: false },
        { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
      ],
      indexes: [
        "CREATE UNIQUE INDEX idx_jobs_comment_kind ON jobs (comment_id, kind)",
        "CREATE INDEX idx_jobs_status ON jobs (status, run_after)",
      ],
    });
    app.save(jobs);

    const events = new Collection({
      type: "base",
      name: "events",
      fields: [
        { name: "level", type: "select", maxSelect: 1, values: ["info", "warn", "error"] },
        { name: "message", type: "text", max: 2000 },
        { name: "data", type: "json", maxSize: 50000 },
        { name: "created", type: "autodate", onCreate: true, onUpdate: false },
      ],
      indexes: ["CREATE INDEX idx_events_created ON events (created)"],
    });
    app.save(events);
  },
  (app) => {
    for (const name of ["events", "jobs", "contacts", "automations", "settings"]) {
      try {
        app.delete(app.findCollectionByNameOrId(name));
      } catch (_) {}
    }
  },
);
