"use client";

export default function GlobalError({ reset }) {
  return (
    <main className="placeholder-shell">
      <section className="placeholder-card" role="alert">
        <span className="error-mark" aria-hidden="true">!</span>
        <h1>That didn’t load.</h1>
        <p>Something went wrong while opening this page. You can try again.</p>
        <button className="button" onClick={() => reset()} type="button">Try again <span aria-hidden="true">↻</span></button>
      </section>
    </main>
  );
}
