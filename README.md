# Climb Log

A logbook for climbing gyms: it lists the routes currently set on each wall and lets climbers record their ascents. The pages, data and rendering strategies are described in [PROPOSAL.md](PROPOSAL.md).

The data is in PostgreSQL, through Prisma 7. Node.js 20 or later and Docker Desktop are needed.

## Run it from a fresh clone

```bash
docker compose up -d
cp .env.example .env
npm ci
npx prisma migrate deploy
npm run reset-data
npm run build
npm start
```

The app is on [http://localhost:3000](http://localhost:3000).

* `docker compose up -d` starts PostgreSQL 17 on port **5433** of this computer, so it does not collide with another PostgreSQL on 5432. `docker compose ps` must show the service `db` as running.
* `npm ci` also runs `prisma generate` (the `postinstall` script), which writes the client to `generated/`.
* `npx prisma migrate deploy` creates the tables.
* `npm run reset-data` empties the tables and fills them with `data/seed/*.json`: 3 gyms, 12 routes, 9 ascents. Run it again whenever tests have filled the database.
* The database must be running during `npm run build`: the home page and the gym pages are prerendered from it.

To work on the code: `npm run dev`, and `npm run db:migrate` after a change of `prisma/schema.prisma`. `npx prisma studio` shows the tables in the browser.

Without Docker, create a free PostgreSQL database on [Neon](https://neon.tech) and put its connection string in `.env` as `DATABASE_URL`.

## Data

`prisma/schema.prisma` has three models:

* **Gym**: `slug` is unique, it is in the URLs. Gyms are created by the seed only. A gym that still has routes cannot be deleted (`onDelete: Restrict`).
* **Route**: belongs to a gym. `removedAt` is empty while the route is on the wall. `ascentCount` is a counter, changed with `increment` and `decrement` in the same transaction as the ascent.
* **Ascent**: belongs to a route, with a style `FLASH`, `REDPOINT` or `ATTEMPT`. Deleting a route deletes its ascents (`onDelete: Cascade`).

The pages and the API routes call the functions of `lib/data.ts`, the only file that queries the database.

## API routes

| Method and URL | Body | Success | Errors |
|---|---|---|---|
| `GET /api/gyms/[slug]/routes` | none | `200`, the routes on the wall | `404` unknown gym |
| `POST /api/gyms/[slug]/routes` | `{ name, grade, color, wall }` | `201`, the new route | `400` malformed JSON, `422` invalid field, `404` unknown gym |
| `GET /api/routes/[id]` | none | `200`, the route | `400` bad id, `404` unknown route |
| `PATCH /api/routes/[id]` | some of `{ name, grade, color, wall, removed }` | `200`, the route | `400` bad id or malformed JSON, `422` invalid field or nothing to change, `404` unknown route |
| `DELETE /api/routes/[id]` | none | `204`, no body. The ascents of the route are deleted too | `400` bad id, `404` unknown route |
| `GET /api/routes/[id]/ascents` | none | `200`, the ascents of the route, newest first (`[]` if none) | `400` bad id, `404` unknown route |
| `POST /api/routes/[id]/ascents` | `{ climberName, style, date, comment? }` | `201`, the new ascent | `400` bad id or malformed JSON, `422` invalid field, `404` unknown route |
| `DELETE /api/ascents/[id]` | none | `204`, no body | `400` bad id, `404` unknown ascent |

Any of them answers `500` if the server fails, without details.

Rules of the fields:

* Route: `name` 2 to 60 characters, `grade` from `4a` to `8a` (French scale), `color` one of the colours of `lib/constants.ts`, `wall` 2 to 40 characters. In a `PATCH`, `removed: true` takes the route off the wall today, `false` puts it back
* Ascent: `climberName` 2 to 40 characters, `style` `FLASH`, `REDPOINT` or `ATTEMPT`, `date` a day written `YYYY-MM-DD` and not in the future, `comment` 300 characters or less

Every error has the same shape. `fields` is only there for an invalid field:

```json
{ "error": "Invalid ascent", "fields": { "climberName": "Between 2 and 40 characters" } }
```

### Try them

After `npm run reset-data`, in this order:

```bash
curl -i http://localhost:3000/api/gyms/canal-bloc-paris/routes
```

```bash
curl -i -X POST -H "Content-Type: application/json" -d '{"name":"New Wave","grade":"6b+","color":"blue","wall":"Cave"}' http://localhost:3000/api/gyms/canal-bloc-paris/routes
```

```bash
curl -i http://localhost:3000/api/routes/2
```

```bash
curl -i -X PATCH -H "Content-Type: application/json" -d '{"grade":"6b","removed":true}' http://localhost:3000/api/routes/2
```

```bash
curl -i http://localhost:3000/api/routes/2/ascents
```

```bash
curl -i -X POST -H "Content-Type: application/json" -d '{"climberName":"Sam","style":"FLASH","date":"2026-11-20","comment":"Great holds."}' http://localhost:3000/api/routes/2/ascents
```

```bash
curl -i -X DELETE http://localhost:3000/api/ascents/2
```

```bash
curl -i -X DELETE http://localhost:3000/api/routes/2
```

### Where they are used

* `app/routes/[id]/page.tsx`: `components/route-actions.tsx` edits the route (`PATCH`), marks it as removed or puts it back (`PATCH`), and deletes it (`DELETE`). `components/ascent-section.tsx` reads the ascents, logs one with `components/ascent-form.tsx`, and deletes one, then reads them again
* `app/gyms/[slug]/routes/new/page.tsx`: `components/new-route-form.tsx` adds a route

After a write, the API route calls `revalidatePath` for the prerendered pages that show routes or ascent counts, and the page calls `router.refresh()`.
