import React, { useState, useEffect } from 'react';
import { 
  Globe, CheckCircle2, Cpu, ShieldCheck, Activity, Radio, BarChart3, HelpCircle 
} from 'lucide-react';
import { getMultilingualBenchmark } from '../services/api';

export const MultilingualBenchmarkView: React.FC = () => {
  const [benchmarkData, setBenchmarkData] = useState<any>(null);
  const [selectedLang, setSelectedLang] = useState<any>(null);

  useEffect(() => {
    getMultilingualBenchmark().then(data => {
      setBenchmarkData(data);
      if (data.languages && data.languages.length > 0) {
        setSelectedLang(data.languages[0]);
      }
    }).catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Strategic Differentiator Feature #3
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                6 Indian Languages Evaluated
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
                EER &lt; 2.0%
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Indian Multilingual Robustness & Telephony Codec Benchmark
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Empirical resilience benchmark across Indian regional accents, low-bitrate cell phone compression (AMR-WB / G.711), and zero-day neural TTS engines.
            </p>
          </div>

          {benchmarkData && (
            <div className="flex items-center space-x-3 text-xs">
              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-center">
                <div className="text-slate-500 text-[10px] uppercase font-bold">Mean EER</div>
                <div className="text-sm font-bold text-emerald-600 font-mono mt-0.5">
                  {benchmarkData.overall.mean_eer_percent}%
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-center">
                <div className="text-slate-500 text-[10px] uppercase font-bold">Avg F1-Score</div>
                <div className="text-sm font-bold text-slate-900 font-mono mt-0.5">
                  {benchmarkData.overall.mean_f1_score}%
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-center">
                <div className="text-slate-500 text-[10px] uppercase font-bold">Inference P99</div>
                <div className="text-sm font-bold text-slate-900 font-mono mt-0.5">
                  {benchmarkData.overall.mean_latency_ms}ms
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Language Selection Grid */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {benchmarkData && benchmarkData.languages.map((lang: any) => {
          const isSelected = selectedLang?.code === lang.code;
          return (
            <button
              key={lang.code}
              onClick={() => setSelectedLang(lang)}
              className={`p-3 rounded-xl border text-left transition ${
                isSelected 
                  ? 'border-slate-900 bg-slate-900 text-white shadow-sm ring-1 ring-slate-900' 
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-900'
              }`}
            >
              <div className="text-[11px] font-mono opacity-60 uppercase">{lang.code}</div>
              <div className="text-sm font-bold mt-0.5">{lang.language}</div>
              <div className="text-xs font-serif opacity-80 mt-0.5">{lang.native_script}</div>
              <div className="mt-2 text-[11px] font-mono font-medium">
                EER: <strong>{lang.eer_percent}%</strong>
              </div>
            </button>
          );
        })}
      </div>

      {/* Detailed Metrics Panel */}
      {selectedLang && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Language Detail Metrics (6 cols) */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {selectedLang.language} ({selectedLang.native_script}) Performance Profile
                </h3>
                <p className="text-xs text-slate-500">
                  Evaluated on native speech corpora & synthetic voice clones
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                P99: {selectedLang.p99_latency_ms}ms
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="text-[10px] text-slate-500 font-bold uppercase">Accuracy</div>
                <div className="text-base font-bold font-mono text-slate-900 mt-0.5">
                  {selectedLang.accuracy}%
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="text-[10px] text-slate-500 font-bold uppercase">EER</div>
                <div className="text-base font-bold font-mono text-emerald-600 mt-0.5">
                  {selectedLang.eer_percent}%
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="text-[10px] text-slate-500 font-bold uppercase">Precision</div>
                <div className="text-base font-bold font-mono text-slate-900 mt-0.5">
                  {selectedLang.precision}%
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="text-[10px] text-slate-500 font-bold uppercase">Recall</div>
                <div className="text-base font-bold font-mono text-slate-900 mt-0.5">
                  {selectedLang.recall}%
                </div>
              </div>
            </div>

            {/* Codec Resilience Matrix */}
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Telephony Codec Degradation Matrix
              </h4>
              <div className="space-y-2 text-xs">
                {Object.entries(selectedLang.codec_robustness).map(([codec, vals]: any) => (
                  <div key={codec} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-mono font-bold text-slate-800 uppercase">
                        {codec.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[11px] text-slate-500 ml-2">
                        {codec.includes('amr') ? 'Mobile 3G/VoLTE' : codec.includes('g711') ? 'Landline Telephony' : codec.includes('opus') ? 'VoIP Streaming' : 'Uncompressed'}
                      </span>
                    </div>
                    <div className="font-mono text-right">
                      <span className="text-slate-500 mr-2">EER: <strong className="text-slate-900">{vals.eer}%</strong></span>
                      <span className="text-emerald-700 font-semibold">F1: {vals.f1}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Evaluated Zero-Day TTS Generators (6 cols) */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
              <Cpu className="h-4 w-4 text-slate-700" />
              <span>Tested Synthesis Engines & Zero-Day Generalization</span>
            </h3>

            <p className="text-xs text-slate-500">
              VaniTrust AI models are trained on generalized acoustic phase & spectral envelope fundamentals, allowing them to detect novel clone engines unseen during training.
            </p>

            <div className="space-y-2 text-xs">
              {benchmarkData && benchmarkData.overall.zero_day_tts_engines_tested.map((engine: string, i: number) => (
                <div
                  key={i}
                  className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 flex items-center justify-between"
                >
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="font-medium text-slate-800">{engine}</span>
                  </div>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    BENCHMARKED
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-slate-900 text-white p-4 rounded-xl text-xs space-y-1">
              <span className="font-semibold text-emerald-400 block">Total Corpus Hours:</span>
              <p className="text-slate-300 leading-relaxed">
                Benchmark validated over {benchmarkData?.overall.evaluated_audio_hours} hours of conversational Indian English and regional vernacular telephony recordings.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
