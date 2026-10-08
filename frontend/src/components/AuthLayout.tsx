import type { ReactNode } from "react";
import Icon from "./Icon";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <main className="auth-layout">
    <section className="auth-story"><a className="brand" href="/login"><span className="brand-mark"><Icon name="check" /></span>Issue Tracker</a>
      <div><span className="eyebrow">A little clarity. A lot of progress.</span><h1>Great work starts<br />with a clear next step.</h1><p>Bring your projects, people, and priorities together. Give every issue a place to move forward.</p>
        <div className="workflow-preview" aria-hidden="true"><div><span className="status-dot open" />Plan the next release<span className="badge">Open</span></div><div><span className="status-dot in_progress" />Build something better<span className="badge in_progress">In progress</span></div><div><span className="status-dot resolved" />Celebrate the small wins<span className="badge resolved">Resolved</span></div></div>
      </div><small>Less chasing updates. More making progress.</small>
    </section><section className="auth-form-area"><div className="auth-card">{children}</div></section>
  </main>;
}
