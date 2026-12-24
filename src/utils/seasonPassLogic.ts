import type { UserProgress } from '../types/course';

export type PathSkinId = 'classic' | 'amber' | 'crystal' | 'gold';
export type RewardRarity = 'common' | 'rare' | 'epic' | 'legendary';
export type SeasonTrack = 'free' | 'gold';

export type CafeItemId =
  // Ekspresy
  | 'ekspres'
  | 'ekspres_bialy'
  | 'ekspres_retro'
  | 'ekspres_miedz'
  | 'ekspres_zloty'
  // Taca z wypiekami
  | 'rogaliki'
  | 'taca_owoce'
  | 'taca_bomboloni'
  // Witryna
  | 'witryna_ciast'
  | 'witryna_gelato'
  | 'witryna_makaroniki'
  // Młynek
  | 'mlynek_stalowy'
  | 'mlynek_retro'
  | 'zloty_mlynek'
  // Półka za barem
  | 'regal_filizanek'
  | 'regal_syropy'
  | 'regal_kawa'
  // Tablica menu
  | 'menu_tablica'
  | 'menu_drewno'
  | 'menu_neon'
  // Obraz na ścianie
  | 'obraz_rzym'
  | 'obraz_wenecja'
  | 'obraz_amalfi'
  // Muzyka / radio
  | 'radio_vintage'
  | 'gramofon'
  | 'glosnik_bialy'
  // Roślina lewa
  | 'roslina'
  | 'choinka_mala'
  | 'monstera'
  // Roślina prawa
  | 'cytryna'
  | 'lawenda'
  | 'choinka_srebrna'
  // Oświetlenie
  | 'lampki'
  | 'lampki_zimowe'
  | 'zyrandol_mosiadz'
  // Markiza
  | 'parasol'
  | 'parasol_lazur'
  | 'parasol_szmaragd'
  // Pupil na parapecie
  | 'kot_spioch'
  | 'kot_bialy'
  | 'piesek_spioch'
  // Pojazd za oknem
  | 'vespa'
  | 'vespa_lazur'
  | 'fiat_500';

export type CafeItemCategory = 'ekspresy' | 'wypieki' | 'wnetrze' | 'zewnatrz';

export type CafeItemSlot =
  | 'espresso_machine'
  | 'pastry_tray'
  | 'display_case'
  | 'grinder'
  | 'back_shelf'
  | 'menu_board'
  | 'wall_poster'
  | 'radio'
  | 'left_plant'
  | 'right_plant'
  | 'lights'
  | 'awning'
  | 'window_pet'
  | 'window_vehicle';

export type PostcardId = 'rzym' | 'wenecja' | 'neapol' | 'florencja' | 'sycylia';

export interface CafeItemDef {
  id: CafeItemId;
  name: string;
  shortLabel: string;
  description: string;
  rarity: RewardRarity;
  category: CafeItemCategory;
  slot: CafeItemSlot;
  sourceHint: string;
  chestEligible: boolean;
  shopPrice?: number;
}

export interface PathSkinDef {
  id: PathSkinId;
  name: string;
  description: string;
  rarity: RewardRarity;
  shopPrice?: number;
  sourceHint: string;
  swatchClass: string;
  activeNodeClass: string;
  completedNodeClass: string;
}

export interface PostcardDef {
  id: PostcardId;
  city: string;
  caption: string;
  rarity: RewardRarity;
}

export type SeasonReward =
  | { type: 'beans'; amount: number; label: string; rarity: RewardRarity }
  | { type: 'xp'; amount: number; label: string; rarity: RewardRarity }
  | { type: 'shield'; amount: number; label: string; rarity: RewardRarity }
  | { type: 'hearts'; label: string; rarity: RewardRarity }
  | { type: 'cafe_item'; itemId: CafeItemId; label: string; rarity: RewardRarity }
  | { type: 'path_skin'; skinId: PathSkinId; label: string; rarity: RewardRarity }
  | { type: 'title'; title: string; label: string; rarity: RewardRarity }
  | { type: 'postcard'; postcardId: PostcardId; label: string; rarity: RewardRarity };

export interface SeasonTier {
  level: number;
  xpRequired: number;
  freeReward: SeasonReward;
  goldReward: SeasonReward;
}

export interface ShopItemDef {
  id: string;
  category: 'pass' | 'boost' | 'skin' | 'cafe' | 'title';
  name: string;
  description: string;
  price: number;
  rarity: RewardRarity;
  kind: 'gold_pass' | 'shield' | 'hearts' | 'path_skin' | 'cafe_item' | 'title';
  refId?: string;
}

export interface SeasonLevelInfo {
  level: number;
  maxLevel: number;
  totalXp: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressPercent: number;
  isMaxLevel: boolean;
}

export interface ChestLootItem {
  id: string;
  kind: 'beans' | 'xp' | 'cafe_item' | 'shield' | 'postcard';
  label: string;
  sublabel: string;
  amount?: number;
  rarity: RewardRarity;
  cafeItemId?: CafeItemId;
  postcardId?: PostcardId;
}

export interface ChestLootResult {
  nodeId: string;
  headline: string;
  items: ChestLootItem[];
  totalBeans: number;
  totalXp: number;
  unlockedCafeItemId: CafeItemId | null;
}

export const SEASON_NAME = 'Sezon 1: Poranek w Rzymie';
export const SEASON_SUBTITLE = 'Zdobywaj XP, odblokowuj nagrody i urządzaj własną włoską kawiarnię.';
export const SEASON_MAX_LEVEL = 20;
export const XP_PER_TIER = 60;
export const GOLD_PASS_COST_BEANS = 180;
export const DEFAULT_OWNED_PATH_SKINS: PathSkinId[] = ['classic'];

export const RARITY_LABELS: Record<RewardRarity, string> = {
  common: 'Zwykły',
  rare: 'Rzadki',
  epic: 'Epicki',
  legendary: 'Legendarny',
};

export const CAFE_CATEGORY_LABELS: Record<CafeItemCategory, string> = {
  ekspresy: 'Ekspresy',
  wypieki: 'Blat i wypieki',
  wnetrze: 'Wnętrze',
  zewnatrz: 'Okno i taras',
};

export interface CafeSlotDef {
  id: CafeItemSlot;
  label: string;
  category: CafeItemCategory;
}

