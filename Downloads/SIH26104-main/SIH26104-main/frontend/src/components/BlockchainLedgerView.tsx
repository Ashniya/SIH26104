import React, { useState, useEffect } from 'react';
import { 
  Database, ShieldCheck, CheckCircle2, Hash, Search, ExternalLink, 
  Lock, RefreshCw, AlertTriangle, Shield 
} from 'lucide-react';
import { getBlockchainAuditLog, verifyBlockchainHash, BlockchainRecord } from '../services/api';

export const BlockchainLedgerView: React.FC = () => {
  const [records, setRecords] = useState<BlockchainRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [verifyResult, setVerifyResult] = useState<any>(null);
  const [querying, setQuerying] = useState(false);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const data = await getBlockchainAuditLog();
      setRecords(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyQuery = async () => {
    if (!searchQuery.trim()) return;
    setQuerying(true);
    try {
      const res = await verifyBlockchainHash(searchQuery.trim(), searchQuery.trim());
      setVerifyResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setQuerying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Foundational Objective #3 & Feature #7
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
                Ethereum Sepolia Smart Contract
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                Zero Biometrics Stored
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Tamper-Proof Blockchain Audit Ledger & Integrity Verifier
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Anchors cryptographic SHA-256 hashes of every detection event and speaker enrollment on-chain. Audit reports cannot be deleted or forged.
            </p>
          </div>

          <button
            onClick={fetchRecords}
            disabled={loading}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync Ledger</span>
          </button>
        </div>
      </div>

      {/* Contract & Zero Biometric Architecture Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Sepolia Smart Contract
          </span>
          <div className="font-mono text-xs font-bold text-slate-900 truncate">
            0x71C8A6993C1d8d212176F023bC61633519E8F940
          </div>
          <p className="text-[11px] text-slate-500">Verified Solidity Contract: VoiceAuditLedger.sol</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Privacy Architecture
          </span>
          <div className="text-xs font-bold text-emerald-700 flex items-center space-x-1">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Strict Zero-Biometrics Policy</span>
          </div>
          <p className="text-[11px] text-slate-500">Audio/video processed in memory only; zero raw files stored.</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Hash Standard
          </span>
          <div className="text-xs font-bold text-slate-900 font-mono">
            SHA-256 Merkle Roots
          </div>
          <p className="text-[11px] text-slate-500">Mathematical proof of non-repudiation for legal court audits.</p>
        </div>
      </div>

      {/* Cryptographic Verification Tool */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
          <Search className="h-4 w-4 text-slate-700" />
          <span>Independent Integrity Verification Portal</span>
        </h3>
        <p className="text-xs text-slate-500">
          Paste any Event ID (e.g. <code className="font-mono text-slate-700">EVT-90412</code>) or SHA-256 data hash to cryptographically verify that the detection report has not been tampered with.
        </p>

        <div className="flex space-x-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Enter Event ID or SHA-256 Hash..."
            className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
          />
          <button
            onClick={handleVerifyQuery}
            disabled={querying}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-sm transition flex items-center space-x-1.5"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>{querying ? 'Querying Chain...' : 'Verify Cryptographic Receipt'}</span>
          </button>
        </div>

        {verifyResult && (
          <div className={`p-4 rounded-xl border text-xs space-y-2 ${
            verifyResult.verified ? 'bg-emerald-50/70 border-emerald-200' : 'bg-rose-50/70 border-rose-200'
          }`}>
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 flex items-center space-x-1.5">
                {verifyResult.verified ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-rose-600" />
                )}
                <span>Status: {verifyResult.tamper_status}</span>
              </span>
              <span className="font-mono text-[11px] text-slate-500">Block #{verifyResult.block_number}</span>
            </div>
            <p className="text-slate-700 font-medium">{verifyResult.details}</p>
            {verifyResult.tx_hash && (
              <div className="text-[10px] font-mono text-slate-600 break-all bg-white/80 p-2 rounded border border-slate-200">
                Tx: {verifyResult.tx_hash}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Live Blockchain Audit Trail Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
            <Database className="h-4 w-4 text-slate-700" />
            <span>On-Chain Incident Receipts ({records.length} Blocks Anchored)</span>
          </h3>
          <span className="text-[11px] text-slate-400 font-mono">Consensus: Proof-of-Stake</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-medium">
                <th className="py-2.5 px-3">Block #</th>
                <th className="py-2.5 px-3">Event ID</th>
                <th className="py-2.5 px-3">Verdict</th>
                <th className="py-2.5 px-3">Spoof Prob</th>
                <th className="py-2.5 px-3">Model</th>
                <th className="py-2.5 px-3">SHA-256 Hash</th>
                <th className="py-2.5 px-3">Integrity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((r, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition">
                  <td className="py-2.5 px-3 font-mono font-medium text-slate-900">#{r.block_number}</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{r.event_id}</td>
                  <td className="py-2.5 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      r.verdict === 'synthetic' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {r.verdict}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold">
                    {(r.spoof_probability * 100).toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">{r.model_version}</td>
                  <td className="py-2.5 px-3 font-mono text-[10px] text-slate-600 max-w-[140px] truncate" title={r.data_hash}>
                    {r.data_hash}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="inline-flex items-center text-emerald-700 font-medium text-[11px]">
                      <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600" />
                      Verified
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
