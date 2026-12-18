// Site content. Everything marked `draft: true` or `isPlaceholder: true` must be
// replaced with material supplied and approved by Echo Featherston.

export const SITE = {
  // IANA time zone for the footer clock (e.g. 'Europe/London'). null hides the clock until confirmed.
  studioTimeZone: null,
  studioLabel: 'STUDIO',
  // Form endpoint (Formspree / Netlify / own API). null = forms validate but do not send.
  formEndpoint: null,
  email: null, // shown in the footer once supplied
  socials: [], // e.g. [{ label: 'Instagram', href: 'https://instagram.com/…' }]
};

const ph = n => String(n).padStart(2, '0');

/**
 * Temporary stock photographs (Unsplash License), shown until Echo's own work arrives.
 * Generated from assets-src/stock/stock.json. Never present these as Echo's artwork.
 */
export const STOCK = {
  "ST-HERO": {
    "photographer": "@nimbus_vulpis",
    "url": "https://unsplash.com/@nimbus_vulpis",
    "source": "https://unsplash.com/photos/green-purple-and-blue-light-Uh7HXZmBYRc"
  },
  "ST-G01": {
    "photographer": "@evieshaffer",
    "url": "https://unsplash.com/@evieshaffer",
    "source": "https://unsplash.com/photos/rainbow-prism-light-spectrum-on-dark-surface-kBzQNk9AgOg"
  },
  "ST-G02": {
    "photographer": "@bogomi",
    "url": "https://unsplash.com/@bogomi",
    "source": "https://unsplash.com/photos/blue-and-yellow-light-flare-UHXtbNqA9XM"
  },
  "ST-G03": {
    "photographer": "@seanwsinclair",
    "url": "https://unsplash.com/@seanwsinclair",
    "source": "https://unsplash.com/photos/abstract-rainbow-color-blur-cZgVpseeazg"
  },
  "ST-G04": {
    "photographer": "@kenrickmills",
    "url": "https://unsplash.com/@kenrickmills",
    "source": "https://unsplash.com/photos/abstract-rainbow-light-streaks-on-dark-background-GQU7BUZdQc0"
  },
  "ST-G05": {
    "photographer": "@davidclode",
    "url": "https://unsplash.com/@davidclode",
    "source": "https://unsplash.com/photos/a-colorful-object-with-a-rainbow-light-coming-out-of-it-0ftkrjhuabI"
  },
  "ST-G06": {
    "photographer": "@davidclode",
    "url": "https://unsplash.com/@davidclode",
    "source": "https://unsplash.com/photos/a-box-with-a-rainbow-light-coming-out-of-it--g6seEumg4o"
  },
  "ST-G07": {
    "photographer": "@renzu_melody",
    "url": "https://unsplash.com/@renzu_melody",
    "source": "https://unsplash.com/photos/a-prism-refracts-light-into-a-rainbow-spectrum-a18lCneoV4E"
  },
  "ST-G08": {
    "photographer": "@caipod",
    "url": "https://unsplash.com/@caipod",
    "source": "https://unsplash.com/photos/colorful-rainbow-light-refractions-on-a-dark-surface-B9fXWrzYZ60"
  },
  "ST-G09": {
    "photographer": "@seanwsinclair",
    "url": "https://unsplash.com/@seanwsinclair",
    "source": "https://unsplash.com/photos/blurred-rainbow-light-leak-abstract-1xZ0SqLPE4E"
  },
  "ST-G10": {
    "photographer": "@ninjason",
    "url": "https://unsplash.com/@ninjason",
    "source": "https://unsplash.com/photos/a-rainbow-light-spectrum-on-a-textured-surface-lV_CzedXCX0"
  },
  "ST-P01": {
    "photographer": "@davidclode",
    "url": "https://unsplash.com/@davidclode",
    "source": "https://unsplash.com/photos/a-colorful-object-in-the-middle-of-a-room-CkRAGOGlrrc"
  },
  "ST-P02": {
    "photographer": "@davidclode",
    "url": "https://unsplash.com/@davidclode",
    "source": "https://unsplash.com/photos/a-colorful-object-sitting-on-top-of-a-table-u2p-qvgk8TE"
  },
  "ST-P03": {
    "photographer": "@evieshaffer",
    "url": "https://unsplash.com/@evieshaffer",
    "source": "https://unsplash.com/photos/blue-and-yellow-glass-ball-vSJpXjUzXPA"
  },
  "ST-P04": {
    "photographer": "@giorgiotrovato",
    "url": "https://unsplash.com/@giorgiotrovato",
    "source": "https://unsplash.com/photos/abstract-geometric-shapes-with-light-and-shadow-UmSPH3MSuHQ"
  },
  "ST-P05": {
    "photographer": "@davidclode",
    "url": "https://unsplash.com/@davidclode",
    "source": "https://unsplash.com/photos/a-multicolored-picture-of-a-chair-in-a-room-a8uy_Vh6cm4"
  },
  "ST-PORTRAIT": {
    "photographer": "@bertellifotografia (Pexels)",
    "url": "https://www.pexels.com/@bertellifotografia/",
    "source": "https://www.pexels.com/photo/portrait-of-a-woman-with-colorful-rays-on-her-face-13871580/"
  },
  "ST-R01": {
    "photographer": "@yokosaito",
    "url": "https://unsplash.com/@yokosaito",
    "source": "https://unsplash.com/photos/rainbow-light-spectrum-refracted-on-a-white-surface-s4LTNkxI31M"
  },
  "ST-R02": {
    "photographer": "@davidclode",
    "url": "https://unsplash.com/@davidclode",
    "source": "https://unsplash.com/photos/a-multicolored-image-of-a-room-with-a-bright-light-coming-through-the-window-DRYv9hZY8qo"
  },
  "ST-R03": {
    "photographer": "@jakobowens1",
    "url": "https://unsplash.com/@jakobowens1",
    "source": "https://unsplash.com/photos/a-blurry-photo-of-a-tree-with-a-blue-sky-in-the-background-zYD_XzNyRyo"
  },
  "ST-R04": {
    "photographer": "@seanwsinclair",
    "url": "https://unsplash.com/@seanwsinclair",
    "source": "https://unsplash.com/photos/blurred-rainbow-light-leak-abstract-1xZ0SqLPE4E"
  }
};

