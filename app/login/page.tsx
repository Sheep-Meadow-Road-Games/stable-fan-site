import type { Metadata } from "next";
import LoginForm from "./form";

export const metadata: Metadata = { title: "Owner sign-in" };

export default function LoginPage() {
  return (
    <section className="narrow">
      <h1>Owner sign-in</h1>
      <p className="muted">Paste the secret you entered in the game&apos;s My Site tab.</p>
      <LoginForm />
    </section>
  );
}
