import { useEffect, useState } from "react";
import { pb, fmtDate } from "../lib";
import { Badge, Card, PageTitle } from "../ui";

type Job = { id: string; kind: string; status: string; username: string; comment_text: string; error: string; created: string; sent_at: string; expand?: { automation?: { name: string } } };
type Ev = { id: string; level: string; message: string; created: string };

const tone: Record<string, "green" | "red" | "amber" | "gray"> = { sent: "green", failed: "red", pending: "amber", skipped: "gray" };
const label: Record<string, string> = { sent: "Enviado", failed: "Falló", pending: "En cola", skipped: "Omitido" };

export default function ActivityPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [events, setEvents] = useState<Ev[]>([]);

  useEffect(() => {
    const load = () => {
      pb.collection("jobs").getList<Job>(1, 100, { sort: "-created", expand: "automation" }).then((r) => setJobs(r.items));
      pb.collection("events").getList<Ev>(1, 50, { sort: "-created" }).then((r) => setEvents(r.items));
    };
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, []);

  return (
    <div>
      <PageTitle title="Actividad" sub="Lo que llegó y lo que se envió. Se actualiza solo." />
      <Card className="mb-6 overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-line text-left text-xs text-mute">
            <tr>
              <th className="px-5 py-3 font-medium">Usuario</th>
              <th className="px-5 py-3 font-medium">Comentario</th>
              <th className="px-5 py-3 font-medium">Envío</th>
              <th className="px-5 py-3 font-medium">Estado</th>
              <th className="px-5 py-3 font-medium">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((j) => (
              <tr key={j.id} className="border-b border-line align-top last:border-0">
                <td className="px-5 py-3 font-medium">@{j.username}</td>
                <td className="max-w-xs px-5 py-3 text-mute">
                  <div className="truncate">{j.comment_text}</div>
                  <div className="text-xs">{j.expand?.automation?.name}</div>
                </td>
                <td className="px-5 py-3">{j.kind === "opening" ? "DM" : "Respuesta pública"}</td>
                <td className="px-5 py-3">
                  <Badge tone={tone[j.status]}>{label[j.status]}</Badge>
                  {j.error && <div className="mt-1 max-w-xs text-xs text-mute">{j.error}</div>}
                </td>
                <td className="px-5 py-3 text-mute">{fmtDate(j.sent_at || j.created)}</td>
              </tr>
            ))}
            {!jobs.length && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-mute">
                  Todavía no llega ningún comentario que coincida.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>

      <h2 className="mb-3 font-medium">Registro</h2>
      <Card className="space-y-2 p-4">
        {events.map((e) => (
          <div key={e.id} className="flex gap-3 text-sm">
            <span className="w-28 shrink-0 text-xs text-mute">{fmtDate(e.created)}</span>
            <span className={e.level === "error" ? "text-red-600" : e.level === "warn" ? "text-amber-700" : ""}>{e.message}</span>
          </div>
        ))}
        {!events.length && <div className="text-sm text-mute">Sin eventos.</div>}
      </Card>
    </div>
  );
}
