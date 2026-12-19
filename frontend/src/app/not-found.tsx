import Link from "next/link";
import "./globals.css";

// Fallback for URLs outside any locale segment (e.g. files that do not exist).
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <main className="mx-auto max-w-xl px-4 py-24 text-center">
          <p className="kicker">404</p>
          <h1 className="t-title mt-1">Page not found</h1>
          <p className="mt-3 text-muted">The page you are looking for has drifted downstream.</p>
          <Link href="/en" className="btn mt-6">
            Back home
          </Link>
        </main>
      </body>
    </html>
  );
}
