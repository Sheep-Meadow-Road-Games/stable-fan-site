# Stable fan site

A website for your stable in [Horse Racing Manager](https://store.steampowered.com/app/2740170/Horse_Racing_Manager/), a game by Sheep Meadow Road Games. The game sends your stables and horse pictures to the site, and the site turns them into pages: one for each stable and one for each horse. You sign in with the same secret you gave the game and write a description for each horse. Later sends never change what you wrote. It runs on Vercel's free plan.

## Setup

You need a free GitHub account and a free Vercel account.

The quick way is this button. It copies the repo to your GitHub, creates a public Blob store and asks for `HRM_TOKEN` (step 3 says how to make one). Then go on from step 4.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FSheep-Meadow-Road-Games%2Fstable-fan-site&env=HRM_TOKEN&envDescription=At%20least%2032%20random%20characters.%20You%20will%20paste%20the%20same%20secret%20into%20the%20game.&stores=%5B%7B%22type%22%3A%22blob%22%2C%22access%22%3A%22public%22%7D%5D)

Or do it by hand:

1. **Put the site on Vercel.** Fork this repo on GitHub. In Vercel, choose Add New → Project and import your fork.
2. **Add a Blob store.** In your Vercel project, open Storage and create a Blob store. Choose **Public** access, then connect the store to the project. This sets `BLOB_READ_WRITE_TOKEN` for you.
3. **Set the secret.** Make a secret of at least 32 random characters. On a Mac or Linux, `openssl rand -hex 32` makes one. A password manager works too. In your Vercel project, open Settings → Environment Variables and add it as `HRM_TOKEN`. Keep a copy, because you will paste it into the game.
4. **Redeploy.** New settings only apply to new deployments. Open Deployments, open the menu on the newest one and choose Redeploy. Then open your site. Until the first stable arrives, the home page shows what is still missing and the address to enter in the game.
5. **Send from the game.** In Horse Racing Manager, go to Import/Export → My Site. Enter `https://<your-project>.vercel.app/api/hrm` and the same secret. Press Send Stables, then Send Horse Images.
6. **Sign in.** Open `https://<your-project>.vercel.app/login`, or the Owner sign-in link at the bottom of any page, and paste the same secret. Each horse page now has an Edit button for its description.

`<your-project>` is your Vercel project's name. Vercel shows your site's exact address on the project page.

## Test without the game

Put your secret in the terminal first:

```sh
export HRM_TOKEN=<your secret>
```

Send a `.stable` file you exported from the game. This is exactly what the game sends:

```sh
gzip -c "My_Stable.stable" | curl -X POST "https://<your-project>.vercel.app/api/hrm" \
  -H "Authorization: Bearer $HRM_TOKEN" \
  -H "Content-Type: application/gzip" \
  --data-binary @-
```

An image is a plain PNG with its key in a header:

```sh
curl -X POST "https://<your-project>.vercel.app/api/hrm" \
  -H "Authorization: Bearer $HRM_TOKEN" \
  -H "Content-Type: image/png" \
  -H "X-HRM-Horse-Key: test:1" \
  --data-binary @horse.png
```

The site answers `ok` when it has saved the file. The game signs every stable file it exports, so a file edited by hand is turned down. A picture only shows when a horse in a sent stable has that key.

## Local development

You need Node.js 24 or newer and the Vercel CLI (`npm i -g vercel`).

```sh
npm install
vercel link
vercel env pull .env.local
npm run dev
```

The site runs at `http://localhost:3000`. The game accepts `http://localhost:3000/api/hrm` as an address, so you can send to it from the My Site tab. Local sends go to the same Blob store as your live site. If `.env.local` has no `HRM_TOKEN` line, add it yourself.

## Good to know

- **Your stable files are public.** Anyone who finds a file's address can download all of it. The section switches on the game's My Site tab decide what goes into the file, so switch off what you don't want to share. Horse pictures and descriptions are public too.
- **Only the latest save is shown.** The site shows the stables from the save you sent most recently. Starting a new career hides the old stables but doesn't delete them. To remove a stable, open Vercel → Storage → your Blob store → `stables/` and delete its file. The file name is the end of that stable's page address, with `_` in place of `%3A`. The stable disappears from the site after your next send.
- **Deployment Protection must not cover production.** The game can't sign in to Vercel, so a protected address turns it away. If the game says a send failed and your secret is right, check Settings → Deployment Protection. In the game, use your production address (`<your-project>.vercel.app`), not the address of a single deployment.
- **Mind the free plan's Blob limit.** Vercel's free plan allows 2,000 uploads and listings a month. If you go over, Blob stops working until 30 days have passed. Each sent stable costs about two, each saved description about two, and Send Horse Images costs one per horse. In the game, sending once a month or once a year uses far less than sending after every save. The free plan also includes 10 GB of Blob data transfer and a limited number of image optimizations a month, so a site with many visitors may need a paid plan.
- **Changing `HRM_TOKEN` signs you out.** After changing it, redeploy, enter the new secret in the game and sign in again.

## Changing it with your AI agent

The code is small. Point your agent at the file that does what you want to change:

| File | What it does |
|---|---|
| `app/api/hrm/route.ts` | Receives stables and horse pictures from the game |
| `lib/hrm.ts` | The stable file's types, the signature check, and which stables and races to show |
| `lib/store.ts` | Reads and writes files in Vercel Blob |
| `lib/auth.ts` | The secret check and the owner cookie |
| `app/actions.ts` | Signing in and saving descriptions |
| `app/stable-view.tsx` | The stable page |
| `app/horses/[key]/page.tsx` | The horse page |
| `app/globals.css` | Colors, fonts and layout |

Pages are cached and rebuilt after every send or saved description. Don't read `cookies()` or `headers()` in a page: that rebuilds the page on every visit, which is slow and uses up the free plan. Don't call `list()` from `@vercel/blob` in a page either; `lib/store.ts` already lists the store once per change.

## License

The code is under the MIT license. See [LICENSE](LICENSE).

The Horse Racing Manager name and logo belong to Sheep Meadow Road Games and are not covered by the MIT license. Forks may keep them in the footer, linking to the game.
