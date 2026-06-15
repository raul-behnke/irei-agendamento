import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Mail, Lock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth } from "@/lib/store";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Entrar — IREI Agenda" },
      { name: "description", content: "Acesse o painel de gestão da clínica IREI." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("recepcao@irei.com.br");
  const [password, setPassword] = useState("demo1234");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (auth.isAuthed()) router.navigate({ to: "/dashboard" });
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      auth.login(email);
      router.navigate({ to: "/dashboard" });
    }, 600);
  };

  return (
    <div className="min-h-screen w-full grid lg:grid-cols-2 bg-background">
      {/* Brand side */}
      <div className="hidden lg:flex relative overflow-hidden brand-gradient text-primary-foreground p-12 flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/90 backdrop-blur shadow-soft">
            <img src="/irei-icon.png" alt="IREI Agenda" className="h-8 w-8" />
          </div>
          <div>
            <div className="text-xl font-bold tracking-tight">IREI Agenda</div>
            <div className="text-xs uppercase tracking-widest text-white/70">Gestão Clínica</div>
          </div>
        </div>

        <div className="space-y-6 relative z-10">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Sua clínica organizada,<br />sem complicação.
          </h2>
          <p className="text-white/80 text-lg max-w-md leading-relaxed">
            Agenda, pacientes e sessões em um só lugar. Substitua planilhas por uma
            plataforma simples e visual.
          </p>
          <div className="grid grid-cols-3 gap-3 max-w-md pt-4">
            {["Massoterapia", "Podologia", "Limpeza de Pele"].map((s) => (
              <div key={s} className="rounded-xl bg-white/10 backdrop-blur px-3 py-3 text-sm text-center font-medium">
                {s}
              </div>
            ))}
          </div>
        </div>

        <div className="text-xs text-white/60">© 2026 IREI · Cuidado e estética</div>

        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden flex items-center gap-3 mb-2">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white shadow-soft border border-border">
              <img src="/irei-icon.png" alt="IREI Agenda" className="h-8 w-8" />
            </div>
            <div>
              <div className="text-xl font-bold tracking-tight">IREI Agenda</div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Gestão Clínica</div>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Bem-vindo de volta</h1>
            <p className="text-muted-foreground">Entre com suas credenciais para acessar a agenda.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-11"
                  placeholder="seu@email.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-11"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full h-11 text-base font-semibold shadow-soft">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Entrar"}
            </Button>
          </form>

          <p className="text-xs text-center text-muted-foreground">
            MVP de demonstração · qualquer e-mail/senha funciona
          </p>
        </div>
      </div>
    </div>
  );
}
