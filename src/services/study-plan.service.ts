import type { StudyPlanData } from '@/services/ai/study-plan-ai.service';

const STORAGE_KEY = 'study_plan';

export const studyPlanService = {
  load(): StudyPlanData | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as StudyPlanData;
    } catch {
      return null;
    }
  },

  save(plan: StudyPlanData): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
  },

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
  },
};
