import React from 'react';
import { Download, Lock, ShieldAlert } from 'lucide-react';
import { useRanas } from '../../context/RanasContext';
import { PRODUCTION_READINESS_CHECKLIST } from '../../services/cmsAdapters';
import {
  BilingualInput,
  FieldLabel,
  INPUT_CLASS,
  SECONDARY_BTN,
  SectionHintBanner,
} from './AdminUI';

interface FlashProps {
  onFlash: (msg: string) => void;
}

export const SeoSettingsManager: React.FC = () => {
  const { data, updateSettings } = useRanas();

  return (
    <div className="bg-white border border-[#DED6C6] p-6 space-y-5 max-w-3xl">
      <h2 className="font-serif text-2xl">Search Engine Optimization &amp; Analytics</h2>
      <div>
        <FieldLabel>Default Browser / Google Title</FieldLabel>
        <input
          type="text"
          value={data.settings.seo.defaultTitle}
          onChange={(e) =>
            updateSettings({ seo: { ...data.settings.seo, defaultTitle: e.target.value } })
          }
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <FieldLabel>Default Meta Description</FieldLabel>
        <textarea
          rows={3}
          value={data.settings.seo.defaultDescription}
          onChange={(e) =>
            updateSettings({ seo: { ...data.settings.seo, defaultDescription: e.target.value } })
          }
          className={INPUT_CLASS}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <FieldLabel>Canonical Domain URL</FieldLabel>
          <input
            type="url"
            placeholder="https://ranasstay.example"
            value={data.settings.seo.canonicalBaseUrl}
            onChange={(e) =>
              updateSettings({ seo: { ...data.settings.seo, canonicalBaseUrl: e.target.value } })
            }
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <FieldLabel>GA4 Measurement ID</FieldLabel>
          <input
            type="text"
            placeholder="G-XXXXXXXXXX"
            value={data.settings.seo.ga4MeasurementId}
            onChange={(e) =>
              updateSettings({ seo: { ...data.settings.seo, ga4MeasurementId: e.target.value } })
            }
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <FieldLabel>GTM Container ID</FieldLabel>
          <input
            type="text"
            placeholder="GTM-XXXXXXX"
            value={data.settings.seo.gtmContainerId}
            onChange={(e) =>
              updateSettings({ seo: { ...data.settings.seo, gtmContainerId: e.target.value } })
            }
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <FieldLabel>Search Console Verification</FieldLabel>
          <input
            type="text"
            placeholder="Verification token"
            value={data.settings.seo.searchConsoleVerification}
            onChange={(e) =>
              updateSettings({
                seo: { ...data.settings.seo, searchConsoleVerification: e.target.value },
              })
            }
            className={INPUT_CLASS}
          />
        </div>
      </div>
    </div>
  );
};

