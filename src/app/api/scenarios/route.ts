import { NextResponse } from "next/server";
import { ensureTable, getDb } from "@/app/lib/db";
import { calculateEstimate, WorkloadInput } from "@/app/lib/calculator";
import crypto from "crypto";

export async function GET() {
  try {
    await ensureTable();
    const sql = getDb();
    const rows = await sql`SELECT id, name, input, result, created_at FROM scenarios ORDER BY created_at DESC LIMIT 50`;
    return NextResponse.json(rows);
  } catch (err) {
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as WorkloadInput;
    const id = crypto.randomBytes(4).toString("hex");
    const name = body.name?.trim() || `Scenario ${id}`;
    const result = calculateEstimate(body);

    await ensureTable();
    const sql = getDb();
    await sql`
      INSERT INTO scenarios (id, name, input, result)
      VALUES (${id}, ${name}, ${JSON.stringify(body)}, ${JSON.stringify(result)})
    `;

    return NextResponse.json({ id, name, input: body, result }, { status: 201 });
  } catch (err: any) {
    console.error("SAVE SCENARIO ERROR:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to save scenario" },
      { status: 500 }
    );
  }
}