import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Phone } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { store, useStore } from "@/lib/store";
import { getPatient, categoryLabel, statusLabel, type AppointmentStatus, type ProcedureCategory } from "@/lib/mock-data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/agenda")({
  head: () => ({ meta: [{ title: "Agenda — IREI Agenda" }] }),
  component: AgendaPage,
});

type View = "day" | "week" | "month";

type CalendarId = "estetica" | "podologia";

type CalendarDef = {
  id: CalendarId;
  label: string;
  categories: ProcedureCategory[];
  defaultCategory: ProcedureCategory;
  // Tailwind accent classes for the active tab / day ring.
  activeClass: string;
  ringClass: string;
};

const CALENDARS: CalendarDef[] = [
  {
    id: "estetica",
    label: "Massoterapia e Estética",
    categories: ["massotherapy", "skincare"],
    defaultCategory: "massotherapy",
    activeClass: "bg-primary text-primary-foreground",
    ringClass: "border-primary/40 ring-1 ring-primary/20",
  },
  {
    id: "podologia",
    label: "Podologia",
    categories: ["podiatry"],
    defaultCategory: "podiatry",
    activeClass: "bg-gold text-gold-foreground",
    ringClass: "border-gold/50 ring-1 ring-gold/30",
  },
];

function AgendaPage() {
  const patients = useStore((s) => s.patients);
  const [view, setView] = useState<View>("day");
  const [calendarId, setCalendarId] = useState<CalendarId>("estetica");
  const calendar = CALENDARS.find((c) => c.id === calendarId)!;
  // Date-dependent state is initialized only on the client. Rendering "today"
  // during SSR would mismatch on hydration (server runs in UTC, the browser in
  // the user's timezone), so we start null and fill it in after mount.
  const [cursor, setCursor] = useState<Date | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  useEffect(() => {
    setCursor(new Date());
  }, []);

  const shift = (days: number) => {
    setCursor((prev) => {
      const d = new Date(prev ?? new Date());
      d.setDate(d.getDate() + days);
      return d;
    });
  };

  const navAmount = view === "day" ? 1 : view === "week" ? 7 : 30;
  const cursorISO = cursor ? cursor.toISOString().slice(0, 10) : "";

  const headerLabel = useMemo(() => {
    if (!cursor) return "";
    if (view === "day") {
      return cursor.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    }
    if (view === "month") {
      return cursor.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
    }
    const start = startOfWeek(cursor);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return `${start.toLocaleDateString("pt-BR", { day: "numeric", month: "short" })} – ${end.toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" })}`;
  }, [cursor, view]);

  return (
    <AppShell
      title="Agenda"
      subtitle="Veja, edite e gerencie atendimentos"
      actions={
        <Button onClick={() => setNewOpen(true)} className="shadow-soft">
          <Plus className="h-4 w-4" /> Novo
        </Button>
      }
    >
      {!cursor ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-16 text-center text-sm text-muted-foreground">
          Carregando agenda…
        </div>
      ) : (
        <>
          {/* Calendar switcher — one agenda per specialty */}
          <div className="grid grid-cols-2 gap-2 mb-4 sm:max-w-xl">
            {CALENDARS.map((c) => (
              <button
                key={c.id}
                onClick={() => setCalendarId(c.id)}
                className={cn(
                  "rounded-xl border px-4 py-3 text-left transition-all shadow-soft",
                  calendarId === c.id
                    ? cn("border-transparent", c.activeClass)
                    : "border-border bg-card text-foreground hover:bg-muted/50",
                )}
              >
                <div className="text-sm font-semibold leading-tight">{c.label}</div>
                <div className={cn("text-xs", calendarId === c.id ? "opacity-80" : "text-muted-foreground")}>
                  {c.categories.map((cat) => categoryLabel[cat]).join(" · ")}
                </div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 mb-5">
            <div className="inline-flex rounded-lg border border-border bg-card p-1 shadow-soft">
              {(["day", "week", "month"] as View[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={cn(
                    "px-4 py-1.5 text-sm font-medium rounded-md transition-colors",
                    view === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {v === "day" ? "Diário" : v === "week" ? "Semanal" : "Mensal"}
                </button>
              ))}
            </div>
            <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-card shadow-soft">
              <Button variant="ghost" size="icon" onClick={() => shift(-navAmount)} className="h-9 w-9">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setCursor(new Date())} className="h-9">
                Hoje
              </Button>
              <Button variant="ghost" size="icon" onClick={() => shift(navAmount)} className="h-9 w-9">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="text-sm font-semibold text-foreground capitalize">{headerLabel}</div>
          </div>

          {view === "day" && <DayView dateISO={cursorISO} categories={calendar.categories} />}
          {view === "week" && <WeekView cursor={cursor} categories={calendar.categories} ringClass={calendar.ringClass} />}
          {view === "month" && <MonthView cursor={cursor} categories={calendar.categories} />}

          <NewAppointmentDialog
            open={newOpen}
            onOpenChange={setNewOpen}
            defaultDate={cursorISO}
            defaultCategory={calendar.defaultCategory}
            patients={patients}
          />
        </>
      )}
    </AppShell>
  );
}

function startOfWeek(d: Date) {
  const x = new Date(d);
  const day = x.getDay();
  x.setDate(x.getDate() - day);
  x.setHours(0, 0, 0, 0);
  return x;
}

function DayView({ dateISO, categories }: { dateISO: string; categories: ProcedureCategory[] }) {
  // Select the raw (stable-reference) array from the store, then derive the
  // filtered/sorted list with useMemo. Returning a fresh array straight from the
  // selector makes useSyncExternalStore loop forever (React error #185).
  const appointments = useStore((s) => s.appointments);
  const appts = useMemo(
    () =>
      appointments
        .filter((a) => a.date === dateISO && categories.includes(a.category))
        .sort((a, b) => a.time.localeCompare(b.time)),
    [appointments, dateISO, categories],
  );

  if (appts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/50 p-16 text-center">
        <div className="text-5xl mb-3">📅</div>
        <h3 className="text-lg font-semibold">Nenhum atendimento</h3>
        <p className="text-sm text-muted-foreground mt-1">Este dia ainda não tem agendamentos.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {appts.map((a) => (
        <AppointmentCard key={a.id} id={a.id} />
      ))}
    </div>
  );
}

function WeekView({ cursor, categories, ringClass }: { cursor: Date; categories: ProcedureCategory[]; ringClass: string }) {
  const start = startOfWeek(cursor);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
  const appointments = useStore((s) => s.appointments);

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
      {days.map((d) => {
        const iso = d.toISOString().slice(0, 10);
        const dayAppts = appointments
          .filter((a) => a.date === iso && categories.includes(a.category))
          .sort((a, b) => a.time.localeCompare(b.time));
        const isToday = iso === new Date().toISOString().slice(0, 10);
        return (
          <div key={iso} className={cn("rounded-xl border bg-card p-3 shadow-soft min-h-[180px]", isToday && ringClass)}>
            <div className="flex items-baseline justify-between mb-2">
              <div className="text-xs font-medium uppercase text-muted-foreground">
                {d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")}
              </div>
              <div className={cn("text-lg font-bold tabular-nums", isToday && "text-primary")}>{d.getDate()}</div>
            </div>
            <div className="space-y-2">
              {dayAppts.length === 0 && <div className="text-xs text-muted-foreground py-4 text-center">—</div>}
              {dayAppts.map((a) => {
                const p = getPatient(a.patientId);
                return (
                  <div key={a.id} className="rounded-lg border border-border bg-background p-2 text-xs">
                    <div className="font-semibold tabular-nums text-primary">{a.time}</div>
                    <div className="truncate font-medium">{p?.name}</div>
                    <div className="truncate text-muted-foreground">{a.procedureName}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MonthView({ cursor, categories }: { cursor: Date; categories: ProcedureCategory[] }) {
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const first = new Date(year, month, 1);
  const firstWeekday = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let i = 1; i <= daysInMonth; i++) cells.push(new Date(year, month, i));
  while (cells.length % 7) cells.push(null);
  const appointments = useStore((s) => s.appointments);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="rounded-2xl border border-border bg-card shadow-soft overflow-hidden">
      <div className="grid grid-cols-7 bg-muted/50 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => (
          <div key={d} className="px-2 py-2 text-center">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((d, i) => {
          if (!d) return <div key={i} className="aspect-square border-t border-l border-border bg-muted/20" />;
          const iso = d.toISOString().slice(0, 10);
          const dayAppts = appointments.filter((a) => a.date === iso && categories.includes(a.category));
          const isToday = iso === today;
          return (
            <div key={i} className={cn("aspect-square min-h-[90px] border-t border-l border-border p-1.5 sm:p-2 hover:bg-muted/30 transition-colors", isToday && "bg-primary/5")}>
              <div className={cn("text-xs sm:text-sm font-semibold tabular-nums mb-1", isToday && "text-primary")}>{d.getDate()}</div>
              <div className="space-y-0.5">
                {dayAppts.slice(0, 2).map((a) => (
                  <div key={a.id} className="truncate rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                    {a.time} {getPatient(a.patientId)?.name.split(" ")[0]}
                  </div>
                ))}
                {dayAppts.length > 2 && (
                  <div className="text-[10px] text-muted-foreground font-medium">+{dayAppts.length - 2}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AppointmentCard({ id }: { id: string }) {
  const appt = useStore((s) => s.appointments.find((a) => a.id === id));
  if (!appt) return null;
  const p = getPatient(appt.patientId);
  const setStatus = (s: AppointmentStatus) => store.setAppointmentStatus(appt.id, s);

  const accentMap: Record<AppointmentStatus, string> = {
    confirmed: "border-l-success",
    scheduled: "border-l-warning",
    no_contact: "border-l-destructive",
    done: "border-l-primary",
    no_show: "border-l-muted-foreground",
  };

  return (
    <div className={cn("rounded-xl border border-border border-l-4 bg-card shadow-soft hover:shadow-elevated transition-all p-4 sm:p-5", accentMap[appt.status])}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-4 items-start">
        <div className="grid place-items-center text-center min-w-[64px]">
          <div className="text-2xl font-bold tabular-nums text-primary leading-none">{appt.time}</div>
          <div className="text-[11px] text-muted-foreground uppercase mt-1">{appt.durationMin} min</div>
        </div>

        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-foreground truncate text-base sm:text-lg">{p?.name}</h3>
            <StatusBadge status={appt.status} />
          </div>
          <div className="text-sm text-foreground/80">{appt.procedureName}</div>
          <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="rounded-full bg-muted px-2 py-0.5">{categoryLabel[appt.category]}</span>
            {p?.phone && (
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3 w-3" /> {p.phone}
              </span>
            )}
            <span>· {appt.professional}</span>
          </div>
        </div>

        <Select value={appt.status} onValueChange={(v) => setStatus(v as AppointmentStatus)}>
          <SelectTrigger className="w-[160px] shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(statusLabel) as AppointmentStatus[]).map((s) => (
              <SelectItem key={s} value={s}>{statusLabel[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

function NewAppointmentDialog({
  open,
  onOpenChange,
  defaultDate,
  defaultCategory,
  patients,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  defaultDate: string;
  defaultCategory: ProcedureCategory;
  patients: ReturnType<typeof useStore<any>>;
}) {
  const [patientId, setPatientId] = useState("");
  const [procedureName, setProcedureName] = useState("Drenagem Linfática");
  const [category, setCategory] = useState<ProcedureCategory>(defaultCategory);
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState("09:00");
  const [notes, setNotes] = useState("");

  // When the dialog opens, seed the form from the currently active calendar/date.
  useEffect(() => {
    if (open) {
      setCategory(defaultCategory);
      setDate(defaultDate);
    }
  }, [open, defaultCategory, defaultDate]);

  const submit = () => {
    if (!patientId) return;
    store.addAppointment({
      patientId,
      procedureName,
      category,
      date,
      time,
      durationMin: 60,
      status: "scheduled",
      professional: category === "podiatry" ? "Sr. Paulo" : "Dra. Helena",
      notes,
    });
    onOpenChange(false);
    setPatientId("");
    setNotes("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Novo agendamento</DialogTitle>
          <DialogDescription>Crie um novo atendimento na agenda.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label>Paciente</Label>
            <Select value={patientId} onValueChange={setPatientId}>
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>
                {(patients as any[]).map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Categoria</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as any)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="massotherapy">Massoterapia Estética</SelectItem>
                <SelectItem value="podiatry">Podologia</SelectItem>
                <SelectItem value="skincare">Limpeza de Pele</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Procedimento</Label>
            <Input value={procedureName} onChange={(e) => setProcedureName(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Data</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Hora</Label>
              <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Observações</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={submit} disabled={!patientId}>Agendar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
