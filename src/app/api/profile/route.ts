import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_MACRO_TARGETS,
  DEFAULT_PROFILE_MD,
  getProfileConfig,
  saveProfileConfig,
  type MacroTargets,
} from "@/lib/sheets";

export async function GET() {
  try {
    const config = await getProfileConfig();
    return NextResponse.json(config);
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json(
      { error: "Failed to load profile from Google Sheets." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const profileMd =
      typeof body?.profileMd === "string" && body.profileMd.trim()
        ? body.profileMd.trim()
        : DEFAULT_PROFILE_MD;

    const incomingTargets = body?.macroTargets || {};
    const macroTargets: MacroTargets = {
      dailyCalorieTarget:
        Number(incomingTargets.dailyCalorieTarget) ||
        DEFAULT_MACRO_TARGETS.dailyCalorieTarget,
      dailyProteinTarget:
        Number(incomingTargets.dailyProteinTarget) ||
        DEFAULT_MACRO_TARGETS.dailyProteinTarget,
      dailyCarbsTarget:
        Number(incomingTargets.dailyCarbsTarget) ||
        DEFAULT_MACRO_TARGETS.dailyCarbsTarget,
      dailyFatTarget:
        Number(incomingTargets.dailyFatTarget) ||
        DEFAULT_MACRO_TARGETS.dailyFatTarget,
      dailyFiberTarget:
        Number(incomingTargets.dailyFiberTarget) ||
        DEFAULT_MACRO_TARGETS.dailyFiberTarget,
      dailyStepTarget:
        Number(incomingTargets.dailyStepTarget) ||
        DEFAULT_MACRO_TARGETS.dailyStepTarget,
      targetWeightKg: incomingTargets.targetWeightKg
        ? Number(incomingTargets.targetWeightKg)
        : DEFAULT_MACRO_TARGETS.targetWeightKg,
    };

    await saveProfileConfig(profileMd, macroTargets);

    return NextResponse.json({
      saved: true,
      profileMd,
      macroTargets,
    });
  } catch (error) {
    console.error("POST /api/profile error:", error);
    return NextResponse.json(
      { error: "Failed to save profile to Google Sheets." },
      { status: 500 },
    );
  }
}
