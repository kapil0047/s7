"use client";

import { useActionState } from "react";
import { loginAction } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {});
  return (
    <form action={action} className="on-dark mt-10 space-y-7">
      <div>
        <label htmlFor="email" className="field-label text-ivory/70">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="field" />
      </div>
      <div>
        <label htmlFor="password" className="field-label text-ivory/70">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
      </div>
      {state.error && <p className="field-error" role="alert">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn btn-champagne w-full">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
