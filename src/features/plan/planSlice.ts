import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { PlanState } from '../../types';
import { initialPhases } from '../../data/planData';

const initialState: PlanState = {
  phases: initialPhases,
};

const planSlice = createSlice({
  name: 'plan',
  initialState,
  reducers: {
    toggleItem(state, action: PayloadAction<{ phaseId: string; itemId: string }>) {
      const phase = state.phases.find((p) => p.id === action.payload.phaseId);
      if (phase) {
        const item = phase.items.find((i) => i.id === action.payload.itemId);
        if (item) item.completed = !item.completed;
      }
    },
    togglePhaseCollapse(state, action: PayloadAction<string>) {
      const phase = state.phases.find((p) => p.id === action.payload);
      if (phase) phase.collapsed = !phase.collapsed;
    },
    resetAllProgress(state) {
      state.phases.forEach((phase) => {
        phase.items.forEach((item) => {
          item.completed = false;
        });
      });
    },
  },
});

export const { toggleItem, togglePhaseCollapse, resetAllProgress } = planSlice.actions;
export default planSlice.reducer;
