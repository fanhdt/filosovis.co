import { createServer } from "node:http";
import { handler } from "./index.js";

const PORT = Number(process.env.PORT || 8787);

const server = createServer(handler);

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Campaign Builder API listening at http://127.0.0.1:${PORT}`);
});