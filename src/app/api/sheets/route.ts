import { NextRequest, NextResponse } from "next/server";
import {
  getAllSheetData,
  getSheetsClient,
  SPREADSHEET_ID,
  upsertDailyLog,
} from "@/lib/sheets";

export async function GET() {
  try {
    const data = await getAllSheetData();
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/sheets error:", error);
    return NextResponse.json(
      { error: "Failed to fetch Google Sheets data." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sheet = body?.sheet || "Daily_Log";

    if (sheet === "Daily_Log") {
      const result = await upsertDailyLog(body.entry || body);
      return NextResponse.json({ ok: true, result });
    }

    if (sheet === "Weekly_Measurements" || sheet === "Gym_Consistency") {
      const values = Array.isArray(body?.values) ? body.values : null;
      if (!values || values.length === 0) {
        return NextResponse.json(
          { error: "Missing row values array." },
          { status: 400 },
        );
      }

      const sheets = getSheetsClient();
      await sheets.spreadsheets.values.append({
        spreadsheetId: SPREADSHEET_ID,
        range: `${sheet}!A2:Z`,
        valueInputOption: "USER_ENTERED",
        insertDataOption: "INSERT_ROWS",
        requestBody: {
          values: [values],
        },
      });

      return NextResponse.json({ ok: true, sheet, appended: values });
    }

    return NextResponse.json(
      { error: `Unsupported target sheet: ${sheet}` },
      { status: 400 },
    );
  } catch (error) {
    console.error("POST /api/sheets error:", error);
    return NextResponse.json(
      { error: "Failed to write to Google Sheets." },
      { status: 500 },
    );
  }
}
