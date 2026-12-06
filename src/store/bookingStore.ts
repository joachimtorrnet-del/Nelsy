import { create } from 'zustand';
import type { Service } from '../types';
import { offeredAddons } from '../lib/addons';

/** Booking steps: 0 extras (only when the service offers some), 1 date + time, 2 details, 3 payment, 4 confirmed. */
export const STEP_EXTRAS = 0;

interface BookingStore {
  isOpen: boolean;
  selectedService: Service | null;
  step: number;
  selectedDate: string | null;
  selectedTime: string | null;
  /** Extras the client ticked (ids of service_addons). */
  selectedAddonIds: string[];
  clientName: string;
  clientEmail: string;
  clientPhone: string;

  openModal: (service: Service) => void;
  closeModal: () => void;
  setStep: (step: number) => void;
  setSelectedDate: (date: string) => void;
  setSelectedTime: (time: string | null) => void;
  setSelectedAddonIds: (ids: string[]) => void;
  setClientInfo: (name: string, email: string, phone: string) => void;
  reset: () => void;
}

const initialState = {
  isOpen: false,
  selectedService: null,
  step: 1,
  selectedDate: null,
  selectedTime: null,
  selectedAddonIds: [] as string[],
  clientName: '',
  clientEmail: '',
  clientPhone: '',
};

export const useBookingStore = create<BookingStore>((set) => ({
  ...initialState,

  openModal: (service) =>
    set({
      isOpen: true, selectedService: service, selectedDate: null, selectedTime: null, selectedAddonIds: [],
      // A service with extras opens on the extras step; every other service exactly as before.
      step: offeredAddons(service).length > 0 ? STEP_EXTRAS : 1,
    }),

  closeModal: () =>
    set({ isOpen: false }),

  setStep: (step) => set({ step }),

  setSelectedDate: (date) => set({ selectedDate: date }),

  setSelectedTime: (time) => set({ selectedTime: time }),

  setSelectedAddonIds: (selectedAddonIds) => set({ selectedAddonIds }),

  setClientInfo: (clientName, clientEmail, clientPhone) =>
    set({ clientName, clientEmail, clientPhone }),

  reset: () => set(initialState),
}));
