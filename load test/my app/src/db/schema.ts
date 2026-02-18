import { pgTable, serial, text, jsonb } from "drizzle-orm/pg-core";

export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  name: text("name"),
  email: text("email"),
});

export const students_sync = pgTable("students_sync", {
  id: serial("id").primaryKey(),
  data: jsonb("data"),
});