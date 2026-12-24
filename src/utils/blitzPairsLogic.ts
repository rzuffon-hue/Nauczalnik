import { CharacterId } from './characterLogic';

export interface BlitzPairItem {
  id: string;
  it: string;
  pl: string;
  phonetic?: string;
}

export interface BlitzLevel {
  id: string;
  number: number;
  moduleId: string;
  titlePl: string;
  themePl: string;
  companion: CharacterId;
  xpReward: number;
  targetPairs: number;
  pairs: BlitzPairItem[];
}

export const BLITZ_DURATION_SECONDS = 45;
export const BLITZ_WAVE_SIZE = 4;

export const BLITZ_LEVELS: BlitzLevel[] = [
  // MODUŁ 1 (CEFR Intro)
  {
    id: 'blitz-1',
    number: 1,
    moduleId: 'mod-1',
    titlePl: 'Espresso o poranku',
    themePl: 'Kawiarnia i powitania',
    companion: 'panda',
    xpReward: 16,
    targetPairs: 8,
    pairs: [
      { id: 'b1-1', it: 'il caffè', pl: 'kawa', phonetic: 'il kaf-FE' },
      { id: 'b1-2', it: 'buongiorno', pl: 'dzień dobry', phonetic: 'błon-DŻOR-no' },
      { id: 'b1-3', it: 'grazie', pl: 'dziękuję', phonetic: 'GRA-cje' },
      { id: 'b1-4', it: 'prego', pl: 'proszę / nie ma za co', phonetic: 'PRE-go' },
      { id: 'b1-5', it: 'il cornetto', pl: 'rogalik', phonetic: 'il kor-NET-to' },
      { id: 'b1-6', it: 'l’acqua', pl: 'woda', phonetic: 'LAK-kła' },
      { id: 'b1-7', it: 'arrivederci', pl: 'do widzenia', phonetic: 'ar-ri-we-DER-czi' },
      { id: 'b1-8', it: 'il conto', pl: 'rachunek', phonetic: 'il KON-to' },
      { id: 'b1-9', it: 'scusi', pl: 'przepraszam (forma grzeczn.)', phonetic: 'SKU-zi' },
      { id: 'b1-10', it: 'per favore', pl: 'proszę (o coś)', phonetic: 'per fa-WO-re' },
    ],
  },
  {
    id: 'blitz-2',
    number: 2,
    moduleId: 'mod-1',
    titlePl: 'Rodzina i charaktery',
    themePl: 'Bliscy i opisy osób',
    companion: 'valeria',
    xpReward: 16,
    targetPairs: 8,
    pairs: [
      { id: 'b2-1', it: 'la madre', pl: 'matka', phonetic: 'la MA-dre' },
      { id: 'b2-2', it: 'il padre', pl: 'ojciec', phonetic: 'il PA-dre' },
      { id: 'b2-3', it: 'la sorella', pl: 'siostra', phonetic: 'la so-REL-la' },
      { id: 'b2-4', it: 'il fratello', pl: 'brat', phonetic: 'il fra-TEL-lo' },
      { id: 'b2-5', it: 'simpatico', pl: 'sympatyczny', phonetic: 'sim-PA-ti-ko' },
      { id: 'b2-6', it: 'gentile', pl: 'uprzejmy / miły', phonetic: 'dżen-TI-le' },
      { id: 'b2-7', it: 'alto', pl: 'wysoki', phonetic: 'AL-to' },
      { id: 'b2-8', it: 'giovane', pl: 'młody', phonetic: 'DŻO-wa-ne' },
      { id: 'b2-9', it: 'l’amico', pl: 'przyjaciel', phonetic: 'la-MI-ko' },
      { id: 'b2-10', it: 'allegro', pl: 'wesoły', phonetic: 'al-LE-gro' },
    ],
  },
  // MODUŁ 2 (CEFR Intro)
  {
    id: 'blitz-3',
    number: 3,
    moduleId: 'mod-2',
    titlePl: 'Spacer po mieście',
    themePl: 'Okolica i kierunki',
    companion: 'marco',
    xpReward: 16,
    targetPairs: 8,
    pairs: [
      { id: 'b3-1', it: 'la piazza', pl: 'plac', phonetic: 'la PJAC-ca' },
      { id: 'b3-2', it: 'la stazione', pl: 'dworzec / stacja', phonetic: 'la sta-CJO-ne' },
      { id: 'b3-3', it: 'a destra', pl: 'w prawo', phonetic: 'a DES-tra' },
      { id: 'b3-4', it: 'a sinistra', pl: 'w lewo', phonetic: 'a si-NIS-tra' },
      { id: 'b3-5', it: 'sempre dritto', pl: 'cały czas prosto', phonetic: 'SEM-pre DRIT-to' },
      { id: 'b3-6', it: 'il museo', pl: 'muzeum', phonetic: 'il mu-ZE-o' },
      { id: 'b3-7', it: 'la farmacia', pl: 'apteka', phonetic: 'la far-ma-CZI-a' },
      { id: 'b3-8', it: 'vicino', pl: 'blisko', phonetic: 'wi-CZI-no' },
      { id: 'b3-9', it: 'lontano', pl: 'daleko', phonetic: 'lon-TA-no' },
      { id: 'b3-10', it: 'il ponte', pl: 'most', phonetic: 'il PON-te' },
    ],
  },
  {
    id: 'blitz-4',
    number: 4,
    moduleId: 'mod-2',
    titlePl: 'Na włoskim targu',
    themePl: 'Owoce, warzywa i zakupy',
    companion: 'nonna',
    xpReward: 16,
    targetPairs: 8,
    pairs: [
      { id: 'b4-1', it: 'la mela', pl: 'jabłko', phonetic: 'la ME-la' },
      { id: 'b4-2', it: 'il pomodoro', pl: 'pomidor', phonetic: 'il po-mo-DO-ro' },
      { id: 'b4-3', it: 'il formaggio', pl: 'ser', phonetic: 'il for-MAD-dżo' },
      { id: 'b4-4', it: 'il pane', pl: 'chleb', phonetic: 'il PA-ne' },
      { id: 'b4-5', it: 'quanto costa?', pl: 'ile kosztuje?', phonetic: 'KŁAN-to KOS-ta' },
      { id: 'b4-6', it: 'fresco', pl: 'świeży', phonetic: 'FRES-ko' },
      { id: 'b4-7', it: 'la taglia', pl: 'rozmiar', phonetic: 'la TA-lja' },
      { id: 'b4-8', it: 'lo sconto', pl: 'rabat / zniżka', phonetic: 'lo SKON-to' },
      { id: 'b4-9', it: 'la maglietta', pl: 'koszulka', phonetic: 'la ma-LJET-ta' },
      { id: 'b4-10', it: 'caro', pl: 'drogi', phonetic: 'KA-ro' },
    ],
  },
  // MODUŁ 3 (CEFR A1 - Liczby, godziny, dni, miesiące, pory roku, kolory)
  {
    id: 'blitz-5',
    number: 5,
    moduleId: 'mod-3',
    titlePl: 'Liczby i zegar',
    themePl: 'Liczebniki 0–1000 i godziny',
    companion: 'luca',
    xpReward: 18,
    targetPairs: 8,
    pairs: [
      { id: 'b5-1', it: 'dieci', pl: 'dziesięć', phonetic: 'DJE-czi' },
      { id: 'b5-2', it: 'venti', pl: 'dwadzieścia', phonetic: 'WEN-ti' },
      { id: 'b5-3', it: 'cinquanta', pl: 'pięćdziesiąt', phonetic: 'czin-KŁAN-ta' },
      { id: 'b5-4', it: 'cento', pl: 'sto', phonetic: 'CZEN-to' },
      { id: 'b5-5', it: 'mille', pl: 'tysiąc', phonetic: 'MIL-le' },
      { id: 'b5-6', it: 'mezzogiorno', pl: 'południe', phonetic: 'med-dzo-DŻOR-no' },
      { id: 'b5-7', it: 'mezzanotte', pl: 'północ', phonetic: 'med-dza-NOT-te' },
      { id: 'b5-8', it: 'e mezza', pl: 'i pół (wpół do)', phonetic: 'e MED-dza' },
      { id: 'b5-9', it: 'un quarto', pl: 'kwadrans', phonetic: 'un KŁAR-to' },
      { id: 'b5-10', it: 'l’orologio', pl: 'zegarek', phonetic: 'lo-ro-LO-dżo' },
    ],
  },
  {
    id: 'blitz-6',
    number: 6,
    moduleId: 'mod-3',
    titlePl: 'Dni, pory roku i kolory',
    themePl: 'Kalendarz i pełna paleta barw',
    companion: 'chiara',
    xpReward: 18,
    targetPairs: 8,
    pairs: [
      { id: 'b6-1', it: 'lunedì', pl: 'poniedziałek', phonetic: 'lu-ne-DI' },
      { id: 'b6-2', it: 'venerdì', pl: 'piątek', phonetic: 'we-ner-DI' },
      { id: 'b6-3', it: 'la domenica', pl: 'niedziela', phonetic: 'la do-ME-ni-ka' },
      { id: 'b6-4', it: 'la primavera', pl: 'wiosna', phonetic: 'la pri-ma-WE-ra' },
      { id: 'b6-5', it: 'l’estate', pl: 'lato', phonetic: 'les-TA-te' },
      { id: 'b6-6', it: 'l’inverno', pl: 'zima', phonetic: 'lin-WER-no' },
      { id: 'b6-7', it: 'rosso', pl: 'czerwony', phonetic: 'ROS-so' },
      { id: 'b6-8', it: 'azzurro', pl: 'błękitny', phonetic: 'ad-DZUR-ro' },
      { id: 'b6-9', it: 'giallo', pl: 'żółty', phonetic: 'DŻAL-lo' },
      { id: 'b6-10', it: 'verde', pl: 'zielony', phonetic: 'WER-de' },
    ],
  },
  // MODUŁ 4 (CEFR A1)
  {
    id: 'blitz-7',
    number: 7,
    moduleId: 'mod-4',
    titlePl: 'Uczta w trattorii',
    themePl: 'Restauracja i posiłki',
    companion: 'orso',
    xpReward: 18,
    targetPairs: 8,
    pairs: [
      { id: 'b7-1', it: 'il tavolo', pl: 'stolik', phonetic: 'il TA-wo-lo' },
      { id: 'b7-2', it: 'prenotare', pl: 'rezerwować', phonetic: 'pre-no-TA-re' },
      { id: 'b7-3', it: 'il primo piatto', pl: 'pierwsze danie', phonetic: 'il PRI-mo PJAT-to' },
      { id: 'b7-4', it: 'il dolce', pl: 'deser', phonetic: 'il DOL-cze' },
      { id: 'b7-5', it: 'la forchetta', pl: 'widelec', phonetic: 'la for-KET-ta' },
      { id: 'b7-6', it: 'il cucchiaio', pl: 'łyżka', phonetic: 'il kuk-KJA-jo' },
      { id: 'b7-7', it: 'la cena', pl: 'kolacja', phonetic: 'la CZE-na' },
      { id: 'b7-8', it: 'la bottiglia', pl: 'butelka', phonetic: 'la bot-TI-lja' },
      { id: 'b7-9', it: 'il cameriere', pl: 'kelner', phonetic: 'il ka-me-RJE-re' },
      { id: 'b7-10', it: 'delizioso', pl: 'przepyszny', phonetic: 'de-li-CJO-zo' },
    ],
  },
  {
    id: 'blitz-8',
    number: 8,
    moduleId: 'mod-4',
    titlePl: 'Rutyna i pociągi',
    themePl: 'Poranek, pogoda i podróż koleją',
    companion: 'gatto',
    xpReward: 18,
    targetPairs: 8,
    pairs: [
      { id: 'b8-1', it: 'svegliarsi', pl: 'budzić się', phonetic: 'zwe-LJAR-si' },
      { id: 'b8-2', it: 'alzarsi', pl: 'wstawać', phonetic: 'al-CAR-si' },
      { id: 'b8-3', it: 'il binario', pl: 'peron', phonetic: 'il bi-NA-rjo' },
      { id: 'b8-4', it: 'il biglietto', pl: 'bilet', phonetic: 'il bi-LJET-to' },
      { id: 'b8-5', it: 'in ritardo', pl: 'spóźniony', phonetic: 'in ri-TAR-do' },
      { id: 'b8-6', it: 'piove', pl: 'pada deszcz', phonetic: 'PJO-we' },
      { id: 'b8-7', it: 'fa caldo', pl: 'jest ciepło', phonetic: 'fa KAL-do' },
      { id: 'b8-8', it: 'la valigia', pl: 'walizka', phonetic: 'la wa-LI-dża' },
      { id: 'b8-9', it: 'l’ombrello', pl: 'parasol', phonetic: 'lom-BREL-lo' },
      { id: 'b8-10', it: 'partire', pl: 'odjeżdżać / wyjeżdżać', phonetic: 'par-TI-re' },
    ],
  },
  // MODUŁ 5 (CEFR A1)
  {
    id: 'blitz-9',
    number: 9,
    moduleId: 'mod-5',
    titlePl: 'Zdrowie i apteka',
    themePl: 'Samopoczucie i pomoc medyczna',
    companion: 'sofia',
    xpReward: 20,
    targetPairs: 8,
    pairs: [
      { id: 'b9-1', it: 'la febbre', pl: 'gorączka', phonetic: 'la FEB-bre' },
      { id: 'b9-2', it: 'il mal di testa', pl: 'ból głowy', phonetic: 'il mal di TES-ta' },
      { id: 'b9-3', it: 'la ricetta', pl: 'recepta', phonetic: 'la ri-CZET-ta' },
      { id: 'b9-4', it: 'lo sciroppo', pl: 'syrop', phonetic: 'lo szi-ROP-po' },
      { id: 'b9-5', it: 'la gola', pl: 'gardło', phonetic: 'la GO-la' },
      { id: 'b9-6', it: 'riposare', pl: 'odpoczywać', phonetic: 'ri-po-ZA-re' },
      { id: 'b9-7', it: 'la tosse', pl: 'kaszel', phonetic: 'la TOS-se' },
      { id: 'b9-8', it: 'il medico', pl: 'lekarz', phonetic: 'il ME-di-ko' },
      { id: 'b9-9', it: 'la compressa', pl: 'tabletka', phonetic: 'la kom-PRES-sa' },
      { id: 'b9-10', it: 'stanco', pl: 'zmęczony', phonetic: 'STAN-ko' },
    ],
  },
  {
    id: 'blitz-10',
    number: 10,
    moduleId: 'mod-5',
    titlePl: 'Plany na jutro',
    themePl: 'Płatności, czas otwarcia i futuro',
    companion: 'dalia',
    xpReward: 20,
    targetPairs: 8,
    pairs: [
      { id: 'b10-1', it: 'lo scontrino', pl: 'paragon', phonetic: 'lo skon-TRI-no' },
      { id: 'b10-2', it: 'la carta', pl: 'karta płatnicza', phonetic: 'la KAR-ta' },
      { id: 'b10-3', it: 'i contanti', pl: 'gotówka', phonetic: 'i kon-TAN-ti' },
      { id: 'b10-4', it: 'aperto', pl: 'otwarty', phonetic: 'a-PER-to' },
      { id: 'b10-5', it: 'chiuso', pl: 'zamknięty', phonetic: 'KJU-zo' },
      { id: 'b10-6', it: 'domani', pl: 'jutro', phonetic: 'do-MA-ni' },
      { id: 'b10-7', it: 'l’anno prossimo', pl: 'w przyszłym roku', phonetic: 'LAN-no PROS-si-mo' },
      { id: 'b10-8', it: 'andrò', pl: 'pójdę / pojadę', phonetic: 'an-DRO' },
      { id: 'b10-9', it: 'farò', pl: 'zrobię', phonetic: 'fa-RO' },
      { id: 'b10-10', it: 'vedremo', pl: 'zobaczymy', phonetic: 'we-DRE-mo' },
    ],
  },
  // MODUŁ 6 (CEFR A2)
  {
    id: 'blitz-11',
    number: 11,
    moduleId: 'mod-6',
    titlePl: 'Wczoraj i dawniej',
    themePl: 'Passato prossimo i wspomnienia',
    companion: 'nonna',
    xpReward: 20,
    targetPairs: 8,
    pairs: [
      { id: 'b11-1', it: 'ieri', pl: 'wczoraj', phonetic: 'JE-ri' },
      { id: 'b11-2', it: 'da bambino', pl: 'jako dziecko', phonetic: 'da bam-BI-no' },
      { id: 'b11-3', it: 'ho visto', pl: 'widziałem', phonetic: 'o WIS-to' },
      { id: 'b11-4', it: 'sono andato', pl: 'poszedłem', phonetic: 'SO-no an-DA-to' },
      { id: 'b11-5', it: 'il ricordo', pl: 'wspomnienie', phonetic: 'il ri-KOR-do' },
      { id: 'b11-6', it: 'sempre', pl: 'zawsze', phonetic: 'SEM-pre' },
      { id: 'b11-7', it: 'spesso', pl: 'często', phonetic: 'SPES-so' },
      { id: 'b11-8', it: 'l’infanzia', pl: 'dzieciństwo', phonetic: 'lin-FAN-cja' },
      { id: 'b11-9', it: 'ho scelto', pl: 'wybrałem', phonetic: 'o SZEL-to' },
      { id: 'b11-10', it: 'giocavamo', pl: 'bawiliśmy się', phonetic: 'dżo-ka-WA-mo' },
    ],
  },
  {
    id: 'blitz-12',
    number: 12,
    moduleId: 'mod-6',
    titlePl: 'Opinie i lotnisko',
    themePl: 'Porównania i logistyka podróży A2',
    companion: 'marco',
    xpReward: 20,
    targetPairs: 8,
    pairs: [
      { id: 'b12-1', it: 'secondo me', pl: 'moim zdaniem', phonetic: 'se-KON-do me' },
      { id: 'b12-2', it: 'meglio', pl: 'lepiej', phonetic: 'ME-ljo' },
      { id: 'b12-3', it: 'peggio', pl: 'gorzej', phonetic: 'PED-dżo' },
      { id: 'b12-4', it: 'il volo', pl: 'lot', phonetic: 'il WO-lo' },
      { id: 'b12-5', it: 'l’imbarco', pl: 'wejście na pokład', phonetic: 'lim-BAR-ko' },
      { id: 'b12-6', it: 'il bagaglio', pl: 'bagaż', phonetic: 'il ba-GA-ljo' },
      { id: 'b12-7', it: 'più veloce', pl: 'szybszy', phonetic: 'pju we-LO-cze' },
      { id: 'b12-8', it: 'il noleggio', pl: 'wynajem (np. auta)', phonetic: 'il no-LED-dżo' },
      { id: 'b12-9', it: 'purtroppo', pl: 'niestety', phonetic: 'pur-TROP-po' },
      { id: 'b12-10', it: 'd’accordo', pl: 'zgoda / zgadzam się', phonetic: 'dak-KOR-do' },
    ],
  },
  // MODUŁ 7 (CEFR A2)
  {
    id: 'blitz-13',
    number: 13,
    moduleId: 'mod-7',
    titlePl: 'Mieszkanie w Rzymie',
    themePl: 'Najem, pokoje i meble',
    companion: 'valeria',
    xpReward: 22,
    targetPairs: 8,
    pairs: [
      { id: 'b13-1', it: 'l’affitto', pl: 'czynsz / najem', phonetic: 'laf-FIT-to' },
      { id: 'b13-2', it: 'la caparra', pl: 'kaucja', phonetic: 'la ka-PAR-ra' },
      { id: 'b13-3', it: 'il contratto', pl: 'umowa', phonetic: 'il kon-TRAT-to' },
      { id: 'b13-4', it: 'la bolletta', pl: 'rachunek za media', phonetic: 'la bol-LET-ta' },
      { id: 'b13-5', it: 'il balcone', pl: 'balkon', phonetic: 'il bal-KO-ne' },
      { id: 'b13-6', it: 'luminoso', pl: 'jasny / słoneczny', phonetic: 'lu-mi-NO-zo' },
      { id: 'b13-7', it: 'ammobiliato', pl: 'umeblowany', phonetic: 'am-mo-bi-LJA-to' },
      { id: 'b13-8', it: 'la chiave', pl: 'klucz', phonetic: 'la KJA-we' },
      { id: 'b13-9', it: 'il vicino', pl: 'sąsiad', phonetic: 'il wi-CZI-no' },
      { id: 'b13-10', it: 'la cucina', pl: 'kuchnia', phonetic: 'la ku-CZI-na' },
    ],
  },
  {
    id: 'blitz-14',
    number: 14,
    moduleId: 'mod-7',
    titlePl: 'Domowe usterki',
    themePl: 'Awarie i naprawy w domu',
    companion: 'orso',
    xpReward: 22,
    targetPairs: 8,
    pairs: [
      { id: 'b14-1', it: 'non funziona', pl: 'nie działa', phonetic: 'non fun-CJO-na' },
      { id: 'b14-2', it: 'il riscaldamento', pl: 'ogrzewanie', phonetic: 'il ris-kal-da-MEN-to' },
      { id: 'b14-3', it: 'il rubinetto', pl: 'kran', phonetic: 'il ru-bi-NET-to' },
      { id: 'b14-4', it: 'l’idraulico', pl: 'hydraulik', phonetic: 'li-DRAU-li-ko' },
      { id: 'b14-5', it: 'l’ascensore', pl: 'winda', phonetic: 'la-szen-SO-re' },
      { id: 'b14-6', it: 'si è rotto', pl: 'zepsuł się', phonetic: 'si e ROT-to' },
      { id: 'b14-7', it: 'perde acqua', pl: 'cieknie woda', phonetic: 'PER-de AK-kła' },
      { id: 'b14-8', it: 'la lavatrice', pl: 'pralka', phonetic: 'la la-wa-TRI-cze' },
      { id: 'b14-9', it: 'riparare', pl: 'naprawić', phonetic: 'ri-pa-RA-re' },
      { id: 'b14-10', it: 'il proprietario', pl: 'właściciel', phonetic: 'il pro-prje-TA-rjo' },
    ],
  },
  // MODUŁ 8 (CEFR B1)
  {
    id: 'blitz-15',
    number: 15,
    moduleId: 'mod-8',
    titlePl: 'Dokumenty i urząd',
    themePl: 'Biurokracja, bank i zgłoszenia',
    companion: 'luca',
    xpReward: 24,
    targetPairs: 8,
    pairs: [
      { id: 'b15-1', it: 'il passaporto', pl: 'paszport', phonetic: 'il pas-sa-POR-to' },
      { id: 'b15-2', it: 'la denuncia', pl: 'zgłoszenie / zawiadomienie', phonetic: 'la de-NUN-cza' },
      { id: 'b15-3', it: 'smarrito', pl: 'zagubiony', phonetic: 'zmar-RI-to' },
      { id: 'b15-4', it: 'bloccare', pl: 'zablokować', phonetic: 'blok-KA-re' },
      { id: 'b15-5', it: 'lo sportello', pl: 'okienko w urzędzie', phonetic: 'lo spor-TEL-lo' },
      { id: 'b15-6', it: 'la firma', pl: 'podpis', phonetic: 'la FIR-ma' },
      { id: 'b15-7', it: 'il modulo', pl: 'formularz', phonetic: 'il MO-du-lo' },
      { id: 'b15-8', it: 'il codice fiscale', pl: 'numer podatkowy', phonetic: 'il KO-di-cze fis-KA-le' },
      { id: 'b15-9', it: 'l’ambasciata', pl: 'ambasada', phonetic: 'lam-ba-SZA-ta' },
      { id: 'b15-10', it: 'il permesso', pl: 'pozwolenie', phonetic: 'il per-MES-so' },
    ],
  },
  {
    id: 'blitz-16',
    number: 16,
    moduleId: 'mod-8',
    titlePl: 'Pomoc w drodze 112',
    themePl: 'Sytuacje awaryjne i służby',
    companion: 'chiara',
    xpReward: 24,
    targetPairs: 8,
    pairs: [
      { id: 'b16-1', it: 'l’emergenza', pl: 'nagły wypadek', phonetic: 'le-mer-DŻEN-ca' },
      { id: 'b16-2', it: 'l’ambulanza', pl: 'karetka', phonetic: 'lam-bu-LAN-ca' },
      { id: 'b16-3', it: 'il pronto soccorso', pl: 'izba przyjęć (SOR)', phonetic: 'il PRON-to sok-KOR-so' },
      { id: 'b16-4', it: 'il carro attrezzi', pl: 'pomoc drogowa / laweta', phonetic: 'il KAR-ro at-TRET-ci' },
      { id: 'b16-5', it: 'la gomma a terra', pl: 'przebita opona', phonetic: 'la GOM-ma a TER-ra' },
      { id: 'b16-6', it: 'l’incidente', pl: 'wypadek drogowy', phonetic: 'lin-czi-DEN-te' },
      { id: 'b16-7', it: 'subito', pl: 'natychmiast', phonetic: 'SU-bi-to' },
      { id: 'b16-8', it: 'l’indirizzo', pl: 'adres', phonetic: 'lin-di-RIT-co' },
      { id: 'b16-9', it: 'ferito', pl: 'ranny', phonetic: 'fe-RI-to' },
      { id: 'b16-10', it: 'al sicuro', pl: 'bezpieczny', phonetic: 'al si-KU-ro' },
    ],
  },
  // MODUŁ 9 (CEFR B1 - Praca, kariera i świat cyfrowy)
  {
    id: 'blitz-17',
    number: 17,
    moduleId: 'mod-9',
    titlePl: 'Rozmowa i kariera',
    themePl: 'Praca, biuro i kwalifikacje',
    companion: 'dalia',
    xpReward: 24,
    targetPairs: 8,
    pairs: [
      { id: 'b17-1', it: 'il colloquio', pl: 'rozmowa o pracę', phonetic: 'il kol-LO-kłjo' },
      { id: 'b17-2', it: 'lo stipendio', pl: 'wynagrodzenie / pensja', phonetic: 'lo sti-PEN-djo' },
      { id: 'b17-3', it: 'la scadenza', pl: 'termin / deadline', phonetic: 'la ska-DEN-ca' },
      { id: 'b17-4', it: 'la riunione', pl: 'spotkanie / zebranie', phonetic: 'la rju-NJO-ne' },
      { id: 'b17-5', it: 'il collega', pl: 'współpracownik', phonetic: 'il kol-LE-ga' },
      { id: 'b17-6', it: 'l’ufficio', pl: 'biuro', phonetic: 'luf-FI-czo' },
      { id: 'b17-7', it: 'assumere', pl: 'zatrudnić', phonetic: 'as-SU-me-re' },
      { id: 'b17-8', it: 'l’esperienza', pl: 'doświadczenie', phonetic: 'les-pe-RJEN-ca' },
      { id: 'b17-9', it: 'a tempo pieno', pl: 'na pełny etat', phonetic: 'a TEM-po PJE-no' },
      { id: 'b17-10', it: 'il curriculum', pl: 'CV / życiorys', phonetic: 'il kur-RI-ku-lum' },
    ],
  },
  {
    id: 'blitz-18',
    number: 18,
    moduleId: 'mod-9',
    titlePl: 'Media i sieć B1',
    themePl: 'Technologia, chmura i wiadomości',
    companion: 'sofia',
    xpReward: 24,
    targetPairs: 8,
    pairs: [
      { id: 'b18-1', it: 'l’allegato', pl: 'załącznik', phonetic: 'lal-le-GA-to' },
      { id: 'b18-2', it: 'condividere', pl: 'udostępniać', phonetic: 'kon-di-WI-de-re' },
      { id: 'b18-3', it: 'la password', pl: 'hasło', phonetic: 'la PAS-łord' },
      { id: 'b18-4', it: 'lo schermo', pl: 'ekran', phonetic: 'lo SKER-mo' },
      { id: 'b18-5', it: 'aggiornare', pl: 'aktualizować', phonetic: 'ad-dżor-NA-re' },
      { id: 'b18-6', it: 'la notizia', pl: 'wiadomość / news', phonetic: 'la no-TI-cja' },
      { id: 'b18-7', it: 'il collegamento', pl: 'połączenie / link', phonetic: 'il kol-le-ga-MEN-to' },
      { id: 'b18-8', it: 'scaricare', pl: 'pobrać (plik)', phonetic: 'ska-ri-KA-re' },
      { id: 'b18-9', it: 'il giornale', pl: 'gazeta', phonetic: 'il dżor-NA-le' },
      { id: 'b18-10', it: 'l’abbonamento', pl: 'subskrypcja', phonetic: 'lab-bo-na-MEN-to' },
    ],
  },
  // MODUŁ 10 (CEFR B1)
  {
    id: 'blitz-19',
    number: 19,
    moduleId: 'mod-10',
    titlePl: 'Emocje i marzenia',
    themePl: 'Uczucia, ambicje i condizionale',
    companion: 'gatto',
    xpReward: 25,
    targetPairs: 8,
    pairs: [
      { id: 'b19-1', it: 'la speranza', pl: 'nadzieja', phonetic: 'la spe-RAN-ca' },
      { id: 'b19-2', it: 'il sogno', pl: 'sen / marzenie', phonetic: 'il SO-njo' },
      { id: 'b19-3', it: 'soddisfatto', pl: 'zadowolony', phonetic: 'sod-dis-FAT-to' },
      { id: 'b19-4', it: 'preoccupato', pl: 'zmartwiony', phonetic: 'pre-ok-ku-PA-to' },
      { id: 'b19-5', it: 'entusiasta', pl: 'entuzjastyczny', phonetic: 'en-tu-ZJAS-ta' },
      { id: 'b19-6', it: 'vorrei', pl: 'chciałbym', phonetic: 'wor-REJ' },
      { id: 'b19-7', it: 'dovresti', pl: 'powinieneś', phonetic: 'do-WRES-ti' },
      { id: 'b19-8', it: 'temere', pl: 'obawiać się', phonetic: 'te-ME-re' },
      { id: 'b19-9', it: 'orgoglioso', pl: 'dumny', phonetic: 'or-go-LJO-zo' },
      { id: 'b19-10', it: 'il coraggio', pl: 'odwaga', phonetic: 'il ko-RAD-dżo' },
    ],
  },
  {
    id: 'blitz-20',
    number: 20,
    moduleId: 'mod-10',
    titlePl: 'Wątpliwość i congiuntivo',
    themePl: 'Sądy, kultura i tryb łączący',
    companion: 'valeria',
    xpReward: 25,
    targetPairs: 8,
    pairs: [
      { id: 'b20-1', it: 'penso che sia', pl: 'myślę, że jest', phonetic: 'PEN-so ke SI-a' },
      { id: 'b20-2', it: 'nonostante', pl: 'pomimo', phonetic: 'no-nos-TAN-te' },
      { id: 'b20-3', it: 'benché', pl: 'chociaż', phonetic: 'ben-KE' },
      { id: 'b20-4', it: 'prima che', pl: 'zanim', phonetic: 'PRI-ma ke' },
      { id: 'b20-5', it: 'affinché', pl: 'aby / żeby', phonetic: 'af-fin-KE' },
      { id: 'b20-6', it: 'mi sembra che', pl: 'wydaje mi się, że', phonetic: 'mi SEM-bra ke' },
      { id: 'b20-7', it: 'dubitare', pl: 'wątpić', phonetic: 'du-bi-TA-re' },
      { id: 'b20-8', it: 'la mostra', pl: 'wystawa', phonetic: 'la MOS-tra' },
      { id: 'b20-9', it: 'il capolavoro', pl: 'arcydzieło', phonetic: 'il ka-po-la-WO-ro' },
      { id: 'b20-10', it: 'ispirare', pl: 'inspirować', phonetic: 'is-pi-RA-re' },
    ],
  },
  // MODUŁ 11 (CEFR B2)
  {
    id: 'blitz-21',
    number: 21,
    moduleId: 'mod-11',
    titlePl: 'Debata i argumenty',
    themePl: 'Spójniki, hipotezy i styl formalny B2',
    companion: 'luca',
    xpReward: 26,
    targetPairs: 8,
    pairs: [
      { id: 'b21-1', it: 'tuttavia', pl: 'jednakże / mimo to', phonetic: 'tut-ta-WI-a' },
      { id: 'b21-2', it: 'inoltre', pl: 'ponadto', phonetic: 'i-NOL-tre' },
      { id: 'b21-3', it: 'pertanto', pl: 'wobec tego / zatem', phonetic: 'per-TAN-to' },
      { id: 'b21-4', it: 'l’ipotesi', pl: 'hipoteza', phonetic: 'li-PO-te-zi' },
      { id: 'b21-5', it: 'sostenere', pl: 'twierdzić / popierać', phonetic: 'sos-te-NE-re' },
      { id: 'b21-6', it: 'a patto che', pl: 'pod warunkiem że', phonetic: 'a PAT-to ke' },
      { id: 'b21-7', it: 'il compromesso', pl: 'kompromis', phonetic: 'il kom-pro-MES-so' },
      { id: 'b21-8', it: 'la conseguenza', pl: 'konsekwencja', phonetic: 'la kon-se-GŁEN-ca' },
      { id: 'b21-9', it: 'dimostrare', pl: 'udowodnić', phonetic: 'di-mos-TRA-re' },
      { id: 'b21-10', it: 'l’argomento', pl: 'argument', phonetic: 'lar-go-MEN-to' },
    ],
  },
  {
    id: 'blitz-22',
    number: 22,
    moduleId: 'mod-11',
    titlePl: 'Ekonomia i ekologia',
    themePl: 'Społeczeństwo, prawo i strona bierna',
    companion: 'dalia',
    xpReward: 26,
    targetPairs: 8,
    pairs: [
      { id: 'b22-1', it: 'l’ambiente', pl: 'środowisko naturalne', phonetic: 'lam-BJEN-te' },
      { id: 'b22-2', it: 'sostenibile', pl: 'zrównoważony', phonetic: 'sos-te-NI-bi-le' },
      { id: 'b22-3', it: 'il bilancio', pl: 'budżet / bilans', phonetic: 'il bi-LAN-czo' },
      { id: 'b22-4', it: 'la riforma', pl: 'reforma', phonetic: 'la ri-FOR-ma' },
      { id: 'b22-5', it: 'investire', pl: 'inwestować', phonetic: 'in-wes-TI-re' },
      { id: 'b22-6', it: 'il diritto', pl: 'prawo / uprawnienie', phonetic: 'il di-RIT-to' },
      { id: 'b22-7', it: 'il divieto', pl: 'zakaz', phonetic: 'il di-WJE-to' },
      { id: 'b22-8', it: 'la crescita', pl: 'wzrost', phonetic: 'la KRE-szi-ta' },
      { id: 'b22-9', it: 'il consumo', pl: 'zużycie / konsumpcja', phonetic: 'il kon-SU-mo' },
      { id: 'b22-10', it: 'tutelare', pl: 'chronić / zabezpieczać', phonetic: 'tu-te-LA-re' },
    ],
  },
  // MODUŁ 12 (CEFR B2)
  {
    id: 'blitz-23',
    number: 23,
    moduleId: 'mod-12',
    titlePl: 'Żywy bar i wykrzykniki',
    themePl: 'Potoczny włoski na co dzień',
    companion: 'marco',
    xpReward: 28,
    targetPairs: 8,
    pairs: [
      { id: 'b23-1', it: 'magari!', pl: 'oby! / chciałbym!', phonetic: 'ma-GA-ri' },
      { id: 'b23-2', it: 'boh!', pl: 'nie mam pojęcia!', phonetic: 'bo' },
      { id: 'b23-3', it: 'dai!', pl: 'no dawaj! / nie żartuj!', phonetic: 'daj' },
      { id: 'b23-4', it: 'figurati!', pl: 'nie ma za co! / drobiazg!', phonetic: 'fi-GU-ra-ti' },
      { id: 'b23-5', it: 'menomale!', pl: 'całe szczęście!', phonetic: 'me-no-MA-le' },
      { id: 'b23-6', it: 'al volo', pl: 'w biegu / od razu', phonetic: 'al WO-lo' },
      { id: 'b23-7', it: 'ci mancherebbe', pl: 'jeszcze czego / ależ skąd', phonetic: 'czi man-ke-REB-be' },
      { id: 'b23-8', it: 'che peccato!', pl: 'co za szkoda!', phonetic: 'ke pek-KA-to' },
      { id: 'b23-9', it: 'ci sta!', pl: 'pasuje! / ma sens!', phonetic: 'czi sta' },
      { id: 'b23-10', it: 'in bocca al lupo', pl: 'powodzenia! (w paszczę wilka)', phonetic: 'in BOK-ka al LU-po' },
    ],
  },
  {
    id: 'blitz-24',
    number: 24,
    moduleId: 'mod-12',
    titlePl: 'Kino, muzyka i regiony',
    themePl: 'Kultura, idiomy i regionalizmy',
    companion: 'panda',
    xpReward: 28,
    targetPairs: 8,
    pairs: [
      { id: 'b24-1', it: 'il regista', pl: 'reżyser', phonetic: 'il re-DŻIS-ta' },
      { id: 'b24-2', it: 'la colonna sonora', pl: 'ścieżka dźwiękowa', phonetic: 'la ko-LON-na so-NO-ra' },
      { id: 'b24-3', it: 'la sagra', pl: 'lokalny festyn kulinarny', phonetic: 'la SA-gra' },
      { id: 'b24-4', it: 'il dialetto', pl: 'dialekt regionalny', phonetic: 'il dja-LET-to' },
      { id: 'b24-5', it: 'il palcoscenico', pl: 'scena teatralna', phonetic: 'il pal-ko-SZE-ni-ko' },
      { id: 'b24-6', it: 'l’applauso', pl: 'brawa / oklaski', phonetic: 'lap-PLAU-zo' },
      { id: 'b24-7', it: 'la tradizione', pl: 'tradycja', phonetic: 'la tra-di-CJO-ne' },
      { id: 'b24-8', it: 'il proverbio', pl: 'przysłowie', phonetic: 'il pro-WER-bjo' },
      { id: 'b24-9', it: 'sottotitolato', pl: 'z napisami (film)', phonetic: 'sot-to-ti-to-LA-to' },
      { id: 'b24-10', it: 'mozzaﬁato', pl: 'zapierający dech', phonetic: 'mot-ca-FJA-to' },
    ],
  },
];

export interface BlitzColumnCard {
  pairId: string;
  text: string;
  phonetic?: string;
}

export interface BlitzWave {
  leftItalian: BlitzColumnCard[];
  rightPolish: BlitzColumnCard[];
}

export function getBlitzComboMultiplier(streak: number): number {
  if (streak >= 9) return 4;
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

export function calculateBlitzHitPoints(streakAfterHit: number): number {
  const mult = getBlitzComboMultiplier(streakAfterHit);
  return 10 * mult;
}

export function isBlitzLevelPassed(level: BlitzLevel, matchesCount: number): boolean {
  return matchesCount >= level.targetPairs;
}

export function calculateBlitzXpReward(
  level: BlitzLevel,
  matchesCount: number,
  bestCombo: number,
  alreadyCompleted: boolean
): number {
  if (matchesCount <= 0) return 0;
  if (isBlitzLevelPassed(level, matchesCount)) {
    const base = alreadyCompleted ? Math.max(8, Math.round(level.xpReward * 0.5)) : level.xpReward;
    const comboBonus = bestCombo >= 8 ? 5 : bestCombo >= 5 ? 3 : 0;
    return base + comboBonus;
  }
  return Math.max(3, Math.min(level.xpReward - 4, matchesCount));
}

function deterministicShuffle<T>(items: T[], seedKey: string): T[] {
  const arr = [...items];
  let hash = 2166136261;
  for (let i = 0; i < seedKey.length; i++) {
    hash ^= seedKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let i = arr.length - 1; i > 0; i--) {
    hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
    const j = hash % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Deals a fresh wave of `waveSize` distinct pairs from `pairs`, cycling cleanly
 * with deterministic shuffling so left (Italian) and right (Polish) columns
 * are never aligned in identical row order unless unavoidable.
 */
export function dealBlitzWave(
  pairs: BlitzPairItem[],
  waveIndex: number,
  waveSize: number = BLITZ_WAVE_SIZE,
  seedKey: string = 'blitz'
): BlitzWave {
  if (pairs.length === 0) {
    return { leftItalian: [], rightPolish: [] };
  }
  const actualSize = Math.min(waveSize, pairs.length);
  const rotatedStart = (waveIndex * actualSize) % pairs.length;
  const chosen: BlitzPairItem[] = [];
  for (let i = 0; i < actualSize; i++) {
    chosen.push(pairs[(rotatedStart + i) % pairs.length]);
  }

  const leftOrder = deterministicShuffle(chosen, `${seedKey}-L-${waveIndex}`);
  let rightOrder = deterministicShuffle(chosen, `${seedKey}-R-${waveIndex}`);
  if (
    rightOrder.length > 1 &&
    rightOrder.every((item, idx) => item.id === leftOrder[idx].id)
  ) {
    rightOrder = [...rightOrder.slice(1), rightOrder[0]];
  }

  return {
    leftItalian: leftOrder.map((p) => ({
      pairId: p.id,
      text: p.it,
      phonetic: p.phonetic,
    })),
    rightPolish: rightOrder.map((p) => ({
      pairId: p.id,
      text: p.pl,
    })),
  };
}
