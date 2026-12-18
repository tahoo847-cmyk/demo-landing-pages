/**
 * Conceptual infrastructure photography — all free under the Unsplash License
 * (verified on each photo page, not Unsplash+). Served from Unsplash's CDN.
 * None of these depict Zeng USA facilities.
 */
export type Photo = { id: string; alt: string; credit: string; page: string };

export const PHOTOS = {
  aisle: { id: "photo-1584169417032-d34e8d805e8b", alt: "Server room aisle with metal equipment racks", credit: "İsmail Enes Ayhan", page: "lVZjvw-u9V8" },
  chip: { id: "photo-1758549885423-819fd86e04f0", alt: "Processor chip on a circuit board", credit: "He Junhui", page: "cMoE2tU_BbM" },
  hall: { id: "photo-1784652852605-6945598f2af3", alt: "Rows of white server cabinets in a modern data hall", credit: "Tony Marinescu", page: "fImCPTZ026U" },
  rack: { id: "photo-1695668548342-c0c1ad479aee", alt: "A rack of servers", credit: "Kevin Ache", page: "2JJ3wBHu4_0" },
  board: { id: "photo-1782330389949-9ad00cf1b6f1", alt: "Motherboard with a central processor", credit: "Brecht Corbeel", page: "28jfmTAiLdI" },
  corridor: { id: "photo-1580106815433-a5b1d1d53d85", alt: "Data hall corridor between server rows", credit: "Paul Hanaoka", page: "s0XabTAKvak" },
  aerial: { id: "photo-1715026323215-a2dbb71272f6", alt: "Aerial view of a large industrial building", credit: "Geoffrey Moffett", page: "N9pLLb_M8DQ" },
  cable: { id: "photo-1558494949-ef010cbdcc31", alt: "Server racks with network cabling", credit: "Taylor Vick", page: "M5tzZtFCOfs" },
  array: { id: "photo-1639066648921-82d4500abf1a", alt: "Large array of electronic equipment", credit: "Matthieu Beaumont", page: "iYnpYeyu57k" },
  floor: { id: "photo-1564457461758-8ff96e439e83", alt: "Server room with network cabinets", credit: "Taylor Vick", page: "aWslrFhs1w4" },
  lab: { id: "photo-1602052577122-f73b9710adba", alt: "Laboratory workbench with analytical equipment", credit: "Trnava University", page: "_9xRHrMOjeg" },
  tower: { id: "photo-1554469384-e58fac16e23a", alt: "Low-angle view of a glass office tower", credit: "Harry Shelton", page: "pPxhM0CRzl4" },
  substation: { id: "photo-1509390144018-eeaf65052242", alt: "Electrical transformer in a power substation", credit: "American Public Power Association", page: "VuR4oHZ3ucc" },
  cooling: { id: "photo-1760904730891-8a63cde68d3b", alt: "Industrial cooling fans on a rooftop", credit: "Arno Senoner", page: "cU_hS2TlDZI" },
  fiber: { id: "photo-1594915440248-1e419eba6611", alt: "Fiber optic cables connected to a network switch", credit: "Kirill Sh", page: "eVWWr6nmDf8" },
  city: { id: "photo-1519687198309-ea5b4e52fc1c", alt: "Aerial view of a city at night", credit: "Joe Taylor", page: "CaZkKE_5O_o" },
  robot: { id: "photo-1606206873764-fd15e242df52", alt: "Industrial robotic arm in a blue-lit facility", credit: "Testalize.me", page: "9xHsWmh3m_4" },
  glow: { id: "photo-1604869515882-4d10fa4b0492", alt: "Fiber optic strands glowing in the dark", credit: "Denny Müller", page: "JyRTi3LoQnc" },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof PHOTOS;

export const photoSrc = (key: PhotoKey, w: number, h?: number) =>
  `https://images.unsplash.com/${PHOTOS[key].id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ""}&q=72`;

/** Every distinct photographer, for the footer credit line. */
export const PHOTO_CREDITS = Array.from(new Set(Object.values(PHOTOS).map((p) => p.credit)));
