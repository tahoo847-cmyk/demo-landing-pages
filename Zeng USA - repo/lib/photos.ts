/**
 * Conceptual infrastructure photography — all free under the Unsplash License
 * (verified on each photo page, not Unsplash+). Served from Unsplash's CDN.
 * None of these depict ZenG USA facilities.
 */
export type Photo = { id: string; alt: string; credit: string; page: string };

export const PHOTOS = {
  aisle: { id: "photo-1762163516269-3c143e04175c", alt: "Server rack with green status lights", credit: "Domaintechnik", page: "VHmBX7FnXw0" },
  chip: { id: "photo-1782330301019-5fc4ab9710a7", alt: "Circuit board with a central processing unit", credit: "Brecht Corbeel", page: "IVK7sioAQ3Q" },
  hall: { id: "photo-1561233835-f937539b95b9", alt: "Rows of servers glowing with blue status lights", credit: "Krzysztof Kowalik", page: "KiH2-tdGQRY" },
  rack: { id: "photo-1680691257251-5fead813b73e", alt: "Network switch with blue and orange patch cables", credit: "Dimitri Karastelev", page: "pl6My-v7gnE" },
  board: { id: "photo-1765256931521-0f843b7b3100", alt: "Green circuit board with components", credit: "Albert Stoynov", page: "sLokLHv-aH0" },
  corridor: { id: "photo-1580106815433-a5b1d1d53d85", alt: "Data hall corridor between server rows", credit: "Paul Hanaoka", page: "s0XabTAKvak" },
  aerial: { id: "photo-1715026323215-a2dbb71272f6", alt: "Aerial view of a large industrial building", credit: "Geoffrey Moffett", page: "N9pLLb_M8DQ" },
  cable: { id: "photo-1584169417032-d34e8d805e8b", alt: "Server room aisle lined with equipment racks", credit: "İsmail Enes Ayhan", page: "lVZjvw-u9V8" },
  array: { id: "photo-1717386255950-f7fbe05eb6c0", alt: "Bundled cables connected across a server rack", credit: "Homa Appliances", page: "aG7obD4_EVI" },
  floor: { id: "photo-1564457461758-8ff96e439e83", alt: "Server room with network cabinets", credit: "Taylor Vick", page: "aWslrFhs1w4" },
  lab: { id: "photo-1639066648921-82d4500abf1a", alt: "High-performance computing hall with rows of equipment", credit: "Matthieu Beaumont", page: "iYnpYeyu57k" },
  tower: { id: "photo-1695668548342-c0c1ad479aee", alt: "Rack of servers in a data center", credit: "Kevin Ache", page: "2JJ3wBHu4_0" },
  substation: { id: "photo-1509390144018-eeaf65052242", alt: "Electrical transformer in a power substation", credit: "American Public Power Association", page: "VuR4oHZ3ucc" },
  cooling: { id: "photo-1760904730891-8a63cde68d3b", alt: "Industrial cooling fans on a rooftop", credit: "Arno Senoner", page: "cU_hS2TlDZI" },
  fiber: { id: "photo-1594915440248-1e419eba6611", alt: "Fiber optic cables connected to a network switch", credit: "Kirill Sh", page: "eVWWr6nmDf8" },
  city: { id: "photo-1784652852605-6945598f2af3", alt: "Modern data center with rows of white server cabinets", credit: "Tony Marinescu", page: "fImCPTZ026U" },
  robot: { id: "photo-1606206873764-fd15e242df52", alt: "Industrial robotic arm in a blue-lit facility", credit: "Testalize.me", page: "9xHsWmh3m_4" },
  glow: { id: "photo-1776052823208-b9d3df048e34", alt: "Blue fiber optic strands glowing with bokeh", credit: "Kashish Lamba", page: "DGwunSOMMbk" },
  vMotherboard: { id: "photo-1785682117028-6fcf2c0b515b", alt: "Technician working on server equipment", credit: "Valentin Lacoste", page: "ufT32_VFS-I" },
  vSolar: { id: "photo-1509391366360-2e959784a276", alt: "Solar panels on a green field under a blue sky", credit: "American Public Power Association", page: "513dBrMJ_5w" },
  vFans: { id: "photo-1680992046626-418f7e910589", alt: "Server rack lit green in a dark data hall", credit: "Tyler", page: "OnI_TNcIv9U" },
  vCables: { id: "photo-1683322499436-f4383dd59f5a", alt: "Neatly routed blue network cabling", credit: "Scott Rodgerson", page: "PSpf_XgOM5w" },
  vTurbine: { id: "photo-1577759037353-b093315403c1", alt: "Wind turbine against a bright blue sky", credit: "Bruno Figueiredo", page: "KAXSflHqAl0" },
  vWires: { id: "photo-1544197150-b99a580bb7a8", alt: "Blue patch cables in a network patch panel", credit: "Jordan Harrison", page: "40XgDxBfYXM" },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof PHOTOS;

/** Photos stored locally under public/images (see components/about/ASSETS.md), credited alongside PHOTOS. */
const LOCAL_CREDITS = ["Joshua Sortino", "Taylor Vick", "Arno Senoner", "Brecht Corbeel"];

export const photoSrc = (key: PhotoKey, w: number, h?: number) =>
  `https://images.unsplash.com/${PHOTOS[key].id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ""}&q=72`;

/** Every distinct photographer, for the footer credit line. */
export const PHOTO_CREDITS = Array.from(new Set([...Object.values(PHOTOS).map((p) => p.credit), ...LOCAL_CREDITS]));
