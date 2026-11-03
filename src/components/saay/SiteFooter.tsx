import { Link } from "@tanstack/react-router";
import logo from "@/assets/saay/saay-logo.jpg";
import { contact } from "@/content/saay";
import { Wave, WaveRule } from "./Wave";

export function SiteFooter() {
  return (
    <footer className="relative">
      <Wave fill="var(--pine)" variant={2} className="-mb-px" />
      <div className="bg-pine text-primary-foreground">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex items-center shrink-0">
                <img src={logo} alt="SAAY" data-noimageoptimize="true" data-no-optimization="true" decoding="sync" className="h-12 w-12 rounded-full object-cover" />
              </span>
              <span className="font-display text-2xl font-semibold">SAAY</span>
            </div>
            <WaveRule className="mt-5 text-leaf" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-primary-foreground/80">
              {contact.description}
            </p>
          </div>

          <div>
            <h3 className="eyebrow text-leaf-soft">Navigate</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {[
                { to: "/", label: "Home" },
                { to: "/booking", label: "Booking" },
                { to: "/about", label: "About" },
              ].map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="text-primary-foreground/80 underline-offset-4 transition-colors hover:text-leaf-soft hover:underline"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="eyebrow text-leaf-soft">Visit &amp; contact</h3>
            <ul className="mt-4 space-y-2 text-sm text-primary-foreground/80">
              <li>{contact.address}</li>
              <li>
                <a href="tel:01108362364" className="hover:text-leaf-soft transition-colors">{contact.phone}</a>
              </li>
              <li>
                <a href="mailto:saaywith3bqarino@gmail.com" className="hover:text-leaf-soft transition-colors break-all">{contact.email}</a>
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <a
                href="https://www.instagram.com/saay.space"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-foreground/70 underline-offset-4 transition-colors hover:text-leaf-soft hover:underline"
              >
                Instagram
              </a>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl border-t border-primary-foreground/15 px-5 py-6 text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} SAAY — {contact.tagline}
        </div>
      </div>
    </footer>
  );
}
