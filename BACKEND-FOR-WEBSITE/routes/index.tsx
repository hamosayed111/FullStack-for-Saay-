import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Coffee, Wifi, Volume2, Snowflake, Clock, ArrowRight } from "lucide-react";
import { services, photos, carouselPhotos } from "@/content/saay";
import { CtaLink, CtaAnchor } from "@/components/saay/Cta";
import { Wave, WaveRule } from "@/components/saay/Wave";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SAAY — Not Only a Coworking Space" },
      {
        name: "description",
        content:
          "SAAY is a calm, well-made place to work, meet and take a break. Meeting rooms, shared desks, good coffee — book your space today.",
      },
      { property: "og:title", content: "SAAY — Not Only a Coworking Space" },
      {
        property: "og:description",
        content: "A better place to work, meet, focus and connect. Book a space at SAAY.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const experienceItems = [
  { icon: Volume2, title: "Sound that lets you think", text: "Quiet zones for deep work, softer corners for talking." },
  { icon: Wifi, title: "Connection that holds", text: "Fast internet, plenty of sockets, screens in the meeting rooms." },
  { icon: Clock, title: "Come as you need", text: "A morning, a full day or every week — the space adapts to you." },
  { icon: Coffee, title: "Breaks that count", text: "Coffee corner, cold drinks and somewhere to actually sit down." },
];

