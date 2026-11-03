import { CalendarDays, ChevronLeft, ChevronRight, CircleDollarSign, Coffee, Plus, UserRound, UsersRound, Wrench } from "lucide-react";
import { useMemo, useState, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, CrmShell, IconBubble, PageTitle, SearchBox, Status } from "@/components/crm-shell";
import { useCrm, PaymentStatus } from "@/context/CrmContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type Kind = "customers" | "booking" | "calendar" | "payments" | "bar" | "services";

const content = {
  customers: { eyebrow: "Community", title: "Customers", copy: "A clear view of members, visitors, and their current workspace plans.", icon: UsersRound, stats: [["Total customers","1,248"],["Active plans","964"],["New this month","36"]], rows: [["Nour Elmasry","Monthly resident","Sep 24","Active"],["Omar Fahmy","Team plan · 8 seats","Sep 23","Active"],["Mona Salem","Day pass","Sep 22","Pending"],["Karim Adel","Private office","Sep 20","Active"]]},
  booking: { eyebrow: "Reservations", title: "Booking", copy: "Manage room, desk, booth, and event space reservations in one place.", icon: CalendarDays, stats: [["Today","27"],["Pending","6"],["Occupancy","82%"]], rows: [["Product sync","Meeting Room A","09:00–10:30","Confirmed"],["Client workshop","Studio 2","11:30–13:00","Confirmed"],["Team offsite","Event Loft","14:00–16:00","Pending"],["Podcast recording","Sound Booth","17:00–18:30","Confirmed"]]},
  payments: { eyebrow: "Finance", title: "Payments", copy: "Track daily collections and customer payment status with clarity.", icon: CircleDollarSign, stats: [["Collected","EGP 284k"],["Pending","EGP 31k"],["Success rate","92%"]], rows: [["INV-4028","Nour Elmasry","EGP 8,400","Paid"],["INV-4027","Omar Fahmy","EGP 24,600","Paid"],["INV-4026","Mona Salem","EGP 650","Pending"],["INV-4025","Karim Adel","EGP 18,900","Paid"]]},
  bar: { eyebrow: "Hospitality", title: "Bar", copy: "Follow open orders, service flow, and the day’s highest-moving items.", icon: Coffee, stats: [["Orders today","142"],["Open now","18"],["Revenue","EGP 16.8k"]], rows: [["Order #184","Flat white · 2","EGP 220","Ready"],["Order #183","Green tea · Croissant","EGP 185","Preparing"],["Order #182","Americano · 3","EGP 270","Ready"],["Order #181","Catering tray","EGP 1,450","Preparing"]]},
  services: { eyebrow: "Operations", title: "Services", copy: "Coordinate workspace support and keep every customer request moving.", icon: Wrench, stats: [["Open requests","19"],["In progress","8"],["Completed today","42"]], rows: [["SR-098","Meeting setup","Boardroom A","In progress"],["SR-097","Extra monitors","Studio 2","Completed"],["SR-096","Guest catering","Event Loft","Pending"],["SR-095","Printing support","Desk Zone C","Completed"]]},
} as const;

