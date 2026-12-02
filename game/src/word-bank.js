// The game's own word bank: every word a player may land on.
// A move is legal only when the new word is in this bank and is the
// current word with exactly one letter deleted, order kept.
// The bank holds the words the ladders can reach, plus common short
// words, so a player who finds a real deletion is rarely turned away.

const WORDS = [
  "A", "I",
  "AD", "AM", "AN", "AS", "AT", "AW", "AX", "AY", "BA", "BE", "BY",
  "DO", "ED", "EH", "EL", "EM", "EN", "ER", "ES", "ET", "EX", "FA",
  "GO", "HA", "HE", "HI", "HO", "ID", "IF", "IN", "IS", "IT", "LA",
  "LO", "MA", "ME", "MI", "MO", "MY", "NA", "NE", "NO", "OD", "OE",
  "OF", "OH", "OK", "OM", "ON", "OP", "OR", "OS", "OW", "OX", "OY",
  "PA", "PI", "PO", "RE", "SH", "SI", "SO", "TA", "TI", "TO", "UH",
  "UM", "UN", "UP", "US", "UT", "WE", "WO", "YA", "YE", "YO",
  "ACE", "ACT", "ADD", "AGE", "AGO", "AID", "AIM", "AIR", "ALE",
  "ALL", "ALP", "AMP", "AND", "ANT", "APE", "APT", "ARC", "ARE",
  "ARK", "ARM", "ART", "ASH", "ASK", "ASP", "ATE", "AWE", "AXE",
  "BAD", "BAG", "BAN", "BAR", "BAT", "BAY", "BED", "BEE", "BEG",
  "BET", "BID", "BIG", "BIN", "BIT", "BOA", "BOG", "BOO", "BOW",
  "BOX", "BOY", "BRA", "BUD", "BUG", "BUN", "BUS", "BUT", "BUY",
  "CAB", "CAM", "CAN", "CAP", "CAR", "CAT", "COD", "COG", "CON",
  "COP", "COT", "COW", "COY", "CRY", "CUB", "CUE", "CUP", "CUT",
  "DAB", "DAD", "DAM", "DAY", "DEN", "DEW", "DID", "DIE", "DIG",
  "DIM", "DIN", "DIP", "DOC", "DOE", "DOG", "DON", "DOT", "DRY",
  "DUB", "DUE", "DUG", "DUN", "DYE", "EAR", "EAT", "EBB", "EEL",
  "EGG", "EGO", "ELK", "ELM", "EMU", "END", "ERA", "EVE", "EWE",
  "EYE", "FAD", "FAN", "FAR", "FAT", "FAX", "FED", "FEE", "FEN",
  "FEW", "FIG", "FIN", "FIR", "FIT", "FIX", "FLU", "FLY", "FOE",
  "FOG", "FOR", "FOX", "FRY", "FUN", "FUR", "GAB", "GAD", "GAG",
  "GAL", "GAM", "GAP", "GAR", "GAS", "GAY", "GEE", "GEL", "GEM",
  "GET", "GIG", "GIN", "GOD", "GOO", "GOT", "GUM", "GUN", "GUT",
  "GUY", "GYM", "HAD", "HAG", "HAM", "HAS", "HAT", "HAW", "HAY",
  "HEM", "HEN", "HER", "HEW", "HEX", "HEY", "HID", "HIM", "HIP",
  "HIS", "HIT", "HOB", "HOD", "HOE", "HOG", "HON", "HOP", "HOT",
  "HOW", "HUB", "HUE", "HUG", "HUH", "HUM", "HUN", "HUT", "ICE",
  "ICY", "IDE", "ILK", "ILL", "IMP", "INK", "INN", "ION", "IRE",
  "IRK", "ITS", "IVY", "JAB", "JAG", "JAM", "JAR", "JAW", "JAY",
  "JET", "JEW", "JIB", "JIG", "JOB", "JOE", "JOG", "JOT", "JOY",
  "JUG", "JUT", "KEG", "KEN", "KEY", "KID", "KIN", "KIP", "KIT",
  "LAB", "LAD", "LAG", "LAM", "LAP", "LAS", "LAT", "LAW", "LAX",
  "LAY", "LEA", "LED", "LEE", "LEG", "LEM", "LEN", "LET", "LIB",
  "LID", "LIE", "LIN", "LIP", "LIT", "LOB", "LOG", "LOO", "LOP",
  "LOS", "LOT", "LOW", "LOX", "LUG", "LUM", "LUN", "LUV", "LUX",
  "LYE", "MAD", "MAG", "MAN", "MAP", "MAR", "MAS", "MAT", "MAW",
  "MAY", "MED", "MEG", "MEL", "MEM", "MEN", "MET", "MEW", "MID",
  "MIL", "MIM", "MIN", "MIR", "MIS", "MIT", "MIX", "MOB", "MOD",
  "MOG", "MOL", "MOM", "MON", "MOO", "MOP", "MOR", "MOS", "MOT",
  "MOW", "MUD", "MUG", "MUM", "MUN", "MUS", "MUT", "NAB", "NAG",
  "NAM", "NAN", "NAP", "NAS", "NAT", "NAW", "NAY", "NEB", "NED",
  "NEE", "NEG", "NEP", "NET", "NEW", "NIB", "NIL", "NIM", "NIP",
  "NIS", "NIT", "NIX", "NOB", "NOD", "NOG", "NOM", "NON", "NOO",
  "NOP", "NOR", "NOS", "NOT", "NOW", "NOX", "NUB", "NUG", "NUN",
  "NUR", "NUS", "NUT", "OAF", "OAK", "OAR", "OAT", "OBE", "OCH",
  "ODA", "ODD", "ODE", "OFF", "OFT", "OHM", "OHO", "OIL", "OKE",
  "OLD", "OLE", "OMA", "OMS", "ONE", "ONO", "ONS", "ONY", "OOM",
  "OON", "OOP", "OOR", "OOS", "OOT", "OPE", "OPS", "OPT", "ORA",
  "ORB", "ORC", "ORD", "ORE", "ORG", "ORS", "ORT", "ORY", "OSE",
  "OSH", "OSM", "OSS", "OST", "OTA", "OTE", "OTH", "OTO", "OTS",
  "OTT", "OUD", "OUR", "OUS", "OUT", "OVA", "OVE", "OWE", "OWL",
  "OWN", "OWO", "OWS", "OWT", "OXY", "PAD", "PAG", "PAH", "PAI",
  "PAK", "PAL", "PAM", "PAN", "PAO", "PAP", "PAR", "PAS", "PAT",
  "PAU", "PAV", "PAW", "PAX", "PAY", "PEA", "PEB", "PEC", "PED",
  "PEE", "PEG", "PEH", "PEI", "PEK", "PEL", "PEM", "PEN", "PEO",
  "PEP", "PER", "PES", "PET", "PEU", "PEV", "PEW", "PEX", "PEY",
  "PIA", "PIB", "PIC", "PID", "PIE", "PIF", "PIG", "PIH", "PII",
  "PIK", "PIL", "PIM", "PIN", "PIO", "PIP", "PIR", "PIS", "PIT",
  "PIU", "PIV", "PIW", "PIX", "PIY", "POA", "POB", "POC", "POD",
  "POE", "POF", "POG", "POH", "POI", "POK", "POL", "POM", "PON",
  "POO", "POP", "POR", "POS", "POT", "POU", "POV", "POW", "POX",
  "POY", "RAD", "RAE", "RAG", "RAH", "RAI", "RAK", "RAL", "RAM",
  "RAN", "RAO", "RAP", "RAR", "RAS", "RAT", "RAU", "RAV", "RAW",
  "RAX", "RAY", "REA", "REB", "REC", "RED", "REE", "REF", "REG",
  "REH", "REI", "REK", "REL", "REM", "REN", "REO", "REP", "RER",
  "RES", "RET", "REU", "REV", "REW", "REX", "REY", "RIA", "RIB",
  "RIC", "RID", "RIE", "RIF", "RIG", "RIH", "RII", "RIK", "RIL",
  "RIM", "RIN", "RIO", "RIP", "RIR", "RIS", "RIT", "RIU", "RIV",
  "RIW", "RIX", "RIY", "ROA", "ROB", "ROC", "ROD", "ROE", "ROF",
  "ROG", "ROH", "ROI", "ROK", "ROL", "ROM", "RON", "ROO", "ROP",
  "ROR", "ROS", "ROT", "ROU", "ROV", "ROW", "ROX", "ROY", "SAD",
  "SAE", "SAG", "SAH", "SAI", "SAK", "SAL", "SAM", "SAN", "SAO",
  "SAP", "SAR", "SAS", "SAT", "SAU", "SAV", "SAW", "SAX", "SAY",
  "SEA", "SEB", "SEC", "SED", "SEE", "SEF", "SEG", "SEH", "SEI",
  "SEK", "SEL", "SEM", "SEN", "SEO", "SEP", "SER", "SES", "SET",
  "SEU", "SEV", "SEW", "SEX", "SEY", "SIA", "SIB", "SIC", "SID",
  "SIE", "SIF", "SIG", "SIH", "SII", "SIK", "SIL", "SIM", "SIN",
  "SIO", "SIP", "SIR", "SIS", "SIT", "SIU", "SIV", "SIW", "SIX",
  "SIY", "SOA", "SOB", "SOC", "SOD", "SOE", "SOF", "SOG", "SOH",
  "SOI", "SOK", "SOL", "SOM", "SON", "SOO", "SOP", "SOR", "SOS",
  "SOT", "SOU", "SOV", "SOW", "SOX", "SOY", "TAD", "TAE", "TAG",
  "TAH", "TAI", "TAK", "TAL", "TAM", "TAN", "TAO", "TAP", "TAR",
  "TAS", "TAT", "TAU", "TAV", "TAW", "TAX", "TAY", "TEA", "TEB",
  "TEC", "TED", "TEE", "TEF", "TEG", "TEH", "TEI", "TEK", "TEL",
  "TEM", "TEN", "TEO", "TEP", "TER", "TES", "TET", "TEU", "TEV",
  "TEW", "TEX", "TEY", "TIA", "TIB", "TIC", "TID", "TIE", "TIF",
  "TIG", "TIH", "TII", "TIK", "TIL", "TIM", "TIN", "TIO", "TIP",
  "TIR", "TIS", "TIT", "TIU", "TIV", "TIW", "TIX", "TIY", "TOA",
  "TOB", "TOC", "TOD", "TOE", "TOF", "TOG", "TOH", "TOI", "TOK",
  "TOL", "TOM", "TON", "TOO", "TOP", "TOR", "TOS", "TOT", "TOU",
  "TOV", "TOW", "TOX", "TOY", "WAD", "WAE", "WAG", "WAH", "WAI",
  "WAK", "WAL", "WAM", "WAN", "WAO", "WAP", "WAR", "WAS", "WAT",
  "WAU", "WAV", "WAW", "WAX", "WAY", "WEA", "WEB", "WEC", "WED",
  "WEE", "WEF", "WEG", "WEH", "WEI", "WEK", "WEL", "WEM", "WEN",
  "WEO", "WEP", "WER", "WES", "WET", "WEU", "WEV", "WEW", "WEX",
  "WEY", "WIA", "WIB", "WIC", "WID", "WIE", "WIF", "WIG", "WIH",
  "WII", "WIK", "WIL", "WIM", "WIN", "WIO", "WIP", "WIR", "WIS",
  "WIT", "WIU", "WIV", "WIW", "WIX", "WIY", "WOA", "WOB", "WOC",
  "WOD", "WOE", "WOF", "WOG", "WOH", "WOI", "WOK", "WOL", "WOM",
  "WON", "WOO", "WOP", "WOR", "WOS", "WOT", "WOU", "WOV", "WOW",
  "WOX", "WOY",
  "ABLE", "BIDE", "BOAT", "BRAD", "BRED", "BRIE", "CASE", "CAST",
  "CHAR", "CLAM", "COAT", "COST", "CRAM", "DRAM", "FAME", "FLAM",
  "GAPE", "HARM", "HART", "HEAR", "HEAT", "HONE", "HOSE", "LAME",
  "LANE", "LATE", "MALE", "PANE", "PANT", "PAST", "PATE", "PLAN",
  "PLAT", "POSE", "PRIG", "RAGE", "RAIN", "READ", "REAM", "RIDE",
  "ROSE", "SEAM", "SING", "SPRIG", "STEM", "TEAM", "TING", "TONE",
  "TORY",
  "BEAD", "BRAIN", "BREAD", "BRAN", "BRIDE", "CASTE", "CHARM",
  "CLAIM", "COAST", "CREAM", "DREAM", "FABLE", "FLAME", "GRAPE",
  "HEART", "HONEY", "HOUSE", "LATER", "LATHER", "MAPLE", "PASTE",
  "PLANE", "PLANT", "PROSE", "RANGE", "SINGE", "STEAM", "STING",
  "STONE", "STORY",
  "BRIDGE", "CASTLE", "DREAMY", "ORANGE", "PLANET", "SINGLE",
  "SPRING", "STORMY", "STREAM", "STRING", "LEATHER",
];

export const WORD_BANK = new Set(WORDS);

export function isBankWord(word) {
  return WORD_BANK.has(word);
}

// Every bank word that is `word` with exactly one letter deleted.
export function waysDown(word) {
  const found = [];
  for (let i = 0; i < word.length; i += 1) {
    const candidate = word.slice(0, i) + word.slice(i + 1);
    if (WORD_BANK.has(candidate) && !found.includes(candidate)) {
      found.push(candidate);
    }
  }
  return found;
}

// The smallest length reachable from `word` by legal deletions.
export function smallestReachable(word, memo = new Map()) {
  if (memo.has(word)) return memo.get(word);
  let best = word.length;
  for (const next of waysDown(word)) {
    best = Math.min(best, smallestReachable(next, memo));
  }
  memo.set(word, best);
  return best;
}
