import { UserProgress } from '../types/course';
import {
  CHARACTER_IDS,
  CharacterId,
  getCharacterDisplayName,
  getCharacterDuneProfile,
} from './characterLogic';

export interface CharacterCodexEntry {
  id: CharacterId;
  name: string;
  roleLabel: string;
  accentHex: string;
  accentTextClass: string;
  motto: string;
  unlockRequirementLabel: string;
  unlocked: boolean;
  progressCurrent: number;
  progressTarget: number;
}

interface CharacterLoreConfig {
  motto: string;
  unlockLabel: string;
  evaluate: (progress: UserProgress) => { current: number; target: number };
}

const CHARACTER_LORE: Record<CharacterId, CharacterLoreConfig> = {
  panda: {
    motto: 'Każda podróż przez piaski zaczyna się od pierwszej filiżanki caffè.',
    unlockLabel: 'Dostępny od początku',
    evaluate: () => ({ current: 1, target: 1 }),
  },
  sofia: {
    motto: 'Precyzyjny akcent otwiera bramy każdego miasta oazy.',
    unlockLabel: 'Dostępna od początku',
    evaluate: () => ({ current: 1, target: 1 }),
  },
  orso: {
    motto: 'Słuchaj uważnie melodii włoskich słów, zanim ruszysz dalej.',
    unlockLabel: 'Dostępny od początku',
    evaluate: () => ({ current: 1, target: 1 }),
  },
  marco: {
    motto: 'Przy dobrym espresso nawet trudna odmiana staje się prosta.',
    unlockLabel: 'Dostępny od początku',
    evaluate: () => ({ current: 1, target: 1 }),
  },
  nonna: {
    motto: 'Stare przysłowia oazy kryją całą mądrość gramatyki.',
    unlockLabel: 'Ukończ 1 krok na ścieżce',
    evaluate: (p) => ({
      current: Math.min(1, p.completedNodeIds.length),
      target: 1,
    }),
  },
  luca: {
    motto: 'Zwiadowca zna wszystkie kierunki i nie gubi się między wydmami.',
    unlockLabel: 'Zdobądź 30 XP',
    evaluate: (p) => ({ current: Math.min(30, p.xp), target: 30 }),
  },
  gatto: {
    motto: 'Szybkie oko i ciche łapy wyłapują każdy rodzajnik.',
    unlockLabel: 'Ukończ 3 kroki na ścieżce',
    evaluate: (p) => ({
      current: Math.min(3, p.completedNodeIds.length),
      target: 3,
    }),
  },
  chiara: {
    motto: 'Zapisuję każde słowo, by żadna opowieść pustyni nie zginęła.',
    unlockLabel: 'Zdobądź 60 XP',
    evaluate: (p) => ({ current: Math.min(60, p.xp), target: 60 }),
  },
  fennec: {
    motto: 'Czujne uszy wychwycą nawet najcichszą różnicę wymowy.',
    unlockLabel: 'Zdobądź 90 XP',
    evaluate: (p) => ({ current: Math.min(90, p.xp), target: 90 }),
  },
  dalia: {
    motto: 'Przyprawa uczy cierpliwości — codzienny krok buduje biegłość.',
    unlockLabel: 'Ukończ 6 kroków na ścieżce',
    evaluate: (p) => ({
      current: Math.min(6, p.completedNodeIds.length),
      target: 6,
    }),
  },
  stilgar: {
    motto: 'Dyscyplina w Sietch i refleks pod presją tworzą mistrza.',
    unlockLabel: 'Zdobądź 120 XP (Srebrna Liga)',
    evaluate: (p) => ({ current: Math.min(120, p.xp), target: 120 }),
  },
  falcon: {
    motto: 'Z wysokości wydm widać całą mapę włoskich czasowników.',
    unlockLabel: 'Ukończ 10 kroków na ścieżce',
    evaluate: (p) => ({
      current: Math.min(10, p.completedNodeIds.length),
      target: 10,
    }),
  },
  valeria: {
    motto: 'Gwiazdy nad Arrakis prowadzą tych, którzy czytają między wierszami.',
    unlockLabel: 'Zdobądź 200 XP',
    evaluate: (p) => ({ current: Math.min(200, p.xp), target: 200 }),
  },
  bram: {
    motto: 'Solidne fundamenty z piaskowca utrzymają najbardziej złożone zdania.',
    unlockLabel: 'Zdobądź 1 Poziom Legendarny lub 250 XP',
    evaluate: (p) => {
      if (p.legendaryNodeIds.length >= 1) {
        return { current: 250, target: 250 };
      }
      return { current: Math.min(250, p.xp), target: 250 };
    },
  },
};

export function resolveValidCompanionId(candidate?: string): CharacterId {
  if (candidate && (CHARACTER_IDS as readonly string[]).includes(candidate)) {
    return candidate as CharacterId;
  }
  return 'panda';
}

export function computeCharacterCodex(progress: UserProgress): CharacterCodexEntry[] {
  return CHARACTER_IDS.map((id) => {
    const profile = getCharacterDuneProfile(id);
    const lore = CHARACTER_LORE[id];
    const evalState = lore.evaluate(progress);
    const unlocked = evalState.current >= evalState.target;

    return {
      id,
      name: getCharacterDisplayName(id),
      roleLabel: profile.roleLabel,
      accentHex: profile.accentHex,
      accentTextClass: profile.accentTextClass,
      motto: lore.motto,
      unlockRequirementLabel: lore.unlockLabel,
      unlocked,
      progressCurrent: evalState.current,
      progressTarget: evalState.target,
    };
  });
}