export const CAFE_SLOTS: CafeSlotDef[] = [
  { id: 'espresso_machine', label: 'Ekspres na blacie', category: 'ekspresy' },
  { id: 'pastry_tray', label: 'Taca z wypiekami', category: 'wypieki' },
  { id: 'display_case', label: 'Witryna z deserami', category: 'wypieki' },
  { id: 'grinder', label: 'Młynek do kawy', category: 'wypieki' },
  { id: 'back_shelf', label: 'Półka za barem', category: 'wypieki' },
  { id: 'menu_board', label: 'Tablica z menu', category: 'wnetrze' },
  { id: 'wall_poster', label: 'Obraz na ścianie', category: 'wnetrze' },
  { id: 'radio', label: 'Muzyka w kawiarni', category: 'wnetrze' },
  { id: 'left_plant', label: 'Roślina po lewej', category: 'wnetrze' },
  { id: 'right_plant', label: 'Roślina po prawej', category: 'wnetrze' },
  { id: 'lights', label: 'Oświetlenie', category: 'wnetrze' },
  { id: 'awning', label: 'Markiza nad oknem', category: 'zewnatrz' },
  { id: 'window_pet', label: 'Pupil na parapecie', category: 'zewnatrz' },
  { id: 'window_vehicle', label: 'Pojazd za oknem', category: 'zewnatrz' },
];

export const CAFE_SLOT_LABELS: Record<CafeItemSlot, string> = CAFE_SLOTS.reduce(
  (acc, slot) => {
    acc[slot.id] = slot.label;
    return acc;
  },
  {} as Record<CafeItemSlot, string>
);

