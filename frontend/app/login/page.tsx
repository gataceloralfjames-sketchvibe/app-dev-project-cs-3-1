"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const USER_STORAGE_KEY = "taskmate.user";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem(USER_STORAGE_KEY)) {
      router.replace("/tasks");
    }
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
      const response = await fetch(`${API_BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await response.json() as {
        message?: string;
        user?: { id: number; name: string; email: string };
        errors?: Record<string, string[]>;
      };

      if (!response.ok || !data.user) {
        const validationMessage = data.errors
          ? Object.values(data.errors).flat()[0]
          : undefined;
        throw new Error(validationMessage || data.message || "Could not sign in.");
      }

      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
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
        <input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
        <button className="primary-button" type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
        <p className="auth-help">Demo account: test@example.com / password</p>
        <p className="auth-help">Need an account? <Link href="/register">Create one</Link></p>
        {message && <p className="auth-message" role="status">{message}</p>}
      </form>
    </main>
  );
}