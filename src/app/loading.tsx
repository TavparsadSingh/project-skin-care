import { Container } from "@/components/ui/container";

export default function Loading() {
  return (
    <Container className="py-16" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading page</span>
      <div className="animate-pulse space-y-4">
        <div className="h-48 rounded-lg bg-muted md:h-64" />
        <div className="h-4 w-48 rounded bg-muted" />
        <div className="h-4 w-72 rounded bg-muted" />
      </div>
    </Container>
  );
}
