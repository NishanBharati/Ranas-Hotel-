import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { useRanas } from '../../context/RanasContext';
import type { AccommodationUnit, Property, PropertyTheme } from '../../types/hospitality';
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

export const PropertiesManager: React.FC<FlashProps> = ({ onFlash }) => {
  const { data, addProperty, updateProperty, deleteProperty } = useRanas();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);

  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newTheme, setNewTheme] = useState<PropertyTheme>('contemporary');
  const [newOverview, setNewOverview] = useState('');

  const createPropertyRecord = (
    name: string,
    slugInput: string,
    location: string,
    theme: PropertyTheme,
    overview: string
  ) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    const baseSlug = slugify(slugInput || cleanName) || `property-${Date.now()}`;
    const slugExists = data.properties.some((p) => p.slug === baseSlug);
    const finalSlug = slugExists ? `${baseSlug}-${Date.now().toString().slice(-3)}` : baseSlug;

    const newProp: Property = {
      id: `prop-${Date.now()}`,
      slug: finalSlug,
      displayName: cleanName.toUpperCase(),
      locationShort: {
        en: location.trim() || 'Nepal',
        ne: location.trim() || 'नेपाल',
      },
      conceptLabel: {
        en: theme === 'heritage' ? 'Heritage Living' : 'Contemporary Living',
        ne: theme === 'heritage' ? 'सम्पदा बसाइ' : 'आधुनिक बसाइ',
      },
      showcaseHeading: {
        en:
          theme === 'heritage'
            ? 'Crafted for timeless cultural stays.'
            : 'Calm residential living in Nepal.',
        ne:
          theme === 'heritage'
            ? 'सांस्कृतिक र ऐतिहासिक आतिथ्य।'
            : 'नेपालमा शान्त र आधुनिक बसाइ।',
      },
      tagline: {
        en: 'Added through the Demo Admin CMS without editing source code.',
        ne: 'स्रोत कोड परिवर्तन नगरी डेमो एडमिनबाट थपिएको निवास।',
      },
      shortDescription: {
        en:
          overview.trim() ||
          'Edit this property story, rooms, rates, maps, and verified photos directly inside Demo Admin.',
        ne:
          overview.trim() ||
          'डेमो एडमिनबाट यस निवासको कथा, कोठा, दर, नक्सा र तस्बिरहरू अद्यावधिक गर्नुहोस्।',
      },
      overview: {
        en:
          overview.trim() ||
          'This property was created dynamically from the CMS dashboard to demonstrate multi-property expansion across navigation, homepage, and booking enquiry flows.',
        ne:
          overview.trim() ||
          'बहु-निवास विस्तार देखाउन सीएमएस ड्यासबोर्डबाट डायनामिक रूपमा सिर्जना गरिएको निवास।',
      },
      storyTitle: { en: 'Thoughtful Nepali hospitality', ne: 'न्यानो नेपाली आतिथ्य' },
      storyBody: {
        en: 'Replace this sample story with authentic neighborhood details, architecture notes, and host hospitality highlights.',
        ne: 'यहाँ स्थानीय परिवेश, वास्तुकला र आतिथ्य सम्बन्धी विवरण राख्नुहोस्।',
      },
      theme,
      accentColor: theme === 'heritage' ? '#A15E45' : '#20382F',
      heroImageId: theme === 'heritage' ? 'media-patan-exterior' : 'media-nagarjun-living',
      cardImageId: theme === 'heritage' ? 'media-patan-exterior' : 'media-nagarjun-living',
      galleryImageIds: [
        theme === 'heritage' ? 'media-patan-suite' : 'media-nagarjun-kitchen',
        'media-hero-nepal',
      ],
      facilityIds: ['fac-free-wifi', 'fac-hot-water', 'fac-ac'],
      highlights: [
        { en: 'Added dynamically via CMS', ne: 'सीएमएसबाट थपिएको' },
        { en: 'Editable rates & images', ne: 'सम्पादनयोग्य दर र तस्बिर' },
      ],
      mapConfig: {
        label: {
          en: `${location.trim() || 'Nepal'} (Unverified area preview)`,
          ne: `${location.trim() || 'नेपाल'} (अप्रमाणित क्षेत्रगत नक्सा)`,
        },
        areaQuery: location.trim() || 'Kathmandu Valley, Nepal',
        embedUrl: '',
        externalUrl: '',
        directionsUrl: '',
        isVerifiedExactPin: false,
      },
      otaLinks: { airbnbUrl: '', bookingComUrl: '', agodaUrl: '' },
      socialLinks: { facebook: '', instagram: '', tiktok: '', youtube: '', whatsapp: '' },
      contact: {
        phone: '',
        whatsapp: '',
        email: '',
        addressDisplay: { en: location.trim() || 'Nepal', ne: location.trim() || 'नेपाल' },
      },
      published: true,
      order: data.properties.length + 1,
    };

    addProperty(newProp);
    setEditingId(newProp.id);
    return newProp;
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createPropertyRecord(newName, newSlug, newLocation, newTheme, newOverview);
    if (!created) return;
    setNewName('');
    setNewSlug('');
    setNewLocation('');
    setNewOverview('');
    setShowNew(false);
    onFlash(`Property "${created.displayName}" added — now live across the website.`);
  };

  const handleAddExample = () => {
    const created = createPropertyRecord(
      'Ranas Stay – Bhaktapur',
      'bhaktapur-demo',
      'Taumadhi Square Area, Bhaktapur (Demo Example)',
      'heritage',
      'Demonstration third property created live from the CMS dashboard without touching code. Delete anytime.'
    );
    if (created) {
      onFlash(`Added sample property "${created.displayName}" — check the site menu & Properties page.`);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHintBanner title="Zero-code multi-property expansion">
        Every published property automatically appears in the header dropdown, Properties page,
        homepage showcase, and booking enquiry selector. You can also unpublish a draft while
        editing before making it visible to guests.
      </SectionHintBanner>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#5C5850]">
          Showing <strong className="text-[#1C1C1C]">{data.properties.length}</strong> properties (
          {data.properties.filter((p) => p.published).length} published)
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={handleAddExample} className={SECONDARY_BTN}>
            <Sparkles className="w-3.5 h-3.5 text-[#B18B55]" aria-hidden="true" />
            <span>Try Demo Property (Bhaktapur)</span>
          </button>
          <button type="button" onClick={() => setShowNew((v) => !v)} className={PRIMARY_BTN}>
            {showNew ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showNew ? 'Close Form' : 'Add New Property'}</span>
          </button>
        </div>
      </div>

      {showNew && (
        <form onSubmit={handleAdd} className="bg-white border border-[#20382F]/35 p-6 space-y-5">
          <h2 className="font-serif text-2xl">Add a New Property</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <FieldLabel required>Display Name</FieldLabel>
              <input
                type="text"
                required
                placeholder="e.g., Ranas Stay – Pokhara"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (!newSlug) setNewSlug(slugify(e.target.value));
                }}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel hint="Used in page URL">URL Slug</FieldLabel>
              <input
                type="text"
                placeholder="e.g., pokhara-lakeside"
                value={newSlug}
                onChange={(e) => setNewSlug(slugify(e.target.value))}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel required>Location</FieldLabel>
              <input
                type="text"
                required
                placeholder="e.g., Lakeside, Pokhara"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel>Design Theme</FieldLabel>
              <select
                value={newTheme}
                onChange={(e) => setNewTheme(e.target.value as PropertyTheme)}
                className={SELECT_CLASS}
              >
                <option value="contemporary">Contemporary Residential (Deep Green)</option>
                <option value="heritage">Heritage Architectural (Terracotta)</option>
              </select>
            </div>
          </div>
          <div>
            <FieldLabel>Overview Summary</FieldLabel>
            <textarea
              rows={2}
              placeholder="Brief introduction displayed on the public site..."
              value={newOverview}
              onChange={(e) => setNewOverview(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowNew(false)} className={SECONDARY_BTN}>
              Cancel
            </button>
            <button type="submit" className={PRIMARY_BTN}>
              Create &amp; Publish Property
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {[...data.properties]
          .sort((a, b) => a.order - b.order)
          .map((prop) => {
            const isOpen = editingId === prop.id;
            const unitCount = data.units.filter((u) => u.propertyId === prop.id).length;
            const heroUrl = data.media.find((m) => m.id === prop.cardImageId)?.url;
            return (
              <div key={prop.id} className="bg-white border border-[#DED6C6]">
                <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    {heroUrl && (
                      <img
                        src={heroUrl}
                        alt={prop.displayName}
                        className="w-20 h-16 object-cover shrink-0 bg-[#EAE2D3]"
                      />
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-serif text-2xl truncate">{prop.displayName}</h3>
                        <span
                          className={`text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 ${
                            prop.published
                              ? 'bg-[#20382F]/10 text-[#20382F]'
                              : 'bg-[#A15E45]/10 text-[#A15E45]'
                          }`}
                        >
                          {prop.published ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      <p className="text-xs text-[#5C5850]">
                        /properties/{prop.slug} · {prop.locationShort.en} · {unitCount} rooms/apartments
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {prop.published && (
                      <Link
                        to={`/properties/${prop.slug}`}
                        className={SECONDARY_BTN}
                        title="Open public property page"
                      >
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>View Live</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        updateProperty(prop.id, { published: !prop.published });
                        onFlash(
                          `${prop.displayName} is now ${prop.published ? 'hidden as Draft' : 'Published live'}.`
                        );
                      }}
                      className={SECONDARY_BTN}
                    >
                      {prop.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{prop.published ? 'Unpublish' : 'Publish'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(isOpen ? null : prop.id)}
                      className={isOpen ? PRIMARY_BTN : SECONDARY_BTN}
                    >
                      <span>{isOpen ? 'Done Editing' : 'Edit Details'}</span>
                      {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    {data.properties.length > 1 && (
                      <ConfirmDeleteButton
                        onConfirm={() => {
                          deleteProperty(prop.id);
                          if (editingId === prop.id) setEditingId(null);
                          onFlash(`Removed "${prop.displayName}" and its units.`);
                        }}
                      />
                    )}
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-[#DED6C6] bg-[#FAF7F2] p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <FieldLabel>Display Name</FieldLabel>
                        <input
                          type="text"
                          value={prop.displayName}
                          onChange={(e) => updateProperty(prop.id, { displayName: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <FieldLabel>URL Slug</FieldLabel>
                        <input
                          type="text"
                          value={prop.slug}
                          onChange={(e) => updateProperty(prop.id, { slug: slugify(e.target.value) })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <FieldLabel>Former Name (Optional)</FieldLabel>
                        <input
                          type="text"
                          placeholder="e.g., Ranas BnB"
                          value={prop.formerName || ''}
                          onChange={(e) => updateProperty(prop.id, { formerName: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <FieldLabel>Design Theme</FieldLabel>
                        <select
                          value={prop.theme}
                          onChange={(e) => {
                            const theme = e.target.value as PropertyTheme;
                            updateProperty(prop.id, {
                              theme,
                              accentColor: theme === 'heritage' ? '#A15E45' : '#20382F',
                            });
                          }}
                          className={SELECT_CLASS}
                        >
                          <option value="heritage">Heritage (Terracotta)</option>
                          <option value="contemporary">Contemporary (Forest Green)</option>
                        </select>
                      </div>
                      <div>
                        <FieldLabel>Hero Photograph</FieldLabel>
                        <select
                          value={prop.heroImageId}
                          onChange={(e) => updateProperty(prop.id, { heroImageId: e.target.value })}
                          className={SELECT_CLASS}
                        >
                          {data.media.map((m) => (
                            <option key={m.id} value={m.id}>{m.title.en}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <FieldLabel>Card Photograph</FieldLabel>
                        <select
                          value={prop.cardImageId}
                          onChange={(e) => updateProperty(prop.id, { cardImageId: e.target.value })}
                          className={SELECT_CLASS}
                        >
                          {data.media.map((m) => (
                            <option key={m.id} value={m.id}>{m.title.en}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <BilingualInput
                      label="Location Label"
                      value={prop.locationShort}
                      onChange={(next) => updateProperty(prop.id, { locationShort: next })}
                    />
                    <BilingualInput
                      label="Concept Label"
                      value={prop.conceptLabel}
                      onChange={(next) => updateProperty(prop.id, { conceptLabel: next })}
                    />
                    <BilingualInput
                      label="Tagline"
                      value={prop.tagline}
                      onChange={(next) => updateProperty(prop.id, { tagline: next })}
                    />
                    <BilingualInput
                      label="Short Description"
                      multiline
                      rows={2}
                      value={prop.shortDescription}
                      onChange={(next) => updateProperty(prop.id, { shortDescription: next })}
                    />
                    <BilingualInput
                      label="Overview"
                      multiline
                      rows={3}
                      value={prop.overview}
                      onChange={(next) => updateProperty(prop.id, { overview: next })}
                    />
                    <BilingualInput
                      label="Story Heading"
                      value={prop.storyTitle}
                      onChange={(next) => updateProperty(prop.id, { storyTitle: next })}
                    />
                    <BilingualInput
                      label="Story Body"
                      multiline
                      rows={3}
                      value={prop.storyBody}
                      onChange={(next) => updateProperty(prop.id, { storyBody: next })}
                    />

                    {/* Assigned Facilities */}
                    <div className="pt-4 border-t border-[#DED6C6] space-y-3">
                      <FieldLabel>Assigned Facilities</FieldLabel>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {data.facilities.map((fac) => {
                          const checked = prop.facilityIds.includes(fac.id);
                          return (
                            <label
                              key={fac.id}
                              className="flex items-center gap-2 text-xs bg-white border border-[#DED6C6] px-3 py-2 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                className="accent-[#20382F]"
                                onChange={() => {
                                  const nextIds = checked
                                    ? prop.facilityIds.filter((id) => id !== fac.id)
                                    : [...prop.facilityIds, fac.id];
                                  updateProperty(prop.id, { facilityIds: nextIds });
                                }}
                              />
                              <span className="truncate">{fac.name.en}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Contact & Map Settings */}
                    <div className="pt-4 border-t border-[#DED6C6] grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <FieldLabel>Direct Phone</FieldLabel>
                        <input
                          type="tel"
                          placeholder="+977 ..."
                          value={prop.contact.phone}
                          onChange={(e) =>
                            updateProperty(prop.id, {
                              contact: { ...prop.contact, phone: e.target.value },
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <FieldLabel>Direct Email</FieldLabel>
                        <input
                          type="email"
                          placeholder="stay@example.com"
                          value={prop.contact.email}
                          onChange={(e) =>
                            updateProperty(prop.id, {
                              contact: { ...prop.contact, email: e.target.value },
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <FieldLabel>WhatsApp Number</FieldLabel>
                        <input
                          type="tel"
                          placeholder="+977 ..."
                          value={prop.contact.whatsapp}
                          onChange={(e) =>
                            updateProperty(prop.id, {
                              contact: { ...prop.contact, whatsapp: e.target.value },
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <FieldLabel hint="Leave blank for unverified area preview">
                          Verified Google Maps Embed URL
                        </FieldLabel>
                        <input
                          type="url"
                          placeholder="https://www.google.com/maps/embed?..."
                          value={prop.mapConfig.embedUrl}
                          onChange={(e) =>
                            updateProperty(prop.id, {
                              mapConfig: { ...prop.mapConfig, embedUrl: e.target.value },
                            })
                          }
                          className={INPUT_CLASS}
                        />
                        {!isValidOptionalHttpUrl(prop.mapConfig.embedUrl) && (
                          <p className="text-xs text-[#A15E45] mt-1">Enter a valid https:// URL.</p>
                        )}
                      </div>
                      <div>
                        <FieldLabel>Display Order</FieldLabel>
                        <input
                          type="number"
                          min={1}
                          value={prop.order}
                          onChange={(e) =>
                            updateProperty(prop.id, { order: Math.max(1, Number(e.target.value) || 1) })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#DED6C6] grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <FieldLabel>SEO Title Override</FieldLabel>
                        <input
                          type="text"
                          placeholder={`${prop.displayName} | RANAS STAY`}
                          value={prop.seoTitle || ''}
                          onChange={(e) => updateProperty(prop.id, { seoTitle: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <FieldLabel>SEO Meta Description</FieldLabel>
                        <input
                          type="text"
                          value={prop.seoDescription || ''}
                          onChange={(e) => updateProperty(prop.id, { seoDescription: e.target.value })}
                          className={INPUT_CLASS}
                        />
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

export const UnitsManager: React.FC<FlashProps> = ({ onFlash }) => {
  const { data, addUnit, updateUnit, deleteUnit } = useRanas();
  const [filterPropId, setFilterPropId] = useState('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);

  const [newPropId, setNewPropId] = useState(data.properties[0]?.id || '');
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('2BHK Serviced Apartment');
  const [newBedrooms, setNewBedrooms] = useState(2);
  const [newGuests, setNewGuests] = useState(4);
  const [newRate, setNewRate] = useState(95);

  const filtered = data.units.filter((u) => filterPropId === 'all' || u.propertyId === filterPropId);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPropId) return;
    const baseSlug = slugify(newName) || `unit-${Date.now()}`;
    const unit: AccommodationUnit = {
      id: `unit-${Date.now()}`,
      propertyId: newPropId,
      slug: data.units.some((u) => u.slug === baseSlug)
        ? `${baseSlug}-${Date.now().toString().slice(-3)}`
        : baseSlug,
      name: { en: newName.trim(), ne: newName.trim() },
      shortDescription: {
        en: 'Editable sample accommodation added through Demo Admin.',
        ne: 'डेमो एडमिनबाट थपिएको नमुना आवास।',
      },
      fullDescription: {
        en: 'Update this accommodation description, images, amenities, and verified rates directly in Demo Admin.',
        ne: 'एडमिनबाट विवरण, तस्बिर, सुविधा र दर अद्यावधिक गर्नुहोस्।',
      },
      unitType: { en: newType.trim() || 'Room / Suite', ne: newType.trim() || 'कोठा / सुइट' },
      sampleNightlyRateUSD: newRate,
      isSampleRate: true,
      maxGuests: Math.max(1, newGuests),
      bedrooms: Math.max(1, newBedrooms),
      facilityIds: ['fac-free-wifi', 'fac-hot-water'],
      images: [data.media[0]?.id || 'media-patan-suite'],
      otaLinks: { airbnbUrl: '', bookingComUrl: '', agodaUrl: '' },
      status: 'published',
      isDemoUnit: true,
    };
    addUnit(unit);
    setNewName('');
    setShowNew(false);
    setEditingId(unit.id);
    onFlash(`Added "${unit.name.en}".`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilterPropId('all')}
            className={filterPropId === 'all' ? PRIMARY_BTN : SECONDARY_BTN}
          >
            All ({data.units.length})
          </button>
          {data.properties.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setFilterPropId(p.id)}
              className={filterPropId === p.id ? PRIMARY_BTN : SECONDARY_BTN}
            >
              {p.slug === 'patan' ? 'Patan' : p.slug === 'nagarjun' ? 'Nagarjun' : p.displayName} (
              {data.units.filter((u) => u.propertyId === p.id).length})
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setShowNew((v) => !v)} className={PRIMARY_BTN}>
          {showNew ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{showNew ? 'Close' : 'Add Room / Apartment'}</span>
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleCreate} className="bg-white border border-[#20382F]/35 p-6 space-y-4">
          <h2 className="font-serif text-2xl">Add Room or Apartment</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              <FieldLabel required>Room / Apartment Name</FieldLabel>
              <input
                type="text"
                required
                placeholder="e.g., Apartment 04 – Terrace View"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel>Category / Type</FieldLabel>
              <input
                type="text"
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel>Bedrooms</FieldLabel>
              <input
                type="number"
                min={1}
                value={newBedrooms}
                onChange={(e) => setNewBedrooms(Number(e.target.value) || 1)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel>Max Guests (Demo)</FieldLabel>
              <input
                type="number"
                min={1}
                value={newGuests}
                onChange={(e) => setNewGuests(Number(e.target.value) || 1)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel>Demo Rate (USD / night)</FieldLabel>
              <input
                type="number"
                min={0}
                value={newRate}
                onChange={(e) => setNewRate(Number(e.target.value) || 0)}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowNew(false)} className={SECONDARY_BTN}>
              Cancel
            </button>
            <button type="submit" className={PRIMARY_BTN}>
              Create Unit
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {filtered.map((u) => {
          const prop = data.properties.find((p) => p.id === u.propertyId);
          const isOpen = editingId === u.id;
          const thumb = data.media.find((m) => m.id === u.images[0])?.url;
          return (
            <div key={u.id} className="bg-white border border-[#DED6C6]">
              <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  {thumb && (
                    <img src={thumb} alt={u.name.en} className="w-20 h-14 object-cover shrink-0 bg-[#EAE2D3]" />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-xl truncate">{u.name.en}</h3>
                      <span
                        className={`text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 ${
                          u.status === 'published'
                            ? 'bg-[#20382F]/10 text-[#20382F]'
                            : 'bg-[#A15E45]/10 text-[#A15E45]'
                        }`}
                      >
                        {u.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C5850] tabular-nums">
                      {prop?.displayName || 'Unassigned'} · {u.bedrooms} BR · Up to {u.maxGuests} guests ·{' '}
                      {u.sampleNightlyRateUSD !== null ? `$${u.sampleNightlyRateUSD}/night (demo)` : 'Rate unset'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {prop && u.status === 'published' && (
                    <Link
                      to={`/properties/${prop.slug}/accommodation/${u.slug}`}
                      className={SECONDARY_BTN}
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>View Live</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditingId(isOpen ? null : u.id)}
                    className={isOpen ? PRIMARY_BTN : SECONDARY_BTN}
                  >
                    <span>{isOpen ? 'Done' : 'Edit'}</span>
                    {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  <ConfirmDeleteButton
                    onConfirm={() => {
                      deleteUnit(u.id);
                      if (editingId === u.id) setEditingId(null);
                      onFlash(`Deleted "${u.name.en}".`);
                    }}
                  />
                </div>
              </div>

              {isOpen && (
                <div className="border-t border-[#DED6C6] bg-[#FAF7F2] p-6 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <FieldLabel>Property</FieldLabel>
                      <select
                        value={u.propertyId}
                        onChange={(e) => updateUnit(u.id, { propertyId: e.target.value })}
                        className={SELECT_CLASS}
                      >
                        {data.properties.map((p) => (
                          <option key={p.id} value={p.id}>{p.displayName}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <FieldLabel>Status</FieldLabel>
                      <select
                        value={u.status}
                        onChange={(e) =>
                          updateUnit(u.id, { status: e.target.value as AccommodationUnit['status'] })
                        }
                        className={SELECT_CLASS}
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft (Hidden)</option>
                        <option value="unavailable">Unavailable</option>
                      </select>
                    </div>
                    <div>
                      <FieldLabel>Max Guests</FieldLabel>
                      <input
                        type="number"
                        min={1}
                        value={u.maxGuests}
                        onChange={(e) =>
                          updateUnit(u.id, { maxGuests: Math.max(1, Number(e.target.value) || 1) })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <FieldLabel>Bedrooms</FieldLabel>
                      <input
                        type="number"
                        min={1}
                        value={u.bedrooms}
                        onChange={(e) =>
                          updateUnit(u.id, { bedrooms: Math.max(1, Number(e.target.value) || 1) })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <BilingualInput
                    label="Unit Name"
                    value={u.name}
                    onChange={(next) => updateUnit(u.id, { name: next })}
                  />
                  <BilingualInput
                    label="Unit Type"
                    value={u.unitType}
                    onChange={(next) => updateUnit(u.id, { unitType: next })}
                  />
                  <BilingualInput
                    label="Short Summary"
                    multiline
                    rows={2}
                    value={u.shortDescription}
                    onChange={(next) => updateUnit(u.id, { shortDescription: next })}
                  />
                  <BilingualInput
                    label="Full Description"
                    multiline
                    rows={3}
                    value={u.fullDescription}
                    onChange={(next) => updateUnit(u.id, { fullDescription: next })}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <FieldLabel>Demo Rate (USD / night)</FieldLabel>
                      <input
                        type="number"
                        min={0}
                        value={u.sampleNightlyRateUSD ?? ''}
                        placeholder="Leave blank if unpriced"
                        onChange={(e) =>
                          updateUnit(u.id, {
                            sampleNightlyRateUSD:
                              e.target.value === '' ? null : Math.max(0, Number(e.target.value) || 0),
                            isSampleRate: true,
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <FieldLabel>URL Slug</FieldLabel>
                      <input
                        type="text"
                        value={u.slug}
                        onChange={(e) => updateUnit(u.id, { slug: slugify(e.target.value) })}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <FieldLabel>Unit Gallery Images (first selected is the main cover)</FieldLabel>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                      {data.media.map((m) => {
                        const selected = u.images.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              const next = selected
                                ? u.images.length > 1
                                  ? u.images.filter((id) => id !== m.id)
                                  : u.images
                                : [...u.images, m.id];
                              updateUnit(u.id, { images: next });
                            }}
                            className={`text-left border p-1 transition-colors cursor-pointer ${
                              selected ? 'border-[#20382F] bg-[#20382F]/5' : 'border-[#DED6C6] bg-white opacity-70 hover:opacity-100'
                            }`}
                          >
                            <img src={m.url} alt={m.title.en} className="w-full h-14 object-cover" />
                            <p className="text-[10px] truncate mt-1 px-0.5">{m.title.en}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <FieldLabel>Unit Amenities</FieldLabel>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {data.facilities.map((fac) => {
                        const checked = u.facilityIds.includes(fac.id);
                        return (
                          <label
                            key={fac.id}
                            className="flex items-center gap-2 text-xs bg-white border border-[#DED6C6] px-3 py-2 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              className="accent-[#20382F]"
                              onChange={() => {
                                const next = checked
                                  ? u.facilityIds.filter((id) => id !== fac.id)
                                  : [...u.facilityIds, fac.id];
                                updateUnit(u.id, { facilityIds: next });
                              }}
                            />
                            <span className="truncate">{fac.name.en}</span>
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

export const PricingManager: React.FC<FlashProps> = ({ onFlash }) => {
  const { data, updateUnit } = useRanas();

  return (
    <div className="space-y-6">
      <SectionHintBanner title="Demo Rates Only — Never Live Quotes" tone="warning">
        These nightly USD rates are illustrative demonstration values used to preview the enquiry
        estimator on the public site. Confirmed seasonal pricing requires a verified backend or
        connected channel manager (SiteMinder, Cloudbeds, Beds24).
      </SectionHintBanner>

      <div className="bg-white border border-[#DED6C6] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#DED6C6] bg-[#F5F0E7] text-[11px] uppercase tracking-[0.12em] text-[#5C5850]">
            <tr>
              <th className="p-4">Room / Apartment</th>
              <th className="p-4">Property</th>
              <th className="p-4">Nightly Rate (USD)</th>
              <th className="p-4">Quick Adjust</th>
              <th className="p-4">Label</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DED6C6]">
            {data.units.map((u) => {
              const prop = data.properties.find((p) => p.id === u.propertyId);
              const current = u.sampleNightlyRateUSD ?? 0;
              return (
                <tr key={u.id}>
                  <td className="p-4 font-medium">{u.name.en}</td>
                  <td className="p-4 text-xs text-[#5C5850] whitespace-nowrap">{prop?.displayName}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[#5C5850] text-xs">$</span>
                      <input
                        type="number"
                        min={0}
                        aria-label={`Nightly rate for ${u.name.en}`}
                        value={u.sampleNightlyRateUSD ?? ''}
                        placeholder="—"
                        onChange={(e) => {
                          const val =
                            e.target.value === '' ? null : Math.max(0, Number(e.target.value) || 0);
                          updateUnit(u.id, { sampleNightlyRateUSD: val });
                        }}
                        className="border border-[#DED6C6] px-2.5 py-1.5 text-sm w-24 tabular-nums"
                      />
                    </div>
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          updateUnit(u.id, { sampleNightlyRateUSD: Math.max(0, current - 5) });
                          onFlash(`Adjusted ${u.name.en} rate to $${Math.max(0, current - 5)} (demo).`);
                        }}
                        className="border border-[#DED6C6] px-2.5 py-1 text-xs hover:border-[#20382F] cursor-pointer"
                      >
                        −$5
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateUnit(u.id, { sampleNightlyRateUSD: current + 5 });
                          onFlash(`Adjusted ${u.name.en} rate to $${current + 5} (demo).`);
                        }}
                        className="border border-[#DED6C6] px-2.5 py-1 text-xs hover:border-[#20382F] cursor-pointer"
                      >
                        +$5
                      </button>
                    </div>
                  </td>
                  <td className="p-4 text-xs">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={u.isSampleRate}
                        className="accent-[#20382F]"
                        onChange={(e) => updateUnit(u.id, { isSampleRate: e.target.checked })}
                      />
                      <span className="text-[#5C5850]">Mark as illustrative</span>
                    </label>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
