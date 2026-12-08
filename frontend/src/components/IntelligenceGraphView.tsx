import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react';
import {
  Network,
  ShieldAlert,
  Cpu,
  PhoneIncoming,
  UserX,
  Database,
  Info,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { getFraudIntelligence } from '../services/api';

interface GraphNode {
  id: string;
  label: string;
  type: 'caller' | 'synthetic_signature' | 'campaign' | 'target' | 'blockchain' | string;
  risk: 'critical' | 'high' | 'medium' | 'low' | string;
  size?: number;
}

interface GraphLink {
  source: string;
  target: string;
  relation: string;
}

interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
  stats: {
    total_attack_clusters: number;
    monitored_synthetic_signatures: number;
    blocked_financial_exfiltration_inr: string;
    zero_day_vocoder_variants: string[];
  };
}

interface EdgePath {
  id: string;
  source: string;
  target: string;
  d: string;
}

const STAGES: {
  type: GraphNode['type'];
  title: string;
  subtitle: string;
  dotColor: string;
}[] = [
  { type: 'caller', title: '1. Caller Ingress', subtitle: 'Spoofed VoIP / SIP', dotColor: 'bg-amber-500' },
  { type: 'synthetic_signature', title: '2. Cloned Voice', subtitle: 'Vocoder Signature', dotColor: 'bg-purple-500' },
  { type: 'campaign', title: '3. Attack Campaign', subtitle: 'Coordinated Pretext', dotColor: 'bg-rose-500' },
  { type: 'target', title: '4. Targeted Desk', subtitle: 'Protected Victim', dotColor: 'bg-blue-500' },
  { type: 'blockchain', title: '5. Audit Proof', subtitle: 'Sepolia Anchor', dotColor: 'bg-emerald-500' },
];

const NODE_STYLES: Record<string, string> = {
  caller: 'border-amber-200 bg-amber-50/50 text-amber-950 hover:border-amber-400',
  synthetic_signature: 'border-purple-200 bg-purple-50/50 text-purple-950 hover:border-purple-400',
  campaign: 'border-rose-200 bg-rose-50/60 text-rose-950 hover:border-rose-400',
  target: 'border-blue-200 bg-blue-50/50 text-blue-950 hover:border-blue-400',
  blockchain: 'border-emerald-200 bg-emerald-50/50 text-emerald-950 hover:border-emerald-400',
};

function getNodeIcon(type: string) {
  switch (type) {
    case 'campaign':
      return ShieldAlert;
    case 'synthetic_signature':
      return Cpu;
    case 'caller':
      return PhoneIncoming;
    case 'target':
      return UserX;
    default:
      return Database;
  }
}

function formatNodeTitle(label: string): string {
  return label
    .replace(/^Campaign:\s*/i, '')
    .replace(/^Voiceprint:\s*/i, '')
    .replace(/^VoIP SIP:\s*/i, 'SIP ')
    .replace(/^VoIP Gateway:\s*/i, 'Gateway ')
    .replace(/^Spoofed CallerID:\s*/i, 'CallerID ')
    .replace(/^On-Chain Audit Leaf\s*/i, 'Sepolia ')
    .replace(/^'|'$/g, '');
}

function getCountermeasure(node: GraphNode): string {
  switch (node.type) {
    case 'caller':
      return 'Block or rate-limit inbound SIP trunk and force dynamic challenge-phrase verification before routing.';
    case 'synthetic_signature':
      return 'Quarantine inbound calls matching this neural vocoder centroid across all corporate voice desks.';
    case 'campaign':
      return 'Enable organization-wide wire transfer & OTP freeze alerts for scripts matching this campaign.';
    case 'target':
      return 'Require dual-custody out-of-band video sign-off before releasing any funds or sensitive records.';
    default:
      return 'Immutable SHA-256 evidence leaf anchored on Ethereum Sepolia for tamper-proof forensic audit.';
  }
}

