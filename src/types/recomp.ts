export type NavTab = "chat" | "dashboard" | "log" | "profile";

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
