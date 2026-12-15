import { useEffect, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { api, pb, type Automation, type Status } from "../lib";
import { Badge, Card, PageTitle } from "../ui";

export default function Home() {
  const [status, setStatus] = useState<Status | null>(null);
  const [autos, setAutos] = useState<Automation[]>([]);

  useEffect(() => {
    api<Status>("/api/edm/status").then(setStatus).catch(() => {});
    pb.collection("automations").getFullList<Automation>({ sort: "-created" }).then(setAutos).catch(() => {});
  }, []);

  const sum = (k: keyof Automation) => autos.reduce((n, a) => n + (Number(a[k]) || 0), 0);
  const steps = [
    { done: !!status?.app.public_url, label: "Dirección pública configurada", href: "#/conectar" },
    { done: !!status?.app.ig_app_id && !!status?.app.has_secret, label: "App de Meta pegada en el panel", href: "#/conectar" },
    { done: !!status?.account, label: "Cuenta de Instagram conectada", href: "#/conectar" },
    { done: autos.some((a) => a.active), label: "Primera automatización activa", href: "#/automatizaciones/nueva" },
  ];

  return (
    <div>
      <PageTitle
        title={status?.account ? `Hola, @${status.account.username}` : "Bienvenido"}
        sub="Comentan una palabra en tu publicación y les llega un DM con tu link."
        right={status?.dry_run && <Badge tone="amber">Modo prueba: no se envía nada a Instagram</Badge>}
      />

      {steps.some((s) => !s.done) && (
        <Card className="mb-6">
          <h2 className="mb-3 font-medium">Para empezar</h2>
          <ul className="space-y-2">
            {steps.map((s) => (
              <li key={s.label}>
                <a href={s.href} className="flex items-center gap-2 text-sm hover:text-primary">
                  {s.done ? <CheckCircle2 size={17} className="text-emerald-600" /> : <Circle size={17} className="text-slate-300" />}
                  <span className={s.done ? "text-mute line-through" : ""}>{s.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          ["Comentarios", sum("stat_comments")],
          ["DMs enviados", sum("stat_dms")],
          ["Clics en el botón", sum("stat_clicks")],
          ["Links entregados", sum("stat_links")],
        ].map(([l, v]) => (
          <Card key={l as string}>
            <div className="text-sm text-mute">{l}</div>
            <div className="mt-1 text-3xl font-semibold">{v}</div>
          </Card>
        ))}
      </div>

      <Card className="mt-6">
        <div className="text-sm text-mute">En cola</div>
        <div className="mt-1 text-sm">
          {status?.queue.pending ?? 0} envíos pendientes. Se envían solos respetando el límite por hora para cuidar tu cuenta.
        </div>
      </Card>
    </div>
  );
}
