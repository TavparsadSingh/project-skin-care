import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center bg-background">
      <Container className="max-w-xl py-24 text-center">
        <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
          Error 404
        </p>
        <h1 className="mt-4 text-3xl tracking-tight sm:text-4xl">
          This page does not exist
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The address may be wrong, or the page may have moved.
        </p>
        <Button asChild className="mt-8">
          <Link href="/">Return to the homepage</Link>
        </Button>
      </Container>
    </main>
  );
}
