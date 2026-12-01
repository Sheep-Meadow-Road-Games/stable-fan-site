import type { Metadata } from "next";
import Link from "next/link";
import { loadStables } from "@/lib/store";
import OwnerLink from "./owner-link";
import "./globals.css";

const STEAM = "https://store.steampowered.com/app/2740170/Horse_Racing_Manager/";
const REPO = "https://github.com/Sheep-Meadow-Road-Games/stable-fan-site";

async function siteTitle(): Promise<string> {
  const stables = await loadStables();
  return stables.length === 1 ? (stables[0].stable.stable_name ?? "Stable") : "Stables";
}

export async function generateMetadata(): Promise<Metadata> {
  const title = await siteTitle();
  return { title: { default: title, template: `%s · ${title}` } };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="logo">
              {await siteTitle()}
            </Link>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="foot">
          <div className="wrap">
            <a href={STEAM} aria-label="Horse Racing Manager on Steam">
              <picture>
                <source srcSet="/hrm-logo-light.png" media="(prefers-color-scheme: light)" />
                <img src="/hrm-logo-dark.png" alt="Horse Racing Manager" width={60} height={32} />
              </picture>
            </a>
            <span>Fan site made with data from Horse Racing Manager</span>
            <span className="spacer" />
            <a href={STEAM}>Horse Racing Manager on Steam</a>
            <a href={REPO}>Source on GitHub</a>
            <OwnerLink />
          </div>
        </footer>
      </body>
    </html>
  );
}
