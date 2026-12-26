import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, ExternalLink, Plus, Upload, X } from 'lucide-react';
import { useRanas } from '../../context/RanasContext';
import type {
  Facility,
  GuestReview,
  MediaAsset,
  MediaCategory,
  NearbyAttraction,
  TravelGuideArticle,
} from '../../types/hospitality';
import { getLocalTodayIso } from '../../utils/bookingDates';
import { FacilityIcon } from '../common/FacilityIcon';
import { SafeImage } from '../common/SafeImage';
import {
  BilingualInput,
  ConfirmDeleteButton,
  FieldLabel,
  INPUT_CLASS,
  PRIMARY_BTN,
  SECONDARY_BTN,
  SELECT_CLASS,
  SectionHintBanner,
  isValidOptionalHttpUrl,
  slugify,
} from './AdminUI';

interface FlashProps {
  onFlash: (msg: string) => void;
}

const FACILITY_ICONS = [
  'Wifi',
  'Snowflake',
  'Flame',
  'Droplets',
  'Utensils',
  'Sofa',
  'Sparkles',
  'Dumbbell',
  'Shirt',
  'Landmark',
  'BedDouble',
  'Check',
];

const MEDIA_CATEGORIES: MediaCategory[] = [
  'all',
  'patan',
  'nagarjun',
  'bedrooms',
  'living',
  'facilities',
  'exterior',
  'videos',
];