function Home() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % carouselPhotos.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-pine text-primary-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-14 pb-24 lg:grid-cols-[1.05fr_0.95fr] lg:pt-20">
          <div className="rise">
            <p className="eyebrow text-leaf-soft">Not only a coworking space</p>
            <h1 className="mt-4 text-[2.6rem] leading-[1.03] sm:text-6xl">
              A place that keeps up
              <span className="block text-leaf-soft">with the way you work.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-primary-foreground/80">
              Desks to focus at, rooms to meet in, coffee worth walking to. SAAY is built
              for real working days — not for photographs of them.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <CtaLink to="/booking" variant="leaf">
                Book a Space
              </CtaLink>
              <CtaAnchor
                href="#services"
                variant="outline"
                className="border-primary-foreground/35 text-primary-foreground hover:bg-primary-foreground/10"
              >
                Explore SAAY
              </CtaAnchor>
            </div>
          </div>

          <div className="relative aspect-[4/3] w-full sm:aspect-[4/3]">
            <div className="relative h-full w-full overflow-hidden rounded-[2.5rem] rounded-tr-[6rem]">
              {carouselPhotos.map((photo, index) => (
                <img
                  key={index}
                  src={photo.src}
                  alt={photo.alt}
                  data-noimageoptimize="true"
                  data-no-optimization="true"
                  decoding="sync"
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${
                    index === currentImageIndex ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
        <Wave fill="var(--cream)" variant={1} className="-mb-px" />
      </section>

      {/* INTRO STRIP */}
      <section className="mx-auto max-w-6xl px-5 pt-10 pb-4">
        <div className="grid gap-8 sm:grid-cols-[auto_1fr] sm:items-start">
          <WaveRule className="text-leaf" />
          <p className="max-w-2xl font-display text-xl leading-relaxed text-primary sm:text-2xl">
            SAAY is a physical place, in a real neighbourhood, with a door you walk
            through. We look after the details so your day is about the work.
          </p>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 lg:py-28">

        {/* Section header — editorial, left-weighted */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-14">
          <div>
            <p className="eyebrow text-leaf" style={{ letterSpacing: "0.22em" }}>The spaces</p>
            <h2
              className="mt-4 font-display font-normal text-pine leading-[1.05]"
              style={{ fontSize: "clamp(2rem, 4.5vw, 3.2rem)", letterSpacing: "-0.02em" }}
            >
              A room for every<br />
              <em className="italic text-pine/70 font-normal">kind of day.</em>
            </h2>
          </div>
          {/* Decorative leaf-line rule */}
          <div className="hidden sm:flex flex-col items-end gap-3">
            <div className="w-16 h-px bg-leaf/60" />
            <div className="w-10 h-px bg-leaf/30" />
            <Link
              to="/booking"
              className="mt-2 flex items-center gap-1.5 text-xs font-medium tracking-widest uppercase text-pine/70 hover:text-pine transition-colors duration-300"
            >
              All spaces <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Staggered 2×2 editorial grid */}
        <div className="grid grid-cols-2 gap-x-5 gap-y-0 sm:gap-x-8 lg:max-w-5xl lg:mx-auto">
          {services.map((s, i) => {
            // Alternate vertical offset — top row cards stagger, bottom row mirror
            const isOffset = i % 2 === 1;
            return (
              <article
                key={s.id}
                className={`group relative flex flex-col ${isOffset ? "mt-10 sm:mt-16" : ""}`}
                style={{ marginBottom: isOffset ? "0" : "2.5rem" }}
              >

                {/* Photo tile — tall, rounded, warm */}
                <div
                  className="relative overflow-hidden rounded-[1.75rem] sm:rounded-[2.5rem] w-full border border-border/50 transition-all duration-700 ease-out group-hover:-translate-y-2 group-hover:shadow-[0_20px_50px_-15px_rgba(42,78,60,0.16)]"
                  style={{ aspectRatio: "4/3" }}
                >
                  <img
                    src={s.photo.src}
                    alt={s.photo.alt}
                    data-noimageoptimize="true"
                    data-no-optimization="true"
                    decoding="sync"
                    className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
                  />
                  {/* Gradient scrim — always visible at bottom */}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(to top, oklch(0.28 0.045 168 / 0.7) 0%, transparent 55%)",
                    }}
                  />

                  {/* Capacity badge — top right */}
                  <span className="absolute top-4 right-4 rounded-full bg-card/80 backdrop-blur-sm px-3 py-1 text-[10px] font-medium tracking-widest uppercase text-pine border border-border/40">
                    {s.capacity}
                  </span>

                  {/* Hover CTA that slides up from the scrim */}
                  <div className="absolute inset-x-0 bottom-0 px-6 pb-6 translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 ease-out">
                    <CtaLink
                      to="/booking"
                      search={{ service: s.id }}
                      variant="leaf"
                      className="w-full justify-center text-sm shadow-lg"
                    >
                      Grab a seat
                    </CtaLink>
                  </div>
                </div>

                {/* Text block — sits below the photo, open-air style */}
                <div className="mt-5 px-1">
                  <h3
                    className="font-display font-normal text-pine leading-snug"
                    style={{ fontSize: "clamp(1.1rem, 2.2vw, 1.35rem)" }}
                  >
                    {s.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/75 line-clamp-3">
                    {s.description}
                  </p>
                  <p className="mt-3 font-display text-base font-medium text-pine/80">{s.price}</p>
                  <p className="text-[11px] tracking-wide text-pine/55 uppercase">{s.priceNote}</p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Mobile "all spaces" link */}
        <div className="mt-12 flex justify-center sm:hidden">
          <Link
            to="/booking"
            className="flex items-center gap-2 text-sm text-pine/80 underline-offset-4 hover:text-pine hover:underline transition-colors duration-300"
          >
            See all spaces <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section className="relative">
        <Wave fill="var(--pine)" variant={3} className="-mb-px" />
        <div className="bg-pine text-primary-foreground">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div className="grid grid-cols-1 gap-8">
              <div className="overflow-hidden rounded-[2rem] rounded-bl-[4rem] aspect-video w-full">
                <img
                  src={photos.experienceWide.src}
                  alt={photos.experienceWide.alt}
                  data-noimageoptimize="true"
                  data-no-optimization="true"
                  decoding="sync"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-[2rem] rounded-tr-[4rem] aspect-video w-full">
                <img
                  src={photos.experienceLounge.src}
                  alt={photos.experienceLounge.alt}
                  data-noimageoptimize="true"
                  data-no-optimization="true"
                  decoding="sync"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <div>
              <p className="eyebrow text-leaf-soft">The SAAY experience</p>
              <h2 className="mt-3 text-3xl sm:text-4xl">More than a desk to rent</h2>
              <p className="mt-4 max-w-md text-primary-foreground/80">
                People stay at SAAY because the small things are handled: the light, the
                chairs, the temperature, the noise, the coffee. That's what makes a day
                here feel easy.
              </p>
              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                {experienceItems.map((item) => (
                  <div key={item.title}>
                    <item.icon className="h-5 w-5 text-leaf" />
                    <h3 className="mt-3 text-base font-medium">{item.title}</h3>
                    <p className="mt-1 text-sm text-primary-foreground/70">{item.text}</p>
                  </div>
                ))}
              </div>
              <CtaLink to="/booking" variant="leaf" className="mt-8">
                Find Your Space
              </CtaLink>
            </div>
          </div>
        </div>
        <Wave fill="var(--cream)" variant={2} className="-mb-px" />
      </section>

      {/* COFFEE CORNER */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow text-muted-foreground">Coffee corner &amp; fridge</p>
            <h2 className="mt-3 text-3xl leading-tight sm:text-[2.75rem]">
              Good work starts with good coffee.
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
              There's a coffee corner by the window — help yourself between calls, or
              take five minutes and actually stop. The fridge is stocked with cold drinks
              and something to snack on when lunch runs late.
            </p>
            <ul className="mt-6 flex flex-wrap gap-3 text-sm">
              {[
                { icon: Coffee, label: "Coffee &amp; tea all day" },
                { icon: Snowflake, label: "Cold drinks in the fridge" },
              ].map((chip) => (
                <li
                  key={chip.label}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-muted-foreground"
                >
                  <chip.icon className="h-4 w-4 text-primary" />
                  {chip.label.replace("&amp;", "&")}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-1 gap-8">
            <div className="overflow-hidden rounded-[2rem] rounded-tl-[5rem] aspect-video w-full">
              <img
                src={photos.coffee.src}
                alt={photos.coffee.alt}
                data-noimageoptimize="true"
                data-no-optimization="true"
                decoding="sync"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-[2rem] rounded-br-[4rem] aspect-video w-full">
              <img
                src={photos.fridge.src}
                alt={photos.fridge.alt}
                data-noimageoptimize="true"
                data-no-optimization="true"
                decoding="sync"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative">
        <Wave fill="var(--oat)" variant={1} className="-mb-px" />
        <div className="bg-oat">
          <div className="mx-auto max-w-3xl px-5 py-16 text-center">
            <WaveRule className="mx-auto text-leaf" />
            <h2 className="mt-5 text-3xl sm:text-[2.75rem]">Ready to work at SAAY?</h2>
            <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
              Pick a room and a time — or come as a member and skip the booking
              altogether.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <CtaLink to="/booking">Book a Space</CtaLink>
              <CtaLink to="/about" variant="outline">
                About SAAY
              </CtaLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
