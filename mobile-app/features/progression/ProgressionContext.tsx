import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

type Progression = {
  xp: number;
  credits: number;
  completedMissions: string[];
  achievements: string[];
  ownedItems: string[];
};

type ProgressionActions = Progression & {
  ready: boolean;
  completeMission: (missionId: string, xp: number, credits: number) => Promise<void>;
  purchaseItem: (itemId: string, price: number) => Promise<boolean>;
};

const STORAGE_KEY = 'threatforge.progression.v1';

const initialProgression: Progression = {
  xp: 0,
  credits: 250,
  completedMissions: [],
  achievements: [],
  ownedItems: [],
};

const ProgressionContext = createContext<ProgressionActions | null>(null);

export function ProgressionProvider({ children }: { children: ReactNode }) {
  const [progression, setProgression] = useState<Progression>(initialProgression);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (!mounted || !saved) return;
        const parsed = JSON.parse(saved) as Partial<Progression>;
        setProgression({
          xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
          credits: typeof parsed.credits === 'number' ? parsed.credits : 250,
          completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
          achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
          ownedItems: Array.isArray(parsed.ownedItems) ? parsed.ownedItems : [],
        });
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const persist = async (next: Progression) => {
    setProgression(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const completeMission = async (missionId: string, xp: number, credits: number) => {
    if (progression.completedMissions.includes(missionId)) return;
    await persist({
      ...progression,
      xp: progression.xp + xp,
      credits: progression.credits + credits,
      completedMissions: [...progression.completedMissions, missionId],
      achievements: progression.achievements.includes('first-mission')
        ? progression.achievements
        : [...progression.achievements, 'first-mission'],
    });
  };

  const purchaseItem = async (itemId: string, price: number) => {
    if (progression.ownedItems.includes(itemId) || progression.credits < price) return false;
    await persist({
      ...progression,
      credits: progression.credits - price,
      ownedItems: [...progression.ownedItems, itemId],
    });
    return true;
  };

  const value = useMemo(
    () => ({ ...progression, ready, completeMission, purchaseItem }),
    [progression, ready]
  );

  return <ProgressionContext.Provider value={value}>{children}</ProgressionContext.Provider>;
}

export function useProgression() {
  const value = useContext(ProgressionContext);
  if (!value) throw new Error('useProgression must be used within ProgressionProvider');
  return value;
}
