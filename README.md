```txt
npm install
npm run dev
```

```txt
npm run deploy
```

[For generating/synchronizing types based on your Worker configuration run](https://developers.cloudflare.com/workers/wrangler/commands/#types):

```txt
npm run cf-typegen
```

Pass the `CloudflareBindings` as generics when instantiation `Hono`:

```ts
// src/index.ts
const app = new Hono<{ Bindings: CloudflareBindings }>()
```
---
##  Load Test Project Results
I have performed a load test to verify the system's scalability.

- **Objective:** Insert 200 student records concurrently.
- **Success:** 200/200 records correctly stored in Supabase.
- **Status:** PASSED ✅

Everything is ready for the demo!
