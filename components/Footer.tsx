import Link from "next/link";

const footerLinks = [
  { href: "/turfs", label: "Browse turfs" },
  { href: "/register?role=OWNER", label: "For turf owners" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="font-heading text-sm font-bold text-foreground">
            TurfBook
          </p>
          <p className="mt-1 text-sm text-foreground-muted">
            © 2026 TurfBook Bangladesh. All prices in BDT (৳).
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6"
        >
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-foreground-secondary transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
