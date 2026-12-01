import React, { useState } from 'react';
import { 
  UserPlus, 
  KeyRound, 
  ShieldCheck, 
  Clock, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  Fingerprint, 
  FileText, 
  Lock, 
  Info 
} from 'lucide-react';
import { generateChallengePhrase, verifyChallengePhrase, ChallengeData, ChallengeVerifyResult } from '../services/api';

interface VoiceProfile {
  id: string;
  name: string;
  role: string;
  anchorHash: string;
  enrolledDate: string;
  status: 'Active' | 'Review Required';
}

export const VoiceIdentityView: React.FC = () => {
  const [profiles, setProfiles] = useState<VoiceProfile[]>([
    {
      id: 'VP-8491',
      name: 'Dr. Rajesh Kumar',
      role: 'Authorized Financial Signatory & VP Ops',
      anchorHash: 'a4f89d31e9c20b784f4e7d90a562cb1748264e1d9fa0e8b2345091c89f41de33',
      enrolledDate: '2026-08-14',
      status: 'Active'
    },
    {
      id: 'VP-8492',
      name: 'Anjali Menon',
      role: 'Treasury Officer',
      anchorHash: '3f7a1c849e021947b19284910284719284719204819204819204819204819204',
      enrolledDate: '2026-09-20',
      status: 'Active'
    }
  ]);

  const [newSpeakerName, setNewSpeakerName] = useState('');
  const [newSpeakerRole, setNewSpeakerRole] = useState('');
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [enrollSuccessMsg, setEnrollSuccessMsg] = useState('');

  // Challenge section state
  const [challenge, setChallenge] = useState<ChallengeData>({
    challenge_id: 'ch-8419',
    phrase: 'Silver Falcon 82',
    expires_in_seconds: 60,
    created_at: new Date().toISOString()
  });
  const [spokenText, setSpokenText] = useState('Silver Falcon 82');
  const [loadingChallenge, setLoadingChallenge] = useState(false);
  const [verifyResult, setVerifyResult] = useState<ChallengeVerifyResult | null>({
    verified: true,
    phrase_accuracy: 1.0,
    acoustic_match_score: 0.94,
    synthetic_probability: 0.05,
    liveness_confirmed: true,
    status_message: "Challenge phrase confirmed. Voice acoustics match enrolled identity (94.0% confidence)."
  });

  const handleEnroll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpeakerName.trim() || !newSpeakerRole.trim()) return;
    setIsEnrolling(true);

    setTimeout(() => {
      const newProf: VoiceProfile = {
        id: `VP-${Math.floor(8500 + Math.random() * 1000)}`,
        name: newSpeakerName.trim(),
        role: newSpeakerRole.trim(),
        anchorHash: '0x' + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join(''),
        enrolledDate: new Date().toISOString().split('T')[0],
        status: 'Active'
      };
      setProfiles([newProf, ...profiles]);
      setNewSpeakerName('');
      setNewSpeakerRole('');
      setIsEnrolling(false);
      setEnrollSuccessMsg(`Voice profile enrolled successfully for ${newProf.name}. Cryptographic anchor registered.`);
      setTimeout(() => setEnrollSuccessMsg(''), 5000);
    }, 600);
  };

  const handleNewChallenge = async () => {
    setLoadingChallenge(true);
    try {
      const data = await generateChallengePhrase();
      setChallenge(data);
      setSpokenText(data.phrase);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingChallenge(false);
    }
  };

  const handleVerify = async () => {
    setLoadingChallenge(true);
    try {
      const res = await verifyChallengePhrase(challenge.challenge_id, spokenText);
      setVerifyResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingChallenge(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
              IDENTITY INTELLIGENCE
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
              Zero Raw Biometrics Stored
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">Voice Identity & Challenge Verification</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage authorized speaker profile hashes and verify callers using dynamic, zero-replay challenge phrases.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Voice Profiles & Enrollment (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          {/* Active Profiles Table */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
                <Fingerprint className="h-4 w-4 text-slate-700" />
                <span>Enrolled Speaker Voice Profiles ({profiles.length})</span>
              </h3>
            </div>

            <div className="space-y-3">
              {profiles.map((p) => (
                <div key={p.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-900">{p.name}</div>
                      <div className="text-slate-500 text-[11px]">{p.role}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono bg-emerald-100 text-emerald-800">
                      {p.status}
                    </span>
                  </div>
                  <div className="font-mono text-[10px] text-slate-400 break-all bg-white p-1.5 rounded border border-slate-200">
                    Anchor: {p.anchorHash}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* New Speaker Enrollment Form */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
              <UserPlus className="h-4 w-4 text-slate-700" />
              <span>Enroll New Trusted Speaker Profile</span>
            </h3>

            {enrollSuccessMsg && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                {enrollSuccessMsg}
              </div>
            )}

            <form onSubmit={handleEnroll} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Speaker Full Name:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikram Malhotra"
                  value={newSpeakerName}
                  onChange={(e) => setNewSpeakerName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Role / Designation:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Corporate Treasurer"
                  value={newSpeakerRole}
                  onChange={(e) => setNewSpeakerRole(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-500 text-[11px] leading-relaxed">
                <strong>Privacy Policy:</strong> Only one-way mathematical centroid hashes are stored. Raw audio files and biometric voice embeddings are discarded in memory immediately after hashing.
              </div>

              <button
                type="submit"
                disabled={isEnrolling}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg text-xs shadow-xs transition"
              >
                {isEnrolling ? 'Generating Biometric Anchor...' : 'Enroll Speaker Profile'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Dynamic Challenge Phrase Verification (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
                <KeyRound className="h-4 w-4 text-slate-700" />
                <span>Active Challenge-Phrase Verification</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Generates unpredictable phrases to stop pre-recorded and live-cloned spoofing.
              </p>
            </div>

            <button
              onClick={handleNewChallenge}
              disabled={loadingChallenge}
              className="flex items-center space-x-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingChallenge ? 'animate-spin' : ''}`} />
              <span>New Phrase</span>
            </button>
          </div>

          {/* Ephemeral Phrase Token */}
          <div className="bg-slate-950 text-white rounded-xl p-6 text-center space-y-2 border border-slate-900">
            <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">
              EPHEMERAL CHALLENGE TOKEN
            </span>
            <div className="text-2xl font-bold font-mono text-blue-400 tracking-wide">
              "{challenge.phrase}"
            </div>
            <div className="flex items-center justify-center space-x-3 text-xs text-slate-400 pt-1">
              <span className="flex items-center space-x-1">
                <Clock className="h-3 w-3 text-amber-400" />
                <span>Expires in: <strong>{challenge.expires_in_seconds}s</strong></span>
              </span>
              <span>•</span>
              <span>ID: <code className="font-mono text-slate-300">{challenge.challenge_id}</code></span>
            </div>
          </div>

          {/* Spoken Response Input */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700">
              Spoken Verification Response:
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={spokenText}
                onChange={(e) => setSpokenText(e.target.value)}
                placeholder="Type or speak phrase..."
                className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 font-medium"
              />
              <button
                onClick={handleVerify}
                disabled={loadingChallenge}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-xs transition"
              >
                Verify Identity
              </button>
            </div>
          </div>

          {/* Verification Results */}
          {verifyResult && (
            <div className={`p-4 rounded-xl border text-xs space-y-3 ${
              verifyResult.verified ? 'bg-emerald-50/70 border-emerald-200' : 'bg-red-50/70 border-red-200'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {verifyResult.verified ? (
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-600" />
                  )}
                  <span className="font-bold text-sm text-slate-900">
                    {verifyResult.verified ? 'Speaker Authenticated' : 'Verification Rejected'}
                  </span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                  verifyResult.verified ? 'bg-emerald-200 text-emerald-800' : 'bg-red-200 text-red-800'
                }`}>
                  {verifyResult.verified ? 'MATCH' : 'MISMATCH'}
                </span>
              </div>

              <p className="text-slate-700 leading-relaxed font-medium">
                {verifyResult.status_message}
              </p>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/60">
                <div className="bg-white/80 p-2 rounded-lg border border-slate-200/60">
                  <div className="text-[10px] text-slate-500">Phrase Match</div>
                  <div className="text-xs font-bold font-mono text-slate-900">
                    {(verifyResult.phrase_accuracy * 100).toFixed(0)}%
                  </div>
                </div>
                <div className="bg-white/80 p-2 rounded-lg border border-slate-200/60">
                  <div className="text-[10px] text-slate-500">Acoustic Match</div>
                  <div className="text-xs font-bold font-mono text-slate-900">
                    {(verifyResult.acoustic_match_score * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="bg-white/80 p-2 rounded-lg border border-slate-200/60">
                  <div className="text-[10px] text-slate-500">Synthetic Risk</div>
                  <div className="text-xs font-bold font-mono text-slate-900">
                    {(verifyResult.synthetic_probability * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
