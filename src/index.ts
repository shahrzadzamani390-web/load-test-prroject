// Explicitly defining types to solve "Cannot find name" errors
interface QueueMessage {
  action: string;
}

interface Message<T> {
  readonly id: string;
  readonly timestamp: Date;
  readonly body: T;
}

interface MessageBatch<T> {
  readonly queue: string;
  readonly messages: Message<T>[];
  retryAll(): void;
}

export interface Env {
  DATABASE_URL: string;
  STUDENT_UPDATES_QUEUE: {
    send(message: any): Promise<void>;
  };
}

export default {
  // HTTP Producer: Fast & Light
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return new Response("OK", { status: 200 });
    }

    if (url.pathname === "/sync" && request.method === "POST") {
      // Just sending a signal to the Queue to avoid 1102 CPU limits
      await env.STUDENT_UPDATES_QUEUE.send({ action: "START_FULL_SYNC" });
      
      return new Response(JSON.stringify({ enqueued: 200, message: "Sync job enqueued." }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response("Not Found. Use POST /sync", { status: 404 });
  },

  // Background Consumer: Where the sync actually happens
  async queue(batch: MessageBatch<QueueMessage>, env: Env): Promise<void> {
    console.log(`Processing batch of ${batch.messages.length} messages`);
    // Joseph's sync logic will be triggered here
  }
};