export const WebsiteSettingsManager: React.FC<FlashProps> = ({ onFlash }) => {
  const { data, updateSettings } = useRanas();

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ranas-stay-cms-backup.json';
    link.click();
    URL.revokeObjectURL(url);
    onFlash('Downloaded JSON backup of all local CMS content.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white border border-[#DED6C6] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl">Brand &amp; Contact Information</h2>
          <button type="button" onClick={handleExportBackup} className={SECONDARY_BTN}>
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export JSON Backup</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <FieldLabel>Official Phone</FieldLabel>
            <input
              type="tel"
              placeholder="+977 ..."
              value={data.settings.generalContact.phone}
              onChange={(e) =>
                updateSettings({
                  generalContact: { ...data.settings.generalContact, phone: e.target.value },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <FieldLabel>Official WhatsApp</FieldLabel>
            <input
              type="tel"
              placeholder="+977 ..."
              value={data.settings.generalContact.whatsapp}
              onChange={(e) =>
                updateSettings({
                  generalContact: { ...data.settings.generalContact, whatsapp: e.target.value },
                  socialLinks: { ...data.settings.socialLinks, whatsapp: e.target.value },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <FieldLabel>Official Email</FieldLabel>
            <input
              type="email"
              placeholder="stay@example.com"
              value={data.settings.generalContact.email}
              onChange={(e) =>
                updateSettings({
                  generalContact: { ...data.settings.generalContact, email: e.target.value },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={data.settings.demoNoticeEnabled}
            onChange={(e) => updateSettings({ demoNoticeEnabled: e.target.checked })}
            className="accent-[#20382F] w-4 h-4"
          />
          <span>Display honest demonstration notice in public website footer</span>
        </label>
      </div>

      <div className="bg-white border border-[#DED6C6] p-6 space-y-5">
        <h2 className="font-serif text-2xl">Homepage Hero Copy</h2>
        <BilingualInput
          label="Hero Eyebrow"
          value={data.settings.heroLabel}
          onChange={(next) => updateSettings({ heroLabel: next })}
        />
        <BilingualInput
          label="Hero Headline — Line 1"
          value={data.settings.heroHeadingLine1}
          onChange={(next) => updateSettings({ heroHeadingLine1: next })}
        />
        <BilingualInput
          label="Hero Headline — Line 2 (Italic)"
          value={data.settings.heroHeadingLine2}
          onChange={(next) => updateSettings({ heroHeadingLine2: next })}
        />
        <BilingualInput
          label="Hero Subtitle"
          multiline
          rows={2}
          value={data.settings.heroSubheading}
          onChange={(next) => updateSettings({ heroSubheading: next })}
        />
      </div>

      <div className="bg-white border border-[#DED6C6] p-6 space-y-5">
        <h2 className="font-serif text-2xl">House Policies &amp; Privacy</h2>
        <BilingualInput
          label="Check-in & Check-out Note"
          multiline
          rows={2}
          value={data.settings.policies.checkInOutNote}
          onChange={(next) =>
            updateSettings({ policies: { ...data.settings.policies, checkInOutNote: next } })
          }
        />
        <BilingualInput
          label="Cancellation Summary"
          multiline
          rows={2}
          value={data.settings.policies.cancellationNote}
          onChange={(next) =>
            updateSettings({ policies: { ...data.settings.policies, cancellationNote: next } })
          }
        />
      </div>
    </div>
  );
};

export const RolesAndSecurityManager: React.FC = () => {
  const { data } = useRanas();

  return (
    <div className="space-y-6 max-w-4xl">
      <SectionHintBanner title="No Production Authentication Enabled" tone="warning">
        This dashboard operates strictly in unauthenticated Demo Mode so stakeholders can preview
        content editing locally. Do not treat this screen as a real login system or store real
        passwords, API secrets, or personal guest records here.
      </SectionHintBanner>

      {/* Production Adapter Checklist */}
      <div className="bg-white border border-[#DED6C6] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-[#20382F]" aria-hidden="true" />
          <h2 className="font-serif text-2xl">Production Backend Architecture Readiness</h2>
        </div>
        <div className="divide-y divide-[#DED6C6] border-t border-[#DED6C6]">
          {PRODUCTION_READINESS_CHECKLIST.map((item) => (
            <div key={item.id} className="py-4 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
              <div className="md:col-span-3">
                <p className="font-medium text-[#1C1C1C]">{item.layer}</p>
                <p className="text-[#A15E45] font-mono text-[11px] mt-0.5">{item.interfaceName}</p>
              </div>
              <div className="md:col-span-4 text-[#5C5850]">
                <span className="uppercase tracking-[0.1em] text-[10px] block mb-0.5">Demo Mode</span>
                {item.demoState}
              </div>
              <div className="md:col-span-5 text-[#20382F]">
                <span className="uppercase tracking-[0.1em] text-[10px] block mb-0.5 text-[#5C5850]">
                  Production Next Step
                </span>
                {item.productionRequirement}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Planned Roles (Placeholder Only) */}
      <div className="bg-white border border-[#DED6C6] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[#A15E45]" aria-hidden="true" />
          <h2 className="font-serif text-2xl">Planned Staff Roles (Demo Placeholders)</h2>
        </div>
        <div className="divide-y divide-[#DED6C6] border-t border-[#DED6C6]">
          {data.roles.map((r) => (
            <div key={r.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="font-medium text-sm text-[#1C1C1C]">{r.name}</p>
                <p className="text-xs text-[#5C5850]">{r.scope}</p>
              </div>
              <span className="text-[11px] uppercase tracking-[0.12em] text-[#20382F]">
                {r.role} · Placeholder
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