export const CAFE_ITEMS: CafeItemDef[] = [
  // --- EKSPRESY DO KAWY (slot: espresso_machine) ---
  {
    id: 'ekspres',
    name: 'Ekspres stalowy',
    shortLabel: 'Stalowy',
    description: 'Klasyczny włoski ekspres z polerowanej stali i delikatną parą.',
    rarity: 'common',
    category: 'ekspresy',
    slot: 'espresso_machine',
    sourceHint: 'Karnet (poz. 6) lub Sklep',
    chestEligible: true,
    shopPrice: 45,
  },
  {
    id: 'ekspres_bialy',
    name: 'Ekspres alpejski perła',
    shortLabel: 'Perła',
    description: 'Minimalistyczny śnieżnobiały ekspres z chłodnym podświetleniem LED.',
    rarity: 'rare',
    category: 'ekspresy',
    slot: 'espresso_machine',
    sourceHint: 'Złoty Karnet (poz. 5) lub Sklep',
    chestEligible: true,
    shopPrice: 85,
  },
  {
    id: 'ekspres_retro',
    name: 'Ekspres retro rosso',
    shortLabel: 'Retro',
    description: 'Lśniący czerwony ekspres dźwigniowy z mosiężną kopułą w stylu lat 60.',
    rarity: 'rare',
    category: 'ekspresy',
    slot: 'espresso_machine',
    sourceHint: 'Złoty Karnet (poz. 9) lub Sklep',
    chestEligible: true,
    shopPrice: 110,
  },
  {
    id: 'ekspres_miedz',
    name: 'Ekspres miedziany',
    shortLabel: 'Miedź',
    description: 'Rzemieślniczy dwubojlerowy ekspres z kutej miedzi i orzechowego drewna.',
    rarity: 'epic',
    category: 'ekspresy',
    slot: 'espresso_machine',
    sourceHint: 'Złoty Karnet (poz. 13) lub Sklep',
    chestEligible: true,
    shopPrice: 155,
  },
  {
    id: 'ekspres_zloty',
    name: 'Ekspres królewski',
    shortLabel: 'Złoty',
    description: 'Flagowy trzygrupowy ekspres ze złota i marmuru dla mistrzów baristy.',
    rarity: 'legendary',
    category: 'ekspresy',
    slot: 'espresso_machine',
    sourceHint: 'Karnet (poz. 19) lub Sklep',
    chestEligible: false,
    shopPrice: 230,
  },

  // --- TACA Z WYPIEKAMI (slot: pastry_tray) ---
  {
    id: 'rogaliki',
    name: 'Taca z rogalikami',
    shortLabel: 'Rogaliki',
    description: 'Świeże cornetti prosto z porannego pieca pod szklanym kloszem.',
    rarity: 'common',
    category: 'wypieki',
    slot: 'pastry_tray',
    sourceHint: 'Karnet (poz. 2) lub skrzynia',
    chestEligible: true,
    shopPrice: 40,
  },
  {
    id: 'taca_owoce',
    name: 'Tarta z owocami',
    shortLabel: 'Tarta',
    description: 'Słodka włoska crostata z malinami i borówkami na kruchej podstawie.',
    rarity: 'rare',
    category: 'wypieki',
    slot: 'pastry_tray',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 65,
  },
  {
    id: 'taca_bomboloni',
    name: 'Pączki bomboloni',
    shortLabel: 'Bomboloni',
    description: 'Puszyste toskańskie pączki z waniliowym kremem i cukrem pudrem.',
    rarity: 'epic',
    category: 'wypieki',
    slot: 'pastry_tray',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 95,
  },

  // --- WITRYNA (slot: display_case) ---
  {
    id: 'witryna_gelato',
    name: 'Witryna z gelato',
    shortLabel: 'Gelato',
    description: 'Chłodzona lada z pastelowymi smakami pistacji, truskawki i wanilii.',
    rarity: 'rare',
    category: 'wypieki',
    slot: 'display_case',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 80,
  },
  {
    id: 'witryna_ciast',
    name: 'Witryna z deserami',
    shortLabel: 'Desery',
    description: 'Chłodzona gablota z tiramisu, sycylijskimi cannoli i tartaletkami.',
    rarity: 'epic',
    category: 'wypieki',
    slot: 'display_case',
    sourceHint: 'Złoty Karnet (poz. 11) lub Sklep',
    chestEligible: true,
    shopPrice: 120,
  },
  {
    id: 'witryna_makaroniki',
    name: 'Złota witryna tortów',
    shortLabel: 'Makaroniki',
    description: 'Luksusowa mosiężna gablota z makaronikami i piętrowym tortem.',
    rarity: 'legendary',
    category: 'wypieki',
    slot: 'display_case',
    sourceHint: 'Sklep',
    chestEligible: false,
    shopPrice: 175,
  },

  // --- MŁYNEK (slot: grinder) ---
  {
    id: 'mlynek_stalowy',
    name: 'Młynek stalowy',
    shortLabel: 'Stalowy',
    description: 'Precyzyjny młynek żarnowy ze szczotkowanej stali z przezroczystym lejkiem.',
    rarity: 'common',
    category: 'wypieki',
    slot: 'grinder',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 45,
  },
  {
    id: 'mlynek_retro',
    name: 'Młynek na korbkę',
    shortLabel: 'Vintage',
    description: 'Klasyczny drewniany młynek z mosiężną misą i ręczną korbką.',
    rarity: 'rare',
    category: 'wypieki',
    slot: 'grinder',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 80,
  },
  {
    id: 'zloty_mlynek',
    name: 'Złoty młynek',
    shortLabel: 'Złoty',
    description: 'Lśniący kolekcjonerski młynek do kawy dla mistrzów sezonu.',
    rarity: 'legendary',
    category: 'wypieki',
    slot: 'grinder',
    sourceHint: 'Złoty Karnet (poz. 20)',
    chestEligible: false,
    shopPrice: 240,
  },

  // --- PÓŁKA ZA BAREM (slot: back_shelf) ---
  {
    id: 'regal_syropy',
    name: 'Półka z syropami',
    shortLabel: 'Syropy',
    description: 'Kolorowe butelki syropów smakowych: wanilia, karmel, orzech i mięta.',
    rarity: 'common',
    category: 'wypieki',
    slot: 'back_shelf',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 45,
  },
  {
    id: 'regal_filizanek',
    name: 'Półka z filiżankami',
    shortLabel: 'Filiżanki',
    description: 'Dębowa półka za barem z pastelowymi filiżankami i kawiarką Moka.',
    rarity: 'rare',
    category: 'wypieki',
    slot: 'back_shelf',
    sourceHint: 'Karnet (poz. 8) lub skrzynia',
    chestEligible: true,
    shopPrice: 70,
  },
  {
    id: 'regal_kawa',
    name: 'Półka palarni',
    shortLabel: 'Palarnia',
    description: 'Szklany dzbanek Chemex, puszki ziaren z Etiopii i złota miarka.',
    rarity: 'epic',
    category: 'wypieki',
    slot: 'back_shelf',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 105,
  },

  // --- TABLICA MENU (slot: menu_board) ---
  {
    id: 'menu_drewno',
    name: 'Menu na dębie',
    shortLabel: 'Dębowa',
    description: 'Ręcznie wypisywana karta kaw na jasnej karcie z mosiężnymi nitami.',
    rarity: 'common',
    category: 'wnetrze',
    slot: 'menu_board',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 40,
  },
  {
    id: 'menu_tablica',
    name: 'Tablica z menu',
    shortLabel: 'Kredowa',
    description: 'Kredowa tablica z włoską ofertą: Espresso, Cappuccino, Cornetto.',
    rarity: 'rare',
    category: 'wnetrze',
    slot: 'menu_board',
    sourceHint: 'Karnet (poz. 5) lub skrzynia',
    chestEligible: true,
    shopPrice: 65,
  },
  {
    id: 'menu_neon',
    name: 'Neonowy szyld CAFFÈ',
    shortLabel: 'Neon',
    description: 'Świecący szyld neonowy w barwach zimowego błękitu i ciepłego złota.',
    rarity: 'epic',
    category: 'wnetrze',
    slot: 'menu_board',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 115,
  },

  // --- OBRAZ NA ŚCIANIE (slot: wall_poster) ---
  {
    id: 'obraz_rzym',
    name: 'Plakat z Rzymem',
    shortLabel: 'Rzym',
    description: 'Vintage ilustracja Koloseum w słonecznych barwach.',
    rarity: 'rare',
    category: 'wnetrze',
    slot: 'wall_poster',
    sourceHint: 'Karnet (poz. 10) lub skrzynia',
    chestEligible: true,
    shopPrice: 80,
  },
  {
    id: 'obraz_wenecja',
    name: 'Plakat z Wenecją',
    shortLabel: 'Wenecja',
    description: 'Nastrojowy kanał wenecki z gondolą i lazurowym niebem.',
    rarity: 'rare',
    category: 'wnetrze',
    slot: 'wall_poster',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 80,
  },
  {
    id: 'obraz_amalfi',
    name: 'Plakat z Amalfi',
    shortLabel: 'Amalfi',
    description: 'Kolorowe klify wybrzeża Amalfi, błękitne morze i dojrzałe cytryny.',
    rarity: 'epic',
    category: 'wnetrze',
    slot: 'wall_poster',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 110,
  },

  // --- MUZYKA / RADIO (slot: radio) ---
  {
    id: 'glosnik_bialy',
    name: 'Głośnik alpejski',
    shortLabel: 'Głośnik',
    description: 'Nowoczesny śnieżnobiały głośnik dębowy z delikatną diodą LED.',
    rarity: 'common',
    category: 'wnetrze',
    slot: 'radio',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 45,
  },
  {
    id: 'radio_vintage',
    name: 'Włoskie radio retro',
    shortLabel: 'Radio',
    description: 'Orzechowe radio grające ciepły poranny jazz znad Tybru.',
    rarity: 'rare',
    category: 'wnetrze',
    slot: 'radio',
    sourceHint: 'Karnet (poz. 14) lub Sklep',
    chestEligible: true,
    shopPrice: 85,
  },
  {
    id: 'gramofon',
    name: 'Mosiężny gramofon',
    shortLabel: 'Gramofon',
    description: 'Elegancki gramofon z tubą z mosiądzu i obracającą się płytą winylową.',
    rarity: 'epic',
    category: 'wnetrze',
    slot: 'radio',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 120,
  },

  // --- ROŚLINA LEWA (slot: left_plant) ---
  {
    id: 'roslina',
    name: 'Oliwka w donicy',
    shortLabel: 'Oliwka',
    description: 'Zielona śródziemnomorska roślina, która lekko kołysze się na wietrze.',
    rarity: 'common',
    category: 'wnetrze',
    slot: 'left_plant',
    sourceHint: 'Skrzynia na ścieżce lub Sklep',
    chestEligible: true,
    shopPrice: 50,
  },
  {
    id: 'monstera',
    name: 'Monstera w ceramice',
    shortLabel: 'Monstera',
    description: 'Okazała roślina o dużych liściach w kremowej donicy ryflowanej.',
    rarity: 'rare',
    category: 'wnetrze',
    slot: 'left_plant',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 70,
  },
  {
    id: 'choinka_mala',
    name: 'Świąteczna choinka',
    shortLabel: 'Choinka',
    description: 'Zimowy świerk z delikatnym śniegiem i ciepłymi lampkami.',
    rarity: 'rare',
    category: 'wnetrze',
    slot: 'left_plant',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 75,
  },

  // --- ROŚLINA PRAWA (slot: right_plant) ---
  {
    id: 'lawenda',
    name: 'Toskańska lawenda',
    shortLabel: 'Lawenda',
    description: 'Fioletowy krzew pachnącej lawendy w białej kamiennej donicy.',
    rarity: 'rare',
    category: 'wnetrze',
    slot: 'right_plant',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 70,
  },
  {
    id: 'choinka_srebrna',
    name: 'Srebrny świerk',
    shortLabel: 'Świerk',
    description: 'Oszronione błękitno-srebrne drzewko ozdobione gwiazdkami.',
    rarity: 'rare',
    category: 'wnetrze',
    slot: 'right_plant',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 75,
  },
  {
    id: 'cytryna',
    name: 'Drzewko cytrynowe',
    shortLabel: 'Cytryna',
    description: 'Aromatyczne sycylijskie drzewko z dojrzałymi żółtymi cytrynami.',
    rarity: 'epic',
    category: 'wnetrze',
    slot: 'right_plant',
    sourceHint: 'Złoty Karnet (poz. 16) lub Sklep',
    chestEligible: true,
    shopPrice: 115,
  },

  // --- OŚWIETLENIE (slot: lights) ---
  {
    id: 'lampki',
    name: 'Ciepłe lampki',
    shortLabel: 'Ciepłe',
    description: 'Girlanda złotych żarówek rozświetlająca sufit kawiarni.',
    rarity: 'rare',
    category: 'wnetrze',
    slot: 'lights',
    sourceHint: 'Skrzynia na ścieżce lub Sklep',
    chestEligible: true,
    shopPrice: 75,
  },
  {
    id: 'lampki_zimowe',
    name: 'Zimowe gwiazdki LED',
    shortLabel: 'Zimowe',
    description: 'Mroźna girlanda błękitnych gwiazdek i świetlnych sopli.',
    rarity: 'rare',
    category: 'wnetrze',
    slot: 'lights',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 80,
  },
  {
    id: 'zyrandol_mosiadz',
    name: 'Lampy mosiężne',
    shortLabel: 'Lampy',
    description: 'Trzy eleganckie wiszące klosze z mosiądzu nad marmurowym barem.',
    rarity: 'epic',
    category: 'wnetrze',
    slot: 'lights',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 115,
  },

  // --- MARKIZA (slot: awning) ---
  {
    id: 'parasol_lazur',
    name: 'Markiza Amalfi',
    shortLabel: 'Amalfi',
    description: 'Świeża błękitno-biała markiza przywołująca bryzę znad morza.',
    rarity: 'rare',
    category: 'zewnatrz',
    slot: 'awning',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 80,
  },
  {
    id: 'parasol',
    name: 'Markiza w paski',
    shortLabel: 'Rzymska',
    description: 'Klasyczna czerwono-kremowa markiza nad oknem kawiarni.',
    rarity: 'epic',
    category: 'zewnatrz',
    slot: 'awning',
    sourceHint: 'Złoty Karnet (poz. 8) lub skrzynia',
    chestEligible: true,
    shopPrice: 110,
  },
  {
    id: 'parasol_szmaragd',
    name: 'Markiza mediolańska',
    shortLabel: 'Szmaragd',
    description: 'Elegancka butelkowozielona markiza ze złotą lamówką.',
    rarity: 'epic',
    category: 'zewnatrz',
    slot: 'awning',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 120,
  },

  // --- PUPIL NA PARAPECIE (slot: window_pet) ---
  {
    id: 'kot_bialy',
    name: 'Śnieżny kot Neve',
    shortLabel: 'Śnieżek',
    description: 'Puszysty biały kotek w błękitnym szaliku wygrzewający się przy oknie.',
    rarity: 'rare',
    category: 'zewnatrz',
    slot: 'window_pet',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 90,
  },
  {
    id: 'kot_spioch',
    name: 'Śpiący kot Luciano',
    shortLabel: 'Luciano',
    description: 'Rudy bywalec drzemiący spokojnie na słonecznym parapecie.',
    rarity: 'epic',
    category: 'zewnatrz',
    slot: 'window_pet',
    sourceHint: 'Złoty Karnet (poz. 12) lub Sklep',
    chestEligible: true,
    shopPrice: 130,
  },
  {
    id: 'piesek_spioch',
    name: 'Śpiący corgi Bruno',
    shortLabel: 'Corgi',
    description: 'Wesoły rudy piesek zwinięty w kłębek tuż obok szyby.',
    rarity: 'epic',
    category: 'zewnatrz',
    slot: 'window_pet',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 135,
  },

  // --- POJAZD ZA OKNEM (slot: window_vehicle) ---
  {
    id: 'vespa_lazur',
    name: 'Błękitna Vespa',
    shortLabel: 'Błękitna',
    description: 'Pastelowy błękitny skuter idealny na zimowy spacer po Rzymie.',
    rarity: 'rare',
    category: 'zewnatrz',
    slot: 'window_vehicle',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 110,
  },
  {
    id: 'fiat_500',
    name: 'Żółty Fiat 500',
    shortLabel: 'Fiat 500',
    description: 'Ikoniczny klasyczny włoski maluch zaparkowany na bruku za oknem.',
    rarity: 'epic',
    category: 'zewnatrz',
    slot: 'window_vehicle',
    sourceHint: 'Skrzynia lub Sklep',
    chestEligible: true,
    shopPrice: 150,
  },
  {
    id: 'vespa',
    name: 'Czerwona Vespa',
    shortLabel: 'Czerwona',
    description: 'Ikoniczny włoski skuter zaparkowany za oknem Twojej kawiarni.',
    rarity: 'legendary',
    category: 'zewnatrz',
    slot: 'window_vehicle',
    sourceHint: 'Karnet (poz. 18) lub Sklep',
    chestEligible: false,
    shopPrice: 190,
  },
];

