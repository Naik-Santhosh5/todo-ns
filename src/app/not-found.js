import Link from "next/link";

export default function NotFound() {
  return (
    <main className="placeholder-shell">
      <section className="placeholder-card">
        <span className="placeholder-tag">404 · Page not found</span>
        <h1>We can’t find that page.</h1>
        <p>The link may be old, or the page may have moved.</p>
        <Link className="button" href="/">Go to Todo NS <span aria-hidden="true">→</span></Link>
      </section>
    </main>
  );
}
