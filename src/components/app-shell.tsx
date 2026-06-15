import { useEffect, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { auth } from "@/lib/store";

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    if (!auth.isAuthed()) router.navigate({ to: "/login" });
  }, [router]);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-20 border-b border-border bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/70">
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6 sm:py-4">
              <SidebarTrigger className="h-9 w-9" />
              <div className="min-w-0">
                <h1 className="truncate text-lg sm:text-xl font-bold tracking-tight text-foreground">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-xs sm:text-sm text-muted-foreground">{subtitle}</p>
                )}
              </div>
              {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
            </div>
          </header>
          <main className="flex-1 p-4 sm:p-6 lg:p-8 animate-in fade-in duration-300">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
