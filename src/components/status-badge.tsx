import { cn } from "@/lib/utils";
import { statusLabel, type AppointmentStatus } from "@/lib/mock-data";

const styles: Record<AppointmentStatus, string> = {
  confirmed: "bg-success/15 text-success border-success/30",
  scheduled: "bg-warning/15 text-warning border-warning/40",
  no_contact: "bg-destructive/10 text-destructive border-destructive/30",
  done: "bg-primary/10 text-primary border-primary/30",
  no_show: "bg-muted text-muted-foreground border-border",
};

export function StatusBadge({
  status,
  className,
}: {
  status: AppointmentStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        styles[status],
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {statusLabel[status]}
    </span>
  );
}
