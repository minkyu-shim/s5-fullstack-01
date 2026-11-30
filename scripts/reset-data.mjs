// npm run reset-data: copies data/seed/*.json back over data/, after tests.
// gyms.json is never written by the app, so it has no seed.
import { copyFileSync } from "node:fs";

for (const file of ["routes.json", "ascents.json"]) {
  copyFileSync(new URL(`../data/seed/${file}`, import.meta.url), new URL(`../data/${file}`, import.meta.url));
}
console.log("data/ restored from data/seed/");