export const IntelligenceGraphView: React.FC = () => {
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('camp-1');
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [campaignFilter, setCampaignFilter] = useState<string>('all');
  const [edgePaths, setEdgePaths] = useState<EdgePath[]>([]);

  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    getFraudIntelligence()
      .then((data: GraphData) => {
        setGraphData(data);
        const firstCampaign = data.nodes?.find((n) => n.type === 'campaign') || data.nodes?.[0];
        if (firstCampaign) {
          setSelectedNodeId(firstCampaign.id);
        }
      })
      .catch(console.error);
  }, []);

  const campaigns = useMemo(
    () => (graphData?.nodes || []).filter((n) => n.type === 'campaign'),
    [graphData]
  );

  // Filter nodes & links cleanly by selected campaign (tracing connected upstream & downstream nodes)
  const { visibleNodes, visibleLinks } = useMemo(() => {
    if (!graphData) return { visibleNodes: [] as GraphNode[], visibleLinks: [] as GraphLink[] };
    if (campaignFilter === 'all') {
      return { visibleNodes: graphData.nodes, visibleLinks: graphData.links };
    }

    const connected = new Set<string>([campaignFilter]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const link of graphData.links) {
        if (connected.has(link.source) && !connected.has(link.target)) {
          connected.add(link.target);
          changed = true;
        }
        if (connected.has(link.target) && !connected.has(link.source)) {
          connected.add(link.source);
          changed = true;
        }
      }
    }

    return {
      visibleNodes: graphData.nodes.filter((n) => connected.has(n.id)),
      visibleLinks: graphData.links.filter((l) => connected.has(l.source) && connected.has(l.target)),
    };
  }, [graphData, campaignFilter]);

  const activeFocusId = hoveredNodeId || selectedNodeId;

  const connectedToFocus = useMemo(() => {
    const set = new Set<string>();
    if (!activeFocusId) return set;
    set.add(activeFocusId);
    for (const l of visibleLinks) {
      if (l.source === activeFocusId) set.add(l.target);
      if (l.target === activeFocusId) set.add(l.source);
    }
    return set;
  }, [activeFocusId, visibleLinks]);

  const selectedNode = useMemo(
    () =>
      visibleNodes.find((n) => n.id === selectedNodeId) ||
      visibleNodes[0] ||
      null,
    [visibleNodes, selectedNodeId]
  );

  const computeEdgePaths = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const paths: EdgePath[] = [];

    for (const link of visibleLinks) {
      const srcEl = container.querySelector(`[data-node-id="${link.source}"]`) as HTMLElement | null;
      const tgtEl = container.querySelector(`[data-node-id="${link.target}"]`) as HTMLElement | null;
      if (!srcEl || !tgtEl) continue;

      const s = srcEl.getBoundingClientRect();
      const t = tgtEl.getBoundingClientRect();

      const x1 = s.right - containerRect.left;
      const y1 = s.top + s.height / 2 - containerRect.top;
      const x2 = t.left - containerRect.left;
      const y2 = t.top + t.height / 2 - containerRect.top;
      const dx = Math.max(24, (x2 - x1) * 0.5);

      paths.push({
        id: `${link.source}->${link.target}`,
        source: link.source,
        target: link.target,
        d: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`,
      });
    }
    setEdgePaths(paths);
  }, [visibleLinks]);

  useLayoutEffect(() => {
    computeEdgePaths();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => computeEdgePaths());
    observer.observe(container);
    return () => observer.disconnect();
  }, [computeEdgePaths, visibleNodes]);

  const nodeMap = useMemo(() => {
    const map: Record<string, GraphNode> = {};
    (graphData?.nodes || []).forEach((n) => {
      map[n.id] = n;
    });
    return map;
  }, [graphData]);

  const selectedLinks = useMemo(() => {
    if (!selectedNode) return [];
    return visibleLinks.filter(
      (l) => l.source === selectedNode.id || l.target === selectedNode.id
    );
  }, [selectedNode, visibleLinks]);

  return (
    <div className="space-y-5">
      {/* Clean Header */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              THREAT ATTRIBUTION FLOW
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 font-mono">
              {graphData?.stats.total_attack_clusters ?? 2} Active Campaigns
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
              {graphData?.stats.blocked_financial_exfiltration_inr ?? '₹2,84,50,000'} Blocked
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">
            Voice Fraud Intelligence Graph
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Trace how spoofed VoIP callers connect to cloned voiceprints, coordinated campaigns, targeted desks, and on-chain audit proofs.
          </p>
        </div>

        {/* Simple Campaign Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs self-start lg:self-center">
          <button
            onClick={() => setCampaignFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition ${
              campaignFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Campaigns
          </button>
          {campaigns.map((camp) => (
            <button
              key={camp.id}
              onClick={() => {
                setCampaignFilter(camp.id);
                setSelectedNodeId(camp.id);
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition ${
                campaignFilter === camp.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {formatNodeTitle(camp.label)}
            </button>
          ))}
        </div>
      </div>

      {/* 5-Stage Causal Flow Graph */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <Network className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">Attack Attribution Chain</h3>
          </div>
          <span className="text-[11px] text-slate-500">
            Click or hover any node to highlight its connected path and inspect details below
          </span>
        </div>

        {/* Relative Container for 5 Columns + Dynamic SVG Bezier Lines */}
        <div
          ref={containerRef}
          className="relative bg-slate-50/70 border border-slate-200/80 rounded-2xl p-4 md:p-5 overflow-x-auto"
        >
          {/* SVG Connection Lines (Desktop) */}
          <svg
            className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            {edgePaths.map((edge) => {
              const isHighlighted =
                edge.source === activeFocusId || edge.target === activeFocusId;
              return (
                <path
                  key={edge.id}
                  d={edge.d}
                  fill="none"
                  stroke={isHighlighted ? '#2563eb' : '#cbd5e1'}
                  strokeWidth={isHighlighted ? 2.5 : 1.5}
                  strokeOpacity={isHighlighted ? 0.95 : 0.65}
                  className="transition-all duration-150"
                />
              );
            })}
          </svg>

          {/* 5 Ordered Stage Columns */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-5 gap-6 min-w-[780px] md:min-w-0">
            {STAGES.map((stage) => {
              const stageNodes = visibleNodes.filter((n) => n.type === stage.type);
              return (
                <div key={stage.type} className="space-y-3 flex flex-col">
                  <div className="pb-2 border-b border-slate-200/80">
                    <div className="flex items-center space-x-1.5">
                      <span className={`h-2 w-2 rounded-full ${stage.dotColor}`} />
                      <span className="text-[11px] font-bold text-slate-800">{stage.title}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 block pl-3.5">{stage.subtitle}</span>
                  </div>

                  <div className="space-y-3 flex-1 flex flex-col justify-center">
                    {stageNodes.map((node) => {
                      const Icon = getNodeIcon(node.type);
                      const isSelected = selectedNode?.id === node.id;
                      const isConnected = connectedToFocus.has(node.id);
                      const dimmed = Boolean(activeFocusId) && !isConnected;

                      return (
                        <button
                          key={node.id}
                          data-node-id={node.id}
                          onClick={() => setSelectedNodeId(node.id)}
                          onMouseEnter={() => setHoveredNodeId(node.id)}
                          onMouseLeave={() => setHoveredNodeId(null)}
                          className={`w-full text-left p-3 rounded-xl border transition-all duration-150 bg-white ${
                            NODE_STYLES[node.type] || 'border-slate-200 text-slate-900'
                          } ${
                            isSelected
                              ? 'ring-2 ring-blue-600 border-blue-600 shadow-sm'
                              : isConnected && hoveredNodeId
                              ? 'ring-1 ring-blue-400 border-blue-400'
                              : ''
                          } ${dimmed ? 'opacity-45' : 'opacity-100'}`}
                        >
                          <div className="flex items-center justify-between gap-1.5 mb-1">
                            <Icon className="h-3.5 w-3.5 shrink-0" />
                            <span className="text-[9px] font-mono uppercase font-bold px-1.5 py-0.5 rounded bg-white/90 border border-slate-200/70">
                              {node.risk}
                            </span>
                          </div>
                          <div className="text-xs font-bold leading-snug break-words">
                            {formatNodeTitle(node.label)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center space-x-2 text-[11px] text-slate-500">
          <Info className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span>
            Relationships represent forensic threat telemetry only—no raw audio or biometric recordings are stored.
          </span>
        </div>
      </div>

      {/* Clean Bottom Forensic Node Inspector */}
      {selectedNode && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Column 1: Selected Entity Summary (4 cols) */}
            <div className="lg:col-span-4 space-y-2">
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                  Selected Entity
                </span>
                <span className="text-[10px] font-mono text-slate-400">({selectedNode.id})</span>
              </div>
              <h4 className="text-base font-bold text-slate-900">{selectedNode.label}</h4>
              <div className="flex items-center space-x-2 pt-1">
                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-mono capitalize">
                  {selectedNode.type.replace('_', ' ')}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold uppercase ${
                    selectedNode.risk === 'critical'
                      ? 'bg-red-100 text-red-800'
                      : selectedNode.risk === 'high'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {selectedNode.risk} risk
                </span>
              </div>
            </div>

            {/* Column 2: Clickable Connected Nodes (4 cols) */}
            <div className="lg:col-span-4 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
                Connected Threat Links ({selectedLinks.length})
              </span>
              <div className="space-y-1.5">
                {selectedLinks.map((link, idx) => {
                  const otherId = link.source === selectedNode.id ? link.target : link.source;
                  const otherNode = nodeMap[otherId];
                  const direction = link.source === selectedNode.id ? '→' : '←';
                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedNodeId(otherId)}
                      className="w-full text-left p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50/50 border border-slate-200/80 hover:border-blue-300 transition flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-800 block truncate">
                          {direction} {otherNode ? formatNodeTitle(otherNode.label) : otherId}
                        </span>
                        <span className="text-[10px] text-slate-500 capitalize">
                          {link.relation.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Column 3: Recommended Countermeasure (4 cols) */}
            <div className="lg:col-span-4 bg-slate-900 text-white p-4 rounded-xl space-y-1.5">
              <div className="text-xs font-semibold text-emerald-400 flex items-center space-x-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Automated Countermeasure</span>
              </div>
              <p className="text-slate-200 text-xs leading-relaxed">
                {getCountermeasure(selectedNode)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
