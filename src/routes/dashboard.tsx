import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, CheckCircle2, Clock, UserX, Activity, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { useStore } from "@/lib/store";
import { getPatient, categoryLabel } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — IREI Agenda" }] }),
  component: Dashboard,
});

function Dashboard() {
  const appointments = useStore((s) => s.appointments);
  // All "today"/clock-based values are computed only on the client. Doing it
  // during SSR mismatches on hydration because the server runs in UTC while the
  // browser uses the local timezone (React #418).
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
  }, []);

  const derived = useMemo(() => {
    if (!now) return null;
    const today = now.toISOString().slice(0, 10);
    const month = today.slice(0, 7);
    const todays = appointments.filter((a) => a.date === today).sort((a, b) => a.time.localeCompare(b.time));
    const upcoming = appointments
      .filter((a) => a.date >= today && (a.date > today || a.time >= now.toTimeString().slice(0, 5)))
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
      .slice(0, 5);
    const h = now.getHours();
    const greeting = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
    return {
      todays,
      upcoming,
      greeting,
      todayLabel: now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }),
      monthCount: appointments.filter((a) => a.date.startsWith(month)).length,
      confirmedToday: todays.filter((a) => a.status === "confirmed").length,
      pendingToday: todays.filter((a) => a.status === "scheduled" || a.status === "no_contact").length,
      noShowToday: todays.filter((a) => a.status === "no_show").length,
    };
  }, [appointments, now]);

  if (!derived) {
    return (
      <AppShell title="Dashboard" subtitle="Carregando…">
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-16 text-center text-sm text-muted-foreground">
          Carregando painel…
        </div>
      </AppShell>
    );
  }

  const { todays, upcoming, greeting, todayLabel, monthCount, confirmedToday, pendingToday, noShowToday } = derived;

  return (
    <AppShell
      title={`${greeting} 👋`}
      subtitle={`Hoje é ${todayLabel}`}
      actions={
        <Button asChild className="shadow-soft">
          <Link to="/agenda">
            Abrir agenda <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      }
    >
      {/* KPI cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        <StatCard label="Hoje" value={todays.length} icon={CalendarCheck} tone="primary" hint="agendamentos" />
        <StatCard label="Confirmados" value={confirmedToday} icon={CheckCircle2} tone="success" hint="prontos para atender" />
        <StatCard label="Pendentes" value={pendingToday} icon={Clock} tone="warning" hint="aguardando contato" />
        <StatCard label="Faltas hoje" value={noShowToday} icon={UserX} tone="destructive" hint="não compareceram" />
        <StatCard label="Mês" value={monthCount} icon={Activity} tone="gold" hint="sessões no total" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3 mt-6">
        {/* Today schedule */}
        <section className="lg:col-span-2 rounded-2xl border border-border bg-card shadow-soft overflow-hidden">
          <header className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div>
              <h2 className="font-semibold text-foreground">Atendimentos de hoje</h2>
              <p className="text-xs text-muted-foreground">{todays.length} agendamento(s)</p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/agenda">Ver todos</Link>
            </Button>
          </header>
          <div className="divide-y divide-border">
            {todays.length === 0 && <EmptyRow text="Nenhum atendimento agendado para hoje." />}
            {todays.map((a) => {
              const p = getPatient(a.patientId);
              return (
                <div key={a.id} className="flex items-center gap-4 px-5 py-4 hover:bg-muted/40 transition-colors">
                  <div className="grid place-items-center w-14 shrink-0">
                    <div className="text-lg font-bold tabular-nums text-primary">{a.time}</div>
                    <div className="text-[10px] text-muted-foreground uppercase">{a.durationMin}min</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold truncate text-foreground">{p?.name}</div>
                    <div className="text-sm text-muted-foreground truncate">
                      {a.procedureName} · {categoryLabel[a.category]}
                    </div>
                  </div>
                  <StatusBadge status={a.status} className="shrink-0" />
                </div>
              );
            })}
          </div>
        </section>

        {/* Upcoming */}
        <section className="rounded-2xl border border-border bg-card shadow-soft overflow-hidden">
          <header className="px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Próximos agendamentos</h2>
            <p className="text-xs text-muted-foreground">Visão geral</p>
          </header>
          <div className="divide-y divide-border">
            {upcoming.length === 0 && <EmptyRow text="Sem próximos agendamentos." />}
            {upcoming.map((a) => {
              const p = getPatient(a.patientId);
              const d = new Date(a.date + "T00:00:00");
              return (
                <div key={a.id} className="flex items-start gap-3 px-5 py-3.5">
                  <div className="grid place-items-center h-11 w-11 shrink-0 rounded-lg bg-primary/10 text-primary">
                    <div className="text-[10px] uppercase font-medium">
                      {d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}
                    </div>
                    <div className="text-sm font-bold leading-none">{d.getDate()}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{p?.name}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {a.time} · {a.procedureName}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: "primary" | "success" | "warning" | "destructive" | "gold";
}) {
  const toneClasses: Record<typeof tone, string> = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
    destructive: "bg-destructive/10 text-destructive",
    gold: "bg-gold/20 text-gold-foreground",
  };
  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-soft hover:shadow-elevated transition-shadow">
      <div className="flex items-center justify-between gap-3">
        <div className={`grid h-10 w-10 place-items-center rounded-xl ${toneClasses[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="text-3xl font-bold tabular-nums tracking-tight">{value}</div>
      </div>
      <div className="mt-3">
        <div className="text-sm font-semibold text-foreground">{label}</div>
        {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
      </div>
    </div>
  );
}

function EmptyRow({ text }: { text: string }) {
  return <div className="px-5 py-10 text-center text-sm text-muted-foreground">{text}</div>;
}
