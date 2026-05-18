import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Settings {
  anthropicApiKeyEncrypted?: string;
  jsonbinBinId?: string;
  jsonbinApiKeyEncrypted?: string;
  theme: 'light' | 'dark';
  lastSyncAt?: string;
  unlockAllLevels: boolean;
  debugMode: boolean;
  activeModules: {
    visual: boolean;
    mnemonic: boolean;
    tactile: boolean;
  };
}

interface SettingsStore {
  settings: Settings;
  updateSettings: (updates: Partial<Settings>) => void;
  setApiKey: (service: 'anthropic' | 'jsonbin', encrypted: string) => void;
  setBinId: (id: string) => void;
  toggleTheme: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      settings: {
        theme: 'light',
        unlockAllLevels: false,
        debugMode: false,
        activeModules: { visual: true, mnemonic: true, tactile: true },
      },
      updateSettings: (updates) =>
        set((s) => ({ settings: { ...s.settings, ...updates } })),
      setApiKey: (service, encrypted) => {
        if (service === 'anthropic')
          set((s) => ({
            settings: { ...s.settings, anthropicApiKeyEncrypted: encrypted },
          }));
        else
          set((s) => ({
            settings: { ...s.settings, jsonbinApiKeyEncrypted: encrypted },
          }));
      },
      setBinId: (id) =>
        set((s) => ({ settings: { ...s.settings, jsonbinBinId: id } })),
      toggleTheme: () =>
        set((s) => ({
          settings: {
            ...s.settings,
            theme: s.settings.theme === 'light' ? 'dark' : 'light',
          },
        })),
    }),
    { name: 'esperanza:settings' }
  )
);
