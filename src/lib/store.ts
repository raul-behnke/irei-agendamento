// Reactive in-memory store. Snapshot pattern + useSyncExternalStore.
import { useSyncExternalStore } from "react";
import {
  appointments as seedAppointments,
  patients as seedPatients,
  sessionPackages as seedPackages,
  type Appointment,
  type AppointmentStatus,
  type Patient,
  type SessionPackage,
} from "./mock-data";

type State = {
  patients: Patient[];
  appointments: Appointment[];
  packages: SessionPackage[];
};

let state: State = {
  patients: [...seedPatients],
  appointments: [...seedAppointments],
  packages: [...seedPackages],
};

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state),
  );
}

export const store = {
  get: () => state,
  setAppointmentStatus(id: string, status: AppointmentStatus) {
    const appt = state.appointments.find((a) => a.id === id);
    state = {
      ...state,
      appointments: state.appointments.map((a) =>
        a.id === id ? { ...a, status } : a,
      ),
    };
    // Auto-incrementa pacote ao concluir atendimento
    if (appt && status === "done") {
      const pkg = state.packages.find(
        (p) => p.patientId === appt.patientId && p.procedureName === appt.procedureName,
      );
      if (pkg && pkg.completed < pkg.contracted) {
        state = {
          ...state,
          packages: state.packages.map((p) =>
            p.id === pkg.id ? { ...p, completed: p.completed + 1 } : p,
          ),
        };
      }
    }
    emit();
  },
  addAppointment(a: Omit<Appointment, "id">) {
    state = {
      ...state,
      appointments: [...state.appointments, { ...a, id: `a${Date.now()}` }],
    };
    emit();
  },
  updateAppointment(id: string, patch: Partial<Appointment>) {
    state = {
      ...state,
      appointments: state.appointments.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    };
    emit();
  },
  removeAppointment(id: string) {
    state = { ...state, appointments: state.appointments.filter((a) => a.id !== id) };
    emit();
  },
  addPatient(p: Omit<Patient, "id" | "createdAt">) {
    state = {
      ...state,
      patients: [
        ...state.patients,
        { ...p, id: `p${Date.now()}`, createdAt: new Date().toISOString().slice(0, 10) },
      ],
    };
    emit();
  },
};

// Auth mock
const AUTH_KEY = "irei_auth";
export const auth = {
  isAuthed(): boolean {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(AUTH_KEY) === "1";
  },
  login(email: string) {
    localStorage.setItem(AUTH_KEY, "1");
    localStorage.setItem("irei_user", email);
  },
  logout() {
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem("irei_user");
  },
  user(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("irei_user");
  },
};
