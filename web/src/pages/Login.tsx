import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { pb, errMsg } from "../lib";
import { Button, Card, Field, Input } from "../ui";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await pb.collection("_superusers").authWithPassword(email, password);
    } catch (err) {
      setError(errMsg(err) === "Failed to authenticate." ? "Correo o contraseña incorrectos." : errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-5">
      <Card className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
            <MessageCircle size={18} />
          </div>
          <div>
            <div className="font-semibold">Echother DM</div>
            <div className="text-xs text-mute">Entra a tu panel</div>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Correo">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Contraseña">
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button className="w-full" disabled={busy}>
            {busy ? "Entrando…" : "Entrar"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
