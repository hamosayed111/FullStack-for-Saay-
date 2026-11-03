import { ArrowUpRight, CalendarCheck, CircleDollarSign, Clock3, Coffee, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, CrmShell, Status } from "@/components/crm-shell";

const overviewStats = [
  { label: "Customers", value: "1,248", meta: "+36 this month", Icon: UsersRound },
  { label: "Payments", value: "EGP 284k", meta: "92% collected", Icon: CircleDollarSign },
  { label: "Bar orders", value: "142", meta: "18 open", Icon: Coffee },
];

const bookings = [
  ["09:00", "Product sync", "Meeting Room A", "Nour Elmasry", "Confirmed"],
  ["11:30", "Client workshop", "Studio 2", "Omar Fahmy", "Confirmed"],
  ["14:00", "Team offsite", "Event Loft", "Mona Salem", "Pending"],
  ["17:00", "Podcast recording", "Sound Booth", "Karim Adel", "Confirmed"],
] as const;

export function Dashboard() {
  return <CrmShell><main className="mt-7 grid grid-cols-12 gap-5">
    <section className="relative col-span-12 min-h-[390px] overflow-hidden rounded-[32px] bg-primary p-7 text-primary-foreground lg:col-span-8 md:p-10">
      <div className="absolute -right-[8%] -top-[55%] size-[520px] rounded-full border-[70px] border-mint/10" />
      <div className="absolute -bottom-[65%] right-[5%] size-[440px] rounded-full border-[60px] border-sage/10" />
      <div className="relative"><span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-sage"><i className="size-1.5 animate-pulse rounded-full bg-sage" />Live workspace</span>
        <h1 className="mt-6 max-w-[18ch] text-4xl font-medium leading-[1.08] md:text-6xl">A calm current runs through SAAY today.</h1>
        <div className="mt-14 flex flex-wrap gap-8 sm:gap-12">
          {[['Arrivals','18'],['Availability','92%'],['Active bookings','27']].map(([label,value], index) => <div key={label} className={index ? "sm:border-l sm:border-primary-foreground/10 sm:pl-12" : ""}><p className="text-[10px] uppercase tracking-[0.18em] text-sage">{label}</p><p className="mt-2 font-heading text-4xl font-medium md:text-5xl">{value}</p></div>)}
        </div>
      </div>
    </section>
    <aside className="col-span-12 rounded-[28px] border border-border bg-card p-6 backdrop-blur-xl lg:col-span-4 md:p-8">
      <div className="flex items-center justify-between"><h2 className="text-xl font-medium">Today’s pulse</h2><span className="text-xs text-muted-foreground">24 Sep</span></div>
      <div className="mt-7 space-y-6">
        {[['09:00','Boardroom A','Northwind Capital · 6 guests'],['11:30','Studio 2','Podcast session · 3 guests'],['14:00','Event Loft','Team offsite · 24 guests']].map(([time,room,meta], index) => <div key={time} className="flex gap-4"><div className="flex flex-col items-center"><i className={`mt-1.5 size-2 rounded-full ${index === 0 ? 'bg-success' : 'bg-sage'}`} />{index < 2 && <i className="mt-2 h-10 w-px bg-border" />}</div><div><p className="text-xs font-medium text-muted-foreground">{time}</p><p className="mt-0.5 text-sm font-semibold">{room}</p><p className="mt-0.5 text-xs text-muted-foreground">{meta}</p></div></div>)}
      </div>
      <Button variant="outline" className="mt-7 w-full rounded-xl shadow-none">Open calendar <ArrowUpRight /></Button>
    </aside>
    {overviewStats.map(({ label, value, meta, Icon }) => <section key={label} className="col-span-12 rounded-[24px] border border-border bg-card p-6 backdrop-blur-xl sm:col-span-4"><div className="flex items-start justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{label}</p><p className="mt-4 font-heading text-3xl font-medium">{value}</p><p className="mt-2 text-xs text-success">{meta}</p></div><span className="grid size-10 place-items-center rounded-xl bg-mint"><Icon className="size-5" /></span></div></section>)}
    <section className="col-span-12 rounded-[28px] border border-border bg-card p-6 backdrop-blur-xl lg:col-span-8">
      <div className="flex items-center justify-between"><div><h2 className="text-xl font-medium">Today’s bookings</h2><p className="mt-1 text-xs text-muted-foreground">Live schedule across all spaces</p></div><CalendarCheck className="size-5 text-sage" /></div>
      <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="border-b border-border text-[10px] uppercase tracking-[0.16em] text-muted-foreground"><tr>{['Time','Booking','Customer','Status'].map(x=><th key={x} className="pb-3 font-semibold">{x}</th>)}</tr></thead><tbody>{bookings.map(([time,title,room,name,status])=><tr key={time} className="border-b border-border/70 last:border-0"><td className="py-4 font-medium">{time}</td><td className="py-4"><p className="font-medium">{title}</p><p className="text-xs text-muted-foreground">{room}</p></td><td className="py-4"><div className="flex items-center gap-2"><Avatar initials={name.split(' ').map(x=>x[0]).join('')} />{name}</div></td><td className="py-4"><Status warning={status === 'Pending'}>{status}</Status></td></tr>)}</tbody></table></div>
    </section>
    <section className="col-span-12 rounded-[28px] bg-mint p-6 lg:col-span-4">
      <div className="flex items-center justify-between"><h2 className="text-xl font-medium">Service flow</h2><Clock3 className="size-5" /></div><p className="mt-2 text-xs text-muted-foreground">Current team capacity</p>
      <div className="mt-7 space-y-5">{[['Bar service','74%'],['Room support','56%'],['Housekeeping','38%']].map(([label,value])=><div key={label}><div className="mb-2 flex justify-between text-sm"><span>{label}</span><span className="font-medium">{value}</span></div><div className="h-1.5 rounded-full bg-background"><div className="h-full rounded-full bg-primary" style={{width:value}} /></div></div>)}</div>
    </section>
  </main></CrmShell>;
}