export const ESPRESSO_MACHINE_IDS: CafeItemId[] = CAFE_ITEMS
  .filter((item) => item.slot === 'espresso_machine')
  .map((item) => item.id);

export function getCafeItemsBySlot(slot: CafeItemSlot): CafeItemDef[] {
  return CAFE_ITEMS.filter((item) => item.slot === slot);
}

export const PATH_SKINS: PathSkinDef[] = [
  {
    id: 'classic',
    name: 'Klasyczny',
    description: 'Domyślny styl przycisków na ścieżce nauki.',
    rarity: 'common',
    sourceHint: 'Odblokowany od startu',
    swatchClass: 'bg-[#15803D] border-[#14532D]',
    activeNodeClass: 'bg-[#C2621A] border-[#7C3A0D] text-[#FAF5EA]',
    completedNodeClass: 'bg-[#15803D] border-[#14532D] text-[#FAF5EA]',
  },
  {
    id: 'amber',
    name: 'Bursztynowa kawa',
    description: 'Ciepłe espresso i złoty karmel na przyciskach ścieżki.',
    rarity: 'rare',
    shopPrice: 95,
    sourceHint: 'Sklep lub Karnet (poz. 7)',
    swatchClass: 'bg-[#B45309] border-[#78350F]',
    activeNodeClass: 'bg-[#D97706] border-[#92400E] text-[#FFFBEB]',
    completedNodeClass: 'bg-[#92400E] border-[#451A03] text-[#FEF3C7]',
  },
  {
    id: 'crystal',
    name: 'Włoski lazur',
    description: 'Chłodny błękit wybrzeża Amalfi z jasnym połyskiem.',
    rarity: 'epic',
    shopPrice: 140,
    sourceHint: 'Sklep lub Złoty Karnet (poz. 14)',
    swatchClass: 'bg-[#0284C7] border-[#075985]',
    activeNodeClass: 'bg-[#0EA5E9] border-[#0369A1] text-white',
    completedNodeClass: 'bg-[#0369A1] border-[#0C4A6E] text-[#E0F2FE]',
  },
  {
    id: 'gold',
    name: 'Rzymskie złoto',
    description: 'Królewskie złote przyciski dla wytrwałych odkrywców.',
    rarity: 'legendary',
    shopPrice: 220,
    sourceHint: 'Sklep lub Karnet (poz. 20)',
    swatchClass: 'bg-[#CA8A04] border-[#854D0E]',
    activeNodeClass: 'bg-[#EAB308] border-[#A16207] text-[#1E1810]',
    completedNodeClass: 'bg-[#CA8A04] border-[#713F12] text-[#FEFCE8]',
  },
];

