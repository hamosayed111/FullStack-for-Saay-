import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, CalendarDays, CreditCard, LayoutDashboard, Menu, Search, UserRound, UsersRound, Utensils, X, Wrench } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const links = [
  ["Dashboard", "/", LayoutDashboard], ["Customers", "/customers", UsersRound],
  ["Booking", "/booking", CalendarDays], ["Calendar", "/calendar", CalendarDays],
  ["Payments", "/payments", CreditCard], ["Bar", "/bar", Utensils],
  ["Services", "/services", Wrench],
] as const;

export function CrmShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState(false);
  return <div className="wave-field relative min-h-screen bg-background">
    <div className="mx-auto max-w-[1440px] px-4 py-4 md:px-8 md:py-7">
      <header className="sticky top-3 z-40 flex items-center justify-between rounded-2xl border border-border bg-card/90 px-4 py-3 shadow-sm backdrop-blur-xl md:px-5">
        <Link to="/" className="flex items-center gap-3" aria-label="SAAY dashboard">
          <span className="grid size-10 place-items-center rounded-xl bg-primary font-heading text-xl font-semibold text-primary-foreground">S</span>
          <span><strong className="block font-heading text-lg font-semibold leading-none">SAAY</strong><small className="mt-1 block text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Workspace</small></span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map(([label, to]) => <Link key={to} to={to} className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${path === to ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}>{label}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" aria-label="Notifications"><Bell /></Button>
          <Link to="/auth" className="hidden rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent sm:block">Sign in</Link>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</Button>
        </div>
      </header>
      {open && <nav className="relative z-30 mt-2 grid grid-cols-2 gap-1 rounded-2xl border border-border bg-card p-3 shadow-sm lg:hidden">
        {links.map(([label, to, Icon]) => <Link key={to} to={to} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-accent"><Icon className="size-4" />{label}</Link>)}
      </nav>}
      {children}
      <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border py-7 text-xs text-muted-foreground sm:flex-row"><span>SAAY Workspace · Cairo</span><span>Frontend demonstration · Static sample data</span></footer>
    </div>
  </div>;
}

export function PageTitle({ eyebrow, title, copy, action }: { eyebrow: string; title: string; copy: string; action?: ReactNode }) {
  return <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
    <div><p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-sage">{eyebrow}</p><h1 className="text-3xl font-medium text-foreground md:text-4xl">{title}</h1><p className="mt-2 max-w-2xl text-sm text-muted-foreground">{copy}</p></div>{action}
  </div>;
}

export function SearchBox({ value, onChange, placeholder = "Search" }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <label className="relative block w-full sm:w-72"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="h-10 rounded-xl border-border bg-card pl-9 shadow-none" /></label>;
}

export function Avatar({ initials }: { initials: string }) { return <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-xs font-semibold text-foreground">{initials}</span>; }
export function Status({ children, warning = false }: { children: ReactNode; warning?: boolean }) { return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${warning ? "bg-warning/15 text-foreground" : "bg-success/10 text-success"}`}>{children}</span>; }
export function IconBubble({ children }: { children: ReactNode }) { return <span className="grid size-10 place-items-center rounded-xl bg-mint text-foreground">{children}</span>; }
export { UserRound };