import { Container } from "@/components/ui/container";
import { site } from "@/config/site";

// Evaluated once when the module loads, not during a prerender read.
const currentYear = new Date().getFullYear();

export function SiteFooter() {
  const year = currentYear;

  return (
    <footer className="border-t border-border bg-cream">
      <Container className="flex flex-col gap-6 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-sm">
          <p className="font-heading text-lg">{site.name}</p>
          <p className="mt-2 text-sm text-muted-foreground">{site.description}</p>
        </div>

        <div className="text-sm text-muted-foreground">
          <a
            href={`mailto:${site.email}`}
            className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            {site.email}
          </a>
          <p className="mt-2">
            © {year} {site.name}. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}
