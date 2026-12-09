import Link from "next/link";

const previewTasks = [
  { title: "Review the week ahead", detail: "Today · Personal", done: false },
  { title: "Send project update", detail: "Today · Work", done: false },
  { title: "Pick up groceries", detail: "Tomorrow · Home", done: true },
];

export default function Home() {
  return (
    <main className="landing-shell">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />

      <header className="topbar">
        <Link className="brand" href="/" aria-label="Todo NS home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>todo<span className="brand-ns"> NS</span></span>
        </Link>
        <nav className="topnav" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <Link href="/login">Log in</Link>
          <Link className="button button-small" href="/signup">Get started <span aria-hidden="true">↗</span></Link>
        </nav>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" /> A calmer way to get things done</div>
          <h1 id="hero-title">Make room for<br /><span>what matters.</span></h1>
          <p className="hero-description">
            Your plans, priorities, and little wins — all in one thoughtful place.
            Start with what’s next, and let the rest feel lighter.
          </p>
          <div className="hero-actions">
            <Link className="button" href="/signup">Create your free account <span aria-hidden="true">↗</span></Link>
            <Link className="text-link" href="/login">I already have an account <span aria-hidden="true">→</span></Link>
          </div>
          <div className="hero-note"><span aria-hidden="true">✳</span> Personal by design. Focused on you.</div>
        </div>

        <div className="preview-wrap" role="img" aria-label="Illustrative Todo NS workspace preview using sample tasks and metrics, not account data">
          <div className="preview-orbit orbit-one" aria-hidden="true" />
          <div className="preview-orbit orbit-two" aria-hidden="true" />
          <div className="preview-card">
            <div className="preview-topline">
              <div className="preview-brand"><span className="mini-mark">✳</span><span>Good morning</span></div>
              <span className="date-pill">SAMPLE DAY</span>
            </div>
            <div className="preview-heading">
              <div><p className="preview-kicker">YOUR SPACE</p><h2>A little progress<br />goes a long way.</h2></div>
              <div className="progress-ring" aria-label="Illustrative weekly progress: 68 percent"><span>68<small>%</small></span></div>
            </div>
            <div className="preview-stats">
              <div><span className="stat-label">UP NEXT</span><strong>4</strong><span className="stat-caption">tasks today</span></div>
              <div className="stat-divider" />
              <div><span className="stat-label">THIS WEEK</span><strong>12</strong><span className="stat-caption">small wins</span></div>
              <div className="sparkline" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /></div>
            </div>
            <div className="preview-list-head"><span>Coming up</span><span className="muted-label">VIEW ALL&nbsp; ↗</span></div>
            <ul className="preview-tasks">
              {previewTasks.map((task) => (
                <li className="preview-task" key={task.title}>
                  <span className={`task-check${task.done ? " is-done" : ""}`} aria-hidden="true">{task.done ? "✓" : ""}</span>
                  <span className={`task-copy${task.done ? " is-done" : ""}`}><strong>{task.title}</strong><small>{task.detail}</small></span>
                  <span className="task-more" aria-hidden="true">···</span>
                </li>
              ))}
            </ul>
            <div className="preview-footer"><span className="footer-glow" />A steady pace is still progress.</div>
          </div>
          <div className="floating-chip chip-left"><span className="chip-icon">✦</span><span><small>FOCUS TIME</small><strong>One thing at a time</strong></span></div>
          <div className="floating-chip chip-right"><span className="chip-icon chip-check">✓</span><span><small>JUST COMPLETED</small><strong>That’s a win.</strong></span></div>
        </div>
      </section>

      <section className="value-strip" id="how-it-works" aria-label="Todo NS features">
        <div><span className="value-icon">⌁</span><span><strong>Catch every thought</strong><small>Get it out of your head and into your day.</small></span></div>
        <div><span className="value-icon">◷</span><span><strong>Find your focus</strong><small>Clear priorities make the next step easier.</small></span></div>
        <div><span className="value-icon">↗</span><span><strong>Notice your progress</strong><small>Every finished task is a little momentum.</small></span></div>
      </section>

      <footer className="landing-footer"><span>© 2026 Todo NS</span><span>Made for your everyday.</span></footer>
    </main>
  );
}

