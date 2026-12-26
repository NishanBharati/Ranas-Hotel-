import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  BookOpen,
  Building2,
  CalendarCheck,
  Check,
  DollarSign,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  MapPin,
  MessageSquareQuote,
  RotateCcw,
  Search as SearchIcon,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useRanas } from '../context/RanasContext';
import { applySeoMeta } from '../services/seo';
import { EnquiryStatusLabel, SECONDARY_BTN } from '../components/admin/AdminUI';
import {
  PricingManager,
  PropertiesManager,
  UnitsManager,
} from '../components/admin/PropertiesUnitsManager';
import {
  ArticlesManager,
  AttractionsManager,
  FacilitiesManager,
  MediaManager,
  ReviewsManager,
} from '../components/admin/ContentManager';
import {
  EnquiriesManager,
  OTALinksManager,
  SocialLinksManager,
} from '../components/admin/EnquiriesAndChannelsManager';
import {
  RolesAndSecurityManager,
  SeoSettingsManager,
  WebsiteSettingsManager,
} from '../components/admin/SystemSettingsManager';

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'properties'
  | 'units'
  | 'pricing'
  | 'facilities'
  | 'media'
  | 'articles'
  | 'attractions'
  | 'reviews'
  | 'social'
  | 'ota'
  | 'seo'
  | 'settings'
  | 'roles';

interface NavItem {
  id: AdminTab;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_GROUPS: { group: string; items: NavItem[] }[] = [
  {
    group: 'Workspace',
    items: [
      {
        id: 'overview',
        label: 'Overview',
        description: 'Quick snapshot of properties, content, and demo enquiries.',
        icon: LayoutDashboard,
      },
      {
        id: 'enquiries',
        label: 'Booking Enquiries',
        description: 'Filter, review, export, and update statuses for locally saved guest enquiries.',
        icon: CalendarCheck,
      },
    ],
  },
  {
    group: 'Stays & Rates',
    items: [
      {
        id: 'properties',
        label: 'Properties',
        description: 'Create, edit, publish, or remove properties without touching code.',
        icon: Building2,
      },
      {
        id: 'units',
        label: 'Rooms & Apartments',
        description: 'Manage accommodation listings, photos, amenities, and guest capacities.',
        icon: BedDouble,
      },
      {
        id: 'pricing',
        label: 'Pricing',
        description: 'Adjust illustrative nightly USD demo rates used in enquiry estimates.',
        icon: DollarSign,
      },
      {
        id: 'facilities',
        label: 'Facilities',
        description: 'Create, edit, and assign amenities across your properties.',
        icon: Sparkles,
      },
    ],
  },
  {
    group: 'Content',
    items: [
      {
        id: 'media',
        label: 'Media Gallery',
        description: 'Manage property photography, captions, alt text, and video assets.',
        icon: ImageIcon,
      },
      {
        id: 'articles',
        label: 'Travel Guide',
        description: 'Write, edit, publish, or remove editorial destination guides.',
        icon: BookOpen,
      },
      {
        id: 'attractions',
        label: 'Nearby Attractions',
        description: 'Maintain nearby landmarks and approximate distance notes per property.',
        icon: MapPin,
      },
      {
        id: 'reviews',
        label: 'Guest Reviews',
        description: 'Approve, edit, hide, or add verified guest testimonials.',
        icon: MessageSquareQuote,
      },
    ],
  },
  {
    group: 'Channels',
    items: [
      {
        id: 'ota',
        label: 'OTA Booking Links',
        description: 'Configure Airbnb, Booking.com, and Agoda URLs per property or unit.',
        icon: Link2,
      },
      {
        id: 'social',
        label: 'Social Media',
        description: 'Connect official brand and property social accounts.',
        icon: Share2,
      },
    ],
  },
  {
    group: 'System',
    items: [
      {
        id: 'seo',
        label: 'SEO Settings',
        description: 'Set default search titles, meta descriptions, and analytics IDs.',
        icon: SearchIcon,
      },
      {
        id: 'settings',
        label: 'Website Settings',
        description: 'Edit homepage hero text, contact details, policies, and download JSON backups.',
        icon: Settings,
      },
      {
        id: 'roles',
        label: 'Security & Roles',
        description: 'Review demo-mode limitations and production backend adapter interfaces.',
        icon: ShieldCheck,
      },
    ],
  },
];

const ALL_TABS = NAV_GROUPS.flatMap((g) => g.items);

export const AdminPage: React.FC = () => {
  const { data, resetDemoData } = useRanas();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [notice, setNotice] = useState<string>('');
  const [confirmReset, setConfirmReset] = useState(false);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    applySeoMeta({
      title: `Demo Admin CMS | ${data.settings.brandName}`,
      description: 'Local browser demonstration content management panel for RANAS STAY.',
      robots: 'noindex, nofollow',
    });
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, [data.settings.brandName]);

