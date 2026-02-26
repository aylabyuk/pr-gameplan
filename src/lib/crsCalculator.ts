import type { CrsState, CrsBreakdown, CLBScores } from '../types';
import {
  getAgePoints,
  getEducationPoints,
  getFirstLangPoints,
  getSecondLangPoints,
  getCanadianWorkPoints,
  getSpouseEducationPoints,
  getSpouseLangPoints,
  getSpouseCanadianWorkPoints,
  getEducationRank,
} from '../data/crsPointTables';

function sumLangPoints(clb: CLBScores | null, fn: (clb: number) => number): number {
  if (!clb) return 0;
  return fn(clb.listening) + fn(clb.reading) + fn(clb.writing) + fn(clb.speaking);
}

function minClb(clb: CLBScores | null): number {
  if (!clb) return 0;
  return Math.min(clb.listening, clb.reading, clb.writing, clb.speaking);
}

function allAtLeast(clb: CLBScores | null, level: number): boolean {
  return minClb(clb) >= level;
}

// ── Skill Transferability ──
// IRCC groups: Education (lang+canWork, cap 50), Foreign Work (lang+canWork, cap 50),
// Trade Cert (cap 50). Overall cap 100.
function calcSkillTransferability(profile: CrsState, canadianWorkYears: number) {
  const eduRank = getEducationRank(profile.education);
  const firstClb = profile.firstLanguage.clbScores;
  const clb7Plus = allAtLeast(firstClb, 7);
  const clb9Plus = allAtLeast(firstClb, 9);
  const canWork = canadianWorkYears;
  const foreignWork = profile.foreignWorkExperienceYears;

  // Education + Language
  let eduLang = 0;
  if (clb9Plus && eduRank >= 2) eduLang = 50;
  else if (clb9Plus && eduRank === 1) eduLang = 25;
  else if (clb7Plus && eduRank >= 2) eduLang = 25;
  else if (clb7Plus && eduRank === 1) eduLang = 13;

  // Education + Canadian Work Experience
  let eduWork = 0;
  if (canWork >= 2 && eduRank >= 2) eduWork = 50;
  else if (canWork >= 2 && eduRank === 1) eduWork = 25;
  else if (canWork >= 1 && eduRank >= 2) eduWork = 25;
  else if (canWork >= 1 && eduRank === 1) eduWork = 13;

  // Foreign Work + Language
  let fwLang = 0;
  if (foreignWork >= 3 && clb9Plus) fwLang = 50;
  else if (foreignWork >= 3 && clb7Plus) fwLang = 25;
  else if (foreignWork >= 1 && clb9Plus) fwLang = 25;
  else if (foreignWork >= 1 && clb7Plus) fwLang = 13;

  // Foreign Work + Canadian Work
  let fwWork = 0;
  if (foreignWork >= 3 && canWork >= 2) fwWork = 50;
  else if (foreignWork >= 3 && canWork >= 1) fwWork = 25;
  else if (foreignWork >= 1 && canWork >= 2) fwWork = 25;
  else if (foreignWork >= 1 && canWork >= 1) fwWork = 13;

  // Trade Certificate + Language
  let trade = 0;
  if (profile.hasTradeQualification) {
    if (clb7Plus) trade = 50;
    else if (allAtLeast(firstClb, 5)) trade = 25;
  }

  // Each group capped at 50, overall at 100
  const education = Math.min(50, eduLang + eduWork);
  const foreignWorkTotal = Math.min(50, fwLang + fwWork);
  const tradeQualification = Math.min(50, trade);
  const subtotal = Math.min(100, education + foreignWorkTotal + tradeQualification);

  return { education, foreignWork: foreignWorkTotal, tradeQualification, subtotal };
}

// ── Additional Points ──
function calcAdditionalPoints(profile: CrsState) {
  const provincialNomination = profile.provincialNomination ? 600 : 0;
  const siblingInCanada = profile.siblingInCanada ? 15 : 0;

  let canadianEducation = 0;
  if (profile.canadianEducationYears >= 3) canadianEducation = 30;
  else if (profile.canadianEducationYears >= 1) canadianEducation = 15;

  // French language bonus — determine which language is French
  let frenchClb: CLBScores | null = null;
  let englishClb: CLBScores | null = null;

  const firstType = profile.firstLanguage.testType;
  const secondType = profile.secondLanguage.testType;

  if (firstType === 'TEF' || firstType === 'TCF') {
    frenchClb = profile.firstLanguage.clbScores;
    englishClb = profile.secondLanguage.clbScores;
  } else if (secondType === 'TEF' || secondType === 'TCF') {
    frenchClb = profile.secondLanguage.clbScores;
    englishClb = profile.firstLanguage.clbScores;
  }

  let frenchAbility = 0;
  if (frenchClb && allAtLeast(frenchClb, 7)) {
    if (englishClb && allAtLeast(englishClb, 5)) {
      frenchAbility = 50;
    } else {
      frenchAbility = 25;
    }
  }

  const subtotal = Math.min(600, provincialNomination + siblingInCanada + canadianEducation + frenchAbility);
  return { provincialNomination, siblingInCanada, frenchAbility, canadianEducation, subtotal };
}

