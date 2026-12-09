import { google } from "googleapis";
import {
  DEFAULT_MACRO_TARGETS,
  DEFAULT_PROFILE_MD,
  type MacroTargets,
} from "@/types/recomp";

export { DEFAULT_MACRO_TARGETS, DEFAULT_PROFILE_MD, type MacroTargets };

export function getSheetsClient() {
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/^["']|["']$/g, "")
    .replace(/\\n/g, "\n")
    .trim();

  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  return google.sheets({ version: "v4", auth });
}

export const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_SPREADSHEET_ID!;

export interface UpsertDailyLogInput {
  date?: string; // YYYY-MM-DD (defaults to today in IST)
  dayType?: string;
  calories?: number;
  proteinGrams?: number;
  carbsGrams?: number;
  fatGrams?: number;
  fiberGrams?: number;
  steps?: number;
  workoutSplit?: string;
  notes?: string;
  mode?: "add" | "replace"; // 'add' accumulates meal macros onto today's totals; 'replace' overwrites
}

export function getTodayDateString(): string {
  // Format YYYY-MM-DD in Asia/Kolkata timezone
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(new Date());
}

export async function getProfileConfig(): Promise<{
  profileMd: string;
  macroTargets: MacroTargets;
  isDefault: boolean;
}> {
  const sheets = getSheetsClient();
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "Profile_Config!A2:B2",
  });

  const row = response.data.values?.[0] || [];
  const rawProfileMd = typeof row[0] === "string" ? row[0].trim() : "";
  const rawTargets = typeof row[1] === "string" ? row[1].trim() : "";

  let parsedTargets: MacroTargets = { ...DEFAULT_MACRO_TARGETS };
  if (rawTargets) {
    try {
      const json = JSON.parse(rawTargets);
      parsedTargets = {
        ...DEFAULT_MACRO_TARGETS,
        ...json,
      };
    } catch {
      // Fall back to defaults if B2 isn't valid JSON yet
    }
  }

  return {
    profileMd: rawProfileMd || DEFAULT_PROFILE_MD,
    macroTargets: parsedTargets,
    isDefault: !rawProfileMd && !rawTargets,
  };
}

export async function saveProfileConfig(
  profileMd: string,
  macroTargets: MacroTargets,
): Promise<void> {
  const sheets = getSheetsClient();
  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: "Profile_Config!A2:B2",
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [[profileMd, JSON.stringify(macroTargets)]],
    },
  });
}

// Reads Daily_Log!A2:J, checks if a row for the target date (YYYY-MM-DD) already exists:
// - If yes: adds incoming meal calories/macros onto today's existing totals (or updates steps/workoutSplit) and updates Daily_Log!A{rowIndex}:J{rowIndex}.
// - If no: appends a fresh row for that date.
export async function upsertDailyLog(entry: UpsertDailyLogInput) {
  const sheets = getSheetsClient();
  const targetDate = entry.date?.trim() || getTodayDateString();
  const mode = entry.mode ?? "add";

  const existingRes = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "Daily_Log!A2:J",
  });

  const rows = existingRes.data.values || [];
  const matchIndex = rows.findIndex(
    (row) => (row[0] || "").trim() === targetDate,
  );

  const toNum = (val: unknown): number => {
    const n = Number(val);
    return Number.isFinite(n) ? n : 0;
  };

  if (matchIndex !== -1) {
    const sheetRowNumber = matchIndex + 2; // A2 is index 0 -> row 2
    const current = rows[matchIndex];

    const currentDayType = current[1] || "";
    const currentCalories = toNum(current[2]);
    const currentProtein = toNum(current[3]);
    const currentCarbs = toNum(current[4]);
    const currentFat = toNum(current[5]);
    const currentFiber = toNum(current[6]);
    const currentSteps = toNum(current[7]);
    const currentWorkoutSplit = current[8] || "";
    const currentNotes = current[9] || "";

    const nextCalories =
      entry.calories !== undefined
        ? mode === "replace"
          ? entry.calories
          : currentCalories + entry.calories
        : currentCalories;

    const nextProtein =
      entry.proteinGrams !== undefined
        ? mode === "replace"
          ? entry.proteinGrams
          : currentProtein + entry.proteinGrams
        : currentProtein;

    const nextCarbs =
      entry.carbsGrams !== undefined
        ? mode === "replace"
          ? entry.carbsGrams
          : currentCarbs + entry.carbsGrams
        : currentCarbs;

    const nextFat =
      entry.fatGrams !== undefined
        ? mode === "replace"
          ? entry.fatGrams
          : currentFat + entry.fatGrams
        : currentFat;

    const nextFiber =
      entry.fiberGrams !== undefined
        ? mode === "replace"
          ? entry.fiberGrams
          : currentFiber + entry.fiberGrams
        : currentFiber;

    const nextSteps =
      entry.steps !== undefined
        ? mode === "replace"
          ? entry.steps
          : Math.max(currentSteps, entry.steps)
        : currentSteps;

    const nextDayType = entry.dayType?.trim() || currentDayType || "Training";
    const nextWorkoutSplit = entry.workoutSplit?.trim() || currentWorkoutSplit;
    const nextNotes = entry.notes?.trim()
      ? currentNotes && mode === "add"
        ? `${currentNotes}; ${entry.notes.trim()}`
        : entry.notes.trim()
      : currentNotes;

    const updatedRow = [
      targetDate,
      nextDayType,
      Math.round(nextCalories),
      Number(nextProtein.toFixed(1)),
      Number(nextCarbs.toFixed(1)),
      Number(nextFat.toFixed(1)),
      Number(nextFiber.toFixed(1)),
      Math.round(nextSteps),
      nextWorkoutSplit,
      nextNotes,
    ];

    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `Daily_Log!A${sheetRowNumber}:J${sheetRowNumber}`,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [updatedRow],
      },
    });

    return {
      action: "updated" as const,
      rowNumber: sheetRowNumber,
      row: updatedRow,
    };
  }

  const newRow = [
    targetDate,
    entry.dayType?.trim() || "Training",
    Math.round(entry.calories ?? 0),
    Number((entry.proteinGrams ?? 0).toFixed(1)),
    Number((entry.carbsGrams ?? 0).toFixed(1)),
    Number((entry.fatGrams ?? 0).toFixed(1)),
    Number((entry.fiberGrams ?? 0).toFixed(1)),
    Math.round(entry.steps ?? 0),
    entry.workoutSplit?.trim() || "",
    entry.notes?.trim() || "",
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: "Daily_Log!A2:J",
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [newRow],
    },
  });

  return { action: "appended" as const, row: newRow };
}

export async function getAllSheetData() {
  const sheets = getSheetsClient();
  const [dailyRes, weeklyRes, gymRes, profile] = await Promise.all([
    sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: "Daily_Log!A1:J",
    }),
    sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: "Weekly_Measurements!A1:Z",
    }),
    sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: "Gym_Consistency!A1:Z",
    }),
    getProfileConfig(),
  ]);

  return {
    dailyLog: dailyRes.data.values || [],
    weeklyMeasurements: weeklyRes.data.values || [],
    gymConsistency: gymRes.data.values || [],
    profile,
  };
}