/** Echo Featherston's own photographs, served as the original files (byte-identical). */
const ECHO_WORKS = [
  { id: 'EF-01', src: '/artwork/EF-01.webp', w: 752, h: 900, title: 'Untitled I', series: 'Echo Featherston · Optical photograph', year: '', isPlaceholder: false, kind: 'artwork' },
  { id: 'EF-02', src: '/artwork/EF-02.webp', w: 1920, h: 1314, title: 'Untitled II', series: 'Echo Featherston · Optical photograph', year: '', isPlaceholder: false, kind: 'artwork' },
];

/** Gallery order: Echo's works first, then the temporary stock studies. */
export const GALLERY = [
  ...ECHO_WORKS,
  ...[3316, 3200, 1600, 4267, 1600, 3600, 2400, 1438, 1600, 3600].map((h, i) => {
    const id = `ST-G${ph(i + 1)}`;
    return { id, src: `/artwork/${id}-1600.webp`, thumb: `/artwork/${id}-960.webp`, w: 2400, h, title: `Light study ${ph(i + 1)}`, series: 'Spectral light', year: '', isPlaceholder: true, kind: 'stock' };
  }),
];

export const HERO_IMAGE = { id: 'ST-HERO', isPlaceholder: true, alt: 'Bands of spectral light across a dark surface' };
export const PORTRAIT = { id: 'ST-PORTRAIT', isPlaceholder: true, alt: 'Portrait of a woman with prism light across her face' };

/** The business model, ordered by depth of involvement. Copy is draft. */
export const PATHWAYS = [
  { key: 'gallery', label: 'Free', title: 'Gallery', image: 'ST-P01', cta: 'Enter the gallery', href: '#sanctuary',
    text: 'Open access to the Sanctuary. Walk the collection online, free, with no account needed.' },
  { key: 'membership', label: 'Membership', title: 'Premium', image: 'ST-P02', cta: 'Ask about membership', href: '#enquire', intent: 'membership',
    text: 'A closer circle: new works before release, high-resolution viewing rooms and notes from the studio.' },
  { key: 'collect', label: 'Collect', title: 'Physical collections', image: 'ST-P03', cta: 'Enquire about a work', href: '#enquire', intent: 'collect',
    text: 'Limited-edition archival prints, each issued with a certificate of authenticity.' },
  { key: 'installations', label: 'Commission', title: 'Installations', image: 'ST-P04', cta: 'Discuss a commission', href: '#enquire', intent: 'installation',
    text: 'Bespoke light and photography installations for private homes, hospitality and contemplative spaces.' },
  { key: 'matrix', label: 'In development', title: 'Optical Matrix', image: 'ST-P05', cta: 'Register interest', href: '#matrix', intent: 'matrix', soon: true,
    text: 'A future concept from the studio. Details will be shared with those who register interest.' },
];

export const RECORD = [
  { label: 'Exhibitions', count: null, image: 'ST-R01' },
  { label: 'Installations', count: null, image: 'ST-R02' },
  { label: 'Publications', count: null, image: 'ST-R03' },
  { label: 'Collections', count: null, image: 'ST-R04' },
];

export const MANIFESTO = 'Every photograph here was made with *light,* *glass* and *time.* Nothing was *invented.*';
export const RING_TEXT = 'A BRIDGE BETWEEN WORLDS · LIGHT REMEMBERS · SPIRIT IN THE SPECTRUM';
