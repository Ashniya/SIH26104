import React from 'react';
import { useCamera } from '../services/CameraContext';
import { Video, Square } from 'lucide-react';

interface FloatingCameraPipProps {
  onReturnToMultimodal: () => void;
  currentPage: string;
}

export const FloatingCameraPip: React.FC<FloatingCameraPipProps> = ({ 
  onReturnToMultimodal, 
  currentPage 
}) => {
  const { isCameraActive, stopCamera, pipVideoRef } = useCamera();

  // If camera is NOT active, or user is already on the multimodal page, do not show PIP widget
  if (!isCameraActive || currentPage === 'multimodal') {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 w-72 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
      {/* Video Container */}
      <div 
        onClick={onReturnToMultimodal}
        className="relative aspect-video bg-slate-900 cursor-pointer group flex items-center justify-center overflow-hidden"
        title="Click to expand Multimodal Fusion workspace"
      >
        <video
          ref={pipVideoRef as any}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />

        {/* Live Indicator Pill on top-left of video */}
        <div className="absolute top-2 left-2 z-10 flex items-center space-x-1.5 px-2 py-0.5 rounded-full bg-red-600/90 text-white text-[10px] font-bold tracking-wide shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping"></span>
          <span>Live Camera Stream Active</span>
        </div>

        {/* Hover overlay hint */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-medium">
          Click to Open Multimodal
        </div>
      </div>

      {/* Control Footer */}
      <div className="p-3 bg-white flex items-center justify-between border-t border-slate-100">
        <div>
          <div className="text-xs font-semibold text-slate-800">Multimodal Feed</div>
          <div className="text-[11px] text-slate-400">Running in background</div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            stopCamera();
          }}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white shadow-xs transition"
        >
          <Square className="h-3 w-3 fill-white" />
          <span>Stop Camera</span>
        </button>
      </div>
    </div>
  );
};
