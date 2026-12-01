import { verify } from "node:crypto";

export type RaceResult = {
  date: number;
  race_name: string;
  race_type?: string;
  racecourse?: string;
  distance?: number;
  rank?: number;
  runners?: number;
  prize?: number;
  jockey?: string;
  horse_id?: number;
};

export type Horse = {
  export_key: string;
  horse: {
    horse_name: string;
    horse_sex?: string;
    horse_gender?: string;
    horse_birth_date?: number;
    horse_breed?: string;
    horse_breed_name?: string;
    horse_country_code_iso2?: string;
    horse_career_earnings?: number;
  };
  parents?: { stallion?: { horse_name?: string }; mare?: { horse_name?: string } };
  race_history?: {
    total_races?: number;
    wins?: number;
    places?: number;
    shows?: number;
    total_earnings?: number;
    grade_wins?: { g1?: number; g2?: number; g3?: number };
  };
  provenance?: {
    origin?: string;
    acquired?: { how?: string; date?: number; from_stable?: string; price?: number };
  };
  history?: { results?: RaceResult[] };
};

export type StableFile = {
  format: string;
  version: number;
  stable_key: string;
  sections: string[];
  save: { save_id: string; game_date: number; exported_at: number };
  stable: {
    stable_name?: string;
    owner_name?: string;
    city_name?: string;
    country_name?: string;
    record?: {
      starts?: number;
      wins?: number;
      seconds?: number;
      thirds?: number;
      g1_wins?: number;
      g2_wins?: number;
      g3_wins?: number;
      earnings?: number;
    };
  };
  horses?: Horse[];
  results?: RaceResult[];
};

export const HRM_PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAx/m1VDspWR7mGrqj7Vc+
wNrGhojQhH+KBbw8IbQuB0BJChz8wrAfdTq58XkqvN+Tyy8ncXsGaSFxIL22gF5v
Lo2tS5r/JC/rSOV68Z/3/kLtP6j8Lcl7FvHeHUTD2ooK8+NsDMBKD8jd6I9GdFg/
kD69hrgnPcM+koiyC1s4a6w1DoGaFntB6Cult+fLDgw8a4rRPFYobh+SzeECIRcK
ck9u6bR/pj3Px6HTWNjHbFO5W44cYvfj9UZFDksMyaH/CkgCmGBkBfCPLpHLmOX/
/LgD6Tnb5Qk7eNxwL5ATLQt+wT+rRTLjeHqTDz8EsCBiGOMXZ91UDmOLnBDk3DKX
TQIDAQAB
-----END PUBLIC KEY-----`;

const SIGNATURE_PREFIX = '{"signature": "';

export function blobName(key: string): string {
  return key.replace(/[^a-zA-Z0-9_-]/g, "_");
}

export function parseStable(file: Buffer): StableFile | null {
  const newline = file.indexOf(0x0a);
  if (newline < 0) return null;
  const firstLine = file.subarray(0, newline).toString();
  if (!firstLine.startsWith(SIGNATURE_PREFIX) || !firstLine.endsWith('",')) return null;
  const signature = Buffer.from(firstLine.slice(SIGNATURE_PREFIX.length, -2), "base64");
  try {
    if (!verify("sha256", file.subarray(newline + 1), HRM_PUBLIC_KEY, signature)) return null;
    const data = JSON.parse(file.toString()) as StableFile;
    return data.format === "hrm_stable" && typeof data.stable_key === "string" ? data : null;
  } catch {
    return null;
  }
}

export function currentSave(stables: StableFile[]): StableFile[] {
  if (stables.length === 0) return [];
  const newest = stables.reduce((a, b) => (b.save.exported_at > a.save.exported_at ? b : a));
  return stables
    .filter((s) => s.save.save_id === newest.save.save_id)
    .sort((a, b) => (a.stable.stable_name ?? "").localeCompare(b.stable.stable_name ?? ""));
}

export function findHorse(stables: StableFile[], key: string): { stable: StableFile; horse: Horse } | null {
  for (const stable of stables) {
    const horse = stable.horses?.find((h) => h.export_key === key);
    if (horse) return { stable, horse };
  }
  return null;
}

export function raceList(stable: StableFile, horse: Horse): RaceResult[] | null {
  let races = horse.history?.results;
  const localPrefix = stable.save.save_id + ":";
  if (!races && stable.results && horse.export_key.startsWith(localPrefix)) {
    const id = horse.export_key.slice(localPrefix.length);
    races = stable.results.filter((r) => String(r.horse_id) === id);
  }
  return races ? [...races].sort((a, b) => b.date - a.date) : null;
}

export function ageYears(birth: number, gameDate: number): number {
  const b = new Date(birth * 1000);
  const now = new Date(gameDate * 1000);
  const beforeBirthday =
    now.getUTCMonth() < b.getUTCMonth() || (now.getUTCMonth() === b.getUTCMonth() && now.getUTCDate() < b.getUTCDate());
  return now.getUTCFullYear() - b.getUTCFullYear() - (beforeBirthday ? 1 : 0);
}
