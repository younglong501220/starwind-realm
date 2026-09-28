import React from 'react';
import { PlayerState, BossState, ChapterConfig } from '../game/types';
import {
  Volume2,
  VolumeX,
  Shield,
  Sparkles,
  BookOpen,
  RotateCcw,
  Zap,
  Wind,
  Maximize2
} from 'lucide-react';

interface GameHUDProps {
  player: PlayerState;
  boss: BossState | null;
  currentChapter: ChapterConfig;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenCodex: () => void;
  onRestart: () => void;
  onOpenResonancePuzzle?: () => void;
  onTriggerHiggledySkill: () => void;
  onDash: () => void;
  onToggleFullscreen: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  player,
  boss,
  currentChapter,
  isMuted,
  onToggleMute,
  onOpenCodex,
  onRestart,
  onOpenResonancePuzzle,
  onTriggerHiggledySkill,
  onDash,
  onToggleFullscreen,
}) => {
  const hpPercent = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
  const bossHpPercent = boss ? Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100)) : 0;
  const isHiggledyReady = player.higgledySkillCooldown <= 0;
  const isDashReady = player.dashCooldown <= 0;

  return (
    <div className="absolute top-0 left-0 right-0 p-3 md:p-4 pointer-events-none z-20 flex flex-col gap-2">
      {/* Top Bar: Player Stats & Controls */}
      <div className="flex items-center justify-between gap-3 w-full">
        {/* Left: Player HP & Shield */}
        <div className="flex items-center gap-3 bg-slate-950/80 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/10 shadow-lg pointer-events-auto">
          <div className="flex flex-col">
            <div className="flex items-center justify-between text-xs text-slate-300 font-medium mb-1 gap-2">
              <span className="flex items-center gap-1 text-rose-300 font-semibold">
                <span>艾略特</span>
                {player.shield && (
                  <span title="微風守護盾">
                    <Shield className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                  </span>
                )}
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                {Math.round(player.hp)} / {player.maxHp}
              </span>
            </div>

            {/* Health Bar Track */}
            <div className="w-32 md:w-44 h-2.5 bg-slate-800/80 rounded-full overflow-hidden border border-white/5 relative">
              <div
                className="h-full bg-gradient-to-r from-rose-500 via-red-500 to-amber-400 rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(244,63,94,0.5)]"
                style={{ width: `${hpPercent}%` }}
              />
            </div>
          </div>

          {/* Relic perk tag */}
          {player.perk && player.perk.name && (
            <div className="hidden sm:flex flex-col border-l border-white/10 pl-3">
              <span className="text-[10px] text-amber-300 font-serif">所持信物</span>
              <span className="text-[11px] text-slate-300 font-medium truncate max-w-[120px]">
                {player.perk.name.split('・')[0]}
              </span>
            </div>
          )}
        </div>

        {/* Center: Heart Shards & Higgledies */}
        <div className="flex items-center gap-2 bg-slate-950/80 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/10 shadow-lg">
          <div className="flex items-center gap-1.5 text-xs text-amber-300 font-semibold">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">心之光芒:</span>
            <span className="font-mono text-amber-200 text-sm font-bold">{player.score}</span>
          </div>

          <div className="w-[1px] h-4 bg-white/20" />

          <div className="flex items-center gap-1.5 text-xs text-emerald-300 font-semibold">
            <span className="text-base leading-none">🍃</span>
            <span className="hidden sm:inline">呼喵:</span>
            <span className="font-mono text-emerald-200 text-sm font-bold">{player.higgledies}</span>
          </div>
        </div>

        {/* Right: Quick Settings & Utilities */}
        <div className="flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-md p-1 rounded-2xl border border-white/10 shadow-lg pointer-events-auto">
          <button
            onClick={onToggleMute}
            className="p-2 rounded-xl text-slate-300 hover:text-amber-300 hover:bg-white/10 transition-colors"
            title={isMuted ? '開啟久石讓風格音效' : '靜音'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>

          <button
            onClick={onOpenCodex}
            className="p-2 rounded-xl text-slate-300 hover:text-amber-300 hover:bg-white/10 transition-colors"
            title="故事紀事與圖鑑"
          >
            <BookOpen className="w-4 h-4" />
          </button>

          <button
            onClick={onRestart}
            className="p-2 rounded-xl text-slate-300 hover:text-amber-300 hover:bg-white/10 transition-colors"
            title="重新開始遊戲"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={onToggleFullscreen}
            className="hidden sm:block p-2 rounded-xl text-slate-300 hover:text-amber-300 hover:bg-white/10 transition-colors"
            title="全螢幕切換"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chapter Indicator Banner (Subtle) */}
      <div className="flex items-center justify-between text-xs px-2 text-slate-400">
        <span className="font-serif tracking-wider text-amber-200/90 font-medium">
          {currentChapter.title}
        </span>
        <span className="text-[11px] text-slate-400 hidden sm:inline">
          {currentChapter.subTitle}
        </span>
      </div>

      {/* Boss Health Bar (When Boss is present) */}
      {boss && boss.hp > 0 && (
        <div className="self-center w-full max-w-xl bg-slate-950/85 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-purple-500/30 shadow-xl pointer-events-auto transition-all animate-fadeIn">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-purple-200 tracking-wide">
                {boss.name}
              </span>
              {!boss.isVulnerable && currentChapter.id === 'ch2_clocktower' && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40">
                  黑發條護甲中
                </span>
              )}
            </div>
            <span className="font-mono text-[11px] text-purple-300">
              {Math.max(0, Math.round(boss.hp))} / {boss.maxHp}
            </span>
          </div>

          <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-purple-500/20 relative">
            <div
              className="h-full bg-gradient-to-r from-purple-600 via-pink-500 to-amber-400 transition-all duration-200 rounded-full shadow-[0_0_12px_rgba(168,85,247,0.5)]"
              style={{ width: `${bossHpPercent}%` }}
            />
          </div>

          {/* If Chapter 2 Boss is invulnerable, show prompt to open puzzle */}
          {!boss.isVulnerable && currentChapter.id === 'ch2_clocktower' && onOpenResonancePuzzle && (
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[11px] text-amber-300">
                ✦ 魔像受黑發條庇護免疫傷害！
              </span>
              <button
                onClick={onOpenResonancePuzzle}
                className="text-xs px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold transition-transform active:scale-95 shadow-md flex items-center gap-1"
              >
                <Zap className="w-3.5 h-3.5" />
                開啟八音盒共鳴破盾
              </button>
            </div>
          )}
        </div>
      )}

      {/* Floating Action Skill Badges on Desktop */}
      <div className="hidden md:flex items-center gap-2 absolute top-20 right-4 pointer-events-auto">
        <button
          onClick={onTriggerHiggledySkill}
          disabled={!isHiggledyReady}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
            isHiggledyReady
              ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-200 hover:bg-emerald-900/90 hover:scale-105 shadow-lg shadow-emerald-900/40 cursor-pointer'
              : 'bg-slate-900/60 border-slate-700/50 text-slate-500 cursor-not-allowed'
          }`}
          title="召喚呼喵群發動自然淨化旋風並治療自身"
        >
          <span>🍃 呼喵旋風 [E]</span>
          {!isHiggledyReady && (
            <span className="font-mono text-[10px] text-slate-400">
              {Math.ceil(player.higgledySkillCooldown / 60)}s
            </span>
          )}
        </button>

        <button
          onClick={onDash}
          disabled={!isDashReady}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
            isDashReady
              ? 'bg-sky-950/80 border-sky-400/60 text-sky-200 hover:bg-sky-900/90 hover:scale-105 shadow-lg shadow-sky-900/40 cursor-pointer'
              : 'bg-slate-900/60 border-slate-700/50 text-slate-500 cursor-not-allowed'
          }`}
          title="疾風滑翔翻滾 [Shift]"
        >
          <Wind className="w-3.5 h-3.5" />
          <span>滑翔翻滾 [Shift]</span>
          {!isDashReady && (
            <span className="font-mono text-[10px] text-slate-400">
              {Math.ceil(player.dashCooldown / 60)}s
            </span>
          )}
        </button>
      </div>
    </div>
  );
};
