import React, { useState } from 'react';
import { 
  Settings, 
  ShieldCheck, 
  Trash2, 
  Bell, 
  Lock, 
  Key, 
  CheckCircle2, 
  Save 
} from 'lucide-react';

export const SettingsPrivacyView: React.FC = () => {
  const [saveNotice, setSaveNotice] = useState('');
  const [retentionDays, setRetentionDays] = useState('30');
  const [alertEmail, setAlertEmail] = useState('security-ops@organization.com');
  const [enableWebhook, setEnableWebhook] = useState(true);
  const [autoChallengeThreshold, setAutoChallengeThreshold] = useState('65');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveNotice('Security policies and privacy configurations updated successfully.');
    setTimeout(() => setSaveNotice(''), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
              SYSTEM CONFIGURATION
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
              Zero Raw Biometrics Enforced
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">Platform Settings & Data Governance</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure incident alerting thresholds, automated challenge phrase triggers, and retention policies.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center space-x-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-xs transition"
        >
          <Save className="h-4 w-4 text-blue-400" />
          <span>Save Changes</span>
        </button>
      </div>

      {saveNotice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center space-x-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{saveNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Security & Alert Policies (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3">
            Automated Defense Thresholds
          </h3>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-700 font-medium mb-1">
                Automated Challenge-Phrase Trigger Threshold (% Impersonation Risk):
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="range"
                  min="40"
                  max="90"
                  value={autoChallengeThreshold}
                  onChange={(e) => setAutoChallengeThreshold(e.target.value)}
                  className="flex-1 accent-slate-900"
                />
                <span className="font-mono font-bold text-slate-900 w-12 text-right">{autoChallengeThreshold}%</span>
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Calls exceeding this risk level automatically prompt the speaker with an ephemeral challenge phrase.
              </span>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1">Security Operations Alert Email:</label>
              <input
                type="email"
                value={alertEmail}
                onChange={(e) => setAlertEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div className="pt-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableWebhook}
                  onChange={(e) => setEnableWebhook(e.target.checked)}
                  className="rounded border-slate-300 text-slate-900 focus:ring-0"
                />
                <span className="text-slate-800 font-medium">Dispatch Instant Webhook Alerts to SIEM / VoIP Gateway</span>
              </label>
              <span className="text-[11px] text-slate-400 block ml-5 mt-0.5">
                Sends JSON incident packets to your telephony PBX or contact center controller.
              </span>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <label className="block text-slate-700 font-medium mb-1">Audit Log Retention Window:</label>
              <select
                value={retentionDays}
                onChange={(e) => setRetentionDays(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-lg text-slate-700 font-medium text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
              >
                <option value="15">15 Days</option>
                <option value="30">30 Days (Recommended)</option>
                <option value="90">90 Days</option>
                <option value="365">1 Year (Compliance Standard)</option>
              </select>
            </div>
          </form>
        </div>

        {/* Right Column: Privacy Governance & Consent (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3 flex items-center space-x-2">
            <Lock className="h-4 w-4 text-slate-700" />
            <span>Biometric Privacy & Consent</span>
          </h3>

          <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1.5">
              <span className="font-semibold text-slate-900 block">Strict Zero-Biometrics Guarantee:</span>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                VERO is architected so that raw audio samples, PCM waveforms, and face photos never touch disk or external databases. Acoustic loss is extracted in volatile RAM and hashed immediately into 256-bit cryptographic leaves.
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1.5">
              <span className="font-semibold text-slate-900 block">Right to Erasure (DPDP / GDPR):</span>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Authorized corporate personnel can revoke voice profile hashes at any time. Revoked hashes are permanently deactivated from identity matching without exposing past logs.
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => alert('Diagnostic session cache cleared.')}
                className="w-full py-2 px-3 border border-red-200 bg-red-50/50 hover:bg-red-50 text-red-700 rounded-lg text-xs font-semibold transition flex items-center justify-center space-x-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Flush Temporary In-Memory Telemetry</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