export function ResourcePage({ kind }: { kind: Exclude<Kind, "calendar"> }) {
  const config = content[kind]; 
  const [query, setQuery] = useState("");
  const { customers, bookings, services, barItems, payments, updatePaymentStatus } = useCrm();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const dynamicRows = useMemo(() => {
    switch (kind) {
      case 'customers':
        return customers.map(c => [
          c.name,
          c.company || "No Company",
          c.email,
          "Active"
        ]);
      case 'booking':
        return bookings.map(b => {
          const s = services.find(srv => srv.id === b.serviceId);
          return [
            b.id,
            s?.name || "Unknown",
            `${new Date(b.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(b.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            "Confirmed"
          ];
        });
      case 'payments':
        return payments.map(p => {
          const b = bookings.find(bk => bk.id === p.bookingId);
          const c = customers.find(cust => cust.id === b?.customerId);
          
          return [
            p.id,
            <div key={p.id} className="text-xs space-y-1">
              <div className="font-medium text-foreground">{c?.name || 'Unknown'}</div>
              <div>Booking: EGP {p.bookingPrice}</div>
              <div>Bar Orders: EGP {p.barOrderPrice}</div>
              <div className="text-[10px] text-muted-foreground mt-1">Txn: {p.transactionId || 'None'}</div>
              <div className="text-[10px] text-muted-foreground">Processed By: {p.processedBy}</div>
            </div>,
            `EGP ${p.totalPrice}`,
            <select
              key={`select-${p.id}`}
              value={p.status}
              onChange={(e) => updatePaymentStatus(p.id, e.target.value as PaymentStatus)}
              className={`bg-transparent border-b text-xs font-medium focus:outline-none cursor-pointer ${
                p.status === 'Pending' ? 'text-amber-600 border-amber-600' :
                p.status === 'Paid' ? 'text-green-600 border-green-600' :
                'text-red-600 border-red-600'
              }`}
            >
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          ];
        });
      case 'bar': {
        const flattened = bookings.flatMap(b => b.barOrders.map(bo => ({ bo, b })));
        return flattened.map(({bo, b}) => {
          const item = barItems.find(i => i.id === bo.itemId);
          return [
            bo.id,
            `${item?.name} · Qty: ${bo.quantity}`,
            `EGP ${bo.price}`,
            "Ready"
          ];
        });
      }
      default:
        return config.rows;
    }
  }, [kind, customers, bookings, services, barItems, payments, config.rows, updatePaymentStatus]);

  const dynamicStats = useMemo(() => {
    switch (kind) {
      case 'customers':
        return [
          ["Total customers", customers.length.toString()],
          ["Active plans", customers.length.toString()],
          ["New this month", customers.length.toString()]
        ];
      case 'booking':
        return [
          ["Today", bookings.length.toString()],
          ["Pending", "0"],
          ["Occupancy", "82%"]
        ];
      case 'payments': {
        const collected = payments.filter(p => p.status === 'Paid').reduce((sum, p) => sum + p.totalPrice, 0);
        const pending = payments.filter(p => p.status === 'Pending').reduce((sum, p) => sum + p.totalPrice, 0);
        return [
          ["Collected", `EGP ${collected}`],
          ["Pending", `EGP ${pending}`],
          ["Success rate", "92%"]
        ];
      }
      case 'bar': {
        const totalOrders = bookings.reduce((sum, b) => sum + b.barOrders.length, 0);
        const revenue = payments.reduce((sum, p) => sum + p.barOrderPrice, 0);
        return [
          ["Orders today", totalOrders.toString()],
          ["Open now", "0"],
          ["Revenue", `EGP ${revenue}`]
        ];
      }
      default:
        return config.stats;
    }
  }, [kind, customers, bookings, payments, config.stats]);

  const rows = useMemo(() => {
    return dynamicRows.filter((row: readonly any[]) => {
      const searchString = row.map(cell => typeof cell === 'string' ? cell : '').join(' ').toLowerCase();
      return searchString.includes(query.toLowerCase());
    });
  }, [query, dynamicRows]);

  const action = (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button className="h-10 rounded-xl">
          <Plus /> Add {kind === 'customers' ? 'customer' : kind === 'booking' ? 'booking' : 'entry'}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add {kind}</DialogTitle>
        </DialogHeader>
        {kind === "customers" && <AddCustomerForm onClose={() => setIsDialogOpen(false)} />}
        {kind === "booking" && <AddBookingForm onClose={() => setIsDialogOpen(false)} />}
        {kind === "bar" && <AddBarOrderForm onClose={() => setIsDialogOpen(false)} />}
        {kind === "payments" && <p className="text-sm text-muted-foreground">Payments are generated automatically when a booking is created.</p>}
        {kind === "services" && <p className="text-sm text-muted-foreground">Services are read-only in this demo.</p>}
      </DialogContent>
    </Dialog>
  );

  return <CrmShell><main className="mt-8"><PageTitle eyebrow={config.eyebrow} title={config.title} copy={config.copy} action={action} />
    <div className="grid gap-4 sm:grid-cols-3">{dynamicStats.map(([label,value])=><section key={label as string} className="rounded-[24px] border border-border bg-card p-6 backdrop-blur-xl"><div className="flex justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{label as string}</p><p className="mt-4 font-heading text-3xl font-medium">{value as string}</p></div><IconBubble><config.icon className="size-5" /></IconBubble></div></section>)}</div>
    <section className="mt-5 rounded-[28px] border border-border bg-card p-5 backdrop-blur-xl md:p-7"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="text-xl font-medium">{config.title} overview</h2><p className="mt-1 text-xs text-muted-foreground">Showing {rows.length} records</p></div><SearchBox value={query} onChange={setQuery} placeholder={`Search ${config.title.toLowerCase()}`} /></div>
      <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="border-b border-border text-[10px] uppercase tracking-[0.16em] text-muted-foreground"><tr><th className="pb-3 font-semibold">Reference</th><th className="pb-3 font-semibold">Details</th><th className="pb-3 font-semibold">Value</th><th className="pb-3 font-semibold">Status</th></tr></thead><tbody>{rows.map((row: readonly any[], index: number)=><tr key={typeof row[0] === 'string' ? row[0] : index} className="border-b border-border/70 last:border-0"><td className="py-4"><div className="flex items-center gap-3">{kind === 'customers' ? <Avatar initials={typeof row[0] === 'string' ? row[0].split(' ').map((x: string)=>x[0]).join('') : ''} /> : <IconBubble><config.icon className="size-4" /></IconBubble>}<span className="font-medium">{row[0]}</span></div></td><td className="py-4 text-muted-foreground">{row[1]}</td><td className="py-4">{row[2]}</td><td className="py-4">{typeof row[3] === 'string' ? <Status warning={row[3] === 'Pending' || row[3] === 'Preparing' || row[3] === 'In progress'}>{row[3]}</Status> : row[3]}</td></tr>)}</tbody></table>{rows.length === 0 && <p className="py-14 text-center text-sm text-muted-foreground">No matching records found.</p>}</div>
    </section>
  </main></CrmShell>;
}

export function CalendarPage() {
  const days = Array.from({length: 30}, (_,i)=>i+1); const selected = 24;
  const { bookings } = useCrm();

  return <CrmShell><main className="mt-8"><PageTitle eyebrow="Schedule" title="Calendar" copy="See the workspace day at a glance and coordinate every room and service." action={<Button className="h-10 rounded-xl"><Plus /> New event</Button>} />
    <section className="rounded-[28px] border border-border bg-card p-5 backdrop-blur-xl md:p-8"><div className="flex items-center justify-between"><div><h2 className="text-xl font-medium">September 2026</h2><p className="mt-1 text-xs text-muted-foreground">{bookings.length} bookings scheduled</p></div><div className="flex gap-1"><Button variant="outline" size="icon" aria-label="Previous month"><ChevronLeft /></Button><Button variant="outline" size="icon" aria-label="Next month"><ChevronRight /></Button></div></div>
      <div className="mt-7 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=><span key={x}>{x}</span>)}</div>
      <div className="mt-3 grid grid-cols-7 gap-1 md:gap-2">{days.map(day=>{
        const dayBookings = bookings.filter(b => new Date(b.startTime).getDate() === day);
        return <button key={day} className={`min-h-20 rounded-xl border p-2 text-left transition-colors md:min-h-28 ${dayBookings.length>0?'border-primary bg-primary text-primary-foreground':'border-border bg-background/60 hover:bg-accent'}`}><span className="text-xs font-medium">{day}</span>{dayBookings.length>0&&<span className={`mt-3 block rounded-lg px-2 py-1 text-[10px] bg-primary-foreground/20`}>{dayBookings.length} bookings</span>}</button>
      })}</div>
    </section></main></CrmShell>;
}


function AddCustomerForm({ onClose }: { onClose: () => void }) {
  const { addCustomer } = useCrm();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !email) return;
    addCustomer({ name, phone, email, company });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <input placeholder="Name" required value={name} onChange={e => setName(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
      <input placeholder="Phone" required value={phone} onChange={e => setPhone(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
      <input placeholder="Email" type="email" required value={email} onChange={e => setEmail(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
      <input placeholder="Company (Optional)" value={company} onChange={e => setCompany(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
      <Button type="submit" className="w-full">Save Customer</Button>
    </form>
  );
}

function AddBookingForm({ onClose }: { onClose: () => void }) {
  const { customers, services, createBooking } = useCrm();
  const [customerId, setCustomerId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !serviceId || !startTime || !endTime) return;
    createBooking({ customerId, serviceId, startTime, endTime });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <select required value={customerId} onChange={e => setCustomerId(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
        <option value="" disabled>Select Customer...</option>
        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <select required value={serviceId} onChange={e => setServiceId(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
        <option value="" disabled>Select Service...</option>
        {services.map(s => <option key={s.id} value={s.id}>{s.name} - EGP {s.price}</option>)}
      </select>
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">Start Time</label>
        <input type="datetime-local" required value={startTime} onChange={e => setStartTime(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
      </div>
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">End Time</label>
        <input type="datetime-local" required value={endTime} onChange={e => setEndTime(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
      </div>
      <Button type="submit" className="w-full">Create Booking</Button>
    </form>
  );
}

function AddBarOrderForm({ onClose }: { onClose: () => void }) {
  const { bookings, customers, barItems, addBarItemToBooking } = useCrm();
  const [bookingId, setBookingId] = useState('');
  const [itemId, setItemId] = useState('');
  const [quantity, setQuantity] = useState(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingId || !itemId || quantity < 1) return;
    addBarItemToBooking(bookingId, itemId, quantity);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <select required value={bookingId} onChange={e => setBookingId(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
        <option value="" disabled>Select Active Booking...</option>
        {bookings.map(b => {
          const c = customers.find(cust => cust.id === b.customerId);
          return <option key={b.id} value={b.id}>{c?.name} - {b.id}</option>;
        })}
      </select>
      <select required value={itemId} onChange={e => setItemId(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
        <option value="" disabled>Select Bar Item...</option>
        {barItems.map(i => <option key={i.id} value={i.id}>{i.name} - EGP {i.price}</option>)}
      </select>
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">Quantity</label>
        <input type="number" min="1" required value={quantity} onChange={e => setQuantity(parseInt(e.target.value))} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
      </div>
      <Button type="submit" className="w-full">Add Order to Booking</Button>
    </form>
  );
}