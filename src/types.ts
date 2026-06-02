export interface ZodiacSign {
  name: string;
  symbol: string;
  element: "Fire" | "Earth" | "Air" | "Water";
  traits: string[];
}

export interface ChineseZodiac {
  animal: string;
  symbol: string;
  element: "Wood" | "Fire" | "Earth" | "Metal" | "Water";
  traits: string[];
  compatibility: string;
}

export interface MoonPhase {
  name: string;
  symbol: string;
  description: string;
}

export interface TimeMilestone {
  label: string;
  date: Date;
  passed: boolean;
  daysRemainingOrAgo: number;
}

export interface AgeResults {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalWeeks: number;
  totalDays: number;
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
  totalMilliseconds: number;
  
  dayOfWeekBorn: string;
  leapYearsLived: number;
  birthdayCountdown: {
    daysLeft: number;
    weekday: string;
    nextBirthdayDate: Date;
    isToday: boolean;
    weekdayFunFact: string;
  };
  astrology: {
    western: ZodiacSign;
    chinese: ChineseZodiac;
    birthstone: string;
    birthFlower: string;
    birthstoneDescription: string;
  };
  moonPhase: MoonPhase;
  milestones: TimeMilestone[];
  dobFormatted: string;
  targetFormatted: string;
}

export interface ComparisonProfile {
  id: string;
  name: string;
  dob: string;
  isCustom?: boolean;
}
