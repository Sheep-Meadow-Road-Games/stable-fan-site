"use client";

import { useState } from "react";
import { saveDescription } from "../../actions";
import { useOwnerHint } from "../../owner-link";

const MAX = 5000;

function Paragraphs({ text }: { text: string }) {
  return text
    .split(/\n\s*\n/)
    .filter((p) => p.trim())
    .map((p, i) => <p key={i}>{p.trim()}</p>);
}

export default function Description({ horseKey, text }: { horseKey: string; text: string }) {
  const owner = useOwnerHint();
  const [saved, setSaved] = useState(text);
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function save() {
    if (draft === null) return;
    setPending(true);
    let problem: string | null;
    try {
      problem = await saveDescription(horseKey, draft);
    } catch {
      problem = "Saving failed. Try again.";
    } finally {
      setPending(false);
    }
    if (problem) return setError(problem);
    setSaved(draft.trim());
    setDraft(null);
    setError(null);
  }

  if (draft !== null) {
    return (
      <div className="description editing">
        <textarea value={draft} maxLength={MAX} onChange={(e) => setDraft(e.target.value)} aria-label="Description" autoFocus />
        <div className="row">
          <button className="primary" onClick={save} disabled={pending}>Save</button>
          <button onClick={() => { setDraft(null); setError(null); }} disabled={pending}>Cancel</button>
          <span className="subtle">{draft.length.toLocaleString("en-US")} / {MAX.toLocaleString("en-US")}</span>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    );
  }

  return (
    <div className="description">
      {saved ? <Paragraphs text={saved} /> : owner && <p className="subtle">No description yet.</p>}
      {owner && (
        <button onClick={() => setDraft(saved)}>Edit description</button>
      )}
    </div>
  );
}
