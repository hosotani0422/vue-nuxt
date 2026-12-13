import fs from "fs";

export default defineEventHandler(async (event): Promise<void> => {
  const body = await readBody(event);
  fs.writeFileSync(`server/${body.name}`, body.data);
});
