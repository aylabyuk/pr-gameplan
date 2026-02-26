import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ScoresState, ScoreEntry, TestType, Skill, Language } from '../../types';
import { convertAllToClb } from '../../data/clbConversion';

const initialState: ScoresState = {
  persons: [
    {
      id: 'oriel',
      name: 'Oriel',
      role: 'primary',
      entries: [
        {
          id: 'initial-oriel-eng',
          date: '2025-01-01',
          testType: 'IELTS',
          language: 'english',
          rawScores: { listening: 7, reading: 6.5, writing: 7, speaking: 6.5 },
          clbScores: { listening: 7, reading: 8, writing: 9, speaking: 8 },
        },
      ],
    },
    {
      id: 'wife',
      name: 'Wife',
      role: 'spouse',
      entries: [
        {
          id: 'initial-wife-eng',
          date: '2025-01-01',
          testType: 'IELTS',
          language: 'english',
          rawScores: { listening: 6.5, reading: 6.5, writing: 7, speaking: 7.5 },
          clbScores: { listening: 7, reading: 8, writing: 9, speaking: 10 },
        },
      ],
    },
  ],
};

const scoresSlice = createSlice({
  name: 'scores',
  initialState,
  reducers: {
    addScore(
      state,
      action: PayloadAction<{
        personId: string;
        testType: TestType;
        date: string;
        rawScores: Record<Skill, number>;
      }>
    ) {
      const { personId, testType, date, rawScores } = action.payload;
      const person = state.persons.find((p) => p.id === personId);
      if (!person) return;

      const language: Language = testType === 'TEF' || testType === 'TCF' ? 'french' : 'english';
      const clbScores = convertAllToClb(testType, rawScores);

      const entry: ScoreEntry = {
        id: crypto.randomUUID(),
        date,
        testType,
        language,
        rawScores,
        clbScores,
      };
      person.entries.push(entry);
    },
    deleteScore(state, action: PayloadAction<{ personId: string; entryId: string }>) {
      if (action.payload.entryId.startsWith('initial-')) return;
      const person = state.persons.find((p) => p.id === action.payload.personId);
      if (person) {
        person.entries = person.entries.filter((e) => e.id !== action.payload.entryId);
      }
    },
  },
});

export const { addScore, deleteScore } = scoresSlice.actions;
export default scoresSlice.reducer;
