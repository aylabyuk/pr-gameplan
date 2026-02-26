import type { EducationLevel } from '../types';

// ── Age Points ──
// 20-29 all map to the max, then decreasing from 30
const AGE_WITH_SPOUSE: Record<number, number> = {
  17: 0, 18: 90, 19: 95,
  20: 100, 21: 100, 22: 100, 23: 100, 24: 100, 25: 100, 26: 100, 27: 100, 28: 100, 29: 100,
  30: 95, 31: 90, 32: 85, 33: 80, 34: 75, 35: 70, 36: 65, 37: 60, 38: 55, 39: 50,
  40: 45, 41: 35, 42: 25, 43: 15, 44: 5, 45: 0,
};

const AGE_WITHOUT_SPOUSE: Record<number, number> = {
  17: 0, 18: 99, 19: 105,
  20: 110, 21: 110, 22: 110, 23: 110, 24: 110, 25: 110, 26: 110, 27: 110, 28: 110, 29: 110,
  30: 105, 31: 99, 32: 94, 33: 88, 34: 83, 35: 77, 36: 72, 37: 66, 38: 61, 39: 55,
  40: 50, 41: 39, 42: 28, 43: 17, 44: 6, 45: 0,
};

export function getAgePoints(age: number, hasSpouse: boolean): number {
  const clamped = age < 17 ? 17 : age > 45 ? 45 : age;
  return hasSpouse ? (AGE_WITH_SPOUSE[clamped] ?? 0) : (AGE_WITHOUT_SPOUSE[clamped] ?? 0);
}

// ── Education Points ──
const EDUCATION_WITH_SPOUSE: Record<EducationLevel, number> = {
  none: 0, secondary: 28, oneYear: 84, twoYear: 91,
  bachelors: 112, twoOrMore: 119, masters: 126, doctoral: 140,
};

const EDUCATION_WITHOUT_SPOUSE: Record<EducationLevel, number> = {
  none: 0, secondary: 30, oneYear: 90, twoYear: 98,
  bachelors: 120, twoOrMore: 128, masters: 135, doctoral: 150,
};

export function getEducationPoints(level: EducationLevel, hasSpouse: boolean): number {
  return hasSpouse ? EDUCATION_WITH_SPOUSE[level] : EDUCATION_WITHOUT_SPOUSE[level];
}

// ── First Official Language (per ability) ──
const FIRST_LANG_WITH_SPOUSE: Record<number, number> = {
  0: 0, 1: 0, 2: 0, 3: 0, 4: 6, 5: 6, 6: 8, 7: 16, 8: 22, 9: 29, 10: 32, 11: 32, 12: 32,
};
const FIRST_LANG_WITHOUT_SPOUSE: Record<number, number> = {
  0: 0, 1: 0, 2: 0, 3: 0, 4: 6, 5: 6, 6: 9, 7: 17, 8: 23, 9: 31, 10: 34, 11: 34, 12: 34,
};

export function getFirstLangPoints(clb: number, hasSpouse: boolean): number {
  const c = Math.max(0, Math.min(12, clb));
  return hasSpouse ? (FIRST_LANG_WITH_SPOUSE[c] ?? 0) : (FIRST_LANG_WITHOUT_SPOUSE[c] ?? 0);
}

// ── Second Official Language (per ability) ──
const SECOND_LANG_POINTS: Record<number, number> = {
  0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 1, 6: 1, 7: 3, 8: 3, 9: 6, 10: 6, 11: 6, 12: 6,
};

export function getSecondLangPoints(clb: number): number {
  const c = Math.max(0, Math.min(12, clb));
  return SECOND_LANG_POINTS[c] ?? 0;
}

// ── Canadian Work Experience ──
const CAN_WORK_WITH_SPOUSE = [0, 35, 46, 56, 63, 70]; // index = years (0-5+)
const CAN_WORK_WITHOUT_SPOUSE = [0, 40, 53, 64, 72, 80];

export function getCanadianWorkPoints(years: number, hasSpouse: boolean): number {
  const idx = Math.max(0, Math.min(5, years));
  return hasSpouse ? CAN_WORK_WITH_SPOUSE[idx] : CAN_WORK_WITHOUT_SPOUSE[idx];
}

// ── Spouse Education ──
const SPOUSE_EDUCATION: Record<EducationLevel, number> = {
  none: 0, secondary: 2, oneYear: 6, twoYear: 7,
  bachelors: 8, twoOrMore: 9, masters: 10, doctoral: 10,
};

export function getSpouseEducationPoints(level: EducationLevel): number {
  return SPOUSE_EDUCATION[level];
}

// ── Spouse Language (per ability) ──
const SPOUSE_LANG: Record<number, number> = {
  0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 1, 6: 1, 7: 3, 8: 3, 9: 5, 10: 5, 11: 5, 12: 5,
};

export function getSpouseLangPoints(clb: number): number {
  const c = Math.max(0, Math.min(12, clb));
  return SPOUSE_LANG[c] ?? 0;
}

// ── Spouse Canadian Work Experience ──
const SPOUSE_CAN_WORK = [0, 5, 7, 8, 9, 10]; // index = years

export function getSpouseCanadianWorkPoints(years: number): number {
  return SPOUSE_CAN_WORK[Math.max(0, Math.min(5, years))];
}

// ── Education level numeric rank for skill transferability ──
// IRCC skill transferability has 3 tiers:
//   0 = secondary school or less
//   1 = post-secondary credential of one year or longer (single credential, any length)
//   2 = two or more post-secondary credentials (at least one 3+ years)
export function getEducationRank(level: EducationLevel): number {
  if (level === 'none' || level === 'secondary') return 0;
  if (level === 'twoOrMore') return 2;
  return 1; // oneYear, twoYear, bachelors, masters, doctoral (single credential)
}
