import Link from "next/link";
import { loadImages, loadStables } from "@/lib/store";
import { day } from "@/lib/format";
import Setup from "./setup";
import StableView from "./stable-view";

export default async function Home() {
  const stables = await loadStables();
  if (stables.length === 0) return <Setup />;
  if (stables.length === 1) return <StableView stable={stables[0]} images={await loadImages()} />;
  return (
    <>
      <h1>Stables</h1>
      <div className="cards">
        {stables.map((s) => (
          <Link key={s.stable_key} href={`/stables/${encodeURIComponent(s.stable_key)}`} className="panel">
            <h2>{s.stable.stable_name ?? s.stable_key}</h2>
            <p className="muted">
              {s.horses?.length ?? 0} horses · sent {day(s.save.game_date)}
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
