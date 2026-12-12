"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const USER_STORAGE_KEY = "taskmate.user";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem(USER_STORAGE_KEY)) {
      router.replace("/tasks");
    }
  }, [router]);

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!name.trim() || !email.trim() || !password) {
      setMessage("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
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
        throw new Error(validationMessage || data.message || "Could not create account.");
      }

      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      router.push("/tasks");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not create account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleRegister}>
        <Link href="/" className="brand auth-brand">
          <span className="brand-mark" aria-hidden="true">✓</span>
          <span>TaskMate</span>
        </Link>
        <h1>Create account</h1>
        <label htmlFor="name">Name</label>
        <input id="name" type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" minLength={8} />
        <button className="primary-button" type="submit" disabled={loading}>{loading ? "Creating account..." : "Create account"}</button>
        <p className="auth-help">Already have an account? <Link href="/login">Sign in</Link></p>
        {message && <p className="auth-message" role="status">{message}</p>}
      </form>
    </main>
  );
}
