"use client";

import { useActionState } from "react";
import { signIn } from "../actions";

export default function LoginForm() {
  const [error, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className="narrow">
      <label htmlFor="secret" className="muted">Secret</label>
      <input id="secret" name="secret" type="password" autoComplete="current-password" required />
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button className="primary" disabled={pending}>Sign in</button>
      </div>
    </form>
  );
}
