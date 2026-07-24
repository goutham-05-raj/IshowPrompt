import { create } from 'zustand';

interface AuthState {
  user: { email: string } | null;
  login: (email: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  const saved = localStorage.getItem('promptpro_user');
  return {
    user: saved ? JSON.parse(saved) : null,
    login: (email) => {
      const user = { email };
      localStorage.setItem('promptpro_user', JSON.stringify(user));
      set({ user });
    },
    logout: () => {
      localStorage.removeItem('promptpro_user');
      set({ user: null });
    },
  };
});
