import postgres from 'postgres';

// This function now receives 'env' to access the secret password
async function performSync(env) {
  // Use the secret variable from Cloudflare Environment
  const sql = postgres(env.DATABASE_URL);
  
  try {
    // 1. Fetch data from source
    const result = await sql`SELECT * FROM students`;
    
    if (result.length > 0) {
      for (const row of result) {
        // 2. Sync with UPSERT logic (Update if exists, Insert if new)
        await sql`
          INSERT INTO students_sync (id, data) 
          VALUES (${row.id}, ${sql.json(row)})
          ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data
        `;
      }
    }
    
    await sql.end();
    return { 
      status: "success", 
      count: result.length, 
      timestamp: new Date().toISOString() 
    };
  } catch (e) {
    if (sql) await sql.end();
    throw e;
  }
}

export default {
  // Manual Trigger (Browser)
  async fetch(request, env, ctx) {
    try {
      const info = await performSync(env);
      return new Response(JSON.stringify(info), { 
        headers: { "Content-Type": "application/json" } 
      });
    } catch (e) {
      return new Response(JSON.stringify({ status: "error", message: e.message }), { 
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }
  },

  // Automatic Trigger (Cron)
  async scheduled(event, env, ctx) {
    ctx.waitUntil(performSync(env));
  }
};