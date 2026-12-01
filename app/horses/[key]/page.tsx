import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blobName, findHorse, raceList, type Horse } from "@/lib/hrm";
import { day, money } from "@/lib/format";
import { loadDescriptions, loadImages, loadStables } from "@/lib/store";
import { earnings, sexAndAge } from "../../stable-view";
import Description from "./description";

type Props = { params: Promise<{ key: string }> };

export async function generateStaticParams() {
  return [];
}

async function find(params: Props["params"]) {
  return findHorse(await loadStables(), decodeURIComponent((await params).key));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await find(params))?.horse.horse.horse_name ?? "Horse" };
}

function provenance(horse: Horse): string | null {
  const a = horse.provenance?.acquired;
  if (a?.how === "bred") return a.date === undefined ? "Bred here" : `Bred here, ${day(a.date)}`;
  if (a?.how !== "bought") return null;
  return [
    a.from_stable ? `Bought from ${a.from_stable}` : "Bought",
    a.price ? `for ${money(a.price)}` : null,
    a.date === undefined ? null : `on ${day(a.date)}`,
  ]
    .filter(Boolean)
    .join(" ");
}

export default async function HorsePage({ params }: Props) {
  const found = await find(params);
  if (!found) notFound();
  const { stable, horse } = found;
  const h = horse.horse;
  const rh = horse.race_history;
  const src = (await loadImages()).get(blobName(horse.export_key));
  const description = (await loadDescriptions())[horse.export_key] ?? "";
  const parents = [horse.parents?.stallion?.horse_name, horse.parents?.mare?.horse_name].filter(Boolean).join(" – ");
  const races = raceList(stable, horse);
  const bred = provenance(horse);

  return (
    <>
      <div className="horse">
        {src ? (
          <Image className="picture" src={src} alt={h.horse_name} width={1024} height={1024} sizes="(max-width: 760px) 100vw, 400px" priority />
        ) : (
          <div className="picture" />
        )}
        <div className="facts">
          <div>
            <p className="subtle crumb">
              <Link href="/">{stable.stable.stable_name ?? "Stable"}</Link>
            </p>
            <h1>{h.horse_name}</h1>
            <p className="muted">
              {[sexAndAge(horse, stable), h.horse_breed_name ?? h.horse_breed, h.horse_country_code_iso2].filter(Boolean).join(" · ")}
              {parents && (
                <>
                  <br />
                  {parents}
                </>
              )}
            </p>
          </div>
          <div className="stats">
            <div><b>{rh?.total_races ?? 0}</b><span>Starts</span></div>
            <div><b>{rh?.wins ?? 0}-{rh?.places ?? 0}-{rh?.shows ?? 0}</b><span>Wins-places-shows</span></div>
            <div><b>{rh?.grade_wins?.g1 ?? 0} / {rh?.grade_wins?.g2 ?? 0} / {rh?.grade_wins?.g3 ?? 0}</b><span>G1 / G2 / G3 wins</span></div>
            <div><b>{money(earnings(horse))}</b><span>Earnings</span></div>
          </div>
          {bred && <p className="muted">{bred}</p>}
          <Description horseKey={horse.export_key} text={description} />
        </div>
      </div>

      {races && races.length > 0 && (
        <section>
          <h2>Races</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Race</th>
                  <th>Type</th>
                  <th>Course</th>
                  <th className="num">Distance</th>
                  <th className="num">Place</th>
                  <th className="num">Prize</th>
                </tr>
              </thead>
              <tbody>
                {races.map((r, i) => (
                  <tr key={i}>
                    <td>{day(r.date)}</td>
                    <td>{r.race_name}</td>
                    <td className="muted">{r.race_type}</td>
                    <td className="muted">{r.racecourse}</td>
                    <td className="num">{r.distance ? `${Math.round(r.distance).toLocaleString("en-US")} m` : ""}</td>
                    <td className="num">{r.rank ? `${r.rank}${r.runners ? `/${r.runners}` : ""}` : "–"}</td>
                    <td className="num">{r.prize ? money(r.prize) : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
