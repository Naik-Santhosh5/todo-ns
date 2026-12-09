import Link from "next/link";

export function AuthFrame({ eyebrow = "Your space, in focus", title, description, children }) {
  return (
    <main className="auth-shell">
      <div className="auth-glow auth-glow-one" aria-hidden="true" />
      <div className="auth-glow auth-glow-two" aria-hidden="true" />
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="brand" href="/" aria-label="Todo NS home">
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
          <span>todo<span className="brand-ns"> NS</span></span>
        </Link>
        <p className="auth-eyebrow">{eyebrow}</p>
        <h1 id="auth-title">{title}</h1>
        {description ? <p className="auth-description">{description}</p> : null}
        <div className="auth-content">{children}</div>
      </section>
      <p className="auth-footnote">A calmer place for what matters.</p>
    </main>
  );
}

export function FieldError({ id, children }) {
  return children ? <p className="field-error" id={id}>{children}</p> : null;
}

export function FormNotice({ children, kind = "error" }) {
  return children ? <p className={`form-notice form-notice-${kind}`} role={kind === "error" ? "alert" : "status"}>{children}</p> : null;
}

