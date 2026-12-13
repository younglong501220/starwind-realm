/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { GameHUD } from './components/GameHUD';
import { StoryDialogue } from './components/StoryDialogue';
import { ResonancePuzzle } from './components/ResonancePuzzle';
import { TouchControls } from './components/TouchControls';
import { CodexModal } from './components/CodexModal';
import { sound } from './audio/soundEngine';
import { CHAPTERS_DATA, RELIC_OPTIONS } from './game/chapters';
import { PlayerState, BossState, ChapterConfig, Dialogue, DialogueChoice } from './game/types';
import { Sparkles, Trophy, RotateCcw, Heart, Compass } from 'lucide-react';
import { readSave, writeSave, clearSave } from './saveGame';

// 章節存檔：每進入新章節就記下章節、選擇的記憶之物與分數，下次可從該章開頭繼續
const SAVE_KEY = 'starwind-realm-save-v1';
interface ChapterSave { v: 1; chapter: string; relic: string; score: number }
const RESUMABLE = ['ch1_wind', 'ch2_clocktower', 'ch3_forest', 'ch4_celestial'];

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Chapters & Game Progression
  const [currentChapter, setCurrentChapter] = useState<ChapterConfig>(CHAPTERS_DATA.prologue);
  const [isMuted, setIsMuted] = useState(false);
  const [showCodex, setShowCodex] = useState(false);
  const [showResonancePuzzle, setShowResonancePuzzle] = useState(false);
  const [currentDialogue, setCurrentDialogue] = useState<Dialogue | null>(null);

  // Player State
  const [player, setPlayer] = useState<PlayerState>({
    x: 180,
    y: 320,
    targetX: 180,
    targetY: 320,
    hp: 100,
    maxHp: 100,
    atk: 15,
    speed: 0.12,
    sprigs: 3,
    score: 0,
    shield: false,
    shieldCooldown: 0,
    dashCooldown: 0,
    perk: RELIC_OPTIONS.book,
    sprigSkillCooldown: 0,
  });

  // Boss State
  const [boss, setBoss] = useState<BossState | null>(null);

  // Initialize prologue dialogue on mount
  useEffect(() => {
    sound.playBGM('prologue');
    const saved = readSave<ChapterSave>(SAVE_KEY);
    if (saved && saved.v === 1 && RESUMABLE.includes(saved.chapter) && CHAPTERS_DATA[saved.chapter]) {
      setCurrentDialogue({
        speaker: '發條小熊精靈・露露',
        avatar: 'lulu',
        text: `艾略特，歡迎回來！上次的冒險停在【${CHAPTERS_DATA[saved.chapter].title}】，要從這一章的開頭繼續嗎？`,
        choices: [
          {
            text: `✦ 從${CHAPTERS_DATA[saved.chapter].title}繼續`,
            action: () => continueFromSave(saved),
          },
          {
            text: '🌸 從頭開始新的旅程',
            action: () => restartGame(),
          },
        ],
      });
      return;
    }
    setCurrentDialogue({
      speaker: '發條小熊精靈・露露',
      avatar: 'lulu',
      text: '艾略特，別哭了！你看，媽媽留給你的古老指針正在逆時針旋轉！星風國的風車停滯了，白星女王（守護媽媽回憶的星之女王）正被封印在黃金天宮！出發前，你想帶上什麼記憶之物？',
      choices: [
        {
          text: '📖 帶上桌上的母親魔法書（提升魔法威力 +45%）',
          relicId: 'book',
          action: () => chooseRelicAndStart('book'),
        },
        {
          text: '🧣 圍上母親織的紅色羊毛圍巾（HP+50 且獲得守護風盾）',
          relicId: 'scarf',
          action: () => chooseRelicAndStart('scarf'),
        },
        {
          text: '🔧 用工具修好露露卡住的齒輪（初始葉芽精靈增至 6 隻，特技冷卻減免）',
          relicId: 'clockwork',
          action: () => chooseRelicAndStart('clockwork'),
        },
      ],
    });
  }, []);

  // Relic selection in prologue
  const applyRelic = (relicId: string, score = 0) => {
    const perk = RELIC_OPTIONS[relicId] || RELIC_OPTIONS.book;
    setPlayer((prev) => ({
      ...prev,
      perk: perk,
      hp: 100 + perk.maxHpBonus,
      maxHp: 100 + perk.maxHpBonus,
      atk: Math.round(15 * perk.atkMultiplier),
      shield: perk.hasShield,
      sprigs: 3 + perk.sprigBonus,
      score,
    }));
  };

  const chooseRelicAndStart = (relicId: string) => {
    sound.init();
    sound.playMagicShoot();
    applyRelic(relicId);
    startChapter1();
  };

  // 從存檔的章節開頭繼續
  const continueFromSave = (saved: ChapterSave) => {
    sound.init();
    sound.playMagicShoot();
    applyRelic(saved.relic, saved.score || 0);
    setCurrentDialogue(null);
    if (saved.chapter === 'ch2_clocktower') startChapter2();
    else if (saved.chapter === 'ch3_forest') startChapter3();
    else if (saved.chapter === 'ch4_celestial') startFinalChapter();
    else startChapter1();
  };

  // Chapter 1: Wind Valley
  const startChapter1 = useCallback(() => {
    const ch = CHAPTERS_DATA.ch1_wind;
    setCurrentChapter(ch);
    sound.playBGM(ch.musicTrack);
    setCurrentDialogue(null);

    setBoss({
      id: 'ch1_boss',
      name: ch.bossName,
      subTitle: ch.bossSubTitle,
      chapter: 'ch1_wind',
      x: 760,
      y: 320,
      hp: ch.bossHp,
      maxHp: ch.bossMaxHp,
      isVulnerable: true,
      attackTimer: 0,
      patternState: 0,
      color: '#475569',
      accentColor: '#38bdf8',
      coreColor: '#f59e0b',
    });
  }, []);

  // Chapter 2: Steam Clocktower
  const startChapter2 = useCallback(() => {
    const ch = CHAPTERS_DATA.ch2_clocktower;
    setCurrentChapter(ch);
    sound.playBGM(ch.musicTrack);

    setBoss({
      id: 'ch2_boss',
      name: ch.bossName,
      subTitle: ch.bossSubTitle,
      chapter: 'ch2_clocktower',
      x: 740,
      y: 320,
      hp: ch.bossHp,
      maxHp: ch.bossMaxHp,
      isVulnerable: false, // Protected by clockwork armor
      attackTimer: 0,
      patternState: 0,
      color: '#78350f',
      accentColor: '#f59e0b',
      coreColor: '#ef4444',
    });

    setCurrentDialogue({
      speaker: '發條小熊精靈・露露',
      avatar: 'lulu',
      text: '魔像身上有厚重的黑發條裝甲！快在現實小鎮與星風國間共鳴，修復老式八音盒解除它的護甲！',
      choices: [
        {
          text: '✦ 開啟雙界共鳴調頻（解開黑發條護盾）',
          action: () => {
            setCurrentDialogue(null);
            setShowResonancePuzzle(true);
          },
        },
      ],
    });
  }, []);

  // Chapter 3: Naucy Forest
  const startChapter3 = useCallback(() => {
    const ch = CHAPTERS_DATA.ch3_forest;
    setCurrentChapter(ch);
    sound.playBGM(ch.musicTrack);

    setBoss({
      id: 'ch3_boss',
      name: ch.bossName,
      subTitle: ch.bossSubTitle,
      chapter: 'ch3_forest',
      x: 770,
      y: 320,
      hp: ch.bossHp,
      maxHp: ch.bossMaxHp,
      isVulnerable: true,
      attackTimer: 0,
      patternState: 0,
      color: '#14532d',
      accentColor: '#34d399',
      coreColor: '#a855f7',
    });

    setCurrentDialogue({
      speaker: '風之遊俠・希爾菲',
      avatar: 'shylph',
      text: '古樹的真菌根部被深淵侵蝕了！按下【E 鍵】或點擊右側葉芽精靈按鈕，指揮葉芽精靈群發動【自然淨化旋風】！',
      choices: [
        {
          text: '明白了！全體葉芽精靈，迎風出擊！',
          action: () => setCurrentDialogue(null),
        },
      ],
    });
  }, []);

  // Chapter 4: Golden Celestial Palace
  const startFinalChapter = useCallback(() => {
    const ch = CHAPTERS_DATA.ch4_celestial;
    setCurrentChapter(ch);
    sound.playBGM(ch.musicTrack);

    setBoss({
      id: 'ch4_boss',
      name: ch.bossName,
      subTitle: ch.bossSubTitle,
      chapter: 'ch4_celestial',
      x: 730,
      y: 320,
      hp: ch.bossHp,
      maxHp: ch.bossMaxHp,
      isVulnerable: true,
      attackTimer: 0,
      patternState: 0,
      color: '#1e1b4b',
      accentColor: '#ec4899',
      coreColor: '#fde047',
    });

    setCurrentDialogue({
      speaker: '白星女王（微弱的呼喚）',
      avatar: 'queen',
      text: '艾略特……不要害怕告別……將你旅途中收集的【愛與勇氣】注入我的心中……我們一定能在微風中重逢！',
      choices: [
        {
          text: '✦ 施展【極致心靈修復術】突破暗影！',
          action: () => setCurrentDialogue(null),
        },
      ],
    });
  }, []);

  // Epilogue Ending
  const showEnding = useCallback(() => {
    const ch = CHAPTERS_DATA.epilogue;
    setCurrentChapter(ch);
    setBoss(null);
    sound.playVictoryFanfare();
    setTimeout(() => {
      sound.playBGM('ending');
    }, 1200);

    setCurrentDialogue({
      speaker: '白星女王與艾略特',
      avatar: 'queen',
      text: '金色的微風吹散了最後一片黑夜。白星女王溫柔地擁抱了艾略特：「謝謝你，孩子。我會在另一個世界守護著你，現在，勇敢地回到現實，去迎接明天的朝陽吧。」艾略特握緊了溫暖的圍巾，微笑著告別……【全劇終】',
      choices: [
        {
          text: '🌸 重新開始這趟心靈奇幻旅程',
          action: () => restartGame(),
        },
      ],
    });
  }, []);

  // Handle Boss Defeat in each chapter
  const handleBossDefeated = useCallback(() => {
    sound.playVictoryFanfare();

    if (currentChapter.id === 'ch1_wind') {
      setCurrentDialogue({
        speaker: '發條小熊精靈・露露',
        avatar: 'lulu',
        text: '太棒了！風暴機械鳥被淨化了，風車谷的心之光芒回歸！我們前往下一站：【蒸氣鐘樓都市】！',
        choices: [
          {
            text: '✦ 乘風啟程前往第二章',
            action: () => startChapter2(),
          },
        ],
      });
    } else if (currentChapter.id === 'ch2_clocktower') {
      setCurrentDialogue({
        speaker: '老工匠大師・巴爾特',
        avatar: 'artisan',
        text: '我的心……重新感受到了指針跳動的溫度！謝謝你，孩子，快穿過充滿奇妙螢光的【霧鈴之森】！',
        choices: [
          {
            text: '✦ 進入第三章螢光森林',
            action: () => startChapter3(),
          },
        ],
      });
    } else if (currentChapter.id === 'ch3_forest') {
      setCurrentDialogue({
        speaker: '風之遊俠・希爾菲',
        avatar: 'shylph',
        text: '古樹甦醒了，微風與森林都在為你引路！通往【白星女王黃金天宮】的天空之門已經開啟！',
        choices: [
          {
            text: '✦ 登上黃金天宮進行終極心靈救贖',
            action: () => startFinalChapter(),
          },
        ],
      });
    } else if (currentChapter.id === 'ch4_celestial') {
      showEnding();
    }
  }, [currentChapter.id, showEnding, startChapter2, startChapter3, startFinalChapter]);

  // 進入新章節時存檔；破關後清除存檔
  useEffect(() => {
    if (RESUMABLE.includes(currentChapter.id)) {
      writeSave(SAVE_KEY, { v: 1, chapter: currentChapter.id, relic: player.perk.id, score: player.score } as ChapterSave);
    } else if (currentChapter.id === 'epilogue') {
      clearSave(SAVE_KEY);
    }
    // 只在章節切換時存檔（分數以該章開頭為準）
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentChapter.id]);

  // Restart game back to prologue
  const restartGame = () => {
    clearSave(SAVE_KEY);
    setPlayer({
      x: 180,
      y: 320,
      targetX: 180,
      targetY: 320,
      hp: 100,
      maxHp: 100,
      atk: 15,
      speed: 0.12,
      sprigs: 3,
      score: 0,
      shield: false,
      shieldCooldown: 0,
      dashCooldown: 0,
      perk: RELIC_OPTIONS.book,
      sprigSkillCooldown: 0,
    });
    setBoss(null);
    setCurrentChapter(CHAPTERS_DATA.prologue);
    sound.playBGM('prologue');
    setCurrentDialogue({
      speaker: '發條小熊精靈・露露',
      avatar: 'lulu',
      text: '艾略特，別哭了！你看，媽媽留給你的古老指針正在逆時針旋轉！星風國的風車停滯了，白星女王（守護媽媽回憶的星之女王）正被封印在黃金天宮！出發前，你想帶上什麼記憶之物？',
      choices: [
        {
          text: '📖 帶上桌上的母親魔法書（提升魔法威力 +45%）',
          relicId: 'book',
          action: () => chooseRelicAndStart('book'),
        },
        {
          text: '🧣 圍上母親織的紅色羊毛圍巾（HP+50 且獲得守護風盾）',
          relicId: 'scarf',
          action: () => chooseRelicAndStart('scarf'),
        },
        {
          text: '🔧 用工具修好露露卡住的齒輪（初始葉芽精靈增至 6 隻，特技冷卻減免）',
          relicId: 'clockwork',
          action: () => chooseRelicAndStart('clockwork'),
        },
      ],
    });
  };

  // Toggle Mute
  const handleToggleMute = () => {
    const nextMuted = sound.toggleMute();
    setIsMuted(nextMuted);
    if (!nextMuted) {
      sound.playBGM(currentChapter.musicTrack);
    }
  };

  // Fullscreen Toggle
  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Puzzle success
  const handleResonanceSuccess = () => {
    setShowResonancePuzzle(false);
    if (boss) {
      setBoss({
        ...boss,
        isVulnerable: true,
      });
    }
  };

  // Mobile virtual joystick movements
  const handleTouchMove = (dx: number, dy: number) => {
    setPlayer((prev) => ({
      ...prev,
      targetX: Math.max(50, Math.min(480, prev.targetX + dx * 28)),
      targetY: Math.max(60, Math.min(580, prev.targetY + dy * 28)),
    }));
  };

  return (
    <div
      ref={containerRef}
      className="relative w-screen h-screen bg-slate-950 flex items-center justify-center overflow-hidden select-none"
    >
      {/* Game Window Container */}
      <div className="relative w-full h-full max-w-[1280px] max-h-[800px] flex items-center justify-center shadow-2xl">
        {/* Main Canvas */}
        <GameCanvas
          player={player}
          setPlayer={setPlayer}
          boss={boss}
          setBoss={setBoss}
          currentChapter={currentChapter}
          onBossDefeated={handleBossDefeated}
          isPaused={currentDialogue !== null || showResonancePuzzle || showCodex}
          onOpenResonancePuzzle={() => setShowResonancePuzzle(true)}
        />

        {/* HUD Top Bar & Stats */}
        <GameHUD
          player={player}
          boss={boss}
          currentChapter={currentChapter}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onOpenCodex={() => setShowCodex(true)}
          onRestart={restartGame}
          onOpenResonancePuzzle={() => setShowResonancePuzzle(true)}
          onTriggerSprigSkill={() => {
            // Trigger by simulating event or directly in canvas
            const e = new KeyboardEvent('keydown', { key: 'e' });
            window.dispatchEvent(e);
          }}
          onDash={() => {
            const e = new KeyboardEvent('keydown', { key: 'shift' });
            window.dispatchEvent(e);
          }}
          onToggleFullscreen={handleToggleFullscreen}
        />

        {/* Story Dialogue Box */}
        {currentDialogue && (
          <StoryDialogue
            speaker={currentDialogue.speaker}
            avatarType={currentDialogue.avatar}
            text={currentDialogue.text}
            choices={currentDialogue.choices || []}
            onChoiceSelect={(choice: DialogueChoice) => choice.action()}
            isEnding={currentChapter.id === 'epilogue'}
          />
        )}

        {/* Ending Screen Summary Card (Overlay) */}
        {currentChapter.id === 'epilogue' && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-slate-950/85 backdrop-blur-md border border-amber-400/50 p-6 rounded-2xl shadow-2xl text-center max-w-md w-[90%] z-20 animate-fadeIn pointer-events-auto">
            <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-300">
              <Trophy className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-xl font-bold text-amber-200 mb-1">
              心靈修復完成・風與淚之彼方
            </h2>
            <p className="text-xs text-slate-300 mb-4">
              艾略特拯救了星風國與白星女王，心中帶著溫暖與勇氣回到現實。
            </p>

            <div className="grid grid-cols-2 gap-3 text-left bg-slate-900/60 p-3 rounded-xl border border-white/5 text-xs mb-4">
              <div>
                <span className="text-slate-400 block">心之光芒結晶</span>
                <span className="font-mono text-amber-300 font-bold text-base">{player.score} 點</span>
              </div>
              <div>
                <span className="text-slate-400 block">攜伴葉芽精靈</span>
                <span className="font-mono text-emerald-300 font-bold text-base">{player.sprigs} 隻</span>
              </div>
              <div className="col-span-2 border-t border-white/5 pt-2">
                <span className="text-slate-400 block">攜行之物</span>
                <span className="text-amber-200 font-medium">{player.perk.name}</span>
              </div>
            </div>

            <div className="flex gap-2 justify-center">
              <button
                onClick={restartGame}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg active:scale-95 transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重新啟程
              </button>
              <button
                onClick={() => setShowCodex(true)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs border border-white/10 active:scale-95 transition-all"
              >
                查看紀事錄
              </button>
            </div>
          </div>
        )}

        {/* Dual World Resonance Puzzle (Chapter 2) */}
        {showResonancePuzzle && (
          <ResonancePuzzle
            onSuccess={handleResonanceSuccess}
            onClose={() => setShowResonancePuzzle(false)}
          />
        )}

        {/* Codex & Lore Compendium */}
        {showCodex && (
          <CodexModal
            currentPerk={player.perk}
            onClose={() => setShowCodex(false)}
          />
        )}

        {/* Mobile / Tablet Touch Controls */}
        <TouchControls
          onMoveDir={handleTouchMove}
          onShoot={() => {
            const e = new KeyboardEvent('keydown', { code: 'Space' });
            window.dispatchEvent(e);
          }}
          onSprigSkill={() => {
            const e = new KeyboardEvent('keydown', { key: 'e' });
            window.dispatchEvent(e);
          }}
          onDash={() => {
            const e = new KeyboardEvent('keydown', { key: 'shift' });
            window.dispatchEvent(e);
          }}
          onResonance={() => setShowResonancePuzzle(true)}
          showResonanceButton={currentChapter.id === 'ch2_clocktower'}
          sprigReady={player.sprigSkillCooldown <= 0}
          dashReady={player.dashCooldown <= 0}
        />
      </div>
    </div>
  );
}
