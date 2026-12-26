import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone, Mail, Instagram } from "lucide-react";
import { photos, contact } from "@/content/saay";
import { CtaLink } from "@/components/saay/Cta";
import { Wave, WaveRule } from "@/components/saay/Wave";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About SAAY — A Calm Place to Work in Cairo" },
      { name: "description", content: "SAAY is a thoughtfully designed coworking space in Cairo's Ramses district." },
      { property: "og:title", content: "About SAAY" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const values = [
  { title: "Made for real working days", text: "Not for photoshoots. Not for Instagram. SAAY is a place where people actually get things done — quietly, comfortably, without interruption." },
  { title: "The details are handled", text: "Good light, the right chair, fast internet, coffee that's actually good. The small things that make a long day feel easy." },
  { title: "A neighbourhood, not just a building", text: "We're in the heart of Cairo, accessible and rooted. The kind of place you can walk to, know well, and keep coming back to." },
  { title: "For people, not just productivity", text: "A coworking space is a place you spend your day in. We think that matters. SAAY is designed to feel human." },
];

function AboutPage() {
  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-pine text-primary-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-16 pb-24 lg:grid-cols-2 lg:pt-20">
          <div>
            <p className="eyebrow text-leaf-soft">About SAAY</p>
            <h1 className="mt-3 font-display font-normal text-4xl leading-[1.05] sm:text-5xl">
              A place that takes
              <span className="block italic text-leaf-soft font-normal">the work seriously.</span>
            </h1>
            <p className="mt-5 max-w-md text-primary-foreground/80 leading-relaxed">
              SAAY started with a simple belief: that where you work shapes how you work. So we built
              something we'd actually want to spend the day in.
            </p>
            <WaveRule className="mt-6 text-leaf" />
          </div>
          <div className="overflow-hidden rounded-[2.5rem] rounded-tr-[5rem] aspect-video w-full">
            <img src={photos.experienceWide.src} alt={photos.experienceWide.alt} data-noimageoptimize="true" data-no-optimization="true" decoding="sync" className="h-full w-full object-cover" />
          </div>
        </div>
        <Wave fill="var(--cream)" variant={1} className="-mb-px" />
      </section>

      {/* VALUES */}
      <section className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
        <div className="max-w-xl">
          <p className="eyebrow text-leaf" style={{ letterSpacing: "0.22em" }}>What we believe</p>
          <h2 className="mt-4 font-display font-normal text-pine leading-[1.05]" style={{ fontSize: "clamp(1.9rem, 3.5vw, 2.8rem)" }}>
            Not only a coworking space.
          </h2>
          <p className="mt-4 text-foreground/75 leading-relaxed">
            The name says it. SAAY is more than desks and Wi-Fi. It's a considered environment — one
            where the coffee is good, the noise level is right, and someone has thought carefully
            about the chair you sit in.
          </p>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.title} className="flex flex-col rounded-[1.5rem] border border-border/60 bg-card p-7 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_12px_30px_-10px_rgba(42,78,60,0.10)]">
              <div className="h-1 w-8 rounded-full bg-leaf mb-5" />
              <h3 className="font-display font-normal text-pine text-lg leading-snug">{v.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-foreground/70">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PHOTO INTERLUDE */}
      <section className="relative">
        <Wave fill="var(--oat)" variant={3} flip className="-mt-px -mb-px" />
        <div className="bg-oat">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
              <div className="grid grid-cols-2 gap-4">
                <div className="overflow-hidden rounded-[1.75rem] rounded-tl-[3rem] aspect-square">
                  <img src={photos.silentRoom.src} alt={photos.silentRoom.alt} data-noimageoptimize="true" data-no-optimization="true" decoding="sync" className="h-full w-full object-cover" />
                </div>
                <div className="overflow-hidden rounded-[1.75rem] rounded-br-[3rem] aspect-square mt-8">
                  <img src={photos.shared.src} alt={photos.shared.alt} data-noimageoptimize="true" data-no-optimization="true" decoding="sync" className="h-full w-full object-cover" />
                </div>
              </div>
              <div className="lg:pl-6">
                <p className="eyebrow text-pine/70" style={{ letterSpacing: "0.2em" }}>The space</p>
                <h2 className="mt-4 font-display font-normal text-pine leading-tight" style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)" }}>
                  Designed around the people who use it.
                </h2>
                <p className="mt-4 text-foreground/75 leading-relaxed">
                  Every corner of SAAY was chosen with care — the rooms, the lighting, the materials.
                  It's a place built to last and to feel good every day you come back to it.
                </p>
                <CtaLink to="/booking" variant="solid" className="mt-8">Book a space</CtaLink>
              </div>
            </div>
          </div>
        </div>
        <Wave fill="var(--cream)" variant={2} className="-mb-px" />
      </section>

      {/* FIND US */}
      <section className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:items-start">
          <div>
            <p className="eyebrow text-leaf" style={{ letterSpacing: "0.22em" }}>Find us</p>
            <h2 className="mt-4 font-display font-normal text-pine leading-tight" style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)" }}>
              Come and see for yourself.
            </h2>
            <p className="mt-4 text-foreground/75 leading-relaxed max-w-sm">
              We're in Ramses, Al Abbaseyah, Cairo — easy to get to and easy to settle into.
              Drop by, or reach out first.
            </p>
            <ul className="mt-10 space-y-5">
              <li className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-oat border border-border/60">
                  <MapPin className="h-4 w-4 text-pine" />
                </span>
                <div>
                  <p className="text-xs eyebrow text-pine/60 mb-1">Address</p>
                  <p className="text-sm leading-relaxed text-foreground/80">409 ش رمسيس العباسية<br />Cairo, Egypt</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-oat border border-border/60">
                  <Phone className="h-4 w-4 text-pine" />
                </span>
                <div>
                  <p className="text-xs eyebrow text-pine/60 mb-1">Phone</p>
                  <a href="tel:01108362364" className="text-sm text-foreground/80 hover:text-pine transition-colors underline-offset-4 hover:underline">011 0836 2364</a>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-oat border border-border/60">
                  <Mail className="h-4 w-4 text-pine" />
                </span>
                <div>
                  <p className="text-xs eyebrow text-pine/60 mb-1">Email</p>
                  <a href="mailto:saaywith3bqarino@gmail.com" className="text-sm text-foreground/80 hover:text-pine transition-colors underline-offset-4 hover:underline break-all">saaywith3bqarino@gmail.com</a>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-oat border border-border/60">
                  <Instagram className="h-4 w-4 text-pine" />
                </span>
                <div>
                  <p className="text-xs eyebrow text-pine/60 mb-1">Instagram</p>
                  <a href="https://www.instagram.com/saay.space" target="_blank" rel="noopener noreferrer" className="text-sm text-foreground/80 hover:text-pine transition-colors underline-offset-4 hover:underline">@saay.space</a>
                </div>
              </li>
            </ul>
          </div>

          {/* Google Maps */}
          <div className="overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] border border-border/50 shadow-[0_8px_30px_-10px_rgba(42,78,60,0.12)] w-full" style={{ aspectRatio: "4/3" }}>
            <iframe
              title="SAAY location map"
              width="100%"
              height="100%"
              style={{ border: 0, display: "block" }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              src="https://maps.google.com/maps?q=30.073835989803616,31.280955794270163&hl=en&z=16&output=embed"
            />
          </div>
        </div>
      </section>

      {/* MEET THE TEAM */}
      <section className="relative">
        <Wave fill="var(--oat)" variant={1} className="-mb-px" />
        <div className="bg-oat">
          <div className="mx-auto max-w-5xl px-5 py-10 sm:py-12 flex flex-col items-center">
            <h2 className="text-3xl sm:text-4xl font-display text-center mb-8 sm:mb-12 text-pine">Meet the Team of Saay</h2>
            
            <div className="flex flex-col items-center gap-8 sm:gap-10 w-full">
              {/* Owner */}
              <div className="flex flex-col items-center group cursor-pointer">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-card border-4 border-leaf/30 transition-all duration-500 ease-out group-hover:scale-105 group-hover:shadow-[0_15px_30px_-5px_rgba(42,78,60,0.15)] group-hover:border-leaf flex items-center justify-center overflow-hidden">
                  <span className="text-3xl text-pine/30 font-display">O</span>
                </div>
                <h3 className="mt-4 text-lg sm:text-xl font-medium tracking-wide text-pine">Owner Name</h3>
                <p className="text-[10px] sm:text-xs text-foreground/70 tracking-[0.2em] uppercase mt-1">Owner</p>
              </div>

              {/* Front Desk */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 w-full justify-items-center">
                {[1, 2, 3, 4].map((num) => (
                  <div key={num} className="flex flex-col items-center group cursor-pointer text-center">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-card border-2 border-pine/10 transition-all duration-500 ease-out group-hover:scale-110 group-hover:shadow-[0_10px_20px_-5px_rgba(42,78,60,0.15)] group-hover:border-leaf/70 flex items-center justify-center overflow-hidden">
                       <span className="text-xl text-pine/20 font-display">FD</span>
                    </div>
                    <h3 className="mt-3 text-base font-medium whitespace-nowrap text-pine">Member {num}</h3>
                    <p className="text-[9px] sm:text-[10px] text-foreground/60 tracking-[0.15em] uppercase mt-1">Front Desk</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
