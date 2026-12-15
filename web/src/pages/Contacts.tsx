import { useEffect, useState } from "react";
import { pb, fmtDate } from "../lib";
import { Badge, Card, PageTitle } from "../ui";

type Contact = { id: string; igsid: string; username: string; follows: boolean; last_comment: string; last_seen: string };

export default function Contacts() {
  const [items, setItems] = useState<Contact[]>([]);
  useEffect(() => {
    pb.collection("contacts").getList<Contact>(1, 200, { sort: "-last_seen" }).then((r) => setItems(r.items));
  }, []);

  return (
    <div>
      <PageTitle title="Contactos" sub="Personas que comentaron o tocaron un botón." />
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-line text-left text-xs text-mute">
            <tr>
              <th className="px-5 py-3 font-medium">Usuario</th>
              <th className="px-5 py-3 font-medium">Último comentario</th>
              <th className="px-5 py-3 font-medium">Te sigue</th>
              <th className="px-5 py-3 font-medium">Última vez</th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id} className="border-b border-line last:border-0">
                <td className="px-5 py-3 font-medium">
                  {c.username ? (
                    <a href={`https://instagram.com/${c.username}`} target="_blank" className="hover:text-primary">
                      @{c.username}
                    </a>
                  ) : (
                    c.igsid
                  )}
                </td>
                <td className="max-w-xs truncate px-5 py-3 text-mute">{c.last_comment}</td>
                <td className="px-5 py-3">{c.follows ? <Badge tone="green">Sí</Badge> : <Badge>—</Badge>}</td>
                <td className="px-5 py-3 text-mute">{fmtDate(c.last_seen)}</td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-mute">
                  Todavía no hay contactos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
