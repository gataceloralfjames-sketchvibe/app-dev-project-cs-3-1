"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const USER_STORAGE_KEY = "taskmate.user";

export default function LandingPage() {
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setAuthenticated(Boolean(window.localStorage.getItem(USER_STORAGE_KEY)));
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <main className="landing-page">
      <section className="landing-card">
        <span className="landing-mark" aria-hidden="true">✓</span>
        <p className="eyebrow">Plan less. Get more done.</p>
        <h1>Welcome to TaskMate</h1>
        <p className="landing-copy">
          Sign in or create an account to manage your personal tasks.
        </p>
        <div className="landing-actions">
          {authenticated ? (
            <Link href="/tasks" className="primary-button">Open My Tasks</Link>
          ) : (
            <>
              <Link href="/login" className="primary-button">Sign in</Link>
              <Link href="/register" className="secondary-button">Create account</Link>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
