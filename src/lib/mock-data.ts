// Dados mockados do IREI Agenda — substituíveis por Supabase no futuro.
export type AppointmentStatus =
  | "scheduled"
  | "no_contact"
  | "confirmed"
  | "done"
  | "no_show";

export type ProcedureCategory = "massotherapy" | "podiatry" | "skincare";

export interface Patient {
  id: string;
  name: string;
  phone: string;
  email: string;
  notes?: string;
  createdAt: string;
}

export interface SessionPackage {
  id: string;
  patientId: string;
  procedureName: string;
  category: ProcedureCategory;
  contracted: number;
  completed: number;
}

export interface Appointment {
  id: string;
  patientId: string;
  procedureName: string;
  category: ProcedureCategory;
  date: string; // ISO yyyy-mm-dd
  time: string; // HH:mm
  durationMin: number;
  status: AppointmentStatus;
  professional: string;
  notes?: string;
}

const todayISO = () => new Date().toISOString().slice(0, 10);
const dayOffsetISO = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

export const patients: Patient[] = [
  { id: "p1", name: "Ana Beatriz Souza", phone: "(11) 98123-4501", email: "ana.souza@email.com", notes: "Prefere atendimentos pela manhã.", createdAt: "2025-02-14" },
  { id: "p2", name: "Carla Mendes", phone: "(11) 97744-2210", email: "carla.m@email.com", notes: "Alergia a óleos cítricos.", createdAt: "2025-03-02" },
  { id: "p3", name: "Joana Lima", phone: "(11) 99655-8821", email: "joana.lima@email.com", createdAt: "2025-04-19" },
  { id: "p4", name: "Marcos Pereira", phone: "(11) 98877-1100", email: "marcos.p@email.com", notes: "Diabético — atenção na podologia.", createdAt: "2025-01-08" },
  { id: "p5", name: "Patrícia Rocha", phone: "(11) 96655-9090", email: "patricia.r@email.com", createdAt: "2025-05-21" },
  { id: "p6", name: "Renata Alves", phone: "(11) 97001-3344", email: "renata.a@email.com", notes: "Pacote drenagem.", createdAt: "2025-03-30" },
  { id: "p7", name: "Sofia Cardoso", phone: "(11) 98654-1122", email: "sofia.c@email.com", createdAt: "2025-06-01" },
  { id: "p8", name: "Tiago Nunes", phone: "(11) 99001-7766", email: "tiago.n@email.com", createdAt: "2025-02-25" },
];

export const sessionPackages: SessionPackage[] = [
  { id: "sp1", patientId: "p1", procedureName: "Drenagem Linfática", category: "massotherapy", contracted: 10, completed: 8 },
  { id: "sp2", patientId: "p2", procedureName: "Massagem Modeladora", category: "massotherapy", contracted: 8, completed: 3 },
  { id: "sp3", patientId: "p6", procedureName: "Drenagem Linfática", category: "massotherapy", contracted: 12, completed: 5 },
  { id: "sp4", patientId: "p3", procedureName: "Massagem Relaxante", category: "massotherapy", contracted: 5, completed: 5 },
  { id: "sp5", patientId: "p5", procedureName: "Drenagem Pós-Operatória", category: "massotherapy", contracted: 15, completed: 11 },
];

export const appointments: Appointment[] = [
  { id: "a1", patientId: "p1", procedureName: "Drenagem Linfática", category: "massotherapy", date: todayISO(), time: "09:00", durationMin: 60, status: "confirmed", professional: "Dra. Helena" },
  { id: "a2", patientId: "p2", procedureName: "Massagem Modeladora", category: "massotherapy", date: todayISO(), time: "10:30", durationMin: 60, status: "scheduled", professional: "Dra. Helena" },
  { id: "a3", patientId: "p4", procedureName: "Podologia — Sessão Completa", category: "podiatry", date: todayISO(), time: "13:00", durationMin: 50, status: "no_contact", professional: "Sr. Paulo" },
  { id: "a4", patientId: "p7", procedureName: "Limpeza de Pele", category: "skincare", date: todayISO(), time: "15:00", durationMin: 75, status: "confirmed", professional: "Dra. Helena" },
  { id: "a5", patientId: "p3", procedureName: "Massagem Relaxante", category: "massotherapy", date: todayISO(), time: "17:00", durationMin: 60, status: "done", professional: "Dra. Helena" },
  { id: "a6", patientId: "p8", procedureName: "Podologia — Retorno", category: "podiatry", date: todayISO(), time: "18:00", durationMin: 30, status: "no_show", professional: "Sr. Paulo" },

  { id: "a7", patientId: "p5", procedureName: "Drenagem Pós-Operatória", category: "massotherapy", date: dayOffsetISO(1), time: "08:30", durationMin: 60, status: "confirmed", professional: "Dra. Helena" },
  { id: "a8", patientId: "p6", procedureName: "Drenagem Linfática", category: "massotherapy", date: dayOffsetISO(1), time: "11:00", durationMin: 60, status: "scheduled", professional: "Dra. Helena" },
  { id: "a9", patientId: "p2", procedureName: "Limpeza de Pele", category: "skincare", date: dayOffsetISO(2), time: "14:00", durationMin: 75, status: "scheduled", professional: "Dra. Helena" },
  { id: "a10", patientId: "p4", procedureName: "Podologia — Sessão Completa", category: "podiatry", date: dayOffsetISO(2), time: "16:00", durationMin: 50, status: "confirmed", professional: "Sr. Paulo" },
  { id: "a11", patientId: "p1", procedureName: "Drenagem Linfática", category: "massotherapy", date: dayOffsetISO(3), time: "09:00", durationMin: 60, status: "scheduled", professional: "Dra. Helena" },
  { id: "a12", patientId: "p7", procedureName: "Limpeza de Pele", category: "skincare", date: dayOffsetISO(4), time: "10:00", durationMin: 75, status: "confirmed", professional: "Dra. Helena" },
  { id: "a13", patientId: "p8", procedureName: "Massagem Modeladora", category: "massotherapy", date: dayOffsetISO(-1), time: "11:00", durationMin: 60, status: "done", professional: "Dra. Helena" },
  { id: "a14", patientId: "p3", procedureName: "Podologia — Retorno", category: "podiatry", date: dayOffsetISO(-2), time: "15:00", durationMin: 30, status: "done", professional: "Sr. Paulo" },
  { id: "a15", patientId: "p5", procedureName: "Limpeza de Pele", category: "skincare", date: dayOffsetISO(-3), time: "16:30", durationMin: 75, status: "no_show", professional: "Dra. Helena" },
  { id: "a16", patientId: "p6", procedureName: "Drenagem Linfática", category: "massotherapy", date: dayOffsetISO(-4), time: "09:00", durationMin: 60, status: "done", professional: "Dra. Helena" },
];

export const statusLabel: Record<AppointmentStatus, string> = {
  scheduled: "Agendado",
  no_contact: "Sem Contato",
  confirmed: "Confirmado",
  done: "Atendido",
  no_show: "Não Compareceu",
};

export const categoryLabel: Record<ProcedureCategory, string> = {
  massotherapy: "Massoterapia Estética",
  podiatry: "Podologia",
  skincare: "Limpeza de Pele",
};

export function getPatient(id: string) {
  return patients.find((p) => p.id === id);
}
