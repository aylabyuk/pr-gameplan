import type { Skill } from '../types';

// IELTS General Training → CLB (threshold-based: score >= threshold = that CLB)
// Source: IRCC language test equivalency charts
const IELTS_TO_CLB: Record<Skill, Array<{ min: number; clb: number }>> = {
  listening: [
    { min: 8.5, clb: 10 },
    { min: 8.0, clb: 9 },
    { min: 7.5, clb: 8 },
    { min: 6.0, clb: 7 },
    { min: 5.5, clb: 6 },
    { min: 5.0, clb: 5 },
    { min: 4.5, clb: 4 },
  ],
  reading: [
    { min: 8.0, clb: 10 },
    { min: 7.0, clb: 9 },
    { min: 6.5, clb: 8 },
    { min: 6.0, clb: 7 },
    { min: 5.0, clb: 6 },
    { min: 4.0, clb: 5 },
    { min: 3.5, clb: 4 },
  ],
  writing: [
    { min: 7.5, clb: 10 },
    { min: 7.0, clb: 9 },
    { min: 6.5, clb: 8 },
    { min: 6.0, clb: 7 },
    { min: 5.5, clb: 6 },
    { min: 5.0, clb: 5 },
    { min: 4.0, clb: 4 },
  ],
  speaking: [
    { min: 7.5, clb: 10 },
    { min: 7.0, clb: 9 },
    { min: 6.5, clb: 8 },
    { min: 6.0, clb: 7 },
    { min: 5.5, clb: 6 },
    { min: 5.0, clb: 5 },
    { min: 4.0, clb: 4 },
  ],
};

// TEF Canada → NCLC (range-based)
const TEF_TO_CLB: Record<Skill, Array<{ min: number; max: number; clb: number }>> = {
  reading: [
    { min: 263, max: 300, clb: 10 },
    { min: 248, max: 262, clb: 9 },
    { min: 233, max: 247, clb: 8 },
    { min: 207, max: 232, clb: 7 },
    { min: 181, max: 206, clb: 6 },
    { min: 151, max: 180, clb: 5 },
    { min: 121, max: 150, clb: 4 },
  ],
  writing: [
    { min: 393, max: 450, clb: 10 },
    { min: 371, max: 392, clb: 9 },
    { min: 349, max: 370, clb: 8 },
    { min: 310, max: 348, clb: 7 },
    { min: 271, max: 309, clb: 6 },
    { min: 226, max: 270, clb: 5 },
    { min: 181, max: 225, clb: 4 },
  ],
  listening: [
    { min: 316, max: 360, clb: 10 },
    { min: 298, max: 315, clb: 9 },
    { min: 280, max: 297, clb: 8 },
    { min: 249, max: 279, clb: 7 },
    { min: 217, max: 248, clb: 6 },
    { min: 181, max: 216, clb: 5 },
    { min: 145, max: 180, clb: 4 },
  ],
  speaking: [
    { min: 393, max: 450, clb: 10 },
    { min: 371, max: 392, clb: 9 },
    { min: 349, max: 370, clb: 8 },
    { min: 310, max: 348, clb: 7 },
    { min: 271, max: 309, clb: 6 },
    { min: 226, max: 270, clb: 5 },
    { min: 181, max: 225, clb: 4 },
  ],
};

// TCF Canada → NCLC
// Reading & Listening scored out of 699, Writing & Speaking scored 0-20
const TCF_TO_CLB: Record<Skill, Array<{ min: number; max: number; clb: number }>> = {
  reading: [
    { min: 549, max: 699, clb: 10 },
    { min: 524, max: 548, clb: 9 },
    { min: 499, max: 523, clb: 8 },
    { min: 453, max: 498, clb: 7 },
    { min: 406, max: 452, clb: 6 },
    { min: 375, max: 405, clb: 5 },
    { min: 342, max: 374, clb: 4 },
  ],
  writing: [
    { min: 16, max: 20, clb: 10 },
    { min: 14, max: 15, clb: 9 },
    { min: 12, max: 13, clb: 8 },
    { min: 10, max: 11, clb: 7 },
    { min: 7, max: 9, clb: 6 },
    { min: 6, max: 6, clb: 5 },
    { min: 4, max: 5, clb: 4 },
  ],
  listening: [
    { min: 549, max: 699, clb: 10 },
    { min: 523, max: 548, clb: 9 },
    { min: 503, max: 522, clb: 8 },
    { min: 458, max: 502, clb: 7 },
    { min: 398, max: 457, clb: 6 },
    { min: 369, max: 397, clb: 5 },
    { min: 331, max: 368, clb: 4 },
  ],
  speaking: [
    { min: 16, max: 20, clb: 10 },
    { min: 14, max: 15, clb: 9 },
    { min: 12, max: 13, clb: 8 },
    { min: 10, max: 11, clb: 7 },
    { min: 7, max: 9, clb: 6 },
    { min: 6, max: 6, clb: 5 },
    { min: 4, max: 5, clb: 4 },
  ],
};

export function ieltsToClb(score: number, skill: Skill): number {
  const table = IELTS_TO_CLB[skill];
  for (const entry of table) {
    if (score >= entry.min) return entry.clb;
  }
  return 0; // below CLB 4
}

export function celpipToClb(score: number): number {
  return Math.max(0, Math.min(Math.floor(score), 12));
}

export function tefToClb(score: number, skill: Skill): number {
  const table = TEF_TO_CLB[skill];
  for (const entry of table) {
    if (score >= entry.min && score <= entry.max) return entry.clb;
  }
  return 0;
}

export function tcfToClb(score: number, skill: Skill): number {
  const table = TCF_TO_CLB[skill];
  for (const entry of table) {
    if (score >= entry.min && score <= entry.max) return entry.clb;
  }
  return 0;
}

export function convertToClb(
  testType: 'CELPIP' | 'IELTS' | 'TEF' | 'TCF',
  skill: Skill,
  rawScore: number
): number {
  switch (testType) {
    case 'IELTS': return ieltsToClb(rawScore, skill);
    case 'CELPIP': return celpipToClb(rawScore);
    case 'TEF': return tefToClb(rawScore, skill);
    case 'TCF': return tcfToClb(rawScore, skill);
  }
}

export function convertAllToClb(
  testType: 'CELPIP' | 'IELTS' | 'TEF' | 'TCF',
  rawScores: Record<Skill, number>
) {
  return {
    listening: convertToClb(testType, 'listening', rawScores.listening),
    reading: convertToClb(testType, 'reading', rawScores.reading),
    writing: convertToClb(testType, 'writing', rawScores.writing),
    speaking: convertToClb(testType, 'speaking', rawScores.speaking),
  };
}
