/**
 * Types & Interfaces for Ni no Kuni Adventure Game
 */

export type ChapterId = 'prologue' | 'ch1_wind' | 'ch2_clocktower' | 'ch3_forest' | 'ch4_celestial' | 'epilogue';

export interface RelicPerk {
  id: string;
  name: string;
  shortDesc: string;
  atkMultiplier: number;
  maxHpBonus: number;
  higgledyBonus: number;
  hasShield: boolean;
  cdReduction: number;
}

export interface PlayerState {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  hp: number;
  maxHp: number;
  atk: number;
  speed: number;
  higgledies: number;
  score: number;
  shield: boolean;
  shieldCooldown: number;
  dashCooldown: number;
  perk: RelicPerk;
  higgledySkillCooldown: number; // in frames (60fps)
}

export interface BossState {
  id: string;
  name: string;
  subTitle: string;
  chapter: ChapterId;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  isVulnerable: boolean;
  shieldHp?: number;
  attackTimer: number;
  patternState: number;
  color: string;
  accentColor: string;
  coreColor: string;
}

export interface Bullet {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  damage: number;
  isHiggledy?: boolean;
  isPlayer: boolean;
  life?: number;
  trailColor?: string;
}

export interface HiggledySpirit {
  angle: number;
  distance: number;
  color: string;
  eyeColor: string;
  headLeafColor: string;
  bobOffset: number;
  speed: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  alpha: number;
  shape?: 'circle' | 'leaf' | 'star' | 'petal' | 'gear';
  rotation?: number;
  vRot?: number;
}

export interface DialogueChoice {
  text: string;
  relicId?: string;
  action: () => void;
}

export interface Dialogue {
  speaker: string;
  avatar: string; // 'lulu' | 'eliot' | 'shylph' | 'artisan' | 'queen' | 'narrator'
  text: string;
  choices?: DialogueChoice[];
}

export interface ChapterConfig {
  id: ChapterId;
  index: number;
  title: string;
  subTitle: string;
  themeColor: string;
  bgGradTop: string;
  bgGradMid: string;
  bgGradBottom: string;
  bossName: string;
  bossSubTitle: string;
  bossHp: number;
  bossMaxHp: number;
  musicTrack: 'prologue' | 'wind_valley' | 'clocktower' | 'forest' | 'celestial' | 'ending';
}
