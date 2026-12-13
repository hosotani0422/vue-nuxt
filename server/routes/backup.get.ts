import fs from "fs";

export default defineEventHandler(async () => {
  return await fs.readFileSync(`server/memotea.bak`, `utf-8`);
});
