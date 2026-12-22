import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { text } from "node:stream/consumers";
import type { ReceivedRequest } from "./received-request";

export const REJECTED = "rejected";

const ROUTE = /^\/([a-z]+)\/([^/]+)(\/.*)$/;
const LOCALHOST = "127.0.0.1";

export const startLocalApi = async () => {
  const received = new Map<string, ReceivedRequest>();
  const server = createServer(async (request, response) => {
    const [, outcome = "", run = "", path = ""] = ROUTE.exec(request.url ?? "") ?? [];
    const body = await text(request);
    received.set(`${outcome}/${run}`, { method: request.method ?? "", path, headers: request.headers, body });
    const rejected = outcome === REJECTED;
    response.writeHead(rejected ? 401 : 200, { "Content-Type": "application/json" });
    response.end(JSON.stringify(rejected ? { message: "Unauthorized" } : { id: "example" }));
  });
  await new Promise<void>((resolve) => server.listen(0, LOCALHOST, resolve));
  const { port } = server.address() as AddressInfo;
  return { url: `http://${LOCALHOST}:${port}`, received, close: () => server.close() };
};
