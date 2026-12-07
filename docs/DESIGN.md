# Chrome3d design system

The site is themed after three references:

- **[Atlas Motion](https://atlasmotion.com/)** sets the overall look: huge uppercase type, warm off-white on near-black, boxed nav tags, column hairlines, white line art and the "— Our process" sequence.
- **T1 Energy** gives the structure: mono labels with a ■ square, light large text, label-left / statement-right rows, big thin figures, rounded photo cards and a numbered footer with a giant wordmark.
- **Webflow University** shapes the course pages: a sidebar shell, a "Courses" library with search, grid/list toggle and filters, and cards with a "Beginner | 46m | →" meta strip.

Everything is dark. Tokens live in `src/app/globals.css`; class recipes live in `src/components/ui/styles.ts`. Use those, not one-off values.

## 1. Typography

| Role | Font | Size (desktop, fluid to phone) | Weight | Notes |
| --- | --- | --- | --- | --- |
| `type-display-xl` | Inter Tight | 132 px (min 48) | 500 | Uppercase, −3% tracking, 0.88 line height |
| `type-display` | Inter Tight | 64 px (min 36) | 500 | Uppercase, −3% tracking |
| `type-statement` | Inter Tight | 32 px (min 22) | 300 | Sentence case |
| `type-title` | Inter Tight | 24 px (min 20) | 500 | Card and section titles |
| `type-figure` | Inter Tight | 96 px (min 56) | 300 | Numbers, tabular |
| `type-body` | Inter Tight | 16 px | 300 | 1.55 line height |
| `.label` | Geist Mono | 12 px | 400 | Uppercase, muted; `.label-square` adds ■ |

Rules:

- Use at most one `type-display-xl` per screen.
- Keep body text under about 65 characters per line (`max-w-xl` or narrower).
- Set uppercase only for display sizes, labels and buttons, never body text.
- Inter Tight stands in for Suisse Intl, the paid font Atlas Motion uses.

## 2. Colour and contrast

| Token | Hex | Use |
| --- | --- | --- |
| `ink` | `#111110` | Page background |
| `panel` | `#181818` | Sidebars, panels, cover art |
| `raised` | `#222222` | Course cards, inputs |
| `line` | `#2E2D2B` | Every hairline and border |
| `muted` | `#9A9591` | Secondary text, labels |
| `paper` | `#EEE8E8` | Primary text, the primary button |
| `cream` | `#FFFDE0` | Primary button hover only |
| `signal` | `#FF6A1A` | The one accent |
| `danger` | `#FF7A7A` | Destructive admin actions |

`signal` is molten orange, the colour of the hero's injection fill. Use it only for state and value:

- the active step;
- progress bars;
- focus rings and selections;
- checkboxes;
- the word "Free".

Measured contrast (WCAG 2.1):

| Text | on `ink` | on `raised` | on card hover `#2A2A2A` |
| --- | --- | --- | --- |
| `paper` | 15.6 : 1 | 13.1 : 1 | 11.9 : 1 |
| `muted` | 6.4 : 1 | 5.4 : 1 | 4.8 : 1 |
| `signal` | 6.6 : 1 | 5.6 : 1 | 5.0 : 1 |

Every text pair passes AA. The primary button (`ink` on `paper`) is 15.6 : 1.

## 3. Layout and grids

- **Container:** at most 1440 px wide, with a 20 px gutter on phones and 40 px from tablet up (`container`).
- **Grid:** 12 columns from tablet up, 4 on phones. `.grid-lines` draws the Atlas column hairlines behind the hero, process and closing sections, and `.grid-lines.grid-tight` puts six of them inside course covers.
- **Split row** (`SplitRow`): a ■ label in columns 1–3 and the statement in columns 6–12. It opens every home section and the footer.
- **Course shell** (`CourseShell`): a 224 px sidebar with the content to its right.
  - On phones the learn/engage panel is hidden, because the top nav carries the same links.
  - The catalogue adds a 208 px filter column on wide screens. On smaller screens the filters fold behind a "Filter" button between the search and the results.
- **Hero:** line one of the headline starts in column 1 and line two in column 3, offset the way Atlas sets its headline. The intro sits in columns 10–12 under it.

## 4. Visual hierarchy

- **One focal point per screen:**
  - the hero headline over the car;
  - the giant step word in the process;
  - the "Courses" title in the library;
  - the price in the buy panel.
- **One filled button per view.** It is `btnPrimary`, the cream/paper box. Everything else is an outline (`btnSecondary`), a boxed tag (`btnTag`) or a text link with an arrow (`textLink`).
- **Reading order on a course card:** art → title → description → meta strip (level | runtime | price | →).
- **Labels come before content.** Every block starts with a small mono label, so the eye moves from what it is to what it says.

## 5. Consistency

| Recipe | Where |
| --- | --- |
| `btnPrimary` / `btnSecondary` / `btnTag` / `btnTagDanger` | All actions, site and admin |
| `textLink` | "Explore all courses →", "Follow on Instagram ↗" |
| `field` / `textarea` / `fieldLabel` / `check` | Every form |
| `panel` | Sidebar, buy box, meta lists, admin panels |
| `card` + `metaStrip` | Course cards (grid and list) |
| `imageCard` | Reels only |

- **Radii:** 2 px for controls, 4 px for cards and panels. 16 px is only for photographic reel cards.
- **Borders:** always 1 px `line`.
- **Arrows:** → for links inside the site and ↗ for links that leave it.

## 6. Imagery and icons

- **Hero:** a real 3D car drawn first as blueprint lines in warm white. It is then filled with molten orange like an injection mould and finished in its own paint. There is a still poster for reduced motion.
- **Course covers:** white isometric line art of each course's subject, on `panel` with grid hairlines, captioned "Fig. 0N — name".

  | Course | Drawing |
  | --- | --- |
  | FDM | 3D printer |
  | Design | Gear |
  | Resin | Helmet |
  | Metal | Propeller |
  | Software | Robot arm |
  | Finishing | Wrench |

- **Process art:** an isometric part drawn four ways (dimensioned wireframe, sliced, printing under a nozzle, finished), in the style of Atlas's exploded drawings.
- **Icons:** lucide-react only, at 16 px with a 1.5 px stroke, always `aria-hidden` next to a text label.
- **Footer:** the tetris builder assembles real objects in the same line style.

## 7. Whitespace

- **Section rhythm:** 160 px vertical padding on desktop, 96 px on tablet and 64 px on phones (`section`).
- **Display type:** at least 48 px before the next block.
- **Labels:** 24 px above their statement.
- **Cards:** 24 px inside and 16 px apart in grids.
- **Spacing steps:** spacing uses Tailwind's 4 px scale, mostly 4, 8, 12, 16, 24, 32, 40, 64 and 96 px.
- **Empty space is deliberate.** The process panel and the hero leave most of the frame to one object and one word.
