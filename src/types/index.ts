export type Skill = 'listening' | 'reading' | 'writing' | 'speaking';
export const SKILLS: Skill[] = ['listening', 'reading', 'writing', 'speaking'];
export const SKILL_LABELS: Record<Skill, string> = {
  listening: 'Listen',
  reading: 'Read',
  writing: 'Write',
  speaking: 'Speak',
};

export type TestType = 'CELPIP' | 'IELTS' | 'TEF' | 'TCF';
export type Language = 'english' | 'french';

export interface CLBScores {
  listening: number;
  reading: number;
  writing: number;
  speaking: number;
}

export type EducationLevel =
  | 'none'
  | 'secondary'
  | 'oneYear'
  | 'twoYear'
  | 'bachelors'
  | 'twoOrMore'
  | 'masters'
  | 'doctoral';

export const EDUCATION_LABELS: Record<EducationLevel, string> = {
  none: 'Less than secondary',
  secondary: 'Secondary diploma (high school)',
  oneYear: 'One-year post-secondary',
  twoYear: 'Two-year post-secondary',
  bachelors: "Bachelor's / 3+ year credential",
  twoOrMore: 'Two or more credentials (one 3+ yr)',
  masters: "Master's or professional degree",
  doctoral: 'Doctoral degree (PhD)',
};

// Plan types
export interface PlanItem {
  id: string;
  label: string;
  meta?: string;
  tag?: { text: string; color: 'blue' | 'green' | 'amber' | 'red' };
  completed: boolean;
}

export interface Phase {
  id: string;
  title: string;
  timeline: string;
  icon: string;
  color: 'blue' | 'purple' | 'amber' | 'green';
  items: PlanItem[];
  collapsed: boolean;
}

export interface PlanState {
  phases: Phase[];
}

// Score types
export interface ScoreEntry {
  id: string;
  date: string;
  testType: TestType;
  language: Language;
  rawScores: Record<Skill, number>;
  clbScores: CLBScores;
}

export interface PersonScores {
  id: string;
  name: string;
  role: 'primary' | 'spouse';
  entries: ScoreEntry[];
}

export interface ScoresState {
  persons: PersonScores[];
}

// CRS types
export interface CrsLanguageInput {
  testType: TestType | null;
  rawScores: Record<Skill, number | null>;
  clbScores: CLBScores | null;
}

export interface CrsSpouseProfile {
  education: EducationLevel;
  firstLanguage: CrsLanguageInput;
  canadianWorkExperienceYears: number;
}

export interface CrsState {
  hasSpouse: boolean;
  birthday: string; // ISO date e.g. "1989-12-03"
  education: EducationLevel;
  firstLanguage: CrsLanguageInput;
  secondLanguage: CrsLanguageInput;
  canadianWorkStartDate: string; // ISO date e.g. "2023-10-15"
  foreignWorkExperienceYears: number;
  hasTradeQualification: boolean;
  spouse: CrsSpouseProfile;
  provincialNomination: boolean;
  siblingInCanada: boolean;
  canadianEducationYears: number; // 0, 1, 3
}

export interface CrsBreakdown {
  coreHumanCapital: {
    age: number;
    education: number;
    firstLanguage: number;
    secondLanguage: number;
    canadianWorkExperience: number;
    subtotal: number;
  };
  spouseFactors: {
    education: number;
    language: number;
    canadianWorkExperience: number;
    subtotal: number;
  };
  skillTransferability: {
    education: number;       // education+language + education+canWork (capped 50)
    foreignWork: number;     // foreignWork+language + foreignWork+canWork (capped 50)
    tradeQualification: number; // certificate+language (capped 50)
    subtotal: number;        // capped 100
  };
  additionalPoints: {
    provincialNomination: number;
    siblingInCanada: number;
    frenchAbility: number;
    canadianEducation: number;
    subtotal: number;
  };
  total: number;
}
