import { tokenProblem } from "@/lib/auth";
import { blobConfigured } from "@/lib/store";

export default function Setup() {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const address = host ? `https://${host}/api/hrm` : "http://localhost:3000/api/hrm";
  const problem = tokenProblem();
  return (
    <>
      <div>
        <h1>No stable yet</h1>
        <p className="muted">This site fills itself from Horse Racing Manager. Send a stable from the game to get started.</p>
      </div>
      <section className="panel narrow">
        <h2>Setup</h2>
        <ul className="checks">
          <li className={blobConfigured() ? "ok" : ""}>Blob store connected</li>
          <li className={problem ? "" : "ok"}>{problem ?? "HRM_TOKEN set"}</li>
        </ul>
      </section>
      <section className="panel">
        <h2>Send your stable</h2>
        <ol>
          <li>In Vercel, connect a public Blob store to this project and set <code>HRM_TOKEN</code> to at least 32 random characters. Redeploy.</li>
          <li>
            In the game, open Import/Export → My Site and enter <code>{address}</code> as the address.
          </li>
          <li>Paste the same <code>HRM_TOKEN</code> value as the secret, then press Send Stables and Send Horse Images.</li>
          <li>To write horse descriptions, sign in at the bottom of any page with the same secret.</li>
        </ol>
      </section>
    </>
  );
}
