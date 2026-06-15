import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useMemo } from "react";
import { ArrowLeft, Phone, Mail, FileText, Calendar } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { useStore } from "@/lib/store";
import { categoryLabel } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/pacientes/$id")({
  head: () => ({ meta: [{ title: "Paciente — IREI Agenda" }] }),
  component: PatientDetail,
});

function PatientDetail() {
  const { id } = useParams({ from: "/pacientes/$id" });
  const patient = useStore((s) => s.patients.find((p) => p.id === id));
  // Select raw arrays (stable refs) and derive with useMemo — returning a fresh
  // array from the selector makes useSyncExternalStore loop forever (React #185).
  const appointments = useStore((s) => s.appointments);
  const allPackages = useStore((s) => s.packages);
  const history = useMemo(
    () =>
      appointments
        .filter((a) => a.patientId === id)
        .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)),
    [appointments, id],
  );
  const packages = useMemo(
    () => allPackages.filter((p) => p.patientId === id),
    [allPackages, id],
  );

  if (!patient) {
    return (
      <AppShell title="Paciente">
        <div className="text-muted-foreground">Paciente não encontrado.</div>
      </AppShell>
    );
  }

  const initials = patient.name.split(" ").slice(0, 2).map((n) => n[0]).join("");

  return (
    <AppShell
      title={patient.name}
      subtitle="Ficha completa do paciente"
      actions={
        <Button asChild variant="outline">
          <Link to="/pacientes"><ArrowLeft className="h-4 w-4" /> Voltar</Link>
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile card */}
        <aside className="lg:col-span-1 space-y-4">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft text-center">
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-full brand-gradient text-primary-foreground text-2xl font-bold mb-4">
              {initials}
            </div>
            <h2 className="font-bold text-lg">{patient.name}</h2>
            <p className="text-xs text-muted-foreground">Cadastrado em {new Date(patient.createdAt).toLocaleDateString("pt-BR")}</p>
            <div className="mt-4 space-y-2 text-sm text-left">
              <div className="flex items-center gap-2 text-foreground"><Phone className="h-4 w-4 text-muted-foreground" /> {patient.phone}</div>
              <div className="flex items-center gap-2 text-foreground"><Mail className="h-4 w-4 text-muted-foreground" /> {patient.email}</div>
            </div>
            {patient.notes && (
              <div className="mt-4 rounded-lg bg-muted/50 p-3 text-left text-xs text-muted-foreground flex gap-2">
                <FileText className="h-4 w-4 shrink-0 mt-0.5" /> {patient.notes}
              </div>
            )}
          </div>

          {packages.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <h3 className="font-semibold mb-3">Pacotes ativos</h3>
              <div className="space-y-3">
                {packages.map((pkg) => {
                  const pct = (pkg.completed / pkg.contracted) * 100;
                  return (
                    <div key={pkg.id}>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="font-medium truncate">{pkg.procedureName}</span>
                        <span className="text-xs tabular-nums text-muted-foreground">{pkg.completed}/{pkg.contracted}</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                        <div className="h-full brand-gradient transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </aside>

        {/* Timeline */}
        <section className="lg:col-span-2 rounded-2xl border border-border bg-card shadow-soft overflow-hidden">
          <header className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div>
              <h2 className="font-semibold">Histórico de atendimentos</h2>
              <p className="text-xs text-muted-foreground">{history.length} registro(s)</p>
            </div>
          </header>
          {history.length === 0 ? (
            <div className="px-5 py-16 text-center text-sm text-muted-foreground">
              Nenhum atendimento registrado ainda.
            </div>
          ) : (
            <ol className="relative px-5 py-5">
              <div className="absolute left-[34px] top-5 bottom-5 w-px bg-border" />
              {history.map((a) => (
                <li key={a.id} className="relative pl-12 pb-6 last:pb-0">
                  <div className="absolute left-4 top-1 grid h-7 w-7 place-items-center rounded-full bg-primary text-primary-foreground shadow-soft">
                    <Calendar className="h-3.5 w-3.5" />
                  </div>
                  <div className="rounded-lg border border-border bg-background p-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="font-medium text-sm">{a.procedureName}</div>
                      <StatusBadge status={a.status} />
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground flex flex-wrap gap-x-3">
                      <span>{new Date(a.date + "T00:00:00").toLocaleDateString("pt-BR")} · {a.time}</span>
                      <span>{categoryLabel[a.category]}</span>
                      <span>{a.professional}</span>
                    </div>
                    {a.notes && <p className="mt-2 text-xs text-foreground/80">{a.notes}</p>}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </AppShell>
  );
}
