# Climb Log

A logbook for climbing gyms: it lists the routes currently set on each wall and lets climbers record their ascents. The pages, data and rendering strategies are described in [PROPOSAL.md](PROPOSAL.md).

## Run it

```bash
npm ci
npm run dev
```

Or, to see the prerendered pages: `npm run build`, then `npm start`. The app is on [http://localhost:3000](http://localhost:3000).

The data is in `data/*.json`, and the API writes into it. `npm run reset-data` restores the sample data from `data/seed/`. Build again after a reset: the prerendered pages keep the data of the last build.

## API routes

| Method and URL | Body | Success | Errors |
|---|---|---|---|
| `GET /api/routes/[id]/ascents` | none | `200`, the ascents of the route, newest first (`[]` if none) | `400` bad id, `404` unknown route |
| `POST /api/routes/[id]/ascents` | `{ climberName, style, date, comment? }` | `201`, the new ascent | `400` bad id or malformed JSON, `422` invalid field, `404` unknown route |
| `POST /api/gyms/[slug]/routes` | `{ name, grade, color, wall }` | `201`, the new route | `400` malformed JSON, `422` invalid field, `404` unknown gym |

Any of them answers `500` if the server fails, without details.

Rules of the fields:

* Ascent: `climberName` 2 to 40 characters, `style` `FLASH`, `REDPOINT` or `ATTEMPT`, `date` a day written `YYYY-MM-DD` and not in the future, `comment` 300 characters or less
* Route: `name` 2 to 60 characters, `grade` from `4a` to `8a` (French scale), `color` one of the colours of `lib/constants.ts`, `wall` 2 to 40 characters

Every error has the same shape. `fields` is only there for a `422`:

```json
{ "error": "Invalid ascent", "fields": { "climberName": "Between 2 and 40 characters" } }
```

### Try them

```bash
curl -i http://localhost:3000/api/routes/2/ascents
```

```bash
curl -i -X POST -H "Content-Type: application/json" -d '{"climberName":"Sam","style":"FLASH","date":"2026-11-20","comment":"Great holds."}' http://localhost:3000/api/routes/2/ascents
```

```bash
curl -i -X POST -H "Content-Type: application/json" -d '{"name":"New Wave","grade":"6b+","color":"blue","wall":"Cave"}' http://localhost:3000/api/gyms/canal-bloc-paris/routes
```

### Where they are used

* `components/ascent-section.tsx` reads the ascents, and reads them again after a new one is logged
* `components/ascent-form.tsx` logs an ascent
* `components/new-route-form.tsx` adds a route. The API route calls `revalidatePath` for the prerendered pages that show it
