# Chrome3d

Course site for Chrome3d, an additive manufacturing company. Visitors browse and buy courses, watch the lessons on the site, and see the company's Instagram reels. Admins upload lesson videos and choose which are free and which sit behind the paywall.

Built with Next.js (App Router), Tailwind CSS, Supabase (accounts, database, private video storage) and Stripe Checkout.

## Run it

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

With no environment variables the site runs in **demo mode** on the sample catalogue in `src/content/courses.ts`: every page renders, but accounts, purchases, uploads and video playback are off.

Under `npm run dev`, demo mode also opens `/admin` as a read-only preview on the sample courses, so you can see the admin screens. Nothing is saved, and a production build never does this.

## Connect the services

| Service | Variables | What it switches on |
|---|---|---|
| Supabase | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Accounts, courses from the database, admin area, video upload and playback |
| Supabase service role | `SUPABASE_SERVICE_ROLE_KEY` | Lets the Stripe webhook record a purchase |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Paid checkout. Point a webhook for `checkout.session.completed` at `/api/webhooks/stripe` |
| Instagram | `INSTAGRAM_ACCESS_TOKEN`, `NEXT_PUBLIC_INSTAGRAM_HANDLE` | Real reels instead of sample cards |

Database setup: apply `supabase/migrations/0001_init.sql`, then `supabase/seed.sql` for the sample courses.

### Making someone an admin

Add their email to the `admin_emails` table **before** they sign up; the account is created as an admin. For an existing account, set `role = 'admin'` on their row in `profiles`.

## How access to videos works

Videos live in the private `course-videos` bucket at `<course id>/<lesson id>/<file>`. Nothing in that bucket is public. Database policies allow a visitor to read a video only when the lesson is free, they are enrolled in the course, or they are an admin; `/api/lessons/[id]/playback` then hands the player a short-lived signed URL. All hosting calls sit in `src/lib/video/`, so the host can be swapped for a streaming service later.

Supabase's free plan limits each file to 50 MB; larger videos need the Pro plan.

## Animations

- **Hero car** (`src/components/hero/`): a real 3D car model rendered with three.js. Its edges draw in as a blueprint; scrolling injects glowing molten material through a gate so it fills the outline like a liquid in a mould (rippling surface, hot flow front), cools to grey polymer, then turns into the finished paint, chrome and glass. The fill shader is in `moldFillMaterial.ts`.
- **Footer builder** (`src/components/footer/TetrisForge.tsx`): tetris pieces assemble ten real objects (wrench, gear, cordless drill, sneaker, drone, 3D printer, robot arm, propeller, helmet, car). Each blocky build relaxes into the object's smooth outline, then turns to an isometric view and gains depth.

To change the footer objects, edit the vector outlines in `src/lib/tetris/outlines.ts` and run `npm run shapes`. That rasterises each outline to blocks, tiles the blocks exactly with tetris pieces and works out the visible isometric lines; `npm test` checks every tiling.

To swap the hero model, put the original `.glb` in `models-src/` (not committed) and run `npm run model -- models-src/your-model.glb`. That removes trademark parts (badges, plates), simplifies the mesh and compresses it to `public/models/car.glb`. Regenerate `public/models/car-poster.webp` afterwards; it is shown for reduced motion and when WebGL is unavailable.

Both animations respect the reduced-motion system setting.

### Credits

The hero car is ["Ferrari J50"](https://sketchfab.com/3d-models/ferrari-j50-e7535f57a6704745b0e37725953919d4) by [Nieve5677](https://sketchfab.com/niev), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It was modified: simplified and compressed, with badges and number plate removed. Chrome3d is not affiliated with Ferrari.

The footer outlines come from [Material Design Icons](https://pictogrammers.com/library/mdi/) and, for the drill, [Material Symbols](https://fonts.google.com/icons), both under the Apache License 2.0.

## Design references

The visual system (type scale, colour tokens, grid, components) is documented in [`docs/DESIGN.md`](docs/DESIGN.md).

`.mcp.json` registers the [Awwwards MCP](https://github.com/INSANE0777/Awwwards-mcp) so design research tools are available when working on this repo with an MCP-capable agent.
