import { useState, useEffect, useRef } from 'react';
import { X, Sparkles, Upload, Plus } from 'lucide-react';
import { ITEM_TYPES, FLAVOR_TAGS, toDateKey } from '../constants';
import { Bean } from './Bean';

function compressVisitPhoto(file, maxDim = 800) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve('');
    };
    img.src = url;
  });
}

function extractEntryPhotos(entry) {
  if (!entry) return [];
  if (Array.isArray(entry.photos) && entry.photos.length > 0) return entry.photos;
  if (Array.isArray(entry.photo_urls) && entry.photo_urls.length > 0) return entry.photo_urls;
  return entry.photo_url ? [entry.photo_url] : [];
}

export default function EditEntryModal({ open, entry, onClose, onUpdate }) {
  const [cafeName, setCafeName] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [visitDate, setVisitDate] = useState(toDateKey(new Date()));
  const [itemType, setItemType] = useState('Coffee');
  const [rating, setRating] = useState(5);
  const [price, setPrice] = useState('');
  const [tastingNotes, setTastingNotes] = useState('');
  const [photos, setPhotos] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [customTagInput, setCustomTagInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (entry) {
      setCafeName(entry.cafes?.name || entry.cafe_name || '');
      setNeighborhood(entry.cafes?.neighborhood || entry.neighborhood || '');
      setVisitDate(entry.visit_date || toDateKey(new Date()));
      setItemType(entry.item_type || 'Coffee');
      setRating(entry.rating || 5);
      setPrice(entry.price !== null && entry.price !== undefined ? entry.price : '');
      setTastingNotes(entry.tasting_notes || '');
      setPhotos(extractEntryPhotos(entry));
      setSelectedTags(entry.entry_tags ? entry.entry_tags.map((t) => t.tag_name) : []);
    }
  }, [entry]);

  if (!open || !entry) return null;

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddCustomTag = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      e.preventDefault();
      const trimmed = customTagInput.trim().replace(/^#/, '');
      if (trimmed && !selectedTags.includes(trimmed)) {
        setSelectedTags((prev) => [...prev, trimmed]);
        setCustomTagInput('');
      }
    }
  };

  const addFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const compressed = await Promise.all(files.map((file) => compressVisitPhoto(file)));
    const valid = compressed.filter(Boolean);
    if (valid.length) {
      setPhotos((prev) => [...prev, ...valid]);
    }
  };

  const handleFileChange = async (e) => {
    await addFiles(e.target.files);
    e.target.value = '';
  };

  const removePhoto = (indexToRemove) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cafeName.trim()) return;

    setSubmitting(true);
    try {
      await onUpdate(entry.id, {
        cafe_name: cafeName.trim(),
        neighborhood: neighborhood.trim(),
        visit_date: visitDate,
        item_type: itemType,
        rating,
        price: price === '' ? null : Number(price),
        tasting_notes: tastingNotes.trim(),
        photo_url: photos[0] || '',
        photos,
        tags: selectedTags,
      });
      onClose();
    } catch (err) {
      console.error('Failed to update entry:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const customSelectedTags = selectedTags.filter((t) => !FLAVOR_TAGS.includes(t));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3e2723]/70 p-3 backdrop-blur-xs sm:p-4">
      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border-4 border-[#3e2723] bg-[#fdfbf7] text-[#3e2723] shadow-2xl">
        <div className="bg-[#3e2723] text-[#fdfbf7]">
          <div className="flex items-center justify-between px-5 py-3.5">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#f9e1e6] bg-[#5d4037] text-[#f9e1e6]">
                <Sparkles className="h-4 w-4" />
              </span>
              <h2 className="font-display text-lg font-bold">Edit Stamp Visit</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#fdfbf7]/40 p-1 text-[#fdfbf7] transition-colors hover:border-[#f9e1e6] hover:text-[#f9e1e6]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div
            className="h-2.5 w-full"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 16px, #f7dce1 16px, #f7dce1 32px)',
            }}
          />
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-3 overflow-y-auto p-4 font-type text-xs text-[#3e2723] sm:p-5"
        >
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block font-bold text-[#3e2723]">Café Name *</label>
              <input
                type="text"
                required
                value={cafeName}
                onChange={(e) => setCafeName(e.target.value)}
                className="w-full rounded-xl border-2 border-[#3e2723] bg-white px-3 py-2 text-[#3e2723] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-[#3e2723]">Neighborhood / City</label>
              <input
                type="text"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="w-full rounded-xl border-2 border-[#3e2723] bg-white px-3 py-2 text-[#3e2723] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,0.8fr)] items-end gap-1.5 sm:grid-cols-3 sm:gap-2.5">
            <div className="min-w-0 overflow-hidden">
              <label className="mb-1 block truncate font-bold text-[#3e2723]">Visit Date</label>
              <input
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="block w-full min-w-0 max-w-full appearance-none overflow-hidden rounded-xl border-2 border-[#3e2723] bg-white px-2 py-2 text-[11px] leading-tight text-[#3e2723] focus:outline-none sm:px-2.5 sm:text-xs"
              />
            </div>

            <div className="min-w-0 overflow-hidden">
              <label className="mb-1 block truncate font-bold text-[#3e2723]">Treat Type</label>
              <select
                value={itemType}
                onChange={(e) => setItemType(e.target.value)}
                className="block w-full min-w-0 max-w-full overflow-hidden rounded-xl border-2 border-[#3e2723] bg-white px-2 py-2 text-[11px] leading-tight text-[#3e2723] focus:outline-none sm:px-2.5 sm:text-xs"
              >
                {ITEM_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0 overflow-hidden">
              <label className="mb-1 block truncate font-bold text-[#3e2723]">Price (₱)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="block w-full min-w-0 max-w-full overflow-hidden rounded-xl border-2 border-[#3e2723] bg-white px-2 py-2 text-[11px] leading-tight text-[#3e2723] focus:outline-none sm:px-2.5 sm:text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-bold text-[#3e2723]">Bean Rating (1-5)</label>
            <div className="flex items-center gap-1.5 rounded-xl border-2 border-[#3e2723] bg-[#f9e1e6]/60 px-3 py-1.5">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  type="button"
                  key={num}
                  onClick={() => setRating(num)}
                  className="rounded-full p-0.5 transition-transform hover:scale-110"
                >
                  <Bean filled={num <= rating} size={24} />
                </button>
              ))}
              <span className="ml-2 font-bold text-[#3e2723]">{rating} / 5 Beans</span>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-bold text-[#3e2723]">Flavor Tags</label>
            <div className="flex flex-wrap gap-1 rounded-xl border-2 border-[#3e2723] bg-white p-2">
              {FLAVOR_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] transition-colors ${
                      active
                        ? 'border-[#3e2723] bg-[#f9e1e6] font-bold text-[#3e2723]'
                        : 'border-[#3e2723] bg-[#fdfbf7] font-medium text-[#3e2723] hover:bg-[#f9e1e6]/60'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
              {customSelectedTags.map((tag) => (
                <button
                  type="button"
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#3e2723] bg-[#3e2723] px-2.5 py-0.5 text-[10px] font-bold text-[#fdfbf7] hover:bg-[#5d4037]"
                  title="Click to remove custom tag"
                >
                  #{tag} <X className="h-2.5 w-2.5" />
                </button>
              ))}
            </div>

            <div className="mt-1.5 flex gap-1.5">
              <input
                type="text"
                placeholder="Add custom tag (e.g. cozy, matcha)..."
                value={customTagInput}
                onChange={(e) => setCustomTagInput(e.target.value)}
                onKeyDown={handleAddCustomTag}
                className="w-full rounded-full border-2 border-[#3e2723] bg-white px-3.5 py-1.5 text-xs text-[#3e2723] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomTag}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-[#3e2723] bg-[#f9e1e6] px-3.5 py-1.5 text-xs font-bold text-[#3e2723] hover:bg-[#f7dce1]"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="block font-bold text-[#3e2723]">Visit Photos</label>
              {photos.length > 0 && (
                <span className="text-[10px] font-bold text-[#5d4037]">{photos.length} photo(s)</span>
              )}
            </div>
            <input
              type="file"
              multiple
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={async (e) => {
                e.preventDefault();
                await addFiles(e.dataTransfer.files);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#3e2723] bg-[#f9e1e6]/40 p-3 text-center transition-colors hover:bg-[#f9e1e6]"
            >
              <Upload className="mb-0.5 h-4 w-4 text-[#3e2723]" />
              <p className="text-xs font-medium text-[#3e2723]">
                Drag &amp; drop more photos here, or{' '}
                <span className="font-bold underline">browse</span>
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-[#5d4037]">
                Supports PNG, JPG, WebM
              </p>
            </div>

            {photos.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {photos.map((src, idx) => (
                  <div
                    key={idx}
                    className="relative h-14 w-14 overflow-hidden rounded-lg border-2 border-[#3e2723] bg-white p-0.5 shadow-2xs"
                  >
                    <img
                      src={src}
                      alt={`Photo ${idx + 1}`}
                      className="h-full w-full rounded-[4px] object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      aria-label={`Remove photo ${idx + 1}`}
                      className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#3e2723] text-[#fdfbf7] hover:bg-[#5d4037]"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block font-bold text-[#3e2723]">Tasting Notes</label>
            <textarea
              rows={2}
              value={tastingNotes}
              onChange={(e) => setTastingNotes(e.target.value)}
              placeholder="Notes on aroma, flavor profile..."
              className="w-full resize-none rounded-xl border-2 border-[#3e2723] bg-white px-3 py-2 text-[#3e2723] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t-2 border-dashed border-[#3e2723] pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border-2 border-[#3e2723] bg-white px-4 py-1.5 font-bold text-[#3e2723] hover:bg-[#f9e1e6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full border-2 border-[#3e2723] bg-[#3e2723] px-5 py-1.5 font-bold text-[#fdfbf7] shadow-2xs hover:bg-[#5d4037] disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}