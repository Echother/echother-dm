import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2, X } from "lucide-react";
import { api, errMsg, pb, type Automation, type Media } from "../lib";
import { Badge, Button, Card, Field, Input, PageTitle, Textarea, Toggle } from "../ui";

export default function Automations({ path }: { path: string }) {
  const id = path.split("/")[2];
  if (id) return <Editor id={id === "nueva" ? null : id} />;
  return <List />;
}

function List() {
  const [items, setItems] = useState<Automation[]>([]);
  const load = () => pb.collection("automations").getFullList<Automation>({ sort: "-created" }).then(setItems);
  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <PageTitle
        title="Automatizaciones"
        sub="Cada una responde a palabras clave en una o varias publicaciones."
        right={
          <a href="#/automatizaciones/nueva">
            <Button>
              <Plus size={16} /> Nueva
            </Button>
          </a>
        }
      />
      <div className="space-y-3">
        {items.map((a) => (
          <Card key={a.id} className="flex flex-wrap items-center gap-4">
            <Toggle
              checked={a.active}
              onChange={async (v) => {
                await pb.collection("automations").update(a.id, { active: v });
                load();
              }}
            />
            <a href={`#/automatizaciones/${a.id}`} className="min-w-0 flex-1">
              <div className="font-medium hover:text-primary">{a.name}</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {a.match_any ? <Badge tone="blue">Cualquier comentario</Badge> : (a.keywords || []).map((k) => <Badge key={k}>{k}</Badge>)}
                <Badge tone="gray">{a.media_ids?.length ? `${a.media_ids.length} publicación(es)` : "Todas las publicaciones"}</Badge>
                {a.require_follow && <Badge tone="amber">Pide seguir</Badge>}
              </div>
            </a>
            <div className="flex gap-5 text-center text-xs text-mute">
              {[
                ["Comentarios", a.stat_comments],
                ["DMs", a.stat_dms],
                ["Clics", a.stat_clicks],
                ["Links", a.stat_links],
              ].map(([l, v]) => (
                <div key={l as string}>
                  <div className="text-lg font-semibold text-ink">{v || 0}</div>
                  {l}
                </div>
              ))}
            </div>
          </Card>
        ))}
        {!items.length && (
          <Card className="py-12 text-center text-sm text-mute">
            Todavía no tienes automatizaciones. <a href="#/automatizaciones/nueva" className="text-primary">Crea la primera</a>.
          </Card>
        )}
      </div>
    </div>
  );
}

const EMPTY: Partial<Automation> = {
  name: "",
  active: true,
  media_ids: [],
  media_preview: [],
  keywords: [],
  match_any: false,
  public_replies: ["¡Te lo envié por DM! 📩", "Revisa tus mensajes 🙌", "¡Listo! Mira tu DM 👀"],
  opening_text: "¡Hola! Gracias por comentar 🙌 Toca el botón y te paso el link.",
  opening_button: "Enviar link",
  require_follow: false,
  follow_text: "Para enviarte el link, primero sígueme. Cuando lo hagas, toca el botón 👇",
  follow_button: "Ya te sigo",
  link_text: "Aquí lo tienes 👇",
  link_button: "Abrir link",
  link_url: "",
  skip_repeat: true,
};

