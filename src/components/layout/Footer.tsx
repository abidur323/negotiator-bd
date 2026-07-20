import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

const footerLinks = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/support", label: "Support" },
  { href: "/team", label: "Our Team" },
];

export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white dark:border-border-dark dark:bg-gray-900">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-6 py-8">
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {footerLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="text-sm text-muted transition hover:text-primary"
            >
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/">
          <Logo size="sm" />
        </Link>
        <p className="text-xs text-muted">&copy; 2026 Negotiator BD</p>
      </div>
    </footer>
  );
}
