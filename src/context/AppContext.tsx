import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import {
  INITIAL_ADMIN_UNITS,
  type AccentCode,
  type AdminCurriculumUnit,
  type AdminTabId,
  type CefrLevel,
  type LanguageCode,
  type PlanId,
  type RouteId,
  type TeacherId,
} from '../data/content';

export interface SrsRecord {
  lastRating: 'Again' | 'Hard' | 'Good' | 'Easy';
  intervalLabel: string;
  reviewedAt: number;
}

interface PersistedState {
  teacher: TeacherId;
  accent: AccentCode;
  lang: LanguageCode;
  dark: boolean;
  xp: number;
  streakDays: number;
  cefrLevel: CefrLevel;
  dailyMinutes: number;
  shadowedCount: number;
  srsReviewedCount: number;
  srsMap: Record<string, SrsRecord>;
  currentPlan: PlanId;
  adminUnits: AdminCurriculumUnit[];
  claimedMissions: string[];
  storyRepliesClaimed: string[];
}

const DEFAULT_STATE: PersistedState = {
  teacher: 'emma',
  accent: 'US',
  lang: 'en',
  dark: false,
  xp: 420,
  streakDays: 7,
  cefrLevel: 'A1',
  dailyMinutes: 12,
  shadowedCount: 3,
  srsReviewedCount: 0,
  srsMap: {},
  currentPlan: 'free',
  adminUnits: INITIAL_ADMIN_UNITS,
  claimedMissions: [],
  storyRepliesClaimed: [],
};

