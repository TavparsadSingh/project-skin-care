"use client";

import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-dvh items-center bg-background">
      <div className="mx-auto w-full max-w-xl px-4 py-24 text-center text-foreground">
        <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
          Error
        </p>
        <h1 className="mt-4 text-3xl tracking-tight sm:text-4xl">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The page could not be rendered. Try again, or return to the homepage.
        </p>
        {error.digest ? (
          <p className="mt-2 text-xs text-muted-foreground">
            Reference: {error.digest}
          </p>
        ) : null}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-9 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Go to homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
