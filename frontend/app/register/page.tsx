"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { apiRequest, ApiError, type ApiUser } from "../lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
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

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!name.trim() || !email.trim() || !password) {
      setMessage("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      await apiRequest<{ user: ApiUser }>("register", {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });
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
        <input id="name" type="text" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" minLength={8} />
        <button className="primary-button" type="submit" disabled={loading}>{loading ? "Creating account..." : "Create account"}</button>
        <p className="auth-help">Already have an account? <Link href="/login">Sign in</Link></p>
        {message && <p className="auth-message" role="status">{message}</p>}
      </form>
    </main>
  );
}
