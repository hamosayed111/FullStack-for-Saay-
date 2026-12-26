import { createFileRoute } from "@tanstack/react-router";
import { Check, Coffee, KeyRound, CalendarCheck, Users } from "lucide-react";
import { plans, photos } from "@/content/saay";
import { CtaLink } from "@/components/saay/Cta";
import { Wave, WaveRule } from "@/components/saay/Wave";

export const Route = createFileRoute("/offices")({
  head: () => ({
    meta: [
      { title: "SAAY Offices — Monthly Access to the Space" },
      {
        name: "description",
        content:
          "Rent a SAAY office for regular access to the shared space, rates on meeting rooms and the coffee corner included.",
      },
      { property: "og:title", content: "SAAY Offices" },
      {
        property: "og:description",
        content: "Monthly access to a place that already knows how you work.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OfficesPage,
});

const benefits = [
  {
    icon: KeyRound,
    title: "A seat that's always there",
    text: "Walk in, sit down, start. No booking, no negotiating for a table.",
  },
  {
    icon: CalendarCheck,
    title: "Meeting rooms at member rates",
    text: "Book the small or large room whenever a conversation needs a door.",
  },
  {
    icon: Coffee,
    title: "Coffee corner included",
    text: "Coffee through the day, and the fridge is a few steps away.",
  },
  {
    icon: Users,
    title: "People you'll see again",
    text: "Regulars, familiar faces, and the occasional useful introduction.",
  },
];

function OfficesPage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-pine text-primary-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-16 pb-24 lg:grid-cols-2 lg:pt-20">
          <div>
            <p className="eyebrow text-leaf-soft">Offices</p>
            <h1 className="mt-3 text-4xl leading-[1.05] sm:text-5xl">
              For the people who work here every week.
            </h1>
            <p className="mt-5 max-w-md text-primary-foreground/80">
              A SAAY membership turns the space into your working routine — same seat,
              same coffee, fewer decisions before 10am.
            </p>
            <WaveRule className="mt-6 text-leaf" />
          </div>
          <div className="overflow-hidden rounded-[2.5rem] aspect-video w-full">
            <img
              src={photos.membership.src}
              alt={photos.membership.alt}
              data-noimageoptimize="true"
              data-no-optimization="true"
              decoding="sync"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
        <Wave fill="var(--cream)" variant={1} className="-mb-px" />
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="max-w-xl">
          <h2 className="text-3xl sm:text-4xl">Office plans</h2>
          <p className="mt-3 text-muted-foreground">
            The structure below is a working draft — final package names, inclusions and
            prices will be confirmed by SAAY.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`flex flex-col rounded-[2rem] border p-7 transition-all duration-300 hover:-translate-y-1 ${
                plan.featured
                  ? "border-primary/30 bg-pine text-primary-foreground shadow-[0_24px_50px_-34px_var(--pine-deep)]"
                  : "border-border bg-card"
              }`}
            >
              {plan.featured && (
                <span className="mb-4 w-fit rounded-full bg-leaf px-3 py-1 text-[11px] font-medium text-accent-foreground">
                  Most common
                </span>
              )}
              <h3 className="text-2xl">{plan.name}</h3>
              <p
                className={`mt-2 text-sm ${plan.featured ? "text-primary-foreground/75" : "text-muted-foreground"}`}
              >
                {plan.tagline}
              </p>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-4xl font-semibold">{plan.price}</span>
                <span
                  className={`text-sm ${plan.featured ? "text-primary-foreground/70" : "text-muted-foreground"}`}
                >
                  {plan.period}
                </span>
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <Check
                      className={`mt-0.5 h-4 w-4 shrink-0 ${plan.featured ? "text-leaf" : "text-primary"}`}
                    />
                    <span className={plan.featured ? "text-primary-foreground/85" : ""}>
                      {f}
                    </span>
                  </li>
                ))}
              </ul>
              <CtaLink
                to="/booking"
                variant={plan.featured ? "leaf" : "outline"}
                className="mt-8 w-full"
              >
                Rent an Office
              </CtaLink>
            </div>
          ))}
        </div>
      </section>

      <section className="relative bg-oat">
        <Wave fill="var(--oat)" variant={3} flip className="-mt-px -mb-px" />
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl sm:text-4xl">What comes with an office</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((b) => (
              <div key={b.title}>
                <b.icon className="h-6 w-6 text-primary" />
                <h3 className="mt-4 text-lg">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
        <Wave fill="var(--cream)" variant={2} className="-mb-px" />
      </section>

      <section className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h2 className="text-3xl sm:text-4xl">Not sure which one fits?</h2>
        <p className="mt-4 text-muted-foreground">
          Book a day in the shared space first. Try the desk, the coffee and the noise
          level — then decide.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <CtaLink to="/booking">Book a Space</CtaLink>
          <CtaLink to="/" variant="outline">
            Explore SAAY
          </CtaLink>
        </div>
      </section>
    </div>
  );
}
