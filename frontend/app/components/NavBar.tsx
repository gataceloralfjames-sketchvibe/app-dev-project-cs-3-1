"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const USER_STORAGE_KEY = "taskmate.user";

export default function NavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setAuthenticated(Boolean(window.localStorage.getItem(USER_STORAGE_KEY)));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  function signOut() {
    window.localStorage.removeItem(USER_STORAGE_KEY);
    setAuthenticated(false);
    router.replace("/login");
    router.refresh();
  }

  return (
    <header className="topbar">
      <Link href="/" className="brand" aria-label="TaskMate home">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M7.5 12.2l3 3L16.8 9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" strokeWidth="2" />
          </svg>
        </span>
        <span>TaskMate</span>
      </Link>
      <nav className="topbar-nav" aria-label="Main navigation">
        {authenticated && <Link href="/tasks" className="nav-link">My Tasks</Link>}
        {!authenticated && <Link href="/login" className="nav-link">Sign in</Link>}
        {!authenticated && <Link href="/register" className="nav-link">Register</Link>}
      </nav>
      {authenticated && <button className="profile profile-button" type="button" onClick={signOut} aria-label="Sign out" title="Sign out">JD</button>}
    </header>
  );
}