export const POSTCARDS: PostcardDef[] = [
  { id: 'rzym', city: 'Rzym', caption: 'Poranne espresso przy Fontannie di Trevi.', rarity: 'common' },
  { id: 'wenecja', city: 'Wenecja', caption: 'Cicha gondola i zapach świeżej kawy.', rarity: 'rare' },
  { id: 'neapol', city: 'Neapol', caption: 'Gorące słońce i idealne cornetto.', rarity: 'rare' },
  { id: 'florencja', city: 'Florencja', caption: 'Złoty zmierzch nad dachem Duomo.', rarity: 'epic' },
  { id: 'sycylia', city: 'Sycylia', caption: 'Cytrusy, morze i słodkie cannoli.', rarity: 'legendary' },
];

export const PROFILE_TITLES: string[] = [
  'Stały klient',
  'Miłośnik espresso',
  'Koneser Rzymu',
  'Mistrz baristy',
  'Legenda Italii',
];

export const SEASON_TIERS: SeasonTier[] = [
  {
    level: 1,
    xpRequired: 0,
    freeReward: { type: 'beans', amount: 25, label: '25 ziaren', rarity: 'common' },
    goldReward: { type: 'beans', amount: 50, label: '50 ziaren', rarity: 'rare' },
  },
  {
    level: 2,
    xpRequired: 60,
    freeReward: { type: 'cafe_item', itemId: 'rogaliki', label: 'Taca z rogalikami', rarity: 'common' },
    goldReward: { type: 'shield', amount: 1, label: 'Tarcza serii', rarity: 'rare' },
  },
  {
    level: 3,
    xpRequired: 120,
    freeReward: { type: 'xp', amount: 25, label: '+25 XP', rarity: 'common' },
    goldReward: { type: 'beans', amount: 40, label: '40 ziaren', rarity: 'rare' },
  },
  {
    level: 4,
    xpRequired: 180,
    freeReward: { type: 'postcard', postcardId: 'rzym', label: 'Pocztówka: Rzym', rarity: 'common' },
    goldReward: { type: 'title', title: 'Stały klient', label: 'Tytuł: Stały klient', rarity: 'rare' },
  },
  {
    level: 5,
    xpRequired: 240,
    freeReward: { type: 'cafe_item', itemId: 'menu_tablica', label: 'Tablica z menu', rarity: 'rare' },
    goldReward: { type: 'cafe_item', itemId: 'ekspres_bialy', label: 'Ekspres alpejski', rarity: 'rare' },
  },
  {
    level: 6,
    xpRequired: 300,
    freeReward: { type: 'cafe_item', itemId: 'ekspres', label: 'Ekspres stalowy', rarity: 'common' },
    goldReward: { type: 'xp', amount: 40, label: '+40 XP', rarity: 'rare' },
  },
  {
    level: 7,
    xpRequired: 360,
    freeReward: { type: 'shield', amount: 1, label: 'Tarcza serii', rarity: 'rare' },
    goldReward: { type: 'path_skin', skinId: 'amber', label: 'Styl: Bursztyn', rarity: 'rare' },
  },
  {
    level: 8,
    xpRequired: 420,
    freeReward: { type: 'cafe_item', itemId: 'regal_filizanek', label: 'Półka z filiżankami', rarity: 'rare' },
    goldReward: { type: 'cafe_item', itemId: 'parasol', label: 'Markiza w paski', rarity: 'epic' },
  },
  {
    level: 9,
    xpRequired: 480,
    freeReward: { type: 'postcard', postcardId: 'wenecja', label: 'Pocztówka: Wenecja', rarity: 'rare' },
    goldReward: { type: 'cafe_item', itemId: 'ekspres_retro', label: 'Ekspres retro rosso', rarity: 'rare' },
  },
  {
    level: 10,
    xpRequired: 540,
    freeReward: { type: 'cafe_item', itemId: 'obraz_rzym', label: 'Plakat z Rzymem', rarity: 'rare' },
    goldReward: { type: 'title', title: 'Miłośnik espresso', label: 'Tytuł: Miłośnik espresso', rarity: 'epic' },
  },
  {
    level: 11,
    xpRequired: 600,
    freeReward: { type: 'xp', amount: 35, label: '+35 XP', rarity: 'common' },
    goldReward: { type: 'cafe_item', itemId: 'witryna_ciast', label: 'Witryna z deserami', rarity: 'epic' },
  },
  {
    level: 12,
    xpRequired: 660,
    freeReward: { type: 'beans', amount: 45, label: '45 ziaren', rarity: 'rare' },
    goldReward: { type: 'cafe_item', itemId: 'kot_spioch', label: 'Śpiący kot Luciano', rarity: 'epic' },
  },
  {
    level: 13,
    xpRequired: 720,
    freeReward: { type: 'postcard', postcardId: 'neapol', label: 'Pocztówka: Neapol', rarity: 'rare' },
    goldReward: { type: 'cafe_item', itemId: 'ekspres_miedz', label: 'Ekspres miedziany', rarity: 'epic' },
  },
  {
    level: 14,
    xpRequired: 780,
    freeReward: { type: 'cafe_item', itemId: 'radio_vintage', label: 'Włoskie radio retro', rarity: 'rare' },
    goldReward: { type: 'path_skin', skinId: 'crystal', label: 'Styl: Lazur', rarity: 'epic' },
  },
  {
    level: 15,
    xpRequired: 840,
    freeReward: { type: 'shield', amount: 1, label: 'Tarcza serii', rarity: 'rare' },
    goldReward: { type: 'xp', amount: 60, label: '+60 XP', rarity: 'epic' },
  },
  {
    level: 16,
    xpRequired: 900,
    freeReward: { type: 'title', title: 'Koneser Rzymu', label: 'Tytuł: Koneser Rzymu', rarity: 'epic' },
    goldReward: { type: 'cafe_item', itemId: 'cytryna', label: 'Drzewko cytrynowe', rarity: 'epic' },
  },
  {
    level: 17,
    xpRequired: 960,
    freeReward: { type: 'postcard', postcardId: 'florencja', label: 'Pocztówka: Florencja', rarity: 'epic' },
    goldReward: { type: 'hearts', label: 'Pełne serca', rarity: 'rare' },
  },
  {
    level: 18,
    xpRequired: 1020,
    freeReward: { type: 'cafe_item', itemId: 'vespa', label: 'Czerwona Vespa', rarity: 'legendary' },
    goldReward: { type: 'title', title: 'Mistrz baristy', label: 'Tytuł: Mistrz baristy', rarity: 'legendary' },
  },
  {
    level: 19,
    xpRequired: 1080,
    freeReward: { type: 'cafe_item', itemId: 'ekspres_zloty', label: 'Ekspres królewski', rarity: 'legendary' },
    goldReward: { type: 'postcard', postcardId: 'sycylia', label: 'Pocztówka: Sycylia', rarity: 'legendary' },
  },
  {
    level: 20,
    xpRequired: 1140,
    freeReward: { type: 'path_skin', skinId: 'gold', label: 'Styl: Rzymskie złoto', rarity: 'legendary' },
    goldReward: { type: 'cafe_item', itemId: 'zloty_mlynek', label: 'Złoty młynek', rarity: 'legendary' },
  },
];

export const SHOP_ITEMS: ShopItemDef[] = [
  {
    id: 'shop_gold_pass',
    category: 'pass',
    name: 'Złoty Karnet — Sezon 1',
    description: 'Odblokowuje górny tor nagród na wszystkich 20 poziomach sezonu.',
    price: GOLD_PASS_COST_BEANS,
    rarity: 'legendary',
    kind: 'gold_pass',
  },
  {
    id: 'shop_shield',
    category: 'boost',
    name: 'Tarcza serii',
    description: 'Chroni Twoją passę nauki przed przerwaniem w gorszy dzień.',
    price: 40,
    rarity: 'rare',
    kind: 'shield',
  },
  {
    id: 'shop_hearts',
    category: 'boost',
    name: 'Uzupełnienie serc',
    description: 'Natychmiast przywraca wszystkie serca do pełnego stanu.',
    price: 25,
    rarity: 'common',
    kind: 'hearts',
  },
  ...PATH_SKINS.filter((s) => s.id !== 'classic' && s.shopPrice).map((s) => ({
    id: `shop_skin_${s.id}`,
    category: 'skin' as const,
    name: `Styl ścieżki: ${s.name}`,
    description: s.description,
    price: s.shopPrice!,
    rarity: s.rarity,
    kind: 'path_skin' as const,
    refId: s.id,
  })),
  ...CAFE_ITEMS.filter((i) => i.shopPrice).map((i) => ({
    id: `shop_cafe_${i.id}`,
    category: 'cafe' as const,
    name: i.name,
    description: i.description,
    price: i.shopPrice!,
    rarity: i.rarity,
    kind: 'cafe_item' as const,
    refId: i.id,
  })),
  {
    id: 'shop_title_legenda',
    category: 'title',
    name: 'Tytuł: Legenda Italii',
    description: 'Prestiżowy tytuł wyświetlany przy Twoim profilu.',
    price: 160,
    rarity: 'legendary',
    kind: 'title',
    refId: 'Legenda Italii',
  },
];

export function getCafeItemDef(id: CafeItemId): CafeItemDef | undefined {
  return CAFE_ITEMS.find((item) => item.id === id);
}

export function getPathSkinDef(id: PathSkinId): PathSkinDef {
  return PATH_SKINS.find((skin) => skin.id === id) ?? PATH_SKINS[0];
}

export function getPostcardDef(id: PostcardId): PostcardDef | undefined {
  return POSTCARDS.find((card) => card.id === id);
}

export function getCoffeeBeans(progress: UserProgress): number {
  return Math.max(0, Math.floor(progress.coffeeBeans ?? 0));
}

export function getStreakShields(progress: UserProgress): number {
  return Math.max(0, Math.floor(progress.streakShields ?? 0));
}

export function getActivePathSkin(progress: UserProgress): PathSkinId {
  const active = progress.activePathSkin ?? 'classic';
  const owned = progress.ownedPathSkins ?? DEFAULT_OWNED_PATH_SKINS;
  if (active === 'classic' || owned.includes(active)) return active;
  return 'classic';
}

export function getOwnedPathSkins(progress: UserProgress): PathSkinId[] {
  const owned = progress.ownedPathSkins ?? [];
  return Array.from(new Set<PathSkinId>(['classic', ...owned]));
}

export function getOwnedCafeItemIds(progress: UserProgress): CafeItemId[] {
  return (progress.ownedCafeItemIds ?? []) as CafeItemId[];
}

export function getActiveCafeItemIds(progress: UserProgress): CafeItemId[] {
  const owned = new Set(getOwnedCafeItemIds(progress));
  return ((progress.activeCafeItemIds ?? []) as CafeItemId[]).filter((id) => owned.has(id));
}

export function getSeasonLevelInfo(totalXp: number): SeasonLevelInfo {
  const safeXp = Math.max(0, Math.floor(totalXp));
  const maxXp = (SEASON_MAX_LEVEL - 1) * XP_PER_TIER;
  const rawLevel = Math.floor(safeXp / XP_PER_TIER) + 1;
  const level = Math.min(SEASON_MAX_LEVEL, rawLevel);
  const isMaxLevel = level >= SEASON_MAX_LEVEL;
  const tierStartXp = (level - 1) * XP_PER_TIER;
  const xpIntoLevel = isMaxLevel ? XP_PER_TIER : Math.max(0, safeXp - tierStartXp);
  const progressPercent = isMaxLevel
    ? 100
    : Math.min(100, Math.max(0, Math.round((xpIntoLevel / XP_PER_TIER) * 100)));

  return {
    level,
    maxLevel: SEASON_MAX_LEVEL,
    totalXp: Math.min(safeXp, Math.max(safeXp, maxXp)),
    xpIntoLevel,
    xpForNextLevel: XP_PER_TIER,
    progressPercent,
    isMaxLevel,
  };
}

export function calculateBeansForXp(xp: number, isPerfect: boolean = false): number {
  const safeXp = Math.max(0, Math.floor(xp));
  if (safeXp === 0) return 0;
  const base = Math.max(3, Math.round(safeXp * 0.45));
  return isPerfect ? base + 8 : base;
}

export function awardCoffeeBeans(progress: UserProgress, amount: number): UserProgress {
  const safeAmount = Math.max(0, Math.floor(amount));
  if (safeAmount === 0) return progress;
  return {
    ...progress,
    coffeeBeans: getCoffeeBeans(progress) + safeAmount,
  };
}

