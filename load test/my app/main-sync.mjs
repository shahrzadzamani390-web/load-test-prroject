import postgres from 'postgres';

export default {
  async fetch(request, env, ctx) {
    const sql = postgres("postgresql://postgres.zzbgprciurgjjbzkepxg:PisholShahrzad@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres");

    try {
      const result = await sql`SELECT * FROM students`;
      if (result.length > 0) {
        for (const row of result) {
          await sql`
            INSERT INTO students_sync (id, data) 
            VALUES (${row.id}, ${sql.json(row)})
            ON CONFLICT (id) DO NOTHING
          `;
        }
      }
      await sql.end();
      return new Response(JSON.stringify({ status: "success", message: "Sync Completed!", count: result.length }), {
        headers: { "Content-Type": "application/json" }
      });
    } catch (e) {
      await sql.end();
      return new Response(JSON.stringify({ status: "error", message: e.message }), {
        status: 500, headers: { "Content-Type": "application/json" }
      });
    }
  }
};