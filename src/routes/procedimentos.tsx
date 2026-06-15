import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, Footprints, Flower2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useStore } from "@/lib/store";
import { getPatient, categoryLabel, type ProcedureCategory } from "@/lib/mock-data";

export const Route = createFileRoute("/procedimentos")({
  head: () => ({ meta: [{ title: "Procedimentos — IREI Agenda" }] }),
  component: ProceduresPage,
});

const categoryMeta: Record<ProcedureCategory, { icon: any; tone: string; description: string }> = {
  massotherapy: { icon: Flower2, tone: "bg-primary/10 text-primary", description: "Sessões avulsas e pacotes" },
  podiatry: { icon: Footprints, tone: "bg-success/15 text-success", description: "Sessões completas e retornos" },
  skincare: { icon: Sparkles, tone: "bg-status-skin/15 text-status-skin", description: "Limpezas e tratamentos" },
};

function ProceduresPage() {
  const packages = useStore((s) => s.packages);
  const appointments = useStore((s) => s.appointments);

  const grouped = (["massotherapy", "podiatry", "skincare"] as ProcedureCategory[]).map((cat) => ({
    cat,
    count: appointments.filter((a) => a.category === cat).length,
  }));

  return (
    <AppShell title="Procedimentos" subtitle="Categorias, sessões e pacotes">
      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        {grouped.map(({ cat, count }) => {
          const Meta = categoryMeta[cat];
          const Icon = Meta.icon;
          return (
            <div key={cat} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className={`grid h-12 w-12 place-items-center rounded-xl ${Meta.tone} mb-3`}>
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-lg">{categoryLabel[cat]}</h3>
              <p className="text-xs text-muted-foreground">{Meta.description}</p>
              <div className="mt-3 text-3xl font-bold tabular-nums">{count}</div>
              <div className="text-xs text-muted-foreground">atendimentos registrados</div>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border border-border bg-card shadow-soft overflow-hidden">
        <header className="px-5 py-4 border-b border-border">
          <h2 className="font-semibold">Controle de sessões — pacotes ativos</h2>
          <p className="text-xs text-muted-foreground">Acompanhe sessões realizadas e restantes</p>
        </header>
        <div className="divide-y divide-border">
          {packages.length === 0 && (
            <div className="px-5 py-12 text-center text-sm text-muted-foreground">Sem pacotes ativos.</div>
          )}
          {packages.map((pkg) => {
            const p = getPatient(pkg.patientId);
            const pct = Math.round((pkg.completed / pkg.contracted) * 100);
            const remaining = pkg.contracted - pkg.completed;
            const finished = remaining === 0;
            return (
              <div key={pkg.id} className="px-5 py-4 hover:bg-muted/30 transition-colors">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 items-center">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link to="/pacientes/$id" params={{ id: pkg.patientId }} className="font-semibold hover:text-primary truncate">
                        {p?.name}
                      </Link>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-sm text-foreground/80 truncate">{pkg.procedureName}</span>
                      {finished && (
                        <span className="rounded-full bg-success/15 text-success text-[10px] font-semibold px-2 py-0.5 uppercase">Concluído</span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-2 flex-1 rounded-full bg-muted overflow-hidden">
                        <div className="h-full brand-gradient transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="text-xs tabular-nums text-muted-foreground shrink-0">{pkg.completed}/{pkg.contracted}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl font-bold tabular-nums text-primary">{remaining}</div>
                    <div className="text-[10px] uppercase text-muted-foreground tracking-wide">restantes</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}