/* -------------------------------------------------------------------------- */
/*                                 FACILITIES                                 */
/* -------------------------------------------------------------------------- */
export const FacilitiesManager: React.FC<FlashProps> = ({ onFlash }) => {
  const { data, addFacility, updateFacility, deleteFacility } = useRanas();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);

  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newIcon, setNewIcon] = useState('Sparkles');
  const [newCategory, setNewCategory] = useState<Facility['category']>('comfort');
  const [newPropIds, setNewPropIds] = useState<string[]>(data.properties.map((p) => p.id));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const fac: Facility = {
      id: `fac-${Date.now()}`,
      name: { en: newName.trim(), ne: newName.trim() },
      description: {
        en: newDesc.trim() || 'Editable facility description.',
        ne: newDesc.trim() || 'सम्पादनयोग्य सुविधा विवरण।',
      },
      icon: newIcon,
      category: newCategory,
      propertyIds: newPropIds,
      isDemoSample: false,
    };
    addFacility(fac);
    setNewName('');
    setNewDesc('');
    setShowNew(false);
    onFlash(`Added facility "${fac.name.en}".`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#5C5850]">
          {data.facilities.length} facilities available across properties.
        </p>
        <button type="button" onClick={() => setShowNew((v) => !v)} className={PRIMARY_BTN}>
          {showNew ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{showNew ? 'Close' : 'Add Facility'}</span>
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleCreate} className="bg-white border border-[#20382F]/35 p-6 space-y-4">
          <h2 className="font-serif text-2xl">Add Facility / Amenity</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <FieldLabel required>Name</FieldLabel>
              <input
                type="text"
                required
                placeholder="e.g., Airport Pickup"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel>Category</FieldLabel>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as Facility['category'])}
                className={SELECT_CLASS}
              >
                <option value="comfort">Comfort</option>
                <option value="kitchen">Kitchen</option>
                <option value="wellness">Wellness</option>
                <option value="services">Services</option>
                <option value="heritage">Heritage</option>
                <option value="connectivity">Connectivity</option>
              </select>
            </div>
            <div>
              <FieldLabel>Icon</FieldLabel>
              <select
                value={newIcon}
                onChange={(e) => setNewIcon(e.target.value)}
                className={SELECT_CLASS}
              >
                {FACILITY_ICONS.map((icon) => (
                  <option key={icon} value={icon}>{icon}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <FieldLabel>Description</FieldLabel>
            <input
              type="text"
              placeholder="Short guest-facing note..."
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="flex flex-wrap gap-3">
            {data.properties.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={newPropIds.includes(p.id)}
                  className="accent-[#20382F]"
                  onChange={() =>
                    setNewPropIds((prev) =>
                      prev.includes(p.id) ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                    )
                  }
                />
                <span>{p.displayName}</span>
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowNew(false)} className={SECONDARY_BTN}>Cancel</button>
            <button type="submit" className={PRIMARY_BTN}>Save Facility</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {data.facilities.map((fac) => {
          const isOpen = editingId === fac.id;
          return (
            <div key={fac.id} className="bg-white border border-[#DED6C6]">
              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-[#F5F0E7] text-[#20382F] shrink-0">
                    <FacilityIcon name={fac.icon} className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl">{fac.name.en}</h3>
                    <p className="text-xs text-[#5C5850]">
                      {fac.description.en} · {fac.category}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingId(isOpen ? null : fac.id)}
                    className={isOpen ? PRIMARY_BTN : SECONDARY_BTN}
                  >
                    <span>{isOpen ? 'Done' : 'Edit'}</span>
                    {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  <ConfirmDeleteButton
                    compact
                    onConfirm={() => {
                      deleteFacility(fac.id);
                      onFlash(`Deleted facility "${fac.name.en}".`);
                    }}
                  />
                </div>
              </div>

              {isOpen && (
                <div className="border-t border-[#DED6C6] bg-[#FAF7F2] p-5 space-y-4">
                  <BilingualInput
                    label="Facility Name"
                    value={fac.name}
                    onChange={(next) => updateFacility(fac.id, { name: next })}
                  />
                  <BilingualInput
                    label="Description"
                    value={fac.description}
                    onChange={(next) => updateFacility(fac.id, { description: next })}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <FieldLabel>Category</FieldLabel>
                      <select
                        value={fac.category}
                        onChange={(e) =>
                          updateFacility(fac.id, { category: e.target.value as Facility['category'] })
                        }
                        className={SELECT_CLASS}
                      >
                        <option value="comfort">Comfort</option>
                        <option value="kitchen">Kitchen</option>
                        <option value="wellness">Wellness</option>
                        <option value="services">Services</option>
                        <option value="heritage">Heritage</option>
                        <option value="connectivity">Connectivity</option>
                      </select>
                    </div>
                    <div>
                      <FieldLabel>Icon</FieldLabel>
                      <select
                        value={fac.icon}
                        onChange={(e) => updateFacility(fac.id, { icon: e.target.value })}
                        className={SELECT_CLASS}
                      >
                        {FACILITY_ICONS.map((icon) => (
                          <option key={icon} value={icon}>{icon}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <FieldLabel>Shown On Properties</FieldLabel>
                    <div className="flex flex-wrap gap-3">
                      {data.properties.map((p) => {
                        const checked = fac.propertyIds.includes(p.id);
                        return (
                          <label key={p.id} className="flex items-center gap-2 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              checked={checked}
                              className="accent-[#20382F]"
                              onChange={() =>
                                updateFacility(fac.id, {
                                  propertyIds: checked
                                    ? fac.propertyIds.filter((id) => id !== p.id)
                                    : [...fac.propertyIds, p.id],
                                })
                              }
                            />
                            <span>{p.displayName}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                MEDIA GALLERY                               */
/* -------------------------------------------------------------------------- */
export const MediaManager: React.FC<FlashProps> = ({ onFlash }) => {
  const { data, addMedia, updateMedia, deleteMedia } = useRanas();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newType, setNewType] = useState<'image' | 'video'>('image');
  const [newCategory, setNewCategory] = useState<MediaCategory>('all');
  const [uploadError, setUploadError] = useState('');

  const handleLocalFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Only image files are supported in Demo Mode preview.');
      return;
    }
    if (file.size > 600 * 1024) {
      setUploadError(
        'Please choose an image under 600 KB for browser localStorage demo storage. Production connects Cloud Storage / S3 via MediaStorageAdapter.'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewUrl(reader.result);
        if (!newTitle) setNewTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
        onFlash('Loaded local image preview — click "Add Media" to save it to this browser.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError('');
    if (!newTitle.trim() || !newUrl.trim()) return;
    if (!newUrl.startsWith('data:image/') && !isValidOptionalHttpUrl(newUrl)) {
      setUploadError('Please enter a valid https:// image or video URL.');
      return;
    }
    const asset: MediaAsset = {
      id: `media-${Date.now()}`,
      title: { en: newTitle.trim(), ne: newTitle.trim() },
      alt: { en: newTitle.trim(), ne: newTitle.trim() },
      caption: { en: 'Added in Demo Admin.', ne: 'डेमो एडमिनबाट थपिएको।' },
      url: newUrl.trim(),
      type: newType,
      categories: newType === 'video' ? ['all', 'videos'] : Array.from(new Set(['all', newCategory])),
      aspect: 'landscape',
      isConceptPlaceholder: false,
      order: data.media.length + 1,
    };
    addMedia(asset);
    setNewTitle('');
    setNewUrl('');
    onFlash(`Added media "${asset.title.en}".`);
  };

  return (
    <div className="space-y-6">
      <SectionHintBanner title="Media Storage Notice">
        In Demo Mode, you can add external image/video URLs or small local image previews (under
        600 KB) saved inside browser storage. Production connects Cloud Storage, S3, or R2 via{' '}
        <code>MediaStorageAdapter</code>.
      </SectionHintBanner>

      <form onSubmit={handleAdd} className="bg-white border border-[#DED6C6] p-6 space-y-4">
        <h2 className="font-serif text-2xl">Add Photograph or Video</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <FieldLabel required>Title / Alt Text</FieldLabel>
            <input
              type="text"
              required
              placeholder="e.g., Courtyard Evening View"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="lg:col-span-2">
            <FieldLabel required>Image / Video URL</FieldLabel>
            <input
              type="text"
              required
              placeholder="https://... or upload preview below"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <FieldLabel>Category</FieldLabel>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as MediaCategory)}
              className={SELECT_CLASS}
            >
              {MEDIA_CATEGORIES.filter((c) => c !== 'videos').map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
        {uploadError && <p className="text-xs text-[#A15E45]">{uploadError}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <label className={SECONDARY_BTN}>
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Upload Demo Preview (&le;600 KB)</span>
              <input type="file" accept="image/*" onChange={handleLocalFile} className="hidden" />
            </label>
            <select
              aria-label="Media type"
              value={newType}
              onChange={(e) => setNewType(e.target.value as 'image' | 'video')}
              className="border border-[#DED6C6] bg-white px-3 py-2 text-xs"
            >
              <option value="image">Image</option>
              <option value="video">Video</option>
            </select>
          </div>
          <button type="submit" className={PRIMARY_BTN}>
            <Plus className="w-3.5 h-3.5" />
            <span>Add Media</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {data.media.map((item) => {
          const isOpen = editingId === item.id;
          return (
            <div key={item.id} className="bg-white border border-[#DED6C6] flex flex-col">
              <div className="aspect-[4/3] bg-[#EAE2D3] overflow-hidden relative">
                {item.type === 'video' ? (
                  <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-[0.16em] text-[#5C5850]">
                    Video Asset
                  </div>
                ) : (
                  <SafeImage
                    src={item.url}
                    alt={item.alt.en}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <p className="font-serif text-lg truncate">{item.title.en}</p>
                  <p className="text-[11px] text-[#5C5850]">
                    {item.categories.join(', ')} · {item.isConceptPlaceholder ? 'Concept photo' : 'Uploaded/Custom'}
                  </p>
                </div>

                {isOpen && (
                  <div className="space-y-2.5 pt-3 border-t border-[#DED6C6]">
                    <input
                      type="text"
                      aria-label="Title"
                      placeholder="Title (EN)"
                      value={item.title.en}
                      onChange={(e) => updateMedia(item.id, { title: { ...item.title, en: e.target.value } })}
                      className={`${INPUT_CLASS} py-1.5 text-xs`}
                    />
                    <input
                      type="text"
                      aria-label="Alt text"
                      placeholder="Alt text (EN)"
                      value={item.alt.en}
                      onChange={(e) => updateMedia(item.id, { alt: { ...item.alt, en: e.target.value } })}
                      className={`${INPUT_CLASS} py-1.5 text-xs`}
                    />
                    <input
                      type="text"
                      aria-label="Caption"
                      placeholder="Caption (EN)"
                      value={item.caption.en}
                      onChange={(e) =>
                        updateMedia(item.id, { caption: { ...item.caption, en: e.target.value } })
                      }
                      className={`${INPUT_CLASS} py-1.5 text-xs`}
                    />
                    <input
                      type="text"
                      aria-label="Media URL"
                      value={item.url}
                      onChange={(e) => updateMedia(item.id, { url: e.target.value })}
                      className={`${INPUT_CLASS} py-1.5 text-[11px]`}
                    />
                    <label className="flex items-center gap-2 text-xs text-[#5C5850] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.isConceptPlaceholder}
                        className="accent-[#20382F]"
                        onChange={(e) =>
                          updateMedia(item.id, { isConceptPlaceholder: e.target.checked })
                        }
                      />
                      <span>Label as concept photography</span>
                    </label>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-[#DED6C6]/60">
                  <button
                    type="button"
                    onClick={() => setEditingId(isOpen ? null : item.id)}
                    className="text-xs uppercase tracking-[0.12em] text-[#20382F] underline cursor-pointer"
                  >
                    {isOpen ? 'Close' : 'Edit'}
                  </button>
                  <ConfirmDeleteButton
                    compact
                    onConfirm={() => {
                      deleteMedia(item.id);
                      onFlash(`Removed "${item.title.en}".`);
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                BLOG ARTICLES                               */
/* -------------------------------------------------------------------------- */
export const ArticlesManager: React.FC<FlashProps> = ({ onFlash }) => {
  const { data, addArticle, updateArticle, deleteArticle } = useRanas();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Local Guide');
  const [newExcerpt, setNewExcerpt] = useState('');
  const [newBody, setNewBody] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const baseSlug = slugify(newTitle) || `article-${Date.now()}`;
    const art: TravelGuideArticle = {
      id: `art-${Date.now()}`,
      slug: data.articles.some((a) => a.slug === baseSlug)
        ? `${baseSlug}-${Date.now().toString().slice(-3)}`
        : baseSlug,
      title: { en: newTitle.trim(), ne: newTitle.trim() },
      excerpt: {
        en: newExcerpt.trim() || 'Editorial travel guide excerpt.',
        ne: newExcerpt.trim() || 'यात्रा मार्गदर्शिका।',
      },
      content: (newBody.trim() || newExcerpt.trim() || 'Add article body content here.')
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => ({ en: p, ne: p })),
      category: { en: newCategory.trim() || 'Guide', ne: newCategory.trim() || 'मार्गदर्शिका' },
      coverImageId: data.media[0]?.id || 'media-hero-nepal',
      publishedDate: getLocalTodayIso(),
      readMinutes: 4,
      author: 'RANAS STAY Editorial',
      published: true,
    };
    addArticle(art);
    setNewTitle('');
    setNewExcerpt('');
    setNewBody('');
    setShowNew(false);
    setEditingId(art.id);
    onFlash(`Published article "${art.title.en}".`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#5C5850]">
          {data.articles.filter((a) => a.published).length} published / {data.articles.length} total articles.
        </p>
        <button type="button" onClick={() => setShowNew((v) => !v)} className={PRIMARY_BTN}>
          {showNew ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{showNew ? 'Close' : 'New Article'}</span>
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleCreate} className="bg-white border border-[#20382F]/35 p-6 space-y-4">
          <h2 className="font-serif text-2xl">Write Travel Guide Article</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <FieldLabel required>Article Title</FieldLabel>
              <input
                type="text"
                required
                placeholder="e.g., Walking Patan's Historic Courtyards"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel>Category</FieldLabel>
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <FieldLabel>Short Summary / Excerpt</FieldLabel>
            <textarea
              rows={2}
              value={newExcerpt}
              onChange={(e) => setNewExcerpt(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <FieldLabel hint="Blank line starts a new paragraph">Article Body</FieldLabel>
            <textarea
              rows={4}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowNew(false)} className={SECONDARY_BTN}>Cancel</button>
            <button type="submit" className={PRIMARY_BTN}>Publish Article</button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {data.articles.map((art) => {
          const isOpen = editingId === art.id;
          return (
            <div key={art.id} className="bg-white border border-[#DED6C6]">
              <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-xl">{art.title.en}</h3>
                    <span
                      className={`text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 ${
                        art.published
                          ? 'bg-[#20382F]/10 text-[#20382F]'
                          : 'bg-[#A15E45]/10 text-[#A15E45]'
                      }`}
                    >
                      {art.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C5850]">
                    /travel-guide/{art.slug} · {art.category.en} · {art.publishedDate}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {art.published && (
                    <Link to={`/travel-guide/${art.slug}`} className={SECONDARY_BTN}>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Read</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => updateArticle(art.id, { published: !art.published })}
                    className={SECONDARY_BTN}
                  >
                    {art.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(isOpen ? null : art.id)}
                    className={isOpen ? PRIMARY_BTN : SECONDARY_BTN}
                  >
                    <span>{isOpen ? 'Done' : 'Edit'}</span>
                    {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  <ConfirmDeleteButton
                    compact
                    onConfirm={() => {
                      deleteArticle(art.id);
                      onFlash(`Deleted article "${art.title.en}".`);
                    }}
                  />
                </div>
              </div>

              {isOpen && (
                <div className="border-t border-[#DED6C6] bg-[#FAF7F2] p-5 space-y-4">
                  <BilingualInput
                    label="Title"
                    value={art.title}
                    onChange={(next) => updateArticle(art.id, { title: next })}
                  />
                  <BilingualInput
                    label="Excerpt"
                    multiline
                    rows={2}
                    value={art.excerpt}
                    onChange={(next) => updateArticle(art.id, { excerpt: next })}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <FieldLabel>Category (EN)</FieldLabel>
                      <input
                        type="text"
                        value={art.category.en}
                        onChange={(e) =>
                          updateArticle(art.id, { category: { ...art.category, en: e.target.value } })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <FieldLabel>Cover Image</FieldLabel>
                      <select
                        value={art.coverImageId}
                        onChange={(e) => updateArticle(art.id, { coverImageId: e.target.value })}
                        className={SELECT_CLASS}
                      >
                        {data.media.map((m) => (
                          <option key={m.id} value={m.id}>{m.title.en}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <FieldLabel>Author</FieldLabel>
                      <input
                        type="text"
                        value={art.author}
                        onChange={(e) => updateArticle(art.id, { author: e.target.value })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <FieldLabel>Read Time (min)</FieldLabel>
                      <input
                        type="number"
                        min={1}
                        value={art.readMinutes}
                        onChange={(e) =>
                          updateArticle(art.id, {
                            readMinutes: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <FieldLabel>Paragraphs</FieldLabel>
                    {art.content.map((para, idx) => (
                      <div key={idx} className="space-y-1.5 bg-white border border-[#DED6C6] p-3">
                        <div className="flex justify-between items-center text-[10px] uppercase tracking-[0.14em] text-[#5C5850]">
                          <span>Paragraph {idx + 1}</span>
                          {art.content.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateArticle(art.id, {
                                  content: art.content.filter((_, i) => i !== idx),
                                })
                              }
                              className="text-[#A15E45] hover:underline cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <textarea
                          rows={3}
                          value={para.en}
                          onChange={(e) => {
                            const next = [...art.content];
                            next[idx] = { ...next[idx], en: e.target.value };
                            updateArticle(art.id, { content: next });
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateArticle(art.id, {
                          content: [...art.content, { en: '', ne: '' }],
                        })
                      }
                      className={SECONDARY_BTN}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Paragraph</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                             NEARBY ATTRACTIONS                             */
/* -------------------------------------------------------------------------- */
export const AttractionsManager: React.FC<FlashProps> = ({ onFlash }) => {
  const { data, addAttraction, updateAttraction, deleteAttraction } = useRanas();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);

  const [newPropId, setNewPropId] = useState(data.properties[0]?.id || '');
  const [newName, setNewName] = useState('');
  const [newDistance, setNewDistance] = useState('');
  const [newCategory, setNewCategory] = useState('Landmark');
  const [newDesc, setNewDesc] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPropId) return;
    const item: NearbyAttraction = {
      id: `attr-${Date.now()}`,
      propertyId: newPropId,
      name: { en: newName.trim(), ne: newName.trim() },
      category: { en: newCategory.trim() || 'Landmark', ne: newCategory.trim() || 'प्रसिद्ध स्थल' },
      distanceNote: {
        en: newDistance.trim() || 'Approx. nearby (confirm before publishing)',
        ne: newDistance.trim() || 'नजिकै (अनुमानित)',
      },
      description: {
        en: newDesc.trim() || 'Editable attraction description.',
        ne: newDesc.trim() || 'सम्पादनयोग्य विवरण।',
      },
      imageId: data.media[0]?.id || 'media-hero-nepal',
      isVerifiedDistance: false,
    };
    addAttraction(item);
    setNewName('');
    setNewDistance('');
    setNewDesc('');
    setShowNew(false);
    onFlash(`Added attraction "${item.name.en}".`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#5C5850]">
          Always mark distances as approximate unless verified on the ground.
        </p>
        <button type="button" onClick={() => setShowNew((v) => !v)} className={PRIMARY_BTN}>
          {showNew ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{showNew ? 'Close' : 'Add Attraction'}</span>
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleCreate} className="bg-white border border-[#20382F]/35 p-6 space-y-4">
          <h2 className="font-serif text-2xl">Add Nearby Attraction</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <FieldLabel required>Property</FieldLabel>
              <select
                value={newPropId}
                onChange={(e) => setNewPropId(e.target.value)}
                className={SELECT_CLASS}
              >
                {data.properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.displayName}</option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel required>Attraction Name</FieldLabel>
              <input
                type="text"
                required
                placeholder="e.g., Golden Temple (Hiranya Varna Mahavihar)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel>Category</FieldLabel>
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel>Distance Note</FieldLabel>
              <input
                type="text"
                placeholder="e.g., Approx. 1 km"
                value={newDistance}
                onChange={(e) => setNewDistance(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <FieldLabel>Description</FieldLabel>
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowNew(false)} className={SECONDARY_BTN}>Cancel</button>
            <button type="submit" className={PRIMARY_BTN}>Save Attraction</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {data.attractions.map((a) => {
          const prop = data.properties.find((p) => p.id === a.propertyId);
          const isOpen = editingId === a.id;
          return (
            <div key={a.id} className="bg-white border border-[#DED6C6]">
              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif text-xl">{a.name.en}</h3>
                  <p className="text-xs text-[#5C5850]">
                    {prop?.displayName} · {a.distanceNote.en}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingId(isOpen ? null : a.id)}
                    className={isOpen ? PRIMARY_BTN : SECONDARY_BTN}
                  >
                    <span>{isOpen ? 'Done' : 'Edit'}</span>
                    {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  <ConfirmDeleteButton
                    compact
                    onConfirm={() => {
                      deleteAttraction(a.id);
                      onFlash(`Deleted "${a.name.en}".`);
                    }}
                  />
                </div>
              </div>

              {isOpen && (
                <div className="border-t border-[#DED6C6] bg-[#FAF7F2] p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <FieldLabel>Property</FieldLabel>
                      <select
                        value={a.propertyId}
                        onChange={(e) => updateAttraction(a.id, { propertyId: e.target.value })}
                        className={SELECT_CLASS}
                      >
                        {data.properties.map((p) => (
                          <option key={p.id} value={p.id}>{p.displayName}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <FieldLabel>Image</FieldLabel>
                      <select
                        value={a.imageId}
                        onChange={(e) => updateAttraction(a.id, { imageId: e.target.value })}
                        className={SELECT_CLASS}
                      >
                        {data.media.map((m) => (
                          <option key={m.id} value={m.id}>{m.title.en}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <BilingualInput
                    label="Attraction Name"
                    value={a.name}
                    onChange={(next) => updateAttraction(a.id, { name: next })}
                  />
                  <BilingualInput
                    label="Distance Note"
                    value={a.distanceNote}
                    onChange={(next) => updateAttraction(a.id, { distanceNote: next })}
                  />
                  <BilingualInput
                    label="Description"
                    multiline
                    rows={2}
                    value={a.description}
                    onChange={(next) => updateAttraction(a.id, { description: next })}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                GUEST REVIEWS                               */
/* -------------------------------------------------------------------------- */
export const ReviewsManager: React.FC<FlashProps> = ({ onFlash }) => {
  const { data, addReview, updateReview, deleteReview } = useRanas();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);

  const [newName, setNewName] = useState('');
  const [newCountry, setNewCountry] = useState('');
  const [newSource, setNewSource] = useState('Manually Approved');
  const [newPropId, setNewPropId] = useState(data.properties[0]?.id || '');
  const [newRating, setNewRating] = useState(5);
  const [newText, setNewText] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newText.trim()) return;
    const rev: GuestReview = {
      id: `rev-${Date.now()}`,
      propertyId: newPropId,
      guestName: newName.trim(),
      country: newCountry.trim() || 'Nepal',
      rating: newRating,
      reviewText: { en: newText.trim(), ne: newText.trim() },
      source: newSource.trim() || 'Manually Approved',
      date: getLocalTodayIso(),
      isSampleLayout: false,
      approved: true,
    };
    addReview(rev);
    setNewName('');
    setNewCountry('');
    setNewText('');
    setShowNew(false);
    onFlash(`Added review from ${rev.guestName}.`);
  };

  return (
    <div className="space-y-6">
      <SectionHintBanner title="Verified Reviews Only">
        Keep placeholder layout quotes clearly flagged as sample layouts until replaced with real,
        approved guest testimonials from Airbnb, Booking.com, Google, or direct stays.
      </SectionHintBanner>

      <div className="flex justify-end">
        <button type="button" onClick={() => setShowNew((v) => !v)} className={PRIMARY_BTN}>
          {showNew ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{showNew ? 'Close' : 'Add Review'}</span>
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleCreate} className="bg-white border border-[#20382F]/35 p-6 space-y-4">
          <h2 className="font-serif text-2xl">Add Approved Guest Review</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <FieldLabel required>Guest Name</FieldLabel>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel>Country</FieldLabel>
              <input
                type="text"
                value={newCountry}
                onChange={(e) => setNewCountry(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel>Property</FieldLabel>
              <select
                value={newPropId}
                onChange={(e) => setNewPropId(e.target.value)}
                className={SELECT_CLASS}
              >
                {data.properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.displayName}</option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel>Source &amp; Rating</FieldLabel>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSource}
                  onChange={(e) => setNewSource(e.target.value)}
                  className={INPUT_CLASS}
                />
                <select
                  aria-label="Rating"
                  value={newRating}
                  onChange={(e) => setNewRating(Number(e.target.value))}
                  className="border border-[#DED6C6] bg-white px-2 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n}★</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div>
            <FieldLabel required>Review Text</FieldLabel>
            <textarea
              rows={3}
              required
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowNew(false)} className={SECONDARY_BTN}>Cancel</button>
            <button type="submit" className={PRIMARY_BTN}>Save Review</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {data.reviews.map((rev) => {
          const isOpen = editingId === rev.id;
          return (
            <div key={rev.id} className="bg-white border border-[#DED6C6]">
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-sm">{rev.guestName}</p>
                    <span className="text-xs text-[#5C5850]">· {rev.source} · {rev.rating}/5</span>
                    <span
                      className={`text-[10px] uppercase tracking-[0.12em] px-2 py-0.5 ${
                        rev.approved
                          ? 'bg-[#20382F]/10 text-[#20382F]'
                          : 'bg-[#A15E45]/10 text-[#A15E45]'
                      }`}
                    >
                      {rev.approved ? 'Visible' : 'Hidden'}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C5850] leading-relaxed">{rev.reviewText.en}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateReview(rev.id, { approved: !rev.approved })}
                    className={SECONDARY_BTN}
                  >
                    {rev.approved ? 'Hide' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(isOpen ? null : rev.id)}
                    className={isOpen ? PRIMARY_BTN : SECONDARY_BTN}
                  >
                    {isOpen ? 'Done' : 'Edit'}
                  </button>
                  <ConfirmDeleteButton
                    compact
                    onConfirm={() => {
                      deleteReview(rev.id);
                      onFlash('Review deleted.');
                    }}
                  />
                </div>
              </div>

              {isOpen && (
                <div className="border-t border-[#DED6C6] bg-[#FAF7F2] p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <FieldLabel>Guest Name</FieldLabel>
                      <input
                        type="text"
                        value={rev.guestName}
                        onChange={(e) => updateReview(rev.id, { guestName: e.target.value })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <FieldLabel>Source</FieldLabel>
                      <input
                        type="text"
                        value={rev.source}
                        onChange={(e) => updateReview(rev.id, { source: e.target.value })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <FieldLabel>Date</FieldLabel>
                      <input
                        type="date"
                        value={rev.date}
                        onChange={(e) => updateReview(rev.id, { date: e.target.value })}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <BilingualInput
                    label="Review Text"
                    multiline
                    rows={3}
                    value={rev.reviewText}
                    onChange={(next) => updateReview(rev.id, { reviewText: next })}
                  />
                  <label className="inline-flex items-center gap-2 text-xs text-[#5C5850] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rev.isSampleLayout}
                      className="accent-[#20382F]"
                      onChange={(e) => updateReview(rev.id, { isSampleLayout: e.target.checked })}
                    />
                    <span>Flag as sample layout placeholder</span>
                  </label>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
