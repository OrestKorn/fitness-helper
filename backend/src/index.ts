import http from "node:http";
import express from "express";
import cors from "cors";
import { router } from "./api/routes.js";
import { attachWebSocket } from "./api/ws.js";

const app = express();

const allowed = (process.env.FRONTEND_ORIGIN ?? "*")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowed.length === 1 && allowed[0] === "*" ? true : allowed,
  }),
);
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/", router);

const server = http.createServer(app);
attachWebSocket(server);

const port = Number(process.env.PORT ?? 8080);
server.listen(port, () => {
  console.log(`[backend] listening on :${port}`);
});
