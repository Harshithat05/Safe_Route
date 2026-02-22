import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { UserProfile, Contact, Route } from './types';

interface JourneyState {
    isActive: boolean;
    activeRouteId: string | null;
    activeRoute: Route | null;
    status: 'monitoring' | 'deviation' | 'emergency' | 'safe';
    progress: number; // 0-100
    confidenceScore: number;
    safetyPin: string | null;
    emergencyTriggered: boolean;
    currentLocation: [number, number] | null;
    isDeviated: boolean;
}

interface AppState {
    user: UserProfile;
    journey: JourneyState;

    // Actions
    setUserProfile: (profile: Partial<UserProfile>) => void;
    addContact: (contact: Contact) => void;
    removeContact: (id: string) => void;
    startJourney: (route: Route, safetyPin: string) => void;
    endJourney: () => void;
    updateJourneyStatus: (status: JourneyState['status']) => void;
    updateProgress: (progress: number) => void;
    setConfidenceScore: (score: number) => void;
    setEmergencyTriggered: (triggered: boolean) => void;
    updateLocation: (location: [number, number]) => void;
    setDeviated: (deviated: boolean) => void;
}

export const useAppStore = create<AppState>()(
    persist(
        (set) => ({
            user: {
                id: crypto.randomUUID(),
                name: '',
                phone: '',
                contacts: [],
            },
            journey: {
                isActive: false,
                activeRouteId: null,
                activeRoute: null,
                status: 'safe',
                progress: 0,
                confidenceScore: 100,
                safetyPin: null,
                emergencyTriggered: false,
                currentLocation: null,
                isDeviated: false,
            },

            setUserProfile: (profile) =>
                set((state) => ({ user: { ...state.user, ...profile } })),

            addContact: (contact) =>
                set((state) => ({
                    user: {
                        ...state.user,
                        contacts: [...state.user.contacts, contact],
                    },
                })),

            removeContact: (id) =>
                set((state) => ({
                    user: {
                        ...state.user,
                        contacts: state.user.contacts.filter((c) => c.id !== id),
                    },
                })),

            startJourney: (route, safetyPin) =>
                set(() => ({
                    journey: {
                        isActive: true,
                        activeRouteId: String(route.id),
                        activeRoute: route,
                        status: 'monitoring',
                        progress: 0,
                        confidenceScore: 100,
                        safetyPin: safetyPin,
                        emergencyTriggered: false,
                        currentLocation: route.coordinates[0],
                        isDeviated: false,
                    },
                })),

            endJourney: () =>
                set(() => ({
                    journey: {
                        isActive: false,
                        activeRouteId: null,
                        activeRoute: null,
                        status: 'safe',
                        progress: 0,
                        confidenceScore: 100,
                        safetyPin: null,
                        emergencyTriggered: false,
                        currentLocation: null,
                        isDeviated: false,
                    },
                })),

            updateJourneyStatus: (status) =>
                set((state) => ({
                    journey: { ...state.journey, status },
                })),

            updateProgress: (progress) =>
                set((state) => ({
                    journey: { ...state.journey, progress },
                })),

            setConfidenceScore: (score) =>
                set((state) => ({
                    journey: { ...state.journey, confidenceScore: score },
                })),

            setEmergencyTriggered: (triggered) =>
                set((state) => ({
                    journey: { ...state.journey, emergencyTriggered: triggered },
                })),

            updateLocation: (location) =>
                set((state) => ({
                    journey: { ...state.journey, currentLocation: location },
                })),

            setDeviated: (deviated) =>
                set((state) => ({
                    journey: { ...state.journey, isDeviated: deviated },
                })),
        }),
        {
            name: 'saferoute-storage',
        }
    )
);
