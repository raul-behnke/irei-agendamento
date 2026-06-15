import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Activity, Users, UserX, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useStore } from "@/lib/store";
import { categoryLabel, type ProcedureCategory } from "@/lib/mock-data";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/relatorios")({
  head: () => ({ meta: [{ title: "Relatórios — IREI Agenda" }] }),
  component: ReportsPage,
});

function ReportsPage() {
  const appointments = useStore((s) => s.appointments);
  const patients = useStore((s) => s.patients);
  const [period, setPeriod] = useState<"7" | "30" | "90" | "all">("30");
  // The date-window filter depends on the current date, which differs between
  // the UTC server and the local browser — defer to the client to avoid a
  // hydration mismatch (React #418).
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const filtered = useMemo(() => {
    if (period === "all") return appointments;
    const days = parseInt(period, 10);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutISO = cutoff.toISOString().slice(0, 10);
    return appointments.filter((a) => a.date >= cutISO);
  }, [appointments, period]);

  const total = filtered.length;
  const confirmed = filtered.filter((a) => a.status === "confirmed" || a.status === "done").length;
  const noShow = filtered.filter((a) => a.status === "no_show").length;

  const byProcedure = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((a) => map.set(a.procedureName, (map.get(a.procedureName) ?? 0) + 1));
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [filtered]);

  const byCategory = useMemo(() => {
    const map = new Map<ProcedureCategory, number>();
    filtered.forEach((a) => map.set(a.category, (map.get(a.category) ?? 0) + 1));
    return Array.from(map.entries());
  }, [filtered]);

  const maxProc = Math.max(1, ...byProcedure.map(([, v]) => v));

  if (!mounted) {
    return (
      <AppShell title="Relatórios" subtitle="Visão geral de atendimentos e desempenho">
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-16 text-center text-sm text-muted-foreground">
          Carregando relatórios…
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Relatórios"
      subtitle="Visão geral de atendimentos e desempenho"
      actions={
        <Select value={period} onValueChange={(v) => setPeriod(v as any)}>
          <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Últimos 7 dias</SelectItem>
            <SelectItem value="30">Últimos 30 dias</SelectItem>
            <SelectItem value="90">Últimos 90 dias</SelectItem>
            <SelectItem value="all">Todo o período</SelectItem>
          </SelectContent>
        </Select>
      }
    >
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 mb-6">
        <Kpi label="Atendimentos" value={total} icon={Activity} tone="bg-primary/10 text-primary" />
        <Kpi label="Confirmados" value={confirmed} icon={CheckCircle2} tone="bg-success/15 text-success" />
        <Kpi label="Faltas" value={noShow} icon={UserX} tone="bg-destructive/10 text-destructive" />
        <Kpi label="Pacientes" value={patients.length} icon={Users} tone="bg-gold/20 text-gold-foreground" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h3 className="font-semibold mb-4">Procedimentos mais realizados</h3>
          {byProcedure.length === 0 ? (
            <div className="text-sm text-muted-foreground py-12 text-center">Sem dados no período.</div>
          ) : (
            <div className="space-y-3">
              {byProcedure.map(([name, count]) => (
                <div key={name}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium truncate">{name}</span>
                    <span className="text-xs tabular-nums text-muted-foreground">{count}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                    <div className="h-full brand-gradient transition-all" style={{ width: `${(count / maxProc) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h3 className="font-semibold mb-4">Por categoria</h3>
          <div className="space-y-4">
            {byCategory.length === 0 && (
              <div className="text-sm text-muted-foreground py-8 text-center">Sem dados.</div>
            )}
            {byCategory.map(([cat, count]) => {
              const pct = total ? Math.round((count / total) * 100) : 0;
              return (
                <div key={cat}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium">{categoryLabel[cat]}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">{count} · {pct}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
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

function Kpi({ label, value, icon: Icon, tone }: { label: string; value: number; icon: any; tone: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className={`grid h-10 w-10 place-items-center rounded-xl ${tone} mb-3`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="text-3xl font-bold tabular-nums">{value}</div>
      <div className="text-sm font-medium text-muted-foreground mt-0.5">{label}</div>
    </div>
  );
}
