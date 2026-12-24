import { create } from 'zustand';

interface AppState {
  isDarkTheme: boolean;
  activeHouseholdId: string;
  selectedRoomFilter: string;
  searchQuery: string;
  storageError: string | null;
  toggleTheme: () => void;
  setDarkTheme: (value: boolean) => void;
  setActiveHouseholdId: (id: string) => void;
  setSelectedRoomFilter: (room: string) => void;
  setSearchQuery: (query: string) => void;
  setStorageError: (message: string | null) => void;
}

export const useAppStateStore = create<AppState>((set) => ({
  isDarkTheme: false,
  activeHouseholdId: 'hh-1',
  selectedRoomFilter: 'All',
  searchQuery: '',
  storageError: null,
  toggleTheme: () => set((state) => ({ isDarkTheme: !state.isDarkTheme })),
  setDarkTheme: (value) => set({ isDarkTheme: value }),
  setActiveHouseholdId: (id) => set({ activeHouseholdId: id }),
  setSelectedRoomFilter: (room) => set({ selectedRoomFilter: room }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setStorageError: (message) => set({ storageError: message }),
}));
