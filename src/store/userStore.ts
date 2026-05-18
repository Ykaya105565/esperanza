import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserProfile, UserId } from '../types';

const DEFAULT_OZGUR: UserProfile = {
  id: 'ozgur',
  displayName: 'Özgür',
  fullName: 'Özgür Yanıt Kaya',
  themeColor: 'terracotta',
  cefrLevel: 'A1',
  joinedAt: new Date().toISOString(),
  dailyGoalMinutes: 30,
};

const DEFAULT_OZGE: UserProfile = {
  id: 'ozge',
  displayName: 'Özge',
  fullName: 'Özge Yeşilgül Kaya',
  themeColor: 'olive',
  cefrLevel: 'A1',
  joinedAt: new Date().toISOString(),
  dailyGoalMinutes: 30,
};

interface UserStore {
  activeUserId: UserId;
  profiles: Record<UserId, UserProfile>;
  setActiveUser: (id: UserId) => void;
  updateProfile: (id: UserId, updates: Partial<UserProfile>) => void;
  getActiveProfile: () => UserProfile;
  getPartnerProfile: () => UserProfile;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      activeUserId: 'ozgur',
      profiles: {
        ozgur: DEFAULT_OZGUR,
        ozge: DEFAULT_OZGE,
      },
      setActiveUser: (id) => set({ activeUserId: id }),
      updateProfile: (id, updates) =>
        set((state) => ({
          profiles: {
            ...state.profiles,
            [id]: { ...state.profiles[id], ...updates },
          },
        })),
      getActiveProfile: () => {
        const { activeUserId, profiles } = get();
        return profiles[activeUserId];
      },
      getPartnerProfile: () => {
        const { activeUserId, profiles } = get();
        const partnerId: UserId = activeUserId === 'ozgur' ? 'ozge' : 'ozgur';
        return profiles[partnerId];
      },
    }),
    { name: 'esperanza:users' }
  )
);
