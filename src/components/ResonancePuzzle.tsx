import React, { useState } from 'react';
import { sound } from '../audio/soundEngine';
import { Sparkles, Cog, Music, ShieldAlert } from 'lucide-react';

interface ResonancePuzzleProps {
  onSuccess: () => void;
  onClose: () => void;
}

export const ResonancePuzzle: React.FC<ResonancePuzzleProps> = ({ onSuccess, onClose }) => {
  // 3 gears with target angles (0, 90, 180, 270)
  const [gears, setGears] = useState([
    { id: 1, name: '太陽之輪 (現實懷錶)', angle: 90, target: 0, color: '#f59e0b' },
    { id: 2, name: '星辰之輪 (記憶音盒)', angle: 180, target: 0, color: '#38bdf8' },
    { id: 3, name: '月影之輪 (異界心鍵)', angle: 270, target: 0, color: '#a855f7' },
  ]);

  const [isSolved, setIsSolved] = useState(false);

  const rotateGear = (index: number) => {
    if (isSolved) return;
    sound.playGearClick();
    const updated = [...gears];
    updated[index].angle = (updated[index].angle + 90) % 360;
    setGears(updated);

    // Check if all aligned to target 0
    if (updated.every((g) => g.angle === g.target)) {
      setIsSolved(true);
      sound.playPuzzleSuccess();
      setTimeout(() => {
        onSuccess();
      }, 1200);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-fadeIn">
      <div className="relative w-full max-w-lg bg-gradient-to-b from-amber-950/90 via-slate-900/95 to-slate-950 border-2 border-amber-400/60 rounded-2xl p-6 shadow-2xl text-amber-50">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-amber-500/20">
          <div className="flex items-center gap-2">
            <Cog className="w-5 h-5 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
            <h3 className="font-serif text-lg font-bold text-amber-200 tracking-wide">
              雙界共鳴・八音盒解鎖調頻
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-xs px-2.5 py-1 rounded bg-amber-950/80 hover:bg-amber-900 border border-amber-500/30 text-amber-300 transition-colors"
          >
            返回戰鬥
          </button>
        </div>

        {/* Story Clue */}
        <p className="mt-3 text-xs leading-relaxed text-amber-200/80 bg-amber-950/40 p-3 rounded-xl border border-amber-500/20">
          ✦ 露露提示：「齒輪魔像的黑發條吸收了星風國的時間回音！轉動三個齒輪，使指針全部歸正（向上朝北 0°），讓現實的八音盒旋律與異界的心靈同頻！」
        </p>

        {/* Puzzle Gears Interactive */}
        <div className="my-6 grid grid-cols-3 gap-4 text-center">
          {gears.map((gear, idx) => {
            const isAligned = gear.angle === gear.target;
            return (
              <div
                key={gear.id}
                onClick={() => rotateGear(idx)}
                className={`group cursor-pointer flex flex-col items-center p-3 rounded-xl border transition-all duration-300 ${
                  isAligned
                    ? 'border-emerald-400/70 bg-emerald-950/30 shadow-lg shadow-emerald-900/20'
                    : 'border-amber-500/30 bg-slate-900/60 hover:border-amber-400 hover:bg-amber-950/30'
                }`}
              >
                <span className="text-[11px] font-medium text-amber-200 mb-2 truncate w-full">
                  {gear.name.split(' ')[0]}
                </span>
                
                {/* Visual Gear */}
                <div className="relative w-20 h-20 flex items-center justify-center">
                  <div
                    className="w-16 h-16 rounded-full border-4 border-dashed transition-transform duration-300 flex items-center justify-center"
                    style={{
                      transform: `rotate(${gear.angle}deg)`,
                      borderColor: gear.color,
                      backgroundColor: `${gear.color}15`,
                    }}
                  >
                    {/* Gear pointer */}
                    <div
                      className="absolute top-1 w-2 h-4 rounded-full"
                      style={{ backgroundColor: gear.color }}
                    />
                    <Music className="w-5 h-5 text-amber-100" />
                  </div>
                  {isAligned && (
                    <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-emerald-400 animate-bounce" />
                  )}
                </div>

                <span className={`text-[11px] mt-2 font-mono ${isAligned ? 'text-emerald-400 font-bold' : 'text-amber-400/70'}`}>
                  {gear.angle}° {isAligned ? '✓ 同步' : '⟳ 點擊旋轉'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Status Message */}
        <div className="flex items-center justify-center gap-2 py-2">
          {isSolved ? (
            <div className="flex items-center gap-2 text-emerald-300 font-semibold animate-pulse text-sm">
              <Sparkles className="w-4 h-4" />
              共鳴成功！黑發條裝甲已崩解，魔像核心暴露！
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-amber-300/70">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              點擊齒輪使其轉至頂端 (0°) 即可破除魔像無敵護盾
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
