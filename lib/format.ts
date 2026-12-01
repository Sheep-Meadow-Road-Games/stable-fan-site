export function money(n?: number): string {
  return n === undefined || n === null ? "–" : "$" + Math.round(n).toLocaleString("en-US");
}

export function day(unix: number): string {
  return new Date(unix * 1000).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