export function isSeasonRewardClaimed(
  progress: UserProgress,
  level: number,
  track: SeasonTrack
): boolean {
  const list =
    track === 'free'
      ? progress.claimedSeasonFreeTiers ?? []
      : progress.claimedSeasonGoldTiers ?? [];
  return list.includes(level);
}

export function isSeasonRewardClaimable(
  progress: UserProgress,
  level: number,
  track: SeasonTrack
): boolean {
  const tier = SEASON_TIERS.find((t) => t.level === level);
  if (!tier) return false;
  if (track === 'gold' && !progress.goldPassUnlocked) return false;
  const { level: currentLevel } = getSeasonLevelInfo(progress.xp);
  if (currentLevel < level) return false;
  return !isSeasonRewardClaimed(progress, level, track);
}

export function getClaimableRewardCount(progress: UserProgress): number {
  let count = 0;
  for (const tier of SEASON_TIERS) {
    if (isSeasonRewardClaimable(progress, tier.level, 'free')) count += 1;
    if (isSeasonRewardClaimable(progress, tier.level, 'gold')) count += 1;
  }
  return count;
}

function applySeasonReward(progress: UserProgress, reward: SeasonReward): UserProgress {
  switch (reward.type) {
    case 'beans':
      return awardCoffeeBeans(progress, reward.amount);
    case 'xp':
      return {
        ...progress,
        xp: progress.xp + reward.amount,
        dailyXp: progress.dailyXp + reward.amount,
      };
    case 'shield':
      return {
        ...progress,
        streakShields: getStreakShields(progress) + reward.amount,
      };
    case 'hearts':
      return {
        ...progress,
        hearts: progress.maxHearts,
        lastHeartRegenAt: null,
      };
    case 'cafe_item': {
      const owned = getOwnedCafeItemIds(progress);
      const active = getActiveCafeItemIds(progress);
      return {
        ...progress,
        ownedCafeItemIds: owned.includes(reward.itemId) ? owned : [...owned, reward.itemId],
        activeCafeItemIds: activateCafeItemWithSlot(active, reward.itemId),
      };
    }
    case 'path_skin': {
      const owned = getOwnedPathSkins(progress);
      return {
        ...progress,
        ownedPathSkins: owned.includes(reward.skinId) ? owned : [...owned, reward.skinId],
      };
    }
    case 'title': {
      const owned = progress.ownedTitles ?? [];
      return {
        ...progress,
        ownedTitles: owned.includes(reward.title) ? owned : [...owned, reward.title],
        activeTitle: progress.activeTitle ?? reward.title,
      };
    }
    case 'postcard': {
      const owned = progress.unlockedPostcardIds ?? [];
      return {
        ...progress,
        unlockedPostcardIds: owned.includes(reward.postcardId)
          ? owned
          : [...owned, reward.postcardId],
      };
    }
  }
}

export function claimSeasonReward(
  progress: UserProgress,
  level: number,
  track: SeasonTrack
): UserProgress {
  if (!isSeasonRewardClaimable(progress, level, track)) return progress;
  const tier = SEASON_TIERS.find((t) => t.level === level);
  if (!tier) return progress;
  const reward = track === 'free' ? tier.freeReward : tier.goldReward;
  const freeClaimed = progress.claimedSeasonFreeTiers ?? [];
  const goldClaimed = progress.claimedSeasonGoldTiers ?? [];

  const updated: UserProgress = {
    ...progress,
    claimedSeasonFreeTiers: track === 'free' ? [...freeClaimed, level] : freeClaimed,
    claimedSeasonGoldTiers: track === 'gold' ? [...goldClaimed, level] : goldClaimed,
  };
  return applySeasonReward(updated, reward);
}

export function claimAllSeasonRewards(progress: UserProgress): {
  nextProgress: UserProgress;
  claimedCount: number;
} {
  let next = progress;
  let claimedCount = 0;

  // Iterate until no newly unlocked tiers remain (handles XP rewards unlocking next tier)
  let safety = 0;
  while (safety < 40) {
    safety += 1;
    let changedThisPass = false;
    for (const tier of SEASON_TIERS) {
      if (isSeasonRewardClaimable(next, tier.level, 'free')) {
        next = claimSeasonReward(next, tier.level, 'free');
        claimedCount += 1;
        changedThisPass = true;
      }
      if (isSeasonRewardClaimable(next, tier.level, 'gold')) {
        next = claimSeasonReward(next, tier.level, 'gold');
        claimedCount += 1;
        changedThisPass = true;
      }
    }
    if (!changedThisPass) break;
  }

  return { nextProgress: next, claimedCount };
}

export function unlockGoldPass(progress: UserProgress): {
  ok: boolean;
  reason?: 'already_owned' | 'insufficient_beans';
  nextProgress: UserProgress;
} {
  if (progress.goldPassUnlocked) {
    return { ok: false, reason: 'already_owned', nextProgress: progress };
  }
  const beans = getCoffeeBeans(progress);
  if (beans < GOLD_PASS_COST_BEANS) {
    return { ok: false, reason: 'insufficient_beans', nextProgress: progress };
  }
  return {
    ok: true,
    nextProgress: {
      ...progress,
      coffeeBeans: beans - GOLD_PASS_COST_BEANS,
      goldPassUnlocked: true,
    },
  };
}

export function isShopItemOwned(progress: UserProgress, item: ShopItemDef): boolean {
  switch (item.kind) {
    case 'gold_pass':
      return Boolean(progress.goldPassUnlocked);
    case 'path_skin':
      return item.refId ? getOwnedPathSkins(progress).includes(item.refId as PathSkinId) : false;
    case 'cafe_item':
      return item.refId ? getOwnedCafeItemIds(progress).includes(item.refId as CafeItemId) : false;
    case 'title':
      return item.refId ? (progress.ownedTitles ?? []).includes(item.refId) : false;
    case 'hearts':
      return progress.hearts >= progress.maxHearts;
    case 'shield':
      return false;
  }
}

