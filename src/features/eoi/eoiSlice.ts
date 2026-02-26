import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { EoiState, EoiBreakdown, NocTeer, BroadOccCategory, WageRange, JobLocation, CLBScores, TestType, Skill } from '../../types';

function emptyLang(): { testType: null; rawScores: Record<Skill, null>; clbScores: null } {
  return { testType: null, rawScores: { listening: null, reading: null, writing: null, speaking: null }, clbScores: null };
}

const initialState: EoiState = {
  nocTeer: 'teer_0_1',
  broadCategory: 'cat_0_2_3',
  wageRange: 'wage_40_plus',
  hasValidPermit: true,
  jobTenureSixMonths: true,
  earningsOver40k: true,
  englishScore: {
    testType: 'IELTS',
    rawScores: { listening: 7, reading: 6.5, writing: 7, speaking: 6.5 },
    clbScores: { listening: 7, reading: 8, writing: 9, speaking: 8 },
  },
  frenchScore: emptyLang(),
  jobLocation: 'toronto',
};

function nocTeerPoints(teer: NocTeer): number {
  if (teer === 'teer_0_1') return 10;
  if (teer === 'teer_2_3') return 8;
  return 0;
}

function broadCategoryPoints(cat: BroadOccCategory): number {
  if (cat === 'cat_0_2_3') return 10;
  if (cat === 'cat_7') return 7;
  if (cat === 'cat_1_9') return 5;
  if (cat === 'cat_4_8') return 4;
  return 3; // cat_5_6
}

function wagePoints(wage: WageRange): number {
  if (wage === 'wage_40_plus') return 10;
  if (wage === 'wage_35_40') return 8;
  if (wage === 'wage_30_35') return 7;
  if (wage === 'wage_25_30') return 6;
  if (wage === 'wage_20_25') return 5;
  return 0; // below_20
}

function minClb(clb: CLBScores | null): number {
  if (!clb) return 0;
  return Math.min(clb.listening, clb.reading, clb.writing, clb.speaking);
}

function languageAbilityPoints(engClb: CLBScores | null, frClb: CLBScores | null): number {
  const best = Math.max(minClb(engClb), minClb(frClb));
  if (best >= 9) return 10;
  if (best >= 8) return 6;
  if (best >= 7) return 4;
  return 0;
}

function knowledgeOfLanguagesPoints(engClb: CLBScores | null, frClb: CLBScores | null): number {
  const engMin = minClb(engClb);
  const frMin = minClb(frClb);
  if ((engMin >= 7 && frMin >= 6) || (frMin >= 7 && engMin >= 6)) return 10;
  if (engMin > 0 || frMin > 0) return 5;
  return 5; // default 1 language
}

function jobLocationPoints(location: JobLocation): number {
  if (location === 'northern') return 10;
  if (location === 'outside_gta') return 8;
  if (location === 'inside_gta') return 3;
  return 0; // toronto
}

export function calculateEoi(state: EoiState): EoiBreakdown {
  const nocTeer = nocTeerPoints(state.nocTeer);
  const broadCategory = broadCategoryPoints(state.broadCategory);
  const wage = wagePoints(state.wageRange);
  const permitStatus = state.hasValidPermit ? 10 : 0;
  const jobTenure = state.jobTenureSixMonths ? 3 : 0;
  const earningsHistory = state.earningsOver40k ? 3 : 0;
  const languageAbility = languageAbilityPoints(state.englishScore.clbScores, state.frenchScore.clbScores);
  const knowledgeOfLanguages = knowledgeOfLanguagesPoints(state.englishScore.clbScores, state.frenchScore.clbScores);
  const jobLocation = jobLocationPoints(state.jobLocation);

  return {
    nocTeer,
    broadCategory,
    wage,
    permitStatus,
    jobTenure,
    earningsHistory,
    languageAbility,
    knowledgeOfLanguages,
    jobLocation,
    total: nocTeer + broadCategory + wage + permitStatus + jobTenure + earningsHistory + languageAbility + knowledgeOfLanguages + jobLocation,
  };
}

const eoiSlice = createSlice({
  name: 'eoi',
  initialState,
  reducers: {
    setNocTeer(state, action: PayloadAction<NocTeer>) { state.nocTeer = action.payload; },
    setBroadCategory(state, action: PayloadAction<BroadOccCategory>) { state.broadCategory = action.payload; },
    setWageRange(state, action: PayloadAction<WageRange>) { state.wageRange = action.payload; },
    setHasValidPermit(state, action: PayloadAction<boolean>) { state.hasValidPermit = action.payload; },
    setJobTenureSixMonths(state, action: PayloadAction<boolean>) { state.jobTenureSixMonths = action.payload; },
    setEarningsOver40k(state, action: PayloadAction<boolean>) { state.earningsOver40k = action.payload; },
    setJobLocation(state, action: PayloadAction<JobLocation>) { state.jobLocation = action.payload; },
    importLanguageScores(state, action: PayloadAction<{
      target: 'english' | 'french';
      testType: TestType;
      clbScores: CLBScores;
      rawScores: Record<Skill, number>;
    }>) {
      const { target, testType, clbScores, rawScores } = action.payload;
      const lang = target === 'english' ? state.englishScore : state.frenchScore;
      lang.testType = testType;
      lang.clbScores = clbScores;
      lang.rawScores = rawScores as Record<Skill, number | null>;
    },
    setLanguageTestType(state, action: PayloadAction<{ target: 'english' | 'french'; testType: TestType | null }>) {
      const lang = action.payload.target === 'english' ? state.englishScore : state.frenchScore;
      lang.testType = action.payload.testType;
      if (!action.payload.testType) {
        lang.rawScores = { listening: null, reading: null, writing: null, speaking: null };
        lang.clbScores = null;
      }
    },
    setLanguageRawScore(state, action: PayloadAction<{ target: 'english' | 'french'; skill: Skill; value: number | null }>) {
      const lang = action.payload.target === 'english' ? state.englishScore : state.frenchScore;
      lang.rawScores[action.payload.skill] = action.payload.value;
    },
  },
});

export const {
  setNocTeer, setBroadCategory, setWageRange,
  setHasValidPermit, setJobTenureSixMonths, setEarningsOver40k,
  setJobLocation, importLanguageScores, setLanguageTestType, setLanguageRawScore,
} = eoiSlice.actions;
export default eoiSlice.reducer;
