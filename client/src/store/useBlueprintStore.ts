import { create } from 'zustand';

export interface MasterPromptResult {
  id?: string;
  title: string;
  master_prompt: string;
  idea: string;
  generated_at: string;
}

interface BlueprintStore {
  currentBlueprint: MasterPromptResult | null;
  isLoading: boolean;
  setCurrentBlueprint: (blueprint: MasterPromptResult | null) => void;
  setIsLoading: (loading: boolean) => void;
}

export const useBlueprintStore = create<BlueprintStore>((set) => ({
  currentBlueprint: null,
  isLoading: false,
  setCurrentBlueprint: (blueprint) => set({ currentBlueprint: blueprint }),
  setIsLoading: (isLoading) => set({ isLoading }),
}));
