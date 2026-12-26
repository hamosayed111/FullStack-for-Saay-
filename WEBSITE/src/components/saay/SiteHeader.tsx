import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, User as UserIcon, LogOut } from "lucide-react";
import logo from "@/assets/saay/saay-logo.jpg";
import { CtaLink } from "./Cta";
import { useAuth } from "@/contexts/AuthContext";
import { AuthModal } from "./AuthModal";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

const nav = [
  { to: "/", label: "Home" },
  { to: "/booking", label: "Booking" },
  { to: "/about", label: "About" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { user, refreshUser } = useAuth();


  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      await refreshUser();
      toast("Signed out successfully");
    } catch (error) {
      toast("Error signing out");
    }
  };

  const userDisplayName = user?.name || user?.email;

  const userInitials = user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase();

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3 sm:flex sm:justify-between">
        <Link to="/" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)}>
          <span className="flex items-center shrink-0">
            <img src={logo} alt="SAAY" data-noimageoptimize="true" data-no-optimization="true" decoding="sync" className="h-10 w-10 rounded-full object-cover" />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display text-lg leading-none font-semibold text-primary">
              SAAY
            </span>
            <span className="block truncate text-[11px] text-muted-foreground">
              Not only a coworking space
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 sm:flex">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="text-sm text-foreground/75 transition-colors hover:text-primary data-[status=active]:font-medium data-[status=active]:text-primary"
            >
              {item.label}
            </Link>
          ))}
          <div className="flex items-center gap-3 ml-2 border-l border-border/60 pl-6">
            {!user ? (
              <Button
                variant="ghost"
                className="text-sm font-medium text-foreground/75 hover:text-primary"
                onClick={() => setAuthModalOpen(true)}
              >
                Sign In
              </Button>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {userInitials}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{userDisplayName}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <CtaLink to="/booking" variant="solid" className="px-5 py-2.5">
              Book a Space
            </CtaLink>
          </div>
        </nav>

        <div className="flex items-center gap-2 sm:hidden">
          {!user ? (
            <Button
              variant="ghost"
              size="sm"
              className="px-2"
              onClick={() => setAuthModalOpen(true)}
            >
              <UserIcon className="h-5 w-5 text-primary" />
            </Button>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{userDisplayName}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <button
            className="rounded-full border border-border p-2 text-primary"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border/60 bg-background px-5 pb-5 sm:hidden">
          <nav className="flex flex-col gap-1 pt-2">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-xl px-2 py-3 text-base text-foreground/80 data-[status=active]:text-primary"
              >
                {item.label}
              </Link>
            ))}
            {!user && (
              <button
                onClick={() => {
                  setOpen(false);
                  setAuthModalOpen(true);
                }}
                className="rounded-xl px-2 py-3 text-left text-base text-foreground/80 hover:text-primary"
              >
                Sign In
              </button>
            )}
            <CtaLink to="/booking" className="mt-2 w-full" onClick={() => setOpen(false)}>
              Book a Space
            </CtaLink>
          </nav>
        </div>
      )}

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </header>
  );
}