export function fullYearsSince(dateStr: string): number {
  const d = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  let years = now.getFullYear() - d.getFullYear();
  const monthDiff = now.getMonth() - d.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < d.getDate())) {
    years--;
  }
  return Math.max(0, years);
}

export function ageFromBirthday(birthday: string): number {
  const bd = new Date(birthday + 'T00:00:00');
  const now = new Date();
  let age = now.getFullYear() - bd.getFullYear();
  const monthDiff = now.getMonth() - bd.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < bd.getDate())) {
    age--;
  }
  return age;
}

function nextAnniversary(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  const years = fullYearsSince(dateStr);
  const next = new Date(d.getFullYear() + years + 1, d.getMonth(), d.getDate());
  if (next <= now) next.setFullYear(next.getFullYear() + 1);
  return next.toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });
}

function shiftDateBack(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  d.setFullYear(d.getFullYear() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export interface PointChange {
  delta: number;
  dateLabel: string;
}

export function getUpcomingChanges(profile: CrsState, current: CrsBreakdown): Record<string, PointChange> {
  const changes: Record<string, PointChange> = {};
  const currentAge = ageFromBirthday(profile.birthday);
  const currentWorkYears = fullYearsSince(profile.canadianWorkStartDate);

  // Age change on next birthday
  if (currentAge >= 17 && currentAge < 45) {
    const futureAge = calculateCrs({ ...profile, birthday: shiftDateBack(profile.birthday) });
    const delta = futureAge.coreHumanCapital.age - current.coreHumanCapital.age;
    if (delta !== 0) {
      changes.age = { delta, dateLabel: nextAnniversary(profile.birthday) };
    }
  }

  // Work change on next anniversary (affects core + transferability)
  if (currentWorkYears < 5) {
    const futureWork = calculateCrs({ ...profile, canadianWorkStartDate: shiftDateBack(profile.canadianWorkStartDate) });
    const workDelta = futureWork.coreHumanCapital.canadianWorkExperience - current.coreHumanCapital.canadianWorkExperience;
    const transEduDelta = futureWork.skillTransferability.education - current.skillTransferability.education;
    const transFwDelta = futureWork.skillTransferability.foreignWork - current.skillTransferability.foreignWork;
    const dateLabel = nextAnniversary(profile.canadianWorkStartDate);

    if (workDelta !== 0) changes.canadianWork = { delta: workDelta, dateLabel };
    if (transEduDelta !== 0) changes.transEducation = { delta: transEduDelta, dateLabel };
    if (transFwDelta !== 0) changes.transForeignWork = { delta: transFwDelta, dateLabel };
  }

  return changes;
}

export function calculateCrs(profile: CrsState): CrsBreakdown {
  const { hasSpouse } = profile;
  const currentAge = ageFromBirthday(profile.birthday);

  // Core/Human Capital
  const age = getAgePoints(currentAge, hasSpouse);
  const education = getEducationPoints(profile.education, hasSpouse);
  const firstLanguage = sumLangPoints(
    profile.firstLanguage.clbScores,
    (clb) => getFirstLangPoints(clb, hasSpouse)
  );
  const secondLanguage = sumLangPoints(
    profile.secondLanguage.clbScores,
    getSecondLangPoints
  );
  const canadianWorkYears = fullYearsSince(profile.canadianWorkStartDate);
  const canadianWorkExperience = getCanadianWorkPoints(canadianWorkYears, hasSpouse);
  const coreSubtotal = age + education + firstLanguage + secondLanguage + canadianWorkExperience;

  // Spouse Factors
  let spouseFactors = { education: 0, language: 0, canadianWorkExperience: 0, subtotal: 0 };
  if (hasSpouse) {
    const sEdu = getSpouseEducationPoints(profile.spouse.education);
    const sLang = sumLangPoints(
      profile.spouse.firstLanguage.clbScores,
      getSpouseLangPoints
    );
    const sWork = getSpouseCanadianWorkPoints(profile.spouse.canadianWorkExperienceYears);
    spouseFactors = { education: sEdu, language: sLang, canadianWorkExperience: sWork, subtotal: sEdu + sLang + sWork };
  }

  const skillTransferability = calcSkillTransferability(profile, canadianWorkYears);
  const additionalPoints = calcAdditionalPoints(profile);

  const total = coreSubtotal + spouseFactors.subtotal + skillTransferability.subtotal + additionalPoints.subtotal;

  return {
    coreHumanCapital: {
      age,
      education,
      firstLanguage,
      secondLanguage,
      canadianWorkExperience,
      subtotal: coreSubtotal,
    },
    spouseFactors,
    skillTransferability,
    additionalPoints,
    total,
  };
}
