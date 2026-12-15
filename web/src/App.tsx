import { useEffect, useState } from "react";
import { Activity, Home as HomeIcon, Link2, LogOut, MessageCircle, Users } from "lucide-react";
import { pb } from "./lib";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Automations from "./pages/Automations";
import Contacts from "./pages/Contacts";
import ActivityPage from "./pages/Activity";
import Connect from "./pages/Connect";

function useHash() {
  const [hash, setHash] = useState(window.location.hash || "#/");
  useEffect(() => {
    const f = () => setHash(window.location.hash || "#/");
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return hash;
}

const NAV = [
  { to: "#/", label: "Inicio", icon: HomeIcon },
  { to: "#/automatizaciones", label: "Automatizaciones", icon: MessageCircle },
  { to: "#/contactos", label: "Contactos", icon: Users },
  { to: "#/actividad", label: "Actividad", icon: Activity },
  { to: "#/conectar", label: "Conectar", icon: Link2 },
];

export default function App() {
  const [authed, setAuthed] = useState(pb.authStore.isValid);
  const hash = useHash();
  useEffect(() => pb.authStore.onChange(() => setAuthed(pb.authStore.isValid)), []);

  if (!authed) return <Login />;

  const path = hash.split("?")[0].replace(/^#/, "") || "/";
  let page;
  if (path.startsWith("/automatizaciones")) page = <Automations path={path} />;
  else if (path === "/contactos") page = <Contacts />;
  else if (path === "/actividad") page = <ActivityPage />;
  else if (path === "/conectar") page = <Connect />;
  else page = <Home />;

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-line bg-white md:min-h-screen md:w-60 md:border-b-0 md:border-r">
        <div className="flex items-center gap-2 px-5 py-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <MessageCircle size={17} />
          </div>
          <span className="font-semibold">Echother DM</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col">
          {NAV.map((n) => {
            const active = n.to === "#/" ? path === "/" : path.startsWith(n.to.slice(1));
            return (
              <a
                key={n.to}
                href={n.to}
                className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${active ? "bg-blue-50 font-medium text-primary" : "text-mute hover:bg-soft hover:text-ink"}`}
              >
                <n.icon size={16} /> {n.label}
              </a>
            );
          })}
          <button onClick={() => pb.authStore.clear()} className="flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-mute hover:bg-soft md:mt-4">
            <LogOut size={16} /> Salir
          </button>
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-5xl flex-1 p-5 md:p-10">{page}</main>
    </div>
  );
}
