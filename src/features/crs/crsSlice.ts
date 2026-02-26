import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CrsState, EducationLevel, TestType, Skill, CLBScores } from '../../types';
import { convertToClb } from '../../data/clbConversion';

function buildClbFromRaw(testType: TestType | null, rawScores: Record<Skill, number | null>) {
  if (!testType) return null;
  const skills: Skill[] = ['listening', 'reading', 'writing', 'speaking'];
  const allFilled = skills.every((s) => rawScores[s] !== null);
  if (!allFilled) return null;
  return {
    listening: convertToClb(testType, 'listening', rawScores.listening!),
    reading: convertToClb(testType, 'reading', rawScores.reading!),
    writing: convertToClb(testType, 'writing', rawScores.writing!),
    speaking: convertToClb(testType, 'speaking', rawScores.speaking!),
  };
}

const initialState: CrsState = {
  hasSpouse: true,
  birthday: '1989-12-03',
  education: 'bachelors',
  firstLanguage: {
    testType: 'IELTS',
    rawScores: { listening: 7, reading: 6.5, writing: 7, speaking: 6.5 },
    clbScores: { listening: 7, reading: 8, writing: 9, speaking: 8 },
  },
  secondLanguage: {
    testType: null,
    rawScores: { listening: null, reading: null, writing: null, speaking: null },
    clbScores: null,
  },
  canadianWorkStartDate: '2023-10-15',
  foreignWorkExperienceYears: 3,
  hasTradeQualification: false,
  spouse: {
    education: 'bachelors',
    firstLanguage: {
      testType: 'IELTS',
      rawScores: { listening: 6.5, reading: 6.5, writing: 7, speaking: 7.5 },
      clbScores: { listening: 7, reading: 8, writing: 9, speaking: 10 },
    },
    canadianWorkExperienceYears: 0,
  },
  provincialNomination: false,
  siblingInCanada: false,
  canadianEducationYears: 0,
};

const crsSlice = createSlice({
  name: 'crs',
  initialState,
  reducers: {
    setEducation(state, action: PayloadAction<EducationLevel>) {
      state.education = action.payload;
    },
    setHasSpouse(state, action: PayloadAction<boolean>) {
      state.hasSpouse = action.payload;
    },
    setFirstLanguageTestType(state, action: PayloadAction<TestType | null>) {
      state.firstLanguage.testType = action.payload;
      state.firstLanguage.clbScores = buildClbFromRaw(action.payload, state.firstLanguage.rawScores);
    },
    setFirstLanguageRawScore(state, action: PayloadAction<{ skill: Skill; value: number | null }>) {
      state.firstLanguage.rawScores[action.payload.skill] = action.payload.value;
      state.firstLanguage.clbScores = buildClbFromRaw(state.firstLanguage.testType, state.firstLanguage.rawScores);
    },
    setSecondLanguageTestType(state, action: PayloadAction<TestType | null>) {
      state.secondLanguage.testType = action.payload;
      state.secondLanguage.clbScores = buildClbFromRaw(action.payload, state.secondLanguage.rawScores);
    },
    setSecondLanguageRawScore(state, action: PayloadAction<{ skill: Skill; value: number | null }>) {
      state.secondLanguage.rawScores[action.payload.skill] = action.payload.value;
      state.secondLanguage.clbScores = buildClbFromRaw(state.secondLanguage.testType, state.secondLanguage.rawScores);
    },
    setForeignWorkExperience(state, action: PayloadAction<number>) {
      state.foreignWorkExperienceYears = action.payload;
    },
    setHasTradeQualification(state, action: PayloadAction<boolean>) {
      state.hasTradeQualification = action.payload;
    },
    setSpouseEducation(state, action: PayloadAction<EducationLevel>) {
      state.spouse.education = action.payload;
    },
    setSpouseLanguageTestType(state, action: PayloadAction<TestType | null>) {
      state.spouse.firstLanguage.testType = action.payload;
      state.spouse.firstLanguage.clbScores = buildClbFromRaw(action.payload, state.spouse.firstLanguage.rawScores);
    },
    setSpouseLanguageRawScore(state, action: PayloadAction<{ skill: Skill; value: number | null }>) {
      state.spouse.firstLanguage.rawScores[action.payload.skill] = action.payload.value;
      state.spouse.firstLanguage.clbScores = buildClbFromRaw(
        state.spouse.firstLanguage.testType,
        state.spouse.firstLanguage.rawScores
      );
    },
    setSpouseCanadianWorkExperience(state, action: PayloadAction<number>) {
      state.spouse.canadianWorkExperienceYears = action.payload;
    },
    setProvincialNomination(state, action: PayloadAction<boolean>) {
      state.provincialNomination = action.payload;
    },
    setSiblingInCanada(state, action: PayloadAction<boolean>) {
      state.siblingInCanada = action.payload;
    },
    setCanadianEducation(state, action: PayloadAction<number>) {
      state.canadianEducationYears = action.payload;
    },
    importLanguageScores(
      state,
      action: PayloadAction<{
        target: 'first' | 'second' | 'spouse';
        testType: TestType;
        clbScores: CLBScores;
        rawScores: Record<Skill, number>;
      }>
    ) {
      const { target, testType, clbScores, rawScores } = action.payload;
      const input = {
        testType,
        rawScores: {
          listening: rawScores.listening as number | null,
          reading: rawScores.reading as number | null,
          writing: rawScores.writing as number | null,
          speaking: rawScores.speaking as number | null,
        },
        clbScores,
      };
      if (target === 'first') state.firstLanguage = input;
      else if (target === 'second') state.secondLanguage = input;
      else state.spouse.firstLanguage = input;
    },
  },
});

export const {
  setEducation, setHasSpouse,
  setFirstLanguageTestType, setFirstLanguageRawScore,
  setSecondLanguageTestType, setSecondLanguageRawScore,
  setForeignWorkExperience,
  setHasTradeQualification,
  setSpouseEducation, setSpouseLanguageTestType, setSpouseLanguageRawScore,
  setSpouseCanadianWorkExperience,
  setProvincialNomination, setSiblingInCanada, setCanadianEducation,
  importLanguageScores,
} = crsSlice.actions;
export default crsSlice.reducer;
