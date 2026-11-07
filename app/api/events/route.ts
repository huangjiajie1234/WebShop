import { Client } from "pg";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return new Response("缺少数据库连接", { status: 500 });
  }

  const client = new Client({ connectionString });
  await client.connect();
  await client.query("LISTEN catalog");

  const encoder = new TextEncoder();
  let heartbeat: ReturnType<typeof setInterval> | undefined;

  const close = async () => {
    if (heartbeat) clearInterval(heartbeat);
    heartbeat = undefined;
    await client.end().catch(() => {});
  };

  const stream = new ReadableStream({
    start(controller) {
      const send = (chunk: string) => {
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          void close();
        }
      };

      send("retry: 3000\n\n");
      client.on("notification", (message) => {
        if (!message.payload) return;
        send(`data: ${message.payload}\n\n`);
      });
      heartbeat = setInterval(() => send(": ping\n\n"), 15000);

      request.signal.addEventListener("abort", () => {
        void close().finally(() => {
          try {
            controller.close();
          } catch {
            // already closed
          }
        });
      });
    },
    cancel() {
      return close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
