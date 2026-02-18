import postgres from 'postgres';

export default {
  async fetch(request: Request, env: any) {
    // Database connection using environment variable
    const sql = postgres(env.DATABASE_URL);

    try {
      // 1. Fetching all records from source table
      const students = await sql`SELECT * FROM students`;

      for (const student of students) {
        try {
          // 2. Syncing data to the destination table in JSONB format
          await sql`
            INSERT INTO students_sync (data) 
            VALUES (${sql.json(student)})
          `;

          // 3. Logging successful sync
          await sql`
            INSERT INTO sync_logs (record_id, status) 
            VALUES (${student.id}, 'SUCCESS')
          `;
        } catch (err: any) {
          // 4. Logging failed sync with error message
          await sql`
            INSERT INTO sync_logs (record_id, status, error_message) 
            VALUES (${student.id}, 'FAILED', ${err.message})
          `;
        }
      }

      return new Response("Sync Process Completed Successfully!", { status: 200 });
    } catch (e: any) {
      return new Response("Critical Error: " + e.message, { status: 500 });
    } finally {
      await sql.end();
    }
  },
};