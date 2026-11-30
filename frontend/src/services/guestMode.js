export const INITIAL_GUEST_ENTRIES = [
  {
    id: 'guest-1',
    cafe_id: 101,
    visit_date: '2026-11-28',
    cafe_name: 'Kape & Croissant Co.',
    neighborhood: 'Imus',
    item_type: 'Matcha',
    rating: 5,
    price: 185,
    tasting_notes: 'Velvety ceremonial oat matcha with a warm almond croissant by the window.',
    photo_url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_uTqIImRyBgc1F0Bxl9emJ_IQ-nOim64fBKf2UC0jZCqLC89P5-pQy1yI&s=10',
    photos: [
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_uTqIImRyBgc1F0Bxl9emJ_IQ-nOim64fBKf2UC0jZCqLC89P5-pQy1yI&s=10',
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRfssxSALbDQj3BtlFyQQveYTE18l3hjU4oCvG6fT_yAw&s=10',
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTVQLvDy1tj4DP67yiAJdFt_9p1x4gnHzh-ThoehHZGQg&s=10',
    ],
    tags: ['oatmilk', 'cozy'],
    cafes: { id: 101, name: 'Kape & Croissant Co.', neighborhood: 'Imus' },
    entry_tags: [
      { id: 'gt-1', tag_name: 'oatmilk' },
      { id: 'gt-2', tag_name: 'cozy' },
    ],
  },
  {
    id: 'guest-2',
    cafe_id: 102,
    visit_date: '2026-11-22',
    cafe_name: 'Harbor Roast House',
    neighborhood: 'Bacoor',
    item_type: 'Coffee',
    rating: 5,
    price: 165,
    tasting_notes: 'Balanced Spanish latte—sweet, nutty espresso finish.',
    photo_url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSrwP7ZF0tH-R9xY0QystgUqeDSj2NXrzhdkvr5a09qAA&s',
    photos: [],
    tags: ['spanishlatte'],
    cafes: { id: 102, name: 'Harbor Roast House', neighborhood: 'Bacoor' },
    entry_tags: [{ id: 'gt-3', tag_name: 'spanishlatte' }],
  },
];

function toNumericCafeId(value, fallback = 101) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.abs(Math.trunc(value));
  const parsed = Number(value);
  if (Number.isFinite(parsed) && parsed !== 0) return Math.abs(Math.trunc(parsed));
  const str = String(value ?? fallback);
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % 100000;
  }
  return hash || fallback;
}

export function normalizeGuestEntry(raw = {}, fallbackId = `guest-${Date.now()}`) {
  const cafeName =
    (typeof raw.cafes === 'object' && raw.cafes?.name) ||
    raw.cafe_name ||
    'Kape & Croissant Co.';
  const neighborhood =
    (typeof raw.cafes === 'object' && raw.cafes?.neighborhood) ||
    raw.neighborhood ||
    'Imus';
  const itemType = raw.item_type || 'Coffee';
  const visitDate = raw.visit_date || '2026-11-28';
  const rating = Number(raw.rating) || 5;
  const id = raw.id || fallbackId;
  const numericCafeId = toNumericCafeId(
    (typeof raw.cafes === 'object' && raw.cafes?.id) ?? raw.cafe_id,
    101 + String(id).length
  );

  const tagList = Array.isArray(raw.tags)
    ? raw.tags
    : Array.isArray(raw.entry_tags)
    ? raw.entry_tags
        .map((t) => (typeof t === 'string' ? t : t?.tag_name))
        .filter(Boolean)
    : [];

  const photos =
    Array.isArray(raw.photos) && raw.photos.length > 0
      ? raw.photos.filter(Boolean)
      : raw.photo_url
      ? [raw.photo_url]
      : [];

  return {
    ...raw,
    id,
    cafe_id: numericCafeId,
    visit_date: visitDate,
    cafe_name: cafeName,
    neighborhood,
    item_type: itemType,
    rating,
    price:
      raw.price !== '' && raw.price !== null && raw.price !== undefined
        ? Number(raw.price)
        : null,
    tasting_notes: raw.tasting_notes || '',
    photo_url: photos[0] || '',
    photos,
    tags: tagList,
    cafes: {
      id: numericCafeId,
      name: cafeName,
      neighborhood,
    },
    entry_tags: tagList.map((tagName, idx) => ({
      id: raw.entry_tags?.[idx]?.id || `gt-${id}-${idx}`,
      tag_name: tagName,
    })),
  };
}

export function createInitialGuestEntries() {
  return INITIAL_GUEST_ENTRIES.map((item) => normalizeGuestEntry(item, item.id));
}

export function addGuestEntry(entries, payload) {
  const nextEntry = normalizeGuestEntry(payload, `guest-${Date.now()}`);
  return [nextEntry, ...entries];
}

export function updateGuestEntry(entries, id, payload) {
  return entries.map((item) =>
    item.id === id ? normalizeGuestEntry({ ...item, ...payload, id: item.id }, item.id) : item
  );
}

export function removeGuestEntry(entries, id) {
  return entries.filter((e) => e.id !== id);
}