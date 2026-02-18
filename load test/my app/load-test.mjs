import postgres from 'postgres';

async function runLoadTest() {
    const dbUrl = "postgresql://postgres.zzbgprciurgjjbzkepxg:PisholShahrzad@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres";
    const sql = postgres(dbUrl);
    
    console.log("⏳ Generating 200 dummy records...");

    const students = Array.from({ length: 200 }).map((_, i) => ({
        name: `Student ${i + 1}`,
        email: `student${i + 1}@example.com`
    }));

    try {
        await sql`INSERT INTO students ${sql(students, 'name', 'email')}`;
        console.log("✅ SUCCESS: 200 records inserted into 'students' table.");
    } catch (e) {
        console.error("❌ ERROR:", e.message);
    } finally {
        await sql.end();
    }
}

runLoadTest();