function Editor({ id }: { id: string | null }) {
  const [a, setA] = useState<Partial<Automation> | null>(id ? null : EMPTY);
  const [kw, setKw] = useState("");
  const [media, setMedia] = useState<Media[] | null>(null);
  const [mediaErr, setMediaErr] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (id) pb.collection("automations").getOne<Automation>(id).then(setA);
  }, [id]);

  if (!a) return null;
  const set = (p: Partial<Automation>) => setA({ ...a, ...p });

  function addKeyword() {
    const parts = kw.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length) set({ keywords: Array.from(new Set([...(a!.keywords || []), ...parts])) });
    setKw("");
  }

  async function loadMedia() {
    setMediaErr("");
    try {
      const r = await api<{ items: Media[] }>("/api/edm/media");
      setMedia(r.items);
    } catch (e) {
      setMediaErr(errMsg(e));
    }
  }

  function toggleMedia(m: Media) {
    const ids = a!.media_ids || [];
    const prev = a!.media_preview || [];
    if (ids.includes(m.id)) set({ media_ids: ids.filter((x) => x !== m.id), media_preview: prev.filter((x) => x.id !== m.id) });
    else
      set({
        media_ids: [...ids, m.id],
        media_preview: [...prev, { id: m.id, thumb: m.thumbnail_url || m.media_url || "", caption: (m.caption || "").slice(0, 80) }],
      });
  }

  async function save() {
    setError("");
    if (!a!.name?.trim()) return setError("Ponle un nombre.");
    if (!a!.match_any && !(a!.keywords || []).length) return setError("Agrega al menos una palabra clave o activa 'cualquier comentario'.");
    if (!a!.link_url?.startsWith("http")) return setError("El link debe empezar con https://");
    setBusy(true);
    try {
      if (id) await pb.collection("automations").update(id, a!);
      else await pb.collection("automations").create(a!);
      window.location.hash = "#/automatizaciones";
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!id || !confirm("¿Borrar esta automatización?")) return;
    await pb.collection("automations").delete(id);
    window.location.hash = "#/automatizaciones";
  }

  return (
    <div>
      <a href="#/automatizaciones" className="mb-4 inline-flex items-center gap-1 text-sm text-mute hover:text-ink">
        <ArrowLeft size={15} /> Automatizaciones
      </a>
      <PageTitle title={id ? "Editar automatización" : "Nueva automatización"} right={<Toggle checked={!!a.active} onChange={(v) => set({ active: v })} label="Activa" />} />

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-5">
          <Card className="space-y-4">
            <Field label="Nombre" hint="Solo lo ves tú.">
              <Input value={a.name} onChange={(e) => set({ name: e.target.value })} placeholder="Guía gratis del reel de lunes" />
            </Field>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-medium">1. Cuándo se activa</h2>
            <Field label="Publicaciones" hint="Si no eliges ninguna, aplica a todas tus publicaciones.">
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {(a.media_preview || []).map((m) => (
                    <div key={m.id} className="relative">
                      {m.thumb ? <img src={m.thumb} className="h-16 w-16 rounded-lg object-cover" /> : <div className="h-16 w-16 rounded-lg bg-soft" />}
                      <button type="button" onClick={() => set({ media_ids: (a.media_ids || []).filter((x) => x !== m.id), media_preview: (a.media_preview || []).filter((x) => x.id !== m.id) })} className="absolute -right-1.5 -top-1.5 rounded-full bg-white p-0.5 shadow">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
                <Button type="button" variant="ghost" onClick={loadMedia}>
                  Elegir publicaciones
                </Button>
                {mediaErr && <p className="text-xs text-red-600">{mediaErr}</p>}
                {media && (
                  <div className="grid max-h-80 grid-cols-4 gap-2 overflow-y-auto md:grid-cols-6">
                    {media.map((m) => {
                      const on = (a.media_ids || []).includes(m.id);
                      return (
                        <button type="button" key={m.id} onClick={() => toggleMedia(m)} className={`relative overflow-hidden rounded-lg border-2 ${on ? "border-primary" : "border-transparent"}`} title={m.caption}>
                          <img src={m.thumbnail_url || m.media_url} className="aspect-square w-full object-cover" />
                        </button>
                      );
                    })}
                    {!media.length && <p className="col-span-4 text-sm text-mute">No hay publicaciones.</p>}
                  </div>
                )}
              </div>
            </Field>

            <Toggle checked={!!a.match_any} onChange={(v) => set({ match_any: v })} label="Responder a cualquier comentario" />
            {!a.match_any && (
              <Field label="Palabras clave" hint="Mayúsculas y tildes dan igual: GUÍA, guia y Guía cuentan igual. Separa varias con comas.">
                <div className="flex gap-2">
                  <Input value={kw} onChange={(e) => setKw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addKeyword())} placeholder="guia, link, quiero" />
                  <Button type="button" variant="ghost" onClick={addKeyword}>
                    Agregar
                  </Button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(a.keywords || []).map((k) => (
                    <button type="button" key={k} onClick={() => set({ keywords: (a.keywords || []).filter((x) => x !== k) })} className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs text-primary">
                      {k} <X size={11} />
                    </button>
                  ))}
                </div>
              </Field>
            )}
          </Card>

          <Card className="space-y-4">
            <h2 className="font-medium">2. Respuesta pública al comentario (opcional)</h2>
            <p className="text-sm text-mute">Se elige una al azar para que no se vean todas iguales. Déjalas vacías para no responder en público.</p>
            {(a.public_replies || []).map((r, i) => (
              <div key={i} className="flex gap-2">
                <Input value={r} onChange={(e) => set({ public_replies: (a.public_replies || []).map((x, j) => (j === i ? e.target.value : x)) })} />
                <Button type="button" variant="ghost" onClick={() => set({ public_replies: (a.public_replies || []).filter((_, j) => j !== i) })}>
                  <Trash2 size={15} />
                </Button>
              </div>
            ))}
            <Button type="button" variant="ghost" onClick={() => set({ public_replies: [...(a.public_replies || []), ""] })}>
              <Plus size={15} /> Agregar variante
            </Button>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-medium">3. Primer DM</h2>
            <Field label="Mensaje">
              <Textarea value={a.opening_text} onChange={(e) => set({ opening_text: e.target.value })} maxLength={640} />
            </Field>
            <Field label="Texto del botón" hint="Máximo 20 caracteres. Instagram solo deja enviar un mensaje hasta que la persona toque el botón.">
              <Input value={a.opening_button} onChange={(e) => set({ opening_button: e.target.value })} maxLength={20} />
            </Field>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-medium">4. Pedir que te sigan (opcional)</h2>
            <Toggle checked={!!a.require_follow} onChange={(v) => set({ require_follow: v })} label="Solo dar el link a quien me sigue" />
            {a.require_follow && (
              <>
                <Field label="Mensaje si todavía no te sigue">
                  <Textarea value={a.follow_text} onChange={(e) => set({ follow_text: e.target.value })} maxLength={640} />
                </Field>
                <Field label="Texto del botón">
                  <Input value={a.follow_button} onChange={(e) => set({ follow_button: e.target.value })} maxLength={20} />
                </Field>
              </>
            )}
          </Card>

          <Card className="space-y-4">
            <h2 className="font-medium">5. El link</h2>
            <Field label="Mensaje">
              <Textarea value={a.link_text} onChange={(e) => set({ link_text: e.target.value })} maxLength={640} />
            </Field>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Texto del botón">
                <Input value={a.link_button} onChange={(e) => set({ link_button: e.target.value })} maxLength={20} />
              </Field>
              <Field label="Link">
                <Input value={a.link_url} onChange={(e) => set({ link_url: e.target.value })} placeholder="https://" />
              </Field>
            </div>
            <Toggle checked={!!a.skip_repeat} onChange={(v) => set({ skip_repeat: v })} label="No repetir a quien ya lo recibió" />
          </Card>

          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-3">
            <Button onClick={save} disabled={busy}>
              {busy ? "Guardando…" : "Guardar"}
            </Button>
            {id && (
              <Button variant="danger" onClick={remove}>
                Borrar
              </Button>
            )}
          </div>
        </div>

        <Preview a={a} />
      </div>
    </div>
  );
}

function Bubble({ text, button }: { text?: string; button?: string }) {
  return (
    <div className="max-w-[85%] overflow-hidden rounded-2xl bg-slate-100 text-[13px]">
      <div className="whitespace-pre-wrap px-3 py-2">{text}</div>
      {button && <div className="border-t border-slate-200 py-2 text-center font-medium text-primary">{button}</div>}
    </div>
  );
}

function Preview({ a }: { a: Partial<Automation> }) {
  return (
    <div className="lg:sticky lg:top-6 lg:self-start">
      <div className="rounded-[2rem] border-8 border-slate-900 bg-white p-4 shadow-xl">
        <div className="mb-4 text-center text-xs font-semibold">Vista previa del DM</div>
        <div className="space-y-3">
          <Bubble text={a.opening_text} button={a.opening_button || undefined} />
          <div className="flex justify-end">
            <div className="rounded-2xl bg-primary px-3 py-2 text-[13px] text-white">{a.opening_button || "…"}</div>
          </div>
          {a.require_follow && <Bubble text={a.follow_text} button={a.follow_button} />}
          <Bubble text={a.link_text} button={a.link_button} />
        </div>
      </div>
    </div>
  );
}
