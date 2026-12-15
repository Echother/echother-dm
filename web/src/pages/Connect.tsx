import { useEffect, useState } from "react";
import { api, errMsg, fmtDate, type Status } from "../lib";
import { Badge, Button, Card, CopyValue, Field, Input, PageTitle } from "../ui";

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <Card>
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-primary">{n}</span>
        <h2 className="font-medium">{title}</h2>
      </div>
      <div className="space-y-4">{children}</div>
    </Card>
  );
}

export default function Connect() {
  const [s, setS] = useState<Status | null>(null);
  const [form, setForm] = useState({ public_url: "", ig_app_id: "", config_id: "", ig_app_secret: "", per_hour: 180, per_minute: 20 });
  const [msg, setMsg] = useState<{ tone: "green" | "red"; text: string } | null>(null);

  async function load() {
    const st = await api<Status>("/api/edm/status");
    setS(st);
    setForm((f) => ({
      ...f,
      public_url: st.app.public_url || window.location.origin,
      ig_app_id: st.app.ig_app_id,
      config_id: st.app.config_id,
      per_hour: st.app.per_hour,
      per_minute: st.app.per_minute,
    }));
  }

  useEffect(() => {
    load();
    const q = new URLSearchParams(window.location.hash.split("?")[1] || "");
    if (q.get("ok")) setMsg({ tone: "green", text: "¡Instagram conectado!" });
    if (q.get("error")) setMsg({ tone: "red", text: q.get("error")! });
  }, []);

  async function save() {
    try {
      await api("/api/edm/settings", "POST", form);
      setForm((f) => ({ ...f, ig_app_secret: "" }));
      setMsg({ tone: "green", text: "Guardado." });
      load();
    } catch (e) {
      setMsg({ tone: "red", text: errMsg(e) });
    }
  }

  async function connect() {
    try {
      const r = await api<{ url: string }>("/api/edm/oauth/start");
      window.location.href = r.url;
    } catch (e) {
      setMsg({ tone: "red", text: errMsg(e) });
    }
  }

  async function action(path: string, ok: string) {
    try {
      await api(path, "POST");
      setMsg({ tone: "green", text: ok });
      load();
    } catch (e) {
      setMsg({ tone: "red", text: errMsg(e) });
    }
  }

  if (!s) return null;
  const onPublic = form.public_url && window.location.origin === form.public_url.replace(/\/+$/, "");

  return (
    <div>
      <PageTitle title="Conectar Instagram" sub="Hazlo una sola vez. La guía paso a paso está en docs/meta.md." />
      {msg && (
        <div className={`mb-5 rounded-lg px-4 py-3 text-sm ${msg.tone === "green" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{msg.text}</div>
      )}

      <div className="space-y-5">
        <Step n={1} title="Tu dirección pública">
          <Field
            label="Dirección pública (https)"
            hint="La que te dio Tailscale Funnel o tu dominio en el VPS. Meta envía los avisos aquí."
          >
            <Input value={form.public_url} onChange={(e) => setForm({ ...form, public_url: e.target.value })} placeholder="https://tu-pc.tu-red.ts.net" />
          </Field>
          {!onPublic && (
            <p className="text-xs text-amber-700">
              Estás viendo el panel desde otra dirección. Para conectar Instagram, ábrelo desde tu dirección pública.
            </p>
          )}
        </Step>

        <Step n={2} title="Datos de tu app de Meta">
          <p className="text-sm text-mute">
            Apps nuevas (inicio de sesión unificado): el <b>ID de la app</b> y la <b>clave secreta</b> están en Configuración de la app › Básica; el{" "}
            <b>identificador de configuración</b>, en Casos de uso › Instagram › API setup with Unified login. Si tu app todavía muestra
            «Configuración de la API con inicio de sesión de Instagram», usa el ID y la clave de esa pantalla y deja vacío el identificador de configuración.
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="ID de la app">
              <Input value={form.ig_app_id} onChange={(e) => setForm({ ...form, ig_app_id: e.target.value })} />
            </Field>
            <Field label="Clave secreta de la app" hint={s.app.has_secret ? "Ya guardada. Escribe otra solo si la cambias." : "32 letras y números."}>
              <Input type="password" value={form.ig_app_secret} onChange={(e) => setForm({ ...form, ig_app_secret: e.target.value })} placeholder={s.app.has_secret ? "••••••••" : ""} />
            </Field>
            <Field label="Identificador de configuración" hint="Solo con inicio de sesión unificado.">
              <Input value={form.config_id} onChange={(e) => setForm({ ...form, config_id: e.target.value })} />
            </Field>
          </div>
          <p className="text-xs text-mute">
            Modo actual: {s.app.login_mode === "unified" ? "inicio de sesión unificado (Facebook)" : "inicio de sesión de Instagram"}.
          </p>
          <Button onClick={save}>Guardar</Button>
        </Step>

        <Step n={3} title="Pega esto en Meta">
          <div className="grid gap-4 md:grid-cols-2">
            <CopyValue label="URL de devolución de llamada (webhook)" value={s.app.webhook_url} />
            <CopyValue label="Token de verificación" value={s.app.verify_token} />
            <CopyValue label="URL de redirección (OAuth)" value={s.app.redirect_uri} />
            <CopyValue label="Política de privacidad" value={s.app.privacy_url} />
            <CopyValue label="Eliminación de datos" value={s.app.deletion_url} />
          </div>
          <p className="text-xs text-mute">Campos del webhook a suscribir: comments, messages, messaging_postbacks.</p>
        </Step>

        <Step n={4} title="Conecta tu cuenta">
          {s.account ? (
            <div className="flex flex-wrap items-center gap-4">
              {s.account.picture && <img src={s.account.picture} className="h-12 w-12 rounded-full" />}
              <div className="flex-1">
                <div className="font-medium">@{s.account.username}</div>
                <div className="text-xs text-mute">
                  {s.account.token_expires ? `El acceso vence el ${fmtDate(s.account.token_expires)}.` : "El acceso no vence."}
                </div>
              </div>
              <Badge tone="green">Conectada</Badge>
              <Button variant="ghost" onClick={() => action("/api/edm/resubscribe", "Avisos reactivados.")}>
                Reactivar avisos
              </Button>
              <Button variant="danger" onClick={() => confirm("¿Desconectar la cuenta?") && action("/api/edm/disconnect", "Cuenta desconectada.")}>
                Desconectar
              </Button>
            </div>
          ) : (
            <Button onClick={connect} disabled={!onPublic}>
              Conectar Instagram
            </Button>
          )}
        </Step>

        <Step n={5} title="Ritmo de envío">
          <p className="text-sm text-mute">
            Instagram puede frenar cuentas que envían muchos DMs seguidos. Si te frena, baja estos números.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Primeros DMs por hora">
              <Input type="number" value={form.per_hour} onChange={(e) => setForm({ ...form, per_hour: Number(e.target.value) })} />
            </Field>
            <Field label="Primeros DMs por minuto">
              <Input type="number" value={form.per_minute} onChange={(e) => setForm({ ...form, per_minute: Number(e.target.value) })} />
            </Field>
          </div>
          <Button variant="ghost" onClick={save}>
            Guardar ritmo
          </Button>
        </Step>
      </div>
    </div>
  );
}
