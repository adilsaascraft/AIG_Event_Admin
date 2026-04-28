import { create } from 'zustand';

interface EventPermissionState {
  eventId: string | null;
  modules: Record<string, boolean>;
  isLoaded: boolean;
  setPermissions: (eventId: string, modules: Record<string, boolean>) => void;
  clearPermissions: () => void;
}

export const useEventPermissionStore = create<EventPermissionState>((set) => ({
  eventId: null,
  modules: {},
  isLoaded: false,

  setPermissions: (eventId, modules) =>
    set({
      eventId,
      modules,
      isLoaded: true,
    }),

  clearPermissions: () =>
    set({
      eventId: null,
      modules: {},
      isLoaded: false,
    }),
}));
