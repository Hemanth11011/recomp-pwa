export type NavTab = "chat" | "dashboard" | "log" | "profile";

export interface MacroTargets {
  dailyCalorieTarget: number;
  dailyProteinTarget: number;
  dailyCarbsTarget: number;
  dailyFatTarget: number;
  dailyFiberTarget: number;
  dailyStepTarget: number;
  targetWeightKg?: number;
}

export const DEFAULT_MACRO_TARGETS: MacroTargets = {
  dailyCalorieTarget: 2100,
  dailyProteinTarget: 140,
  dailyCarbsTarget: 210,
  dailyFatTarget: 65,
  dailyFiberTarget: 30,
  dailyStepTarget: 10000,
  targetWeightKg: 72,
};

export const DEFAULT_PROFILE_MD = `## My Body Recomp Context
- Location / Cuisine: South & North Indian home-cooked meals (Bengaluru)
- Cooking Oil Default: Assume 1 tsp (5g) oil/ghee per home-cooked sabzi/curry serving unless specified
- My Whey Protein: 1 scoop = 120 kcal, 24g Protein, 2g Carbs, 1.5g Fat
- Usual Staples:
  - 1 Medium Home Chapati (no ghee): 85 kcal, 3g P, 17g C, 0.5g F
  - 1 Whole Boiled Egg: 72 kcal, 6g P, 0.5g C, 5g F`;

export interface DailyLogEntry {
  date: string; // YYYY-MM-DD
  calories: number;
  proteinGrams: number;
  carbsGrams?: number;
  fatGrams?: number;
  steps?: number;
  waterLiters?: number;
  notes?: string;
}

export interface WeeklyMeasurementEntry {
  date: string; // YYYY-MM-DD
  weightKg: number;
  bodyFatPercent?: number;
  waistCm?: number;
  chestCm?: number;
  armsCm?: number;
  notes?: string;
}

export interface GymConsistencyEntry {
  date: string; // YYYY-MM-DD
  split: string; // e.g., Push, Pull, Legs, Abs, Swim, Walk
  durationMinutes?: number;
  completed: boolean;
  notes?: string;
}

export interface ProfileConfig {
  name: string;
  dailyCalorieTarget: number;
  dailyProteinTarget: number;
  dailyStepTarget: number;
  targetWeightKg?: number;
  goalSummary?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
