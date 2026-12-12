"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { apiRequest, ApiError, type ApiUser } from "../lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest<{ user: ApiUser }>("user")
      .then(() => {
        if (active) router.replace("/tasks");
      })
      .catch((error: unknown) => {
        if (active && !(error instanceof ApiError && error.status === 401)) {
          setMessage("Unable to verify your sign-in. Please try again.");
        }
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!email.trim() || !password) {
      setMessage("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      await apiRequest<{ user: ApiUser }>("login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      router.push("/tasks");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleLogin}>
        <Link href="/" className="brand auth-brand">
          <span className="brand-mark" aria-hidden="true">✓</span>
          <span>TaskMate</span>
        </Link>
        <h1>Welcome back</h1>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
        <button className="primary-button" type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
        <p className="auth-help">Need an account? <Link href="/register">Create one</Link></p>
        {message && <p className="auth-message" role="status">{message}</p>}
      </form>
    </main>
  );
}