import { create } from 'zustand';
import { signOut, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import type { User, UserRole } from '@loja-fivem/shared';

interface AuthState {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  role: UserRole | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  setUser: (user: User | null, firebaseUser: FirebaseUser | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  firebaseUser: null,
  role: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user, firebaseUser) =>
    set({
      user,
      firebaseUser,
      role: user?.role ?? null,
      isAuthenticated: !!user,
      isLoading: false,
    }),

  setLoading: (loading) => set({ isLoading: loading }),

  logout: async () => {
    await signOut(auth);
    set({
      user: null,
      firebaseUser: null,
      role: null,
      isAuthenticated: false,
    });
  },
}));
