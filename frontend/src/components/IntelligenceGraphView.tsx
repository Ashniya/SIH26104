import React, { useState, useEffect } from 'react';
import { 
  Network, ShieldAlert, Cpu, PhoneIncoming, UserX, Database, 
  Search, Info, Filter, ArrowUpRight, CheckCircle2 
} from 'lucide-react';
import { getFraudIntelligence } from '../services/api';

export const IntelligenceGraphView: React.FC = () => {
  const [graphData, setGraphData] = useState<any>(null);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    getFraudIntelligence().then(data => {
      setGraphData(data);
      if (data.nodes && data.nodes.length > 0) {
        setSelectedNode(data.nodes[0]);
      }
    }).catch(console.error);
  }, []);

  const getNodeColor = (type: string, risk: string) => {
    if (type === 'campaign') return 'border-rose-500 bg-rose-50 text-rose-900';
    if (type === 'synthetic_signature') return 'border-purple-500 bg-purple-50 text-purple-900';
    if (type === 'caller') return 'border-amber-500 bg-amber-50 text-amber-900';
    if (type === 'target') return 'border-blue-500 bg-blue-50 text-blue-900';
    return 'border-emerald-500 bg-emerald-50 text-emerald-900';
  };

  const getNodeIcon = (type: string) => {
    if (type === 'campaign') return ShieldAlert;
    if (type === 'synthetic_signature') return Cpu;
    if (type === 'caller') return PhoneIncoming;
    if (type === 'target') return UserX;
    return Database;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Advanced Intelligence Feature #5
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200">
                Graph Relational Forensics
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Voice Fraud Intelligence & Attack Campaign Graph
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Correlates recurring synthetic voice fingerprints, spoofed VoIP trunks, and coordinated corporate impersonation campaigns.
            </p>
          </div>

          {/* Quick Metrics */}
          {graphData && (
            <div className="flex items-center space-x-3 text-xs">
              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-center">
                <div className="text-slate-500 text-[10px] uppercase font-bold">Blocked Exfiltration</div>
                <div className="text-sm font-bold text-slate-900 font-mono mt-0.5">
                  {graphData.stats.blocked_financial_exfiltration_inr}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-center">
                <div className="text-slate-500 text-[10px] uppercase font-bold">Active Clusters</div>
                <div className="text-sm font-bold text-rose-600 font-mono mt-0.5">
                  {graphData.stats.total_attack_clusters} Campaigns
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Visual Graph Display (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
              <Network className="h-4 w-4 text-slate-700" />
              <span>Relational Threat Topology</span>
            </h3>

            {/* Filter buttons */}
            <div className="flex items-center space-x-1.5 text-xs">
              <span className="text-slate-400">Filter:</span>
              {['all', 'campaign', 'synthetic_signature', 'caller', 'target'].map((t) => (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium capitalize transition ${
                    filterType === t 
                      ? 'bg-slate-900 text-white' 
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  {t === 'all' ? 'All Nodes' : t.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Graph Visualization Container */}
          <div className="relative min-h-[420px] bg-slate-50/70 border border-slate-200 rounded-xl p-6 overflow-hidden flex flex-col justify-between">
            {/* Legend */}
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 border-b border-slate-200/60 pb-3">
              <span className="flex items-center space-x-1">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500"></span>
                <span>Attack Campaign</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="h-2.5 w-2.5 rounded-full bg-purple-500"></span>
                <span>Synthetic Voiceprint</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span>
                <span>Spoofed VoIP Caller</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500"></span>
                <span>Targeted Organization</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                <span>On-Chain Audit Leaf</span>
              </span>
            </div>

            {/* Visual Node Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 my-4">
              {graphData && graphData.nodes
                .filter((n: any) => filterType === 'all' || n.type === filterType)
                .map((node: any) => {
                  const Icon = getNodeIcon(node.type);
                  const isSelected = selectedNode?.id === node.id;
                  return (
                    <button
                      key={node.id}
                      onClick={() => setSelectedNode(node)}
                      className={`p-3 rounded-lg border text-left transition relative ${getNodeColor(node.type, node.risk)} ${
                        isSelected ? 'ring-2 ring-slate-900 shadow-md' : 'hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <Icon className="h-4 w-4" />
                        <span className="text-[10px] font-mono uppercase font-bold px-1.5 py-0.5 rounded bg-white/70">
                          {node.risk}
                        </span>
                      </div>
                      <div className="text-xs font-bold truncate">{node.label}</div>
                      <div className="text-[10px] font-mono text-slate-500 mt-1">ID: {node.id}</div>
                    </button>
                  );
                })}
            </div>

            {/* Informational Footer */}
            <div className="flex items-center space-x-2 text-[11px] text-slate-500 border-t border-slate-200/60 pt-3">
              <Info className="h-3.5 w-3.5 text-slate-400" />
              <span>
                Relationships are forensic threat signals, not definitive personal labels. Protected by privacy controls.
              </span>
            </div>
          </div>
        </div>

        {/* Right: Selected Node Forensic Inspector (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-2">
              <ShieldAlert className="h-4 w-4 text-slate-700" />
              <span>Forensic Node Inspector</span>
            </h3>
            {selectedNode && (
              <span className="text-[11px] font-mono text-slate-400">{selectedNode.id}</span>
            )}
          </div>

          {selectedNode ? (
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-lg border bg-slate-50 border-slate-200 space-y-1">
                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Node Title & Entity
                </div>
                <div className="text-sm font-bold text-slate-900">{selectedNode.label}</div>
                <div className="text-xs text-slate-600 font-mono mt-1">Type: {selectedNode.type}</div>
              </div>

              {/* Linked relations in the graph */}
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">
                  Connected Threat Links:
                </span>
                <div className="space-y-1.5">
                  {graphData && graphData.links
                    .filter((l: any) => l.source === selectedNode.id || l.target === selectedNode.id)
                    .map((link: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-2 rounded bg-slate-50 border border-slate-200 flex items-center justify-between text-[11px]"
                      >
                        <span className="font-mono text-slate-700">
                          {link.source === selectedNode.id ? link.target : link.source}
                        </span>
                        <span className="text-slate-500 font-medium">{link.relation.replace('_', ' ')}</span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Defensive recommendations */}
              <div className="bg-slate-900 text-white p-3.5 rounded-xl space-y-1">
                <div className="text-[11px] font-semibold text-emerald-400 flex items-center space-x-1">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Automated Firewall Countermeasure:</span>
                </div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Inbound SIP calls matching this vocoder acoustic centroid are pre-routed through ephemeral challenge-phrase verification before connecting to corporate desks.
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-10 text-slate-400 text-xs">
              Select any graph node to inspect related attack links and forensic details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
