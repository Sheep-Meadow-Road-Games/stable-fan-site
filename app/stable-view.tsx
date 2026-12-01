import Image from "next/image";
import Link from "next/link";
import { ageYears, blobName, type Horse, type StableFile } from "@/lib/hrm";
import { day, money } from "@/lib/format";

export function horseHref(horse: Horse): string {
  return `/horses/${encodeURIComponent(horse.export_key)}`;
}

export function earnings(horse: Horse): number | undefined {
  return horse.horse.horse_career_earnings ?? horse.race_history?.total_earnings;
}

export function sexAndAge(horse: Horse, stable: StableFile): string {
  const { horse_gender, horse_sex, horse_birth_date } = horse.horse;
  const age = horse_birth_date === undefined ? null : ageYears(horse_birth_date, stable.save.game_date);
  return [horse_gender ?? horse_sex, age === null ? null : `${age} yo`].filter(Boolean).join(" · ");
}

export default function StableView({ stable, images }: { stable: StableFile; images: Map<string, string> }) {
  const s = stable.stable;
  const record = s.record;
  const place = [s.city_name, s.country_name].filter(Boolean).join(", ");
  const horses = [...(stable.horses ?? [])].sort((a, b) => (earnings(b) ?? 0) - (earnings(a) ?? 0));

  return (
    <>
      <div>
        <h1>{s.stable_name ?? stable.stable_key}</h1>
        <p className="muted">
          {[s.owner_name, place].filter(Boolean).join(" · ")}
          <br />
          <span className="subtle">
            Sent {day(stable.save.game_date)} in game · {new Date(stable.save.exported_at * 1000).toLocaleString("en-GB", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" })} UTC
          </span>
        </p>
      </div>

      {record && (
        <div className="stats">
          <div><b>{record.starts ?? 0}</b><span>Starts</span></div>
          <div><b>{record.wins ?? 0}</b><span>Wins</span></div>
          <div><b>{record.seconds ?? 0}</b><span>Seconds</span></div>
          <div><b>{record.thirds ?? 0}</b><span>Thirds</span></div>
          <div><b>{record.g1_wins ?? 0} / {record.g2_wins ?? 0} / {record.g3_wins ?? 0}</b><span>G1 / G2 / G3 wins</span></div>
          <div><b>{money(record.earnings)}</b><span>Earnings</span></div>
        </div>
      )}

      <section>
        <h2>Horses</h2>
        {horses.length === 0 ? (
          <p className="muted">No horses in this send.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th aria-label="Picture" />
                  <th>Name</th>
                  <th>Sex · age</th>
                  <th className="num">Starts</th>
                  <th className="num">Wins</th>
                  <th className="num">Earnings</th>
                </tr>
              </thead>
              <tbody>
                {horses.map((h) => {
                  const src = images.get(blobName(h.export_key));
                  return (
                    <tr key={h.export_key}>
                      <td>
                        {src ? <Image className="thumb" src={src} alt="" width={36} height={36} sizes="36px" /> : <span className="thumb" />}
                      </td>
                      <td><Link href={horseHref(h)}>{h.horse.horse_name}</Link></td>
                      <td className="muted">{sexAndAge(h, stable)}</td>
                      <td className="num">{h.race_history?.total_races ?? 0}</td>
                      <td className="num">{h.race_history?.wins ?? 0}</td>
                      <td className="num">{money(earnings(h))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
