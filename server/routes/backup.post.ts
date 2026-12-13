import fs from "fs";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  fs.writeFileSync(`server/${body.name}`, body.data);
});
