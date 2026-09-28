import React from 'react';
import { Wind, Zap } from 'lucide-react';

interface TouchControlsProps {
  onMoveDir: (dx: number, dy: number) => void;
  onShoot: () => void;
  onHiggledySkill: () => void;
  onDash: () => void;
  onResonance?: () => void;
  showResonanceButton?: boolean;
  higgledyReady: boolean;
  dashReady: boolean;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onMoveDir,
  onShoot,
  onHiggledySkill,
  onDash,
  onResonance,
  showResonanceButton = false,
  higgledyReady,
  dashReady,
}) => {
  return (
    <div className="md:hidden absolute inset-x-0 bottom-3 px-4 flex justify-between items-end pointer-events-none z-20">
      {/* Direction Pad (Left) */}
      <div className="pointer-events-auto grid grid-cols-3 gap-1 bg-slate-950/60 backdrop-blur-md p-2 rounded-2xl border border-white/10 shadow-xl touch-none">
        <div />
        <button
          onTouchStart={() => onMoveDir(0, -1)}
          onClick={() => onMoveDir(0, -1)}
          className="w-11 h-11 rounded-xl bg-slate-800/80 active:bg-amber-500 text-amber-200 font-bold flex items-center justify-center text-lg active:scale-95"
        >
          ▲
        </button>
        <div />

        <button
          onTouchStart={() => onMoveDir(-1, 0)}
          onClick={() => onMoveDir(-1, 0)}
          className="w-11 h-11 rounded-xl bg-slate-800/80 active:bg-amber-500 text-amber-200 font-bold flex items-center justify-center text-lg active:scale-95"
        >
          ◀
        </button>
        <div className="w-11 h-11 flex items-center justify-center text-[10px] text-slate-500 font-serif">
          風
        </div>
        <button
          onTouchStart={() => onMoveDir(1, 0)}
          onClick={() => onMoveDir(1, 0)}
          className="w-11 h-11 rounded-xl bg-slate-800/80 active:bg-amber-500 text-amber-200 font-bold flex items-center justify-center text-lg active:scale-95"
        >
          ▶
        </button>

        <div />
        <button
          onTouchStart={() => onMoveDir(0, 1)}
          onClick={() => onMoveDir(0, 1)}
          className="w-11 h-11 rounded-xl bg-slate-800/80 active:bg-amber-500 text-amber-200 font-bold flex items-center justify-center text-lg active:scale-95"
        >
          ▼
        </button>
        <div />
      </div>

      {/* Action Buttons (Right) */}
      <div className="pointer-events-auto flex flex-col gap-2 items-end">
        {/* Top row of secondary actions */}
        <div className="flex gap-2">
          {showResonanceButton && onResonance && (
            <button
              onClick={onResonance}
              className="w-12 h-12 rounded-full bg-amber-600/90 active:bg-amber-400 text-slate-950 font-bold flex flex-col items-center justify-center text-[10px] shadow-lg border border-amber-300 active:scale-95"
            >
              <Zap className="w-4 h-4" />
              <span>共鳴</span>
            </button>
          )}

          <button
            onClick={onDash}
            disabled={!dashReady}
            className={`w-12 h-12 rounded-full flex flex-col items-center justify-center text-[10px] shadow-lg border active:scale-95 ${
              dashReady
                ? 'bg-sky-600/90 text-white border-sky-300'
                : 'bg-slate-800/70 text-slate-500 border-slate-700'
            }`}
          >
            <Wind className="w-4 h-4" />
            <span>滑翔</span>
          </button>

          <button
            onClick={onHiggledySkill}
            disabled={!higgledyReady}
            className={`w-12 h-12 rounded-full flex flex-col items-center justify-center text-[10px] shadow-lg border active:scale-95 ${
              higgledyReady
                ? 'bg-emerald-600/90 text-white border-emerald-300'
                : 'bg-slate-800/70 text-slate-500 border-slate-700'
            }`}
          >
            <span className="text-sm">🍃</span>
            <span>呼喵</span>
          </button>
        </div>

        {/* Primary Shoot Button */}
        <button
          onClick={onShoot}
          className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 text-slate-950 font-bold flex flex-col items-center justify-center shadow-[0_0_20px_rgba(251,191,36,0.5)] border-2 border-white active:scale-95 text-xs"
        >
          <span className="text-base">✦</span>
          <span>魔法</span>
        </button>
      </div>
    </div>
  );
};