const STORAGE_KEY = 'eu_app_state_v1';

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      adminUnits: Array.isArray(parsed.adminUnits) && parsed.adminUnits.length > 0
        ? parsed.adminUnits
        : INITIAL_ADMIN_UNITS,
      claimedMissions: Array.isArray(parsed.claimedMissions) ? parsed.claimedMissions : [],
      storyRepliesClaimed: Array.isArray(parsed.storyRepliesClaimed) ? parsed.storyRepliesClaimed : [],
      srsMap: parsed.srsMap && typeof parsed.srsMap === 'object' ? parsed.srsMap : {},
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface AppContextValue extends PersistedState {
  route: RouteId;
  activeUnitId: string;
  storiesInitialTab: 'stories' | 'chat';
  adminInitialTab: AdminTabId;
  navigate: (route: RouteId, options?: { unitId?: string; storiesTab?: 'stories' | 'chat'; adminTab?: AdminTabId }) => void;
  setTeacher: (teacher: TeacherId) => void;
  toggleAccent: () => void;
  setLang: (lang: LanguageCode) => void;
  toggleTheme: () => void;
  addXp: (amount: number, extraMinutes?: number) => void;
  setCefrLevel: (level: CefrLevel) => void;
  incrementShadowed: () => void;
  recordSrsReview: (wordId: string, rating: 'Again' | 'Hard' | 'Good' | 'Easy', intervalLabel: string) => void;
  claimMission: (missionId: string, xp: number) => void;
  markStoryReplyClaimed: (replyId: string, xp: number) => void;
  selectPlan: (plan: PlanId) => void;
  toggleAdminUnitPublished: (unitId: string) => void;
  addAdminUnit: (title: string, level: CefrLevel, meta: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [route, setRoute] = useState<RouteId>('dashboard');
  const [activeUnitId, setActiveUnitId] = useState<string>('a1-1');
  const [storiesInitialTab, setStoriesInitialTab] = useState<'stories' | 'chat'>('stories');
  const [adminInitialTab, setAdminInitialTab] = useState<AdminTabId>('placement');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.dark);
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  }, [state.dark, state.lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const navigate = useCallback(
    (
      nextRoute: RouteId,
      options?: { unitId?: string; storiesTab?: 'stories' | 'chat'; adminTab?: AdminTabId }
    ) => {
      if (options?.unitId) setActiveUnitId(options.unitId);
      if (options?.storiesTab) setStoriesInitialTab(options.storiesTab);
      if (options?.adminTab) setAdminInitialTab(options.adminTab);
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const setTeacher = useCallback((teacher: TeacherId) => {
    setState((prev) => ({ ...prev, teacher }));
  }, []);

  const toggleAccent = useCallback(() => {
    setState((prev) => ({ ...prev, accent: prev.accent === 'US' ? 'UK' : 'US' }));
  }, []);

  const setLang = useCallback((lang: LanguageCode) => {
    setState((prev) => ({ ...prev, lang }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, dark: !prev.dark }));
  }, []);

  const addXp = useCallback((amount: number, extraMinutes = 0) => {
    setState((prev) => ({
      ...prev,
      xp: prev.xp + amount,
      dailyMinutes: Math.min(15, prev.dailyMinutes + extraMinutes),
    }));
  }, []);

  const setCefrLevel = useCallback((cefrLevel: CefrLevel) => {
    setState((prev) => ({ ...prev, cefrLevel }));
  }, []);

  const incrementShadowed = useCallback(() => {
    setState((prev) => ({
      ...prev,
      shadowedCount: prev.shadowedCount + 1,
      xp: prev.xp + 10,
      dailyMinutes: Math.min(15, prev.dailyMinutes + 1),
    }));
  }, []);

  const recordSrsReview = useCallback(
    (wordId: string, rating: 'Again' | 'Hard' | 'Good' | 'Easy', intervalLabel: string) => {
      setState((prev) => {
        const isFirstForWord = !prev.srsMap[wordId];
        return {
          ...prev,
          srsReviewedCount: prev.srsReviewedCount + 1,
          xp: prev.xp + (rating === 'Again' ? 5 : 10),
          dailyMinutes: isFirstForWord ? Math.min(15, prev.dailyMinutes + 1) : prev.dailyMinutes,
          srsMap: {
            ...prev.srsMap,
            [wordId]: {
              lastRating: rating,
              intervalLabel,
              reviewedAt: Date.now(),
            },
          },
        };
      });
    },
    []
  );

  const claimMission = useCallback((missionId: string, xp: number) => {
    setState((prev) => {
      if (prev.claimedMissions.includes(missionId)) return prev;
      return {
        ...prev,
        claimedMissions: [...prev.claimedMissions, missionId],
        xp: prev.xp + xp,
      };
    });
  }, []);

  const markStoryReplyClaimed = useCallback((replyId: string, xp: number) => {
    setState((prev) => {
      if (prev.storyRepliesClaimed.includes(replyId)) return prev;
      return {
        ...prev,
        storyRepliesClaimed: [...prev.storyRepliesClaimed, replyId],
        xp: prev.xp + xp,
        dailyMinutes: Math.min(15, prev.dailyMinutes + 1),
      };
    });
  }, []);

  const selectPlan = useCallback((currentPlan: PlanId) => {
    setState((prev) => ({ ...prev, currentPlan }));
  }, []);

  const toggleAdminUnitPublished = useCallback((unitId: string) => {
    setState((prev) => ({
      ...prev,
      adminUnits: prev.adminUnits.map((u) =>
        u.id === unitId ? { ...u, published: !u.published } : u
      ),
    }));
  }, []);

  const addAdminUnit = useCallback((title: string, level: CefrLevel, meta: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      adminUnits: [
        {
          id: `cu-${Date.now()}`,
          title: trimmed,
          level,
          meta: meta.trim() || 'Draft unit · Ready for content',
          published: false,
        },
        ...prev.adminUnits,
      ],
    }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        ...state,
        route,
        activeUnitId,
        storiesInitialTab,
        adminInitialTab,
        navigate,
        setTeacher,
        toggleAccent,
        setLang,
        toggleTheme,
        addXp,
        setCefrLevel,
        incrementShadowed,
        recordSrsReview,
        claimMission,
        markStoryReplyClaimed,
        selectPlan,
        toggleAdminUnitPublished,
        addAdminUnit,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
