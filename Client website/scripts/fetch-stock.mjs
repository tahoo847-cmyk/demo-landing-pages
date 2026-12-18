// Downloads the TEMPORARY stock photographs used until Echo Featherston's own work arrives.
// Source: Unsplash, free licence only (no Unsplash+). Licence: https://unsplash.com/license
// (free commercial use, attribution appreciated, not required; we credit every photographer anyway).
// These are NOT Echo's artwork and must always be labelled as stock in the UI.
//
//   node scripts/fetch-stock.mjs   → assets-src/stock/*.jpg + stock.json
//   then: node scripts/prepare-artwork.mjs assets-src/stock --stock --widths=1600,960
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('assets-src/stock');
fs.mkdirSync(OUT, { recursive: true });

// id → [unsplash image path, photo page slug, photographer handle, role]
const SET = {
  'ST-HERO':     ['photo-1597747729747-0828f54b0b79', 'green-purple-and-blue-light-Uh7HXZmBYRc', 'nimbus_vulpis', 'Hero'],
  'ST-G01':      ['photo-1573655349936-de6bed86f839', 'rainbow-prism-light-spectrum-on-dark-surface-kBzQNk9AgOg', 'evieshaffer', 'Gallery 1'],
  'ST-G02':      ['photo-1669813013286-9d9be72171ee', 'blue-and-yellow-light-flare-UHXtbNqA9XM', 'bogomi', 'Gallery 2'],
  'ST-G03':      ['photo-1545431766-45ff67845191', 'abstract-rainbow-color-blur-cZgVpseeazg', 'seanwsinclair', 'Gallery 3'],
  'ST-G04':      ['photo-1761842558726-c316b8d7e7cf', 'abstract-rainbow-light-streaks-on-dark-background-GQU7BUZdQc0', 'kenrickmills', 'Gallery 4'],
  'ST-G05':      ['photo-1706257038615-2d80b92587b7', 'a-colorful-object-with-a-rainbow-light-coming-out-of-it-0ftkrjhuabI', 'davidclode', 'Gallery 5'],
  'ST-G06':      ['photo-1706257085563-eae02e34f5bd', 'a-box-with-a-rainbow-light-coming-out-of-it--g6seEumg4o', 'davidclode', 'Gallery 6'],
  'ST-G07':      ['photo-1742400517284-14a4ec01560a', 'a-prism-refracts-light-into-a-rainbow-spectrum-a18lCneoV4E', 'renzu_melody', 'Gallery 7'],
  'ST-G08':      ['photo-1782056719115-bac31153450c', 'colorful-rainbow-light-refractions-on-a-dark-surface-B9fXWrzYZ60', 'caipod', 'Gallery 8'],
  'ST-G09':      ['photo-1545431613-51ec097943c6', 'blurred-rainbow-light-leak-abstract-1xZ0SqLPE4E', 'seanwsinclair', 'Gallery 9'],
  'ST-G10':      ['photo-1759190068323-c0c0d35f3a82', 'a-rainbow-light-spectrum-on-a-textured-surface-lV_CzedXCX0', 'ninjason', 'Gallery 10'],
  'ST-P01':      ['photo-1705656957061-d7f8416fb5f1', 'a-colorful-object-in-the-middle-of-a-room-CkRAGOGlrrc', 'davidclode', 'Pathway: Free gallery'],
  'ST-P02':      ['photo-1706783594629-a8b13bd277a1', 'a-colorful-object-sitting-on-top-of-a-table-u2p-qvgk8TE', 'davidclode', 'Pathway: Membership'],
  'ST-P03':      ['photo-1596213412153-4cfefe362001', 'blue-and-yellow-glass-ball-vSJpXjUzXPA', 'evieshaffer', 'Pathway: Collections'],
  'ST-P04':      ['photo-1773266694556-f78542caecb1', 'abstract-geometric-shapes-with-light-and-shadow-UmSPH3MSuHQ', 'giorgiotrovato', 'Pathway: Installations'],
  'ST-P05':      ['photo-1705657008654-99e2ee9db79e', 'a-multicolored-picture-of-a-chair-in-a-room-a8uy_Vh6cm4', 'davidclode', 'Pathway: Optical Matrix'],
  'ST-PORTRAIT': ['photo-1618018353764-685cb47681d9', 'person-holding-white-box-with-rainbow-light-VuNNRTFdrME', 'bappps', 'Artist section (not a portrait of Echo)'],
  'ST-R01':      ['photo-1776931553629-a7369e2e6218', 'rainbow-light-spectrum-refracted-on-a-white-surface-s4LTNkxI31M', 'yokosaito', 'Record 1'],
  'ST-R02':      ['photo-1705656774214-d276c2092c42', 'a-multicolored-image-of-a-room-with-a-bright-light-coming-through-the-window-DRYv9hZY8qo', 'davidclode', 'Record 2'],
  'ST-R03':      ['photo-1541869440787-abe7669a951a', 'a-blurry-photo-of-a-tree-with-a-blue-sky-in-the-background-zYD_XzNyRyo', 'jakobowens1', 'Record 3'],
  'ST-R04':      ['photo-1545431613-51ec097943c6', 'blurred-rainbow-light-leak-abstract-1xZ0SqLPE4E', 'seanwsinclair', 'Record 4'],
};

const meta = [];
for (const [id, [img, slug, handle, role]] of Object.entries(SET)) {
  const file = path.join(OUT, `${id}.jpg`);
  if (!fs.existsSync(file)) {
    const res = await fetch(`https://images.unsplash.com/${img}?w=2400&q=90&fm=jpg`);
    if (!res.ok) throw new Error(`${id}: HTTP ${res.status}`);
    const type = res.headers.get('content-type') || '';
    if (!type.startsWith('image/')) throw new Error(`${id}: unexpected ${type}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  meta.push({
    id, role, kind: 'stock', isPlaceholder: true,
    photographer: `@${handle}`, photographerUrl: `https://unsplash.com/@${handle}`,
    source: `https://unsplash.com/photos/${slug}`, licence: 'Unsplash License', licenceUrl: 'https://unsplash.com/license',
    bytes: fs.statSync(file).size,
  });
  console.log(id, `${(fs.statSync(file).size / 1024).toFixed(0)} KB`, `@${handle}`);
}
fs.writeFileSync(path.join(OUT, 'stock.json'), JSON.stringify(meta, null, 2));
