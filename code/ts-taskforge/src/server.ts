import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { TaskStore } from "./store.ts";
import { HttpError, type NewTask } from "./types.ts";

const store = new TaskStore("data/tasks.json");
await store.load();

async function readJson<T>(req: IncomingMessage): Promise<T> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as T;
  } catch {
    throw new HttpError(400, "body is not valid json");
  }
}

function send(res: ServerResponse, status: number, body?: unknown): void {
  if (body === undefined) {
    res.writeHead(status).end();
    return;
  }
  res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
}

async function route(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? "/", "http://localhost");
  const parts = url.pathname.split("/").filter(Boolean); // ["tasks", "3", "done"]
  const method = req.method ?? "GET";

  if (parts[0] !== "tasks") throw new HttpError(404, "not found");
  const id = parts[1] ? Number(parts[1]) : undefined;
  if (id !== undefined && !Number.isInteger(id)) throw new HttpError(400, "bad id");

  if (method === "GET" && id === undefined) {
    const done = url.searchParams.get("done");
    return send(res, 200, store.list(done === null ? {} : { done: done === "true" }));
  }
  if (method === "POST" && id === undefined) {
    return send(res, 201, await store.create(await readJson<NewTask>(req)));
  }
  if (method === "GET" && id !== undefined && parts.length === 2) {
    return send(res, 200, store.get(id));
  }
  if (method === "POST" && id !== undefined && parts[2] === "done") {
    return send(res, 200, await store.complete(id));
  }
  if (method === "DELETE" && id !== undefined && parts.length === 2) {
    await store.remove(id);
    return send(res, 204);
  }
  throw new HttpError(405, `${method} not allowed here`);
}

const server = createServer((req, res) => {
  route(req, res).catch((err: unknown) => {
    if (err instanceof HttpError) return send(res, err.status, { error: err.message });
    console.error(err);
    send(res, 500, { error: "internal error" });
  });
});

const port = Number(process.env.PORT ?? 3000);
server.listen(port, () => console.log(`TaskForge API on http://localhost:${port}/tasks`));
