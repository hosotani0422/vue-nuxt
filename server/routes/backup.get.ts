import fs from "fs";

export default defineEventHandler(async (): Promise<string> => {
  return await fs.readFileSync(`server/memotea.bak`, `utf-8`);
});
