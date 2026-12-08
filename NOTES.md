# NOTES.md — Session 1: From React SPA to Next.js

Movie Night — answers for Lab 1 (Step 3) and Lab 2.

---

## Lab 1 — Tour of the project

### 1. In which file are the `<html>` and `<body>` tags?

In **`app/layout.tsx`**, the root layout. It is the only place where they appear. Every page is rendered inside its `<body>` through the `children` prop.

```tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

### 2. Which file renders the page at `/`?

**`app/page.tsx`**. In the App Router, a `page.tsx` file makes its folder's route publicly accessible. `app/page.tsx` → `/`, `app/about/page.tsx` → `/about`.

In Step 6, renaming `app/page.tsx` to `app/home.tsx` makes `/` return a 404: only files named `page.tsx` create routes.

### 3. Which folder is for images and other static files, and how do you reference them?

The **`public/`** folder. Its files are served as they are, from the root URL. You reference them with a path that starts with `/` and **does not include `public`**:

| File on disk | URL |
|---|---|
| `public/next.svg` | `/next.svg` |
| `public/images/poster.jpg` | `/images/poster.jpg` |

```tsx
import Image from "next/image";

<Image src="/next.svg" alt="Next.js logo" width={100} height={20} />
// or a plain <img src="/next.svg" alt="Next.js logo" />
```

### 4. What is `tsconfig.json` doing in your project?

It configures TypeScript for the project:

* **Type checking**: VS Code uses it for errors and autocompletion, and `npm run build` uses it to type-check the code (the build fails on a type error).
* **Compiler options**: `strict: true`, `jsx: "react-jsx"`, `moduleResolution: "bundler"`, `resolveJsonModule: true` (lets `lib/movies.ts` import `data/movies.json`), etc.
* **`noEmit: true`**: TypeScript itself does not produce JavaScript files. Turbopack/SWC compile the code; `tsc` only checks types.
* **`paths`**: defines the `@/*` alias (question 5).
* **`include`**: which files are checked, including `next-env.d.ts` and the generated route types in `.next/types` (for example the global `LayoutProps<"/">` type used in `app/layout.tsx`).
* **`plugins: [{ "name": "next" }]`**: the Next.js TypeScript plugin, which warns in the editor about invalid route config (e.g. a wrong value for `export const dynamic`).

### 5. What does `@/*` mean in `tsconfig.json`? Write an import that uses it.

```json
"paths": {
  "@/*": ["./*"]
}
```

`@/` is an alias for the **project root**. It avoids long relative paths that break when you move a file.

```tsx
// Without the alias, from app/movies/page.tsx:
import { getMovies } from "../../lib/movies";

// With the alias, from anywhere in the project:
import { getMovies } from "@/lib/movies";          // → lib/movies.ts
import { MovieList } from "@/components/movie-list"; // → components/movie-list.tsx
```

### 6. What does `app/layout.tsx` import from `next/font/google`, and what does Next.js do with it at build time?

It imports two font functions, **`Geist`** and **`Geist_Mono`**:

```tsx
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// <html className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
```

At build time, Next.js:

* **downloads** the font files from Google Fonts and **self-hosts** them with the other static assets. The browser never sends a request to Google (better privacy and performance, no extra DNS lookup);
* only keeps the requested **subset** (`latin`), so files are smaller;
* generates the `@font-face` CSS and an adjusted **fallback font** (`size-adjust`), to avoid layout shift (CLS) while the font loads;
* exposes the fonts as **CSS variables** (`--font-geist-sans`, `--font-geist-mono`), applied with the class names on `<html>` and used by the `@theme inline` block of `globals.css` (`--font-sans`, `--font-mono`).

### 7. What's the difference between `layout.tsx` and `page.tsx`?

| | `layout.tsx` | `page.tsx` |
|---|---|---|
| Role | UI **shared** by a segment and all its children | UI **unique** to one route |
| Receives | `children` (the page or nested layout) | `params`, `searchParams` |
| Makes a route accessible? | No | Yes |
| On navigation | **Persists**: keeps its state, is not re-rendered | Replaced by the new page |
| Required? | Root layout is required | Needed for a URL to exist |

Example: with `app/layout.tsx` and `app/movies/layout.tsx`, the page `/movies` is rendered like this:

```
RootLayout            (app/layout.tsx)
└── MoviesLayout      (app/movies/layout.tsx)
    └── MoviesPage    (app/movies/page.tsx)
```

### 8. Where would you put a navbar that appears on every page?

In the **root layout, `app/layout.tsx`**, above `{children}`. Ideally in its own component file:

```tsx
// components/navbar.tsx
import Link from "next/link";

export function Navbar() {
  return (
    <nav className="flex gap-4 p-4 underline">
      <Link href="/">Home</Link>
      <Link href="/movies">Movies</Link>
      <Link href="/about">About</Link>
    </nav>
  );
}

// app/layout.tsx
<body>
  <Navbar />
  {children}
</body>
```

Because the layout persists across navigations, the navbar is not re-rendered when you change page.

### 9. What is `globals.css` for, and where is it imported?

It contains the **global styles** applied to the whole app:

* `@import "tailwindcss";` — loads Tailwind CSS (v4);
* CSS variables such as `--background` and `--foreground`, with a dark mode version (`prefers-color-scheme: dark`);
* a `@theme inline` block that maps the fonts and colours to Tailwind;
* base styles on `body`.

It is imported once, in **`app/layout.tsx`**:

```tsx
import "./globals.css";
```

Since the root layout wraps every page, the styles apply everywhere.

### 10. What is `AGENTS.md`, and does your app need it to run?

`AGENTS.md` is a Markdown file of instructions for **AI coding agents** (GitHub Copilot, Cursor, Codex, etc.). It tells them that this version of Next.js may differ from their training data and that they must read the **version-matched documentation bundled in `node_modules/next/dist/docs/`** before writing code. It helps prevent outdated code (Pages Router, `getServerSideProps`, …).

**No, the app does not need it to run.** Next.js never reads it: it is not imported, not compiled, not served. Deleting it changes nothing for `npm run dev`, `build` or `start`.

---

## Lab 2 — First server-rendered page

### 1. In the page source, are the movie titles present for `/movies`? For `/movies-client`? Why?

* **`/movies`: yes.** It is a Server Component: `getMovies()` runs on the server (at build time, or on each request with `force-dynamic`), and the HTML sent to the browser already contains the list. This is why it still works with JavaScript disabled.
* **`/movies-client`: no.** The page source only contains `Loading movies...`. The component is prerendered on the server too, but at that moment `movies` is `null`. The `fetch` is inside `useEffect`, which **only runs in the browser**, after the JavaScript has loaded and hydrated the page. The titles only exist in the DOM after that.

```
/movies          server: getMovies() → HTML with 6 titles → browser displays it
/movies-client   server: HTML "Loading..." → browser: JS loads → useEffect → fetch → titles
```

### 2. Without `force-dynamic`, you run `npm run build` again tomorrow, then `npm start`, without changing anything else. What does the "Rendered at" timestamp show, and why?

It shows **the time of tomorrow's build**, and it stays frozen on that value for every request and every refresh.

The page is static (`○`): `new Date().toISOString()` is evaluated **once, during `next build`**, and the result is written into the HTML. Each new build re-renders the page, so the timestamp changes from build to build, but never between requests. It never shows the time of a visitor's request.

### 3. Give one situation where `force-dynamic` is still the right choice, and explain why.

**Live vote results during the movie night.** While students vote, the results page must show the current count to everyone. A static page would show the counts of the build (wrong), and even ISR would show stale results for a few seconds or minutes. Here, freshness matters more than the extra second: each request must read the database.

Other valid examples: a page whose content depends on the request (user's cookie, language from headers, search query), stock prices, an admin dashboard, an order status page.

### 4. A classmate sees `[movies] rendered 6 movies` in the browser console and says: "So this code runs in the browser." What do you answer, and how can you prove it?

Answer: **No, it runs on the server.** In development, Next.js **replays server logs in the browser console** as a debugging aid, marked with a "Server" badge. The code did not run in the browser.

Proofs:

* The same line is printed in the **terminal** running `npm run dev`, by Node.js, once per request.
* In **production** (`npm run build` + `npm start`), the line never appears in the browser console. Without `force-dynamic`, it is only printed once, in the **build log**; with `force-dynamic`, it is printed in the terminal at each request.
* With **JavaScript disabled**, the movie list is still rendered: no browser code was needed to get the data.
* The page uses `async`/`await` directly in the component and imports `data/movies.json` through `lib/movies.ts` — a Server Component. Adding `import "server-only";` at the top of `lib/movies.ts` would make the build fail if this code was ever imported into the browser.

### 5. Which version would you choose for a public movie catalogue that changes once a week, and why?

**The server-rendered static version, with ISR** — for example:

```tsx
export const revalidate = 86400; // regenerate at most once a day
```

Why:

* **SEO**: the titles are in the HTML, so search engines and link previews see them immediately. The client version only shows `Loading movies...` in its HTML.
* **Speed**: the page is prerendered and served instantly (from a CDN after deployment). The one-second query is paid once per revalidation, not by each visitor as with `force-dynamic`.
* **Freshness**: with ISR, the weekly change appears without rebuilding or redeploying the app. A plain static page would also work if you rebuild after each weekly update.
* `force-dynamic` would be wasteful: rendering the same content on every request for data that changes once a week. The client version is the worst choice: slower content display (FCP/LCP) and nothing useful in the HTML without JavaScript.

---

## Lab 3 — Routes for Movie Night

### 1. `NavLink` uses `usePathname`, a hook that only works in Client Components. Yet the page source of `/movies/2` already contains `aria-current="true"` on the Movies link. How is this possible?

A Client Component is **not only rendered in the browser**. Next.js also renders it **on the server** (here at build time, since `/movies/2` is `●`) to produce the first HTML, and only then hydrates it in the browser.

During that server render, `usePathname()` already knows the URL of the page being rendered (`/movies/2`), so `NavLink` computes `isInSection = true` and writes `aria-current="true"` into the HTML. "Client Component" means "this code is **also** sent to the browser and can use hooks and events", not "this code only runs in the browser". After hydration, the same component keeps `aria-current` in sync when you navigate.

### 2. Why does `generateStaticParams` return `String(movie.id)` and not `movie.id`? And why does `/movies/42` give a 404 in Part C without running the code of the page?

* **Strings**: params come from the URL, and a URL segment is always a string: `/movies/2` gives `{ id: "2" }`. `generateStaticParams` must return the params **in the same shape as the URL**, so `{ id: "2" }`, not `{ id: 2 }`. That is also why `getMovie(id)` compares `String(movie.id) === id`.
* **404**: with `export const dynamicParams = false`, the list returned by `generateStaticParams` is **the complete list** of valid ids. At build time Next.js prerenders `/movies/1` to `/movies/6` and nothing else. When `/movies/42` is requested, the router sees that `42` is not in that list and answers **404 directly**, with the prerendered not-found page: `MoviePage`, `getMovie` and `notFound()` are never called. With `dynamicParams = true` (the default), Next.js would instead render the page on request and rely on our `notFound()`.

### 3. In Part D, why is the note kept between `/movies` and `/movies/2`, and lost when you go through `/about`?

`app/movies/layout.tsx` wraps **every page under `/movies`**. Between `/movies` and `/movies/2` (client-side navigation with `<Link>`), the layout is the same, so React **keeps it mounted**: only `{children}` changes. The `<input>` is never destroyed, so its text stays.

`/about` is **outside** the `/movies` segment, so `MoviesLayout` is **unmounted** when you go there, and its DOM and state are thrown away. Coming back to `/movies` mounts a **new** layout, with an empty input. (Typing a URL in the address bar also resets it, because it loads a whole new page.)

### 4. In Part E, step 4, where is the real message of the error, and why does Next.js not send it to the browser?

The real message, `Error: Movie database unavailable`, is only in **the terminal of `npm start`**, the server log, with a `digest` (for example `digest: '3962522885'`).

The browser only receives a generic message ("An error occurred in the Server Components render. The specific message is omitted in production builds to avoid leaking sensitive details.") and the same `digest`. In the HTML, the word "Movie database unavailable" does not appear at all.

Next.js hides it **on purpose**: an error thrown on the server can contain secrets or internal details (a database URL, a SQL query, a file path, an API key...). In development it shows the real message to help you debug; in production it never sends it to the client. The `digest` lets you match what a user sees with the full error in the server logs.

### 5. Under `npm run dev`, "Loading the movies..." appears when you open `/movies/2`. Under `npm start` it does not, but it still appears on `/movies`. Why?

`loading.tsx` is the fallback shown **while a page is being rendered and waits for its data**, here the 1-second `getMovies()`.

* **`npm run dev`** renders **every page on every request**, even the ones that would be static. Opening `/movies/2` runs `getMovie` → `getMovies` (1 s) on the spot, so the loading state shows during that second.
* **`npm start`**: `/movies/2` is **prerendered** (`●`). Its HTML was produced at build time, so it is served at once: there is nothing to wait for, and the loading state never shows. `/movies` is still `ƒ` (`force-dynamic`): it is rendered **on each request** and waits 1 s for `getMovies()`, so the loading state is streamed first and replaced by the list when the data is ready.

---

## Lab 4, part 1 — The data layer and a Client Component

### 1. After `npm run build` with the API running, the terminal of the API shows 7 calls. Which calls are they? `generateMetadata` and the page of a movie both call `getMovie`: why does the API receive only one call for each movie?

The 7 calls, all with the user agent `node` (the Next.js server, not a browser):

| # | Call | Made by |
|---|---|---|
| 1 | `GET /api/movies` | `generateStaticParams` of `/movies/[id]`, to know which pages to prerender |
| 2–7 | `GET /api/movies/1` to `GET /api/movies/6` | prerendering of each movie page: `generateMetadata` **and** the page |

`/movies` makes no call during the build: it is still `ƒ` (`force-dynamic` from Lab 3), so it only fetches on each request.

Only one call per movie because of **request memoization**: during one render, `fetch` calls with the **same URL and the same options** are deduplicated. `generateMetadata` and `MoviePage` render the same route in the same pass and both call `getMovie("2")` → `fetch(".../api/movies/2")`, so the first call goes to the API and the second one reuses its result. It only lasts for that render: it is not a cache between requests.

### 2. In break 3, where did the value of `MOVIES_API_KEY` end up, who can read it, and where should the key be used instead?

* **Where**: in the **HTML** of the six prerendered movie pages, `.next/server/app/movies/1.html` to `6.html` (and their RSC payload). It was **not** in the JavaScript of `.next/static`.
* **Who can read it**: **every visitor**. The HTML is sent to anyone who opens `/movies/2`: View Source or `curl` shows `Key: abc123`. The build gave no warning.
* **Why**: a Client Component is **also rendered on the server**, where every variable of `.env.local` exists. `process.env.MOVIES_API_KEY` had a value during that render, and the result was written into the HTML. In the browser the variable is `undefined` (only `NEXT_PUBLIC_` variables are copied there), which can even cause a hydration mismatch.
* **Where to use it instead**: only in **server code**, in a module that starts with `import "server-only"`, here `lib/movies.ts`. For example as a header of the request to the API: `fetch(url, { headers: { Authorization: \`Bearer ${process.env.MOVIES_API_KEY}\` } })`. The key then never leaves the server: pages receive the data, not the key.

### 3. Explain in your own words why Next.js refuses a function as a prop (break 1) and a `server-only` import in a Client Component (break 2).

* **A function as a prop**: the Server Component and the Client Component do not run in the same place. The server renders the page and writes the props of each Client Component into the **RSC payload**, which is **data** sent over the network (like JSON: strings, numbers, arrays, plain objects, dates...). A function is **code** with a closure over server variables. It cannot be turned into data and rebuilt in the browser, so the build stops with `Event handlers cannot be passed to Client Component props`. The fix is to write the handler **inside** the Client Component and pass it only data, like `movieTitle`.
* **A `server-only` import**: a Client Component is bundled and **sent to the browser**, with everything it imports. `lib/movies.ts` is meant to run only on the server: it reads `process.env.MOVIES_API_URL`, calls an internal address (`127.0.0.1:4001`) that the browser cannot reach, and could one day hold secrets. `import "server-only"` turns "this would leak or break in the browser" into a **build error**, `'server-only' cannot be imported from a Client Component module`, instead of a silent bug. With only the import and no call, the build passed: the unused import was removed by tree shaking, so no server code reached the browser bundle. `import type` is always fine for the same reason: types disappear at build.

---

## Lab 4, part 2 — Strategies, streaming and the browser

### Part E, step 1: predictions (written before the build)

| Page | `fetch` option | Build output you expect | Real build output |
|---|---|---|---|
| `/movies` | `next: { revalidate: 10 }` | `○` with `10s` in the Revalidate column | `○ /movies   10s   1y` ✓ |
| `/movies/[id]` | `cache: "force-cache"` | `●`, one page per movie | `● /movies/1`, `/movies/2`, `/movies/3`, `[+3 more paths]` ✓ |

### Part F: timings of `/` under `npm start`

`curl -s -o /dev/null -w "%{time_starttransfer} %{time_total}\n" http://localhost:3000/`, three requests each time:

| Version | First byte | Total | Calls per request |
|---|---|---|---|
| Step 1, two `await` in a row, no `<Suspense>` | 2.51 s | 2.51 s | 2 (`/api/movies` then `/api/votes` 1 s later) |
| Step 2, with `<Suspense>` | 0.007 s | 2.51 s | 2 |
| Step 3, `<Suspense>` + `Promise.all` | 0.007 s | 1.51 s | 2 (both at the same second) |

### 1. Complete the table of part E: each page of Movie Night, its strategy (SSG, ISR, SSR or CSR) and why this strategy fits the page. Add the real build output next to your predictions.

| Page | Strategy | Build output | Why it fits |
|---|---|---|---|
| `/` | **SSR** with streaming (`cache: "no-store"`) | `ƒ /` | The votes change all the time: each visitor must get the current count. The static part (title, heading) is streamed at once, and the slow list follows in the same response. |
| `/movies` | **ISR** (`next: { revalidate: 10 }`) | `○ /movies 10s 1y` | The list of movies changes rarely, but it can change without a new build. Visitors get a prerendered page in milliseconds (`HIT`), and a change shows up within about 10 s, with at most one API call every 10 s, whatever the traffic. The titles are in the HTML for SEO. |
| `/movies/[id]` | **SSG** (`cache: "force-cache"`, `generateStaticParams`, `dynamicParams = false`) | `● /movies/1` ... `[+3 more paths]` | A movie's details never change: render each page once at build time, serve it instantly, never call the API after the build. Unknown ids are 404 without any code running. The `ShortlistButton` adds interactivity without making the page dynamic. |
| `/movies-client` | **CSR** (`"use client"`, `fetch` in `useEffect`) | `○ /movies-client` (only the empty shell is static) | Only here to compare: the HTML contains "Loading movies..." and no titles, the browser calls the API itself (user agent `Mozilla/5.0`), and the API address is in the browser JavaScript. Worse for SEO and first paint, and it needs CORS. |
| `/about` | **SSG** (static, no data) | `○ /about` | Fixed content: nothing to fetch, prerendered once. |

### 2. After `rm -rf .next/cache`, the build makes 8 calls to the API. Which calls are they?

Measured in the terminal of the API, all with the user agent `node`:

1. `GET /api/movies` — `generateStaticParams` of `/movies/[id]` (`force-cache`)
2. to 7. `GET /api/movies/1` ... `GET /api/movies/6` — prerendering of each movie page. `generateMetadata` and the page use the same URL and options, so they share one call (request memoization)
8. `GET /api/movies` — prerendering of `/movies` (`revalidate: 10`)

`/api/movies` is called **twice** because the two calls use **different options** (`force-cache` and `revalidate: 10`), so they are different cache entries. `/` is `ƒ` and makes no call during the build. A second build without `rm -rf .next/cache` made **0 calls**: every response was reused from the data cache of the first build.

### 3. The home page took about 2.5 s without `<Suspense>`, then 2.5 s with it, then 1.5 s with `Promise.all`. What does each change improve: the first byte, the total, or both? Why?

* **`<Suspense>` improves the first byte only** (2.51 s → 0.007 s, total still 2.51 s). Without a boundary, the server cannot send anything before the whole page is rendered, so it waits for both requests. With `<Suspense>`, it sends the title, the heading and the fallback "Counting the votes..." **at once**, then streams the list later **in the same response** when `TopMovies` resolves. The work is the same, so the total is the same, but the visitor sees the page immediately.
* **`Promise.all` improves the total only** (2.51 s → 1.51 s, first byte unchanged). The two requests do not depend on each other. One after the other, they take 1 s + 1.5 s = 2.5 s. Started together, they take as long as the slowest one, 1.5 s. The API log shows the two calls at the same second instead of one second apart.
* Together: the first byte comes at once **and** the list arrives as early as possible.

### 4. The table of part H, complete.

With `npm start` running and the API stopped:

| Page | What you see | Why, with the strategy of the page |
|---|---|---|
| `/movies` | The full list, status 200. After the 10 s, one response is `STALE` and the next ones are `HIT`, still with the list | **ISR**: the page was generated during the build. When it is stale, Next.js tries to regenerate it in the background, the `fetch` fails, and it **keeps serving the last good version** instead of an error |
| `/movies/2` | Inception, status 200, the page works normally | **SSG** with `force-cache`: the HTML was produced at build time and the page never calls the API again |
| `/` | Status 200 in 0.03 s with the title, the heading and "Counting the votes...", then the list fails. The browser shows Next.js's default "This page couldn't load" error. The HTML only carries a `digest` (`3227098399`) | **SSR** with streaming: the 200 and the first part of the page were already sent with the first byte when `TopMovies` failed, so the status cannot change. There is no `app/error.tsx` for `/` (only `app/movies/error.tsx`), so the default error page shows. The terminal of the app shows `⨯ [TypeError: fetch failed]` with `[cause]: Error: connect ECONNREFUSED 127.0.0.1:4001` and the same digest |
| `/movies-client` | "Loading movies...", then "The movies could not be loaded. Is the Movie API running?" | **CSR**: the HTML shell is static and loads fine. The `fetch` runs in the browser and fails, so `.catch` sets `failed` and the page shows its own error message. Nothing is logged by the Next.js server: the server is not involved |

A build with the API stopped fails with `connect ECONNREFUSED 127.0.0.1:4001` and `Failed to collect page data for /movies/[id]`: `generateStaticParams` and the prerendered pages need the API during the build.

---

## Lab 5, part 1 — Movie Night serves its own API

### 1. Why does `/api/movies/abc` answer 400, and `/api/movies/99` answer 404? What does the difference tell the client?

* **`/api/movies/abc` → 400 Bad Request**, `{"error":"The id must be a positive whole number"}`. `parseId("abc")` returns `null`: the **request itself is wrong**. "abc" can never be the id of a movie, so the handler stops before reading any data.
* **`/api/movies/99` → 404 Not Found**, `{"error":"Movie not found"}`. `99` is a **valid** id, the request is well formed, but **no movie has this id** right now.

What it tells the client: a **400** means "fix your request, sending it again will never work" (a bug in the client, a bad link, a typo in a form). A **404** means "your request is correct, but this resource does not exist", so the client can show "this movie does not exist" or "it was deleted", and the same id might exist later. A client can react differently to each, without parsing the message.

### 2. The home page needs the votes. Why does `TopMovies` call `getVotes()` from `lib/`, and not `fetch("http://localhost:3000/api/votes")`?

`TopMovies` is a Server Component: it **already runs on the server**, in the same process as the Route Handlers. Fetching its own API would make the server send an HTTP request **to itself**:

* **Slower and wasteful**: an extra HTTP round trip, JSON serialization and parsing, for data that `lib/` can read directly. The Route Handler calls `getVotes()` anyway.
* **Fragile**: the absolute URL must be known (`localhost:3000` is wrong in production, on Vercel, or on another port), and **during `npm run build` there is no server running** to answer, so a prerendered page would fail.
* **Less typed**: `getVotes()` returns a typed `VoteResults`; `fetch` returns `unknown` JSON to parse and check.

The Route Handlers exist for **clients that are not on the server**: the browser (`/movies-client`), `curl`, a mobile app. Both the pages and the API call the same `lib/` functions: one data layer, two ways in.

### 3. In Lab 4, `/movies-client` needed `NEXT_PUBLIC_MOVIES_API_URL`, and the API had to allow its origin (CORS). Why not any more? And what does `curl -i -X POST http://localhost:3000/api/movies` answer, and why?

* **No `NEXT_PUBLIC_` variable**: the API is now served by the **same Next.js app**, on the same origin as the page. The page calls a **relative URL**, `fetch("/api/movies")`, which the browser resolves against the page's own origin (`http://localhost:3000`, or the production domain later). There is no other address to put in the JavaScript, and `grep -rl "127.0.0.1:4001" .next/static` finds nothing.
* **No CORS**: CORS only applies to **cross-origin** requests. In Lab 4 the page was on port 3000 and the API on port 4001, a different origin, so the API had to send `Access-Control-Allow-Origin`. Now the page and the API share the same scheme, host and port: it is a **same-origin** request, and the browser lets the page read the response.
* **`curl -i -X POST http://localhost:3000/api/movies`** answers **`405 Method Not Allowed`** with an **empty body**. `app/api/movies/route.ts` only exports a `GET` function. Next.js maps each HTTP method to the function of the same name, and when the method has no function it answers 405 by itself, without running our code (so it is not our JSON error shape). `POST` will only work once the file exports a `POST` handler.

---

## Lab 5, part 2 — Movie Night accepts votes and reviews

### 1. The form of `/movies/2` only sends a rating from 1 to 5. Why does the API still validate the rating? Give a command that sends a rating of 7 without the form.

The form is only **one** client of the API. Anyone can call the URL with `curl`, a script, or the browser's developer tools, and change the `<select>` or skip it completely. What the form allows is a help for the visitor, not a protection: **only the server's check cannot be bypassed**. This command sends a rating of 7 without the form:

```bash
curl -i -X POST -H "Content-Type: application/json" -d '{"author":"Sam","rating":7,"text":"Great dream heist."}' http://localhost:3000/api/movies/2/reviews
```

It answers `422 Unprocessable Entity` with `{"error":"Invalid review","fields":{"rating":"A whole number from 1 to 5"}}`, and nothing is written to `data/reviews.json`.

### 2. `/movies/2` is static. What happens to a new review without `revalidatePath`, and what does `router.refresh()` do, and not do?

* **Without `revalidatePath`**: the review is saved but **not shown**. Measured with the line commented out: the `POST` answers 201 and `data/reviews.json` contains the review, but `/movies/2` still has the HTML of the build, with `x-nextjs-cache: HIT` and no review. The page has no `revalidate` time, so it stays like that until the next build. With the line back, the first request after the `POST` is a `MISS` (the page is generated again, with the review), and the next one is a `HIT`.
* **`router.refresh()` does**: ask the server for the current page again and update what changed, without a full reload. The state of the Client Components is kept.
* **`router.refresh()` does not**: clear the cache of the **server**. Alone, it receives the same old static page. So both are needed: `revalidatePath` on the server makes the page fresh, then `router.refresh()` in the browser fetches it.

### 3. In session 9, Prisma replaces `data/*.json`. Which files of Movie Night change, and which do not?

* **Changes**: `lib/movies.ts`. The bodies of its functions (`getMovies`, `getMovie`, `getVotes`, `addVote`, `getReviews`, `createReview`, `updateReview`, `deleteReview`) call Prisma instead of `read` and `write`, which disappear. `data/*.json` and `scripts/reset-data.mjs` are replaced by the database and a seed script, and Prisma adds its own files (schema, client, dependencies, `DATABASE_URL`).
* **Does not change**: the pages, the Route Handlers in `app/api/`, the components, `lib/http.ts` and `lib/validate.ts`. They only know the functions and the types of `lib/movies.ts`. If these keep the same names, parameters and results, nobody sees that the data comes from somewhere else. The URLs, the status codes and the JSON of the API stay the same too.

---

## Lab 6 — Movie Night on PostgreSQL

### 1. Why does `addVote` not read the count, add one, then write it?

Read, then write is a **race**: two requests that arrive together both read the same count (say 6), both add one, and both write 7, so one vote is **lost**. With the JSON files of Lab 5, 20 votes at once gave some 500s and lost votes. `upsert` with `count: { increment: 1 }` sends **one statement** to PostgreSQL (`count = count + 1`), which locks the row while it updates it, so concurrent votes wait for each other instead of overwriting each other. Measured: 20 votes at once for movie 4 gave `20 201`, and its count went from 6 to 26.

### 2. After `git clone` on a new computer, which commands create the database and fill it, and in which order?

1. `docker compose up -d`: starts PostgreSQL, with an empty `movie_night` database.
2. `cp .env.example .env`: gives Prisma and the app the `DATABASE_URL`, since `.env` is not in the repository.
3. `npm ci`: installs the pinned packages, and its `postinstall` runs `prisma generate`, which creates `generated/` (not in the repository either).
4. `npx prisma migrate deploy`: applies the committed migrations in `prisma/migrations/`, which create the three tables.
5. `npm run reset-data`: runs `prisma db seed`, which fills the tables from `data/seed/*.json`.

The order matters: the migration needs the database and the URL, and the seed needs the tables. Only then do `npm run build` and `npm start` work, because the build reads the database to prerender `/movies/[id]`.
