import { migrate } from "drizzle-orm/postgres-js/migrator";
import { connect } from "./db";

const { sql, db } = connect();
await migrate(db, { migrationsFolder: "./drizzle" });
console.log("✓ Migrações aplicadas");
await sql.end();