export function purchaseShopItem(
  progress: UserProgress,
  itemId: string
): {
  ok: boolean;
  reason?: 'not_found' | 'already_owned' | 'insufficient_beans';
  nextProgress: UserProgress;
} {
  const item = SHOP_ITEMS.find((entry) => entry.id === itemId);
  if (!item) return { ok: false, reason: 'not_found', nextProgress: progress };

  if (item.kind === 'gold_pass') {
    return unlockGoldPass(progress);
  }
  if (isShopItemOwned(progress, item)) {
    return { ok: false, reason: 'already_owned', nextProgress: progress };
  }

  const beans = getCoffeeBeans(progress);
  if (beans < item.price) {
    return { ok: false, reason: 'insufficient_beans', nextProgress: progress };
  }

  let next: UserProgress = {
    ...progress,
    coffeeBeans: beans - item.price,
  };

  if (item.kind === 'shield') {
    next = { ...next, streakShields: getStreakShields(next) + 1 };
  } else if (item.kind === 'hearts') {
    next = { ...next, hearts: next.maxHearts, lastHeartRegenAt: null };
  } else if (item.kind === 'path_skin' && item.refId) {
    const skinId = item.refId as PathSkinId;
    const owned = getOwnedPathSkins(next);
    next = {
      ...next,
      ownedPathSkins: owned.includes(skinId) ? owned : [...owned, skinId],
      activePathSkin: skinId,
    };
  } else if (item.kind === 'cafe_item' && item.refId) {
    const cafeId = item.refId as CafeItemId;
    const owned = getOwnedCafeItemIds(next);
    const active = getActiveCafeItemIds(next);
    next = {
      ...next,
      ownedCafeItemIds: owned.includes(cafeId) ? owned : [...owned, cafeId],
      activeCafeItemIds: activateCafeItemWithSlot(active, cafeId),
    };
  } else if (item.kind === 'title' && item.refId) {
    const owned = next.ownedTitles ?? [];
    next = {
      ...next,
      ownedTitles: owned.includes(item.refId) ? owned : [...owned, item.refId],
      activeTitle: item.refId,
    };
  }

  return { ok: true, nextProgress: next };
}

function activateCafeItemWithSlot(active: CafeItemId[], itemId: CafeItemId): CafeItemId[] {
  const def = getCafeItemDef(itemId);
  if (def?.slot) {
    const withoutSameSlot = active.filter((id) => getCafeItemDef(id)?.slot !== def.slot);
    return [...withoutSameSlot, itemId];
  }
  return active.includes(itemId) ? active : [...active, itemId];
}

export function toggleCafeItem(progress: UserProgress, itemId: CafeItemId): UserProgress {
  const owned = getOwnedCafeItemIds(progress);
  if (!owned.includes(itemId)) return progress;
  const active = getActiveCafeItemIds(progress);
  const nextActive = active.includes(itemId)
    ? active.filter((id) => id !== itemId)
    : activateCafeItemWithSlot(active, itemId);
  return {
    ...progress,
    activeCafeItemIds: nextActive,
  };
}

export function equipPathSkin(progress: UserProgress, skinId: PathSkinId): UserProgress {
  const owned = getOwnedPathSkins(progress);
  if (!owned.includes(skinId)) return progress;
  return {
    ...progress,
    activePathSkin: skinId,
  };
}

export function equipProfileTitle(progress: UserProgress, title: string | null): UserProgress {
  if (title === null) return { ...progress, activeTitle: null };
  const owned = progress.ownedTitles ?? [];
  if (!owned.includes(title)) return progress;
  return { ...progress, activeTitle: title };
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function rollAndApplyChestLoot(
  progress: UserProgress,
  nodeId: string,
  baseXp: number
): {
  nextProgress: UserProgress;
  loot: ChestLootResult | null;
} {
  if (progress.claimedChestIds.includes(nodeId)) {
    return { nextProgress: progress, loot: null };
  }

  const seed = hashString(nodeId);
  const totalXp = Math.max(20, Math.floor(baseXp)) + (seed % 3) * 10;
  const totalBeans = 30 + (seed % 4) * 8; // 30, 38, 46, or 54 beans

  const items: ChestLootItem[] = [
    {
      id: `${nodeId}-beans`,
      kind: 'beans',
      label: `+${totalBeans} ziaren kawy`,
      sublabel: 'Wydaj je w Sklepie lub na Złoty Karnet',
      amount: totalBeans,
      rarity: totalBeans >= 46 ? 'epic' : 'rare',
    },
    {
      id: `${nodeId}-xp`,
      kind: 'xp',
      label: `+${totalXp} XP`,
      sublabel: 'Zasila Twój Karnet Sezonowy',
      amount: totalXp,
      rarity: totalXp >= 45 ? 'rare' : 'common',
    },
  ];

  const ownedCafe = getOwnedCafeItemIds(progress);
  const availableCafe = CAFE_ITEMS.filter(
    (item) => item.chestEligible && !ownedCafe.includes(item.id)
  );

  let unlockedCafeItemId: CafeItemId | null = null;
  let nextOwnedCafe = ownedCafe;
  let nextActiveCafe = getActiveCafeItemIds(progress);
  let nextShields = getStreakShields(progress);
  let nextPostcards = progress.unlockedPostcardIds ?? [];

  if (availableCafe.length > 0) {
    const picked = availableCafe[seed % availableCafe.length];
    unlockedCafeItemId = picked.id;
    nextOwnedCafe = [...ownedCafe, picked.id];
    nextActiveCafe = activateCafeItemWithSlot(nextActiveCafe, picked.id);

    items.push({
      id: `${nodeId}-cafe-${picked.id}`,
      kind: 'cafe_item',
      label: picked.name,
      sublabel: 'Nowa dekoracja do Twojej kawiarni',
      rarity: picked.rarity,
      cafeItemId: picked.id,
    });
  } else {
    const availablePostcards = POSTCARDS.filter((p) => !nextPostcards.includes(p.id));
    if (availablePostcards.length > 0) {
      const card = availablePostcards[seed % availablePostcards.length];
      nextPostcards = [...nextPostcards, card.id];
      items.push({
        id: `${nodeId}-postcard-${card.id}`,
        kind: 'postcard',
        label: `Pocztówka: ${card.city}`,
        sublabel: card.caption,
        rarity: card.rarity,
        postcardId: card.id,
      });
    }
  }

  // Every second chest grants a bonus Streak Shield
  if (seed % 2 === 0 || !unlockedCafeItemId) {
    nextShields += 1;
    items.push({
      id: `${nodeId}-shield`,
      kind: 'shield',
      label: 'Tarcza serii',
      sublabel: 'Ochrona Twojej passy nauki',
      amount: 1,
      rarity: 'rare',
    });
  }

  const headline = unlockedCafeItemId
    ? 'Znalazłeś wyjątkowy skarb!'
    : 'Bogata skrzynia otwarta!';

  const nextProgress: UserProgress = {
    ...progress,
    xp: progress.xp + totalXp,
    dailyXp: progress.dailyXp + totalXp,
    claimedChestIds: [...progress.claimedChestIds, nodeId],
    coffeeBeans: getCoffeeBeans(progress) + totalBeans,
    streakShields: nextShields,
    ownedCafeItemIds: nextOwnedCafe,
    activeCafeItemIds: nextActiveCafe,
    unlockedPostcardIds: nextPostcards,
  };

  return {
    nextProgress,
    loot: {
      nodeId,
      headline,
      items,
      totalBeans,
      totalXp,
      unlockedCafeItemId,
    },
  };
}