  const flash = (msg: string) => {
    setNotice(msg);
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => {
      flashTimerRef.current = null;
      setNotice('');
    }, 3600);
  };

  const pendingEnquiries = data.enquiries.filter((e) => e.status === 'pending').length;
  const activeMeta = ALL_TABS.find((t) => t.id === tab) || ALL_TABS[0];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1C1C] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 xl:w-72 bg-[#152620] text-[#F5F0E7] shrink-0 flex flex-col">
        <div className="p-6 border-b border-[#F5F0E7]/15">
          <Link to="/" className="font-serif text-2xl tracking-[0.14em] block">
            RANAS STAY
          </Link>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A978] mt-1">
            Demo CMS · Local Browser Only
          </p>
        </div>

        <nav
          className="flex-1 p-3 overflow-x-auto lg:overflow-y-auto flex lg:flex-col gap-1 lg:gap-4"
          aria-label="Content management sections"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.group} className="flex lg:flex-col gap-1 shrink-0">
              <p className="hidden lg:block px-3 text-[10px] uppercase tracking-[0.18em] text-[#F5F0E7]/45 mb-1">
                {group.group}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setTab(item.id)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 text-xs tracking-[0.04em] whitespace-nowrap transition-colors cursor-pointer text-left ${
                      active
                        ? 'bg-[#20382F] text-[#F5F0E7] border border-[#B18B55]/45'
                        : 'text-[#F5F0E7]/72 hover:text-[#F5F0E7] hover:bg-[#20382F]/50 border border-transparent'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'enquiries' && pendingEnquiries > 0 && (
                      <span className="bg-[#A15E45] text-[#FAF7F2] text-[10px] px-1.5 py-0.5 tabular-nums">
                        {pendingEnquiries}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-[#F5F0E7]/15 space-y-2.5">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs text-[#F5F0E7]/85 hover:text-[#C9A978] px-2 py-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Public Website</span>
          </Link>

          {confirmReset ? (
            <div className="flex items-center gap-2 px-2 py-1">
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                  flash('All demo content has been restored to defaults.');
                }}
                className="inline-flex items-center gap-1 bg-[#A15E45] text-[#FAF7F2] px-2.5 py-1.5 text-[10px] uppercase tracking-[0.12em] cursor-pointer"
              >
                <Check className="w-3 h-3" aria-hidden="true" />
                <span>Confirm Reset</span>
              </button>
              <button
                type="button"
                aria-label="Cancel reset"
                onClick={() => setConfirmReset(false)}
                className="p-1.5 border border-[#F5F0E7]/30 text-[#F5F0E7]/75 cursor-pointer"
              >
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full flex items-center gap-2 text-xs text-[#F5F0E7]/60 hover:text-[#F5F0E7] px-2 py-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 sm:p-8 md:p-10 space-y-8">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DED6C6] pb-6">
          <div className="space-y-1.5">
            <p className="text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-[#A15E45]">
              Demo Environment · Saved Locally in Browser · No Real Login
            </p>
            <h1 className="font-serif text-3xl md:text-4xl text-[#1C1C1C]">{activeMeta.label}</h1>
            <p className="text-xs sm:text-sm text-[#5C5850] max-w-2xl">{activeMeta.description}</p>
          </div>
          {notice && (
            <div
              role="status"
              aria-live="polite"
              className="bg-[#20382F] text-[#F5F0E7] px-4 py-2.5 text-xs tracking-[0.02em] shrink-0"
            >
              {notice}
            </div>
          )}
        </header>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {[
                {
                  label: 'Properties',
                  value: data.properties.length,
                  sub: `${data.properties.filter((p) => p.published).length} published`,
                  target: 'properties' as AdminTab,
                },
                {
                  label: 'Rooms & Apartments',
                  value: data.units.length,
                  sub: `${data.units.filter((u) => u.status === 'published').length} visible`,
                  target: 'units' as AdminTab,
                },
                {
                  label: 'Demo Enquiries',
                  value: data.enquiries.length,
                  sub: `${pendingEnquiries} pending`,
                  target: 'enquiries' as AdminTab,
                },
                {
                  label: 'Guide Articles',
                  value: data.articles.length,
                  sub: `${data.articles.filter((a) => a.published).length} live`,
                  target: 'articles' as AdminTab,
                },
              ].map((stat) => (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() => setTab(stat.target)}
                  className="bg-white border border-[#DED6C6] hover:border-[#20382F] p-6 text-left transition-colors cursor-pointer group"
                >
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#5C5850]">{stat.label}</p>
                  <p className="font-serif text-4xl text-[#20382F] mt-2 tabular-nums">{stat.value}</p>
                  <p className="text-xs text-[#A15E45] mt-2 inline-flex items-center gap-1">
                    <span>{stat.sub}</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-7 bg-white border border-[#DED6C6] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-serif text-2xl">Recent Demo Enquiries</h2>
                  <button
                    type="button"
                    onClick={() => setTab('enquiries')}
                    className="text-xs uppercase tracking-[0.12em] text-[#20382F] underline cursor-pointer"
                  >
                    Manage all
                  </button>
                </div>
                <div className="divide-y divide-[#DED6C6]">
                  {data.enquiries.length === 0 ? (
                    <p className="py-6 text-sm text-[#5C5850]">
                      No demo enquiries stored yet. Submit one on the Booking page to see it here immediately.
                    </p>
                  ) : (
                    data.enquiries.slice(0, 6).map((enq) => (
                      <div
                        key={enq.id}
                        className="py-3.5 flex flex-wrap items-center justify-between gap-2 text-sm"
                      >
                        <div>
                          <span className="font-medium">{enq.guestName}</span>
                          <span className="text-[#5C5850] text-xs">
                            {' '}· {enq.propertyName}
                            {enq.unitName ? ` (${enq.unitName})` : ''}
                          </span>
                        </div>
                        <div className="text-xs text-[#5C5850] tabular-nums">
                          {enq.checkIn} → {enq.checkOut} ·{' '}
                          <span className="text-[#A15E45]">{EnquiryStatusLabel[enq.status]}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="xl:col-span-5 bg-white border border-[#DED6C6] p-6 space-y-4">
                <h2 className="font-serif text-2xl">Common Owner Tasks</h2>
                <div className="grid grid-cols-1 gap-2.5">
                  <button type="button" onClick={() => setTab('properties')} className={`${SECONDARY_BTN} justify-between w-full py-3`}>
                    <span>Add a new property without code</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => setTab('pricing')} className={`${SECONDARY_BTN} justify-between w-full py-3`}>
                    <span>Adjust demo nightly rates</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => setTab('ota')} className={`${SECONDARY_BTN} justify-between w-full py-3`}>
                    <span>Update Airbnb / Booking.com / Agoda links</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => setTab('media')} className={`${SECONDARY_BTN} justify-between w-full py-3`}>
                    <span>Replace concept photographs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => setTab('roles')} className={`${SECONDARY_BTN} justify-between w-full py-3`}>
                    <span>View production backend checklist</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-[#F5F0E7] border border-[#DED6C6] p-6 text-xs text-[#5C5850] space-y-1.5 leading-relaxed">
              <p className="font-medium uppercase tracking-[0.14em] text-[#1C1C1C]">
                Client Demonstration Notice
              </p>
              <p>
                Every change saved in this dashboard updates the live public website immediately
                using browser <code>localStorage</code>. No authentication is enforced in Demo Mode,
                and no real customer records or live reservations are processed here. Connect the
                typed <code>AuthAdapter</code>, <code>DatabaseAdapter</code>, and{' '}
                <code>MediaStorageAdapter</code> interfaces in production.
              </p>
            </div>
          </div>
        )}

        {tab === 'enquiries' && <EnquiriesManager onFlash={flash} />}
        {tab === 'properties' && <PropertiesManager onFlash={flash} />}
        {tab === 'units' && <UnitsManager onFlash={flash} />}
        {tab === 'pricing' && <PricingManager onFlash={flash} />}
        {tab === 'facilities' && <FacilitiesManager onFlash={flash} />}
        {tab === 'media' && <MediaManager onFlash={flash} />}
        {tab === 'articles' && <ArticlesManager onFlash={flash} />}
        {tab === 'attractions' && <AttractionsManager onFlash={flash} />}
        {tab === 'reviews' && <ReviewsManager onFlash={flash} />}
        {tab === 'ota' && <OTALinksManager onFlash={flash} />}
        {tab === 'social' && <SocialLinksManager onFlash={flash} />}
        {tab === 'seo' && <SeoSettingsManager />}
        {tab === 'settings' && <WebsiteSettingsManager onFlash={flash} />}
        {tab === 'roles' && <RolesAndSecurityManager />}
      </main>
    </div>
  );
};
