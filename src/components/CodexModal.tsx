import React, { useState } from 'react';
import { CHARACTER_LORE, RELIC_OPTIONS, CHAPTERS_DATA } from '../game/chapters';
import { RelicPerk } from '../game/types';
import { BookOpen, Sparkles, Feather, HelpCircle, X, Shield, Swords } from 'lucide-react';

interface CodexModalProps {
  currentPerk: RelicPerk | null;
  onClose: () => void;
}

export const CodexModal: React.FC<CodexModalProps> = ({ currentPerk, onClose }) => {
  const [tab, setTab] = useState<'lore' | 'relics' | 'chapters' | 'controls'>('lore');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-gradient-to-b from-slate-900/95 via-slate-950/95 to-slate-900 border border-amber-400/50 rounded-2xl shadow-2xl text-slate-100 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-500/20 bg-amber-950/30">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <h2 className="font-serif text-lg font-bold text-amber-200 tracking-wider">
              二之國心之紀事錄 (Codex of Heart)
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-6 pt-3 border-b border-white/5 bg-slate-950/60 overflow-x-auto">
          <button
            onClick={() => setTab('lore')}
            className={`px-3 py-2 text-xs md:text-sm font-medium border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              tab === 'lore'
                ? 'border-amber-400 text-amber-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Feather className="w-4 h-4" />
            人物誌
          </button>
          <button
            onClick={() => setTab('relics')}
            className={`px-3 py-2 text-xs md:text-sm font-medium border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              tab === 'relics'
                ? 'border-amber-400 text-amber-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            母親的信物
          </button>
          <button
            onClick={() => setTab('chapters')}
            className={`px-3 py-2 text-xs md:text-sm font-medium border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              tab === 'chapters'
                ? 'border-amber-400 text-amber-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Swords className="w-4 h-4" />
            章節冒險
          </button>
          <button
            onClick={() => setTab('controls')}
            className={`px-3 py-2 text-xs md:text-sm font-medium border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              tab === 'controls'
                ? 'border-amber-400 text-amber-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            操作指南
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-sm leading-relaxed text-slate-300 flex-1">
          {tab === 'lore' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CHARACTER_LORE.map((c, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl bg-slate-900/70 border border-white/10 hover:border-amber-400/40 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-serif font-bold text-amber-200 text-base">{c.name}</h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-300 border border-amber-400/30">
                        {c.tag}
                      </span>
                    </div>
                    <p className="text-xs text-amber-400/80 mb-2 font-medium">{c.role}</p>
                    <p className="text-xs text-slate-300 leading-normal">{c.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'relics' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                序章在微雨閣樓所選擇的母親信物，將決定艾略特的戰鬥風格與隨從契印：
              </p>
              {Object.values(RELIC_OPTIONS).map((r) => {
                const isActive = currentPerk?.id === r.id;
                return (
                  <div
                    key={r.id}
                    className={`p-4 rounded-xl border transition-all ${
                      isActive
                        ? 'bg-amber-950/40 border-amber-400/80 shadow-lg shadow-amber-950/30'
                        : 'bg-slate-900/60 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-serif font-bold text-amber-200">{r.name}</span>
                      {isActive && (
                        <span className="text-[10px] bg-amber-500 text-slate-950 font-bold px-2 py-0.5 rounded-full">
                          目前裝備
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-1">{r.shortDesc}</p>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'chapters' && (
            <div className="space-y-3">
              {Object.values(CHAPTERS_DATA).map((ch) => (
                <div
                  key={ch.id}
                  className="p-3.5 rounded-xl bg-slate-900/60 border border-white/10 flex items-center justify-between gap-3"
                >
                  <div>
                    <h4 className="font-serif font-semibold text-amber-200 text-sm">{ch.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{ch.subTitle}</p>
                  </div>
                  {ch.bossName && (
                    <span className="text-[11px] text-purple-300 bg-purple-950/60 border border-purple-400/30 px-2.5 py-1 rounded-lg shrink-0">
                      首領: {ch.bossName.split('・')[0]}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === 'controls' && (
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/10 space-y-2">
                <h4 className="font-semibold text-amber-300 flex items-center gap-1.5">
                  <Shield className="w-4 h-4" /> 鍵盤與滑鼠操作
                </h4>
                <ul className="list-disc list-inside space-y-1 text-slate-300">
                  <li><strong className="text-white">移動：</strong> WASD 或 方向鍵 (↑ ↓ ← →)</li>
                  <li><strong className="text-white">星芒魔法射擊：</strong> 空白鍵 (Space) 或 滑鼠左鍵點擊 (可長按連射)</li>
                  <li><strong className="text-white">呼喵特技【自然淨化旋風】：</strong> E 鍵 (造成大範圍高傷並治療艾略特)</li>
                  <li><strong className="text-white">疾風滑翔翻滾：</strong> Shift 鍵 (快速突進避開密集彈幕)</li>
                  <li><strong className="text-white">雙界調頻共鳴：</strong> R 鍵 (第二章鐘樓魔像無敵時啟用)</li>
                </ul>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/10 space-y-2">
                <h4 className="font-semibold text-emerald-300">📱 手機與平板觸控</h4>
                <p className="text-slate-300">
                  螢幕左下方提供虛擬方向鍵，右下方提供「✦ 魔法」、「🍃 呼喵」、「💨 滑翔」與「⚙️ 共鳴」專屬按鍵。
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/10">
                <h4 className="font-semibold text-purple-300 mb-1">🎵 音樂與音效</h4>
                <p className="text-slate-300">
                  遊戲內建以 Web Audio API 即時合成的久石讓風格吉卜力奇幻管弦配樂，若無聲音可點擊右上角音量圖示開啟。
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
