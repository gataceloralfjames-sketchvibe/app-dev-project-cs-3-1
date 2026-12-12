"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiRequest, ApiError, type ApiUser } from "../lib/api";

export default function NavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const [authenticated, setAuthenticated] = useState(false);
  const [userName, setUserName] = useState("");
  const [message, setMessage] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest<{ user: ApiUser }>("user")
      .then(({ user }) => {
        if (active) {
          setAuthenticated(true);
          setUserName(user.name);
        }
      })
      .catch((error: unknown) => {
        if (active && error instanceof ApiError && error.status === 401) {
          setAuthenticated(false);
          setUserName("");
        }
      });

    return () => {
      active = false;
    };
  }, [pathname]);

  async function signOut() {
    setSigningOut(true);
    setMessage("");
    try {
      await apiRequest<void>("logout", { method: "POST" });
      setAuthenticated(false);
      setUserName("");
      router.replace("/login");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setAuthenticated(false);
        setUserName("");
        router.replace("/login");
      } else {
        setMessage("Could not sign out. Please try again.");
      }
    } finally {
      setSigningOut(false);
    }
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
      {authenticated && (
        <button className="profile profile-button" type="button" onClick={signOut} disabled={signingOut} aria-label="Sign out" title="Sign out">
          {userName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
        </button>
      )}
      {message && <span className="auth-message" role="alert">{message}</span>}
    </header>
  );
}