import React, { useRef, useEffect, useCallback } from 'react';
import { PlayerState, BossState, Bullet, Particle, HiggledySpirit, ChapterConfig } from '../game/types';
import { sound } from '../audio/soundEngine';

interface GameCanvasProps {
  player: PlayerState;
  setPlayer: React.Dispatch<React.SetStateAction<PlayerState>>;
  boss: BossState | null;
  setBoss: React.Dispatch<React.SetStateAction<BossState | null>>;
  currentChapter: ChapterConfig;
  onBossDefeated: () => void;
  isPaused: boolean;
  onOpenResonancePuzzle: () => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  player,
  setPlayer,
  boss,
  setBoss,
  currentChapter,
  onBossDefeated,
  isPaused,
  onOpenResonancePuzzle,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Entities stored in refs to avoid re-triggering requestAnimationFrame
  const bulletsRef = useRef<Bullet[]>([]);
  const enemyBulletsRef = useRef<Bullet[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const higgledySpiritsRef = useRef<HiggledySpirit[]>([]);
  const keysRef = useRef<Record<string, boolean>>({});
  const scarfTrailRef = useRef<{ x: number; y: number }[]>([]);
  const isMouseDownRef = useRef(false);
  const shootTimerRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);
  const bgTickRef = useRef(0);
  const isInvulnerableRef = useRef(false);

  // Synchronize Higgledy count
  useEffect(() => {
    const list: HiggledySpirit[] = [];
    const colors = [
      { body: '#4ade80', leaf: '#15803d' }, // Leaf Green
      { body: '#38bdf8', leaf: '#0369a1' }, // Sky Blue
      { body: '#facc15', leaf: '#a16207' }, // Sun Gold
      { body: '#fb7185', leaf: '#be123c' }, // Rose Coral
      { body: '#a78bfa', leaf: '#6d28d9' }, // Lavender
    ];
    for (let i = 0; i < player.higgledies; i++) {
      const c = colors[i % colors.length];
      list.push({
        angle: (i / player.higgledies) * Math.PI * 2,
        distance: 36 + (i % 2) * 12,
        color: c.body,
        eyeColor: '#0f172a',
        headLeafColor: c.leaf,
        bobOffset: Math.random() * Math.PI * 2,
        speed: 0.035 + (i % 3) * 0.005,
      });
    }
    higgledySpiritsRef.current = list;
  }, [player.higgledies]);

  // Shoot magic star
  const shootMagic = useCallback(() => {
    if (isPaused) return;
    const bulletId = Date.now() + Math.random();
    const baseDmg = player.atk;

    // Normal shot or enhanced based on perk
    bulletsRef.current.push({
      id: bulletId,
      x: player.x + 24,
      y: player.y + 2,
      vx: 11,
      vy: (Math.random() - 0.5) * 1.5,
      size: player.perk.id === 'book' ? 7 : 5,
      color: player.perk.id === 'book' ? '#fde047' : '#fef08a',
      damage: baseDmg,
      isPlayer: true,
      trailColor: '#f59e0b',
    });

    // Spawn tiny muzzle sparkle particles
    for (let i = 0; i < 3; i++) {
      particlesRef.current.push({
        x: player.x + 24,
        y: player.y,
        vx: 2 + Math.random() * 3,
        vy: (Math.random() - 0.5) * 4,
        life: 18,
        maxLife: 18,
        size: 2 + Math.random() * 2,
        color: '#fde047',
        alpha: 1,
        shape: 'star',
      });
    }

    sound.playMagicShoot();
  }, [isPaused, player.atk, player.perk.id, player.x, player.y]);

  // Dash action
  const performDash = useCallback(() => {
    if (player.dashCooldown > 0 || isPaused) return;
    sound.playDashSound();

    setPlayer((prev) => ({
      ...prev,
      targetX: Math.min(460, prev.targetX + 90),
      dashCooldown: 90, // 1.5s
    }));

    isInvulnerableRef.current = true;
    setTimeout(() => {
      isInvulnerableRef.current = false;
    }, 400);

    // Dash wind rings
    for (let i = 0; i < 8; i++) {
      particlesRef.current.push({
        x: player.x,
        y: player.y + (Math.random() - 0.5) * 20,
        vx: -3 - Math.random() * 4,
        vy: (Math.random() - 0.5) * 2,
        life: 25,
        maxLife: 25,
        size: 3 + Math.random() * 3,
        color: '#bae6fd',
        alpha: 0.9,
        shape: 'circle',
      });
    }
  }, [isPaused, player.dashCooldown, player.x, player.y, setPlayer]);

  // Higgledy skill
  const triggerHiggledySkill = useCallback(() => {
    if (player.higgledySkillCooldown > 0 || isPaused) return;
    sound.playHiggledySkill();

    // Swarm of Higgledy green leaf projectiles
    const numProjectiles = 6 + Math.min(6, player.higgledies);
    for (let i = 0; i < numProjectiles; i++) {
      const spread = (i - numProjectiles / 2) * 12;
      bulletsRef.current.push({
        id: Date.now() + i,
        x: player.x + 10,
        y: player.y + spread,
        vx: 9 + Math.random() * 2,
        vy: (spread / 30) * 1.5,
        size: 9,
        color: '#4ade80',
        damage: player.atk * 1.8,
        isHiggledy: true,
        isPlayer: true,
        trailColor: '#86efac',
      });
    }

    // Heal player
    setPlayer((prev) => {
      const healAmount = prev.perk.id === 'clockwork' ? 35 : 25;
      const cooldownBase = prev.perk.id === 'clockwork' ? 240 : 360; // 4s or 6s
      return {
        ...prev,
        hp: Math.min(prev.maxHp, prev.hp + healAmount),
        higgledySkillCooldown: cooldownBase,
      };
    });

    // Healing green sparkle rings
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      particlesRef.current.push({
        x: player.x + Math.cos(angle) * 30,
        y: player.y + Math.sin(angle) * 30,
        vx: Math.cos(angle) * 2,
        vy: Math.sin(angle) * 2,
        life: 30,
        maxLife: 30,
        size: 4,
        color: '#86efac',
        alpha: 1,
        shape: 'leaf',
      });
    }
  }, [isPaused, player.atk, player.higgledies, player.higgledySkillCooldown, player.x, player.y, setPlayer]);

  // Keyboard Event Listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      sound.init();
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;

      if (e.code === 'Space') {
        e.preventDefault();
        shootMagic();
      } else if (k === 'e') {
        triggerHiggledySkill();
      } else if (k === 'shift' || k === 'q') {
        performDash();
      } else if (k === 'r') {
        if (currentChapter.id === 'ch2_clocktower') {
          onOpenResonancePuzzle();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [shootMagic, triggerHiggledySkill, performDash, currentChapter.id, onOpenResonancePuzzle]);

  // Main Canvas Render & Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localBoss = boss;

    const render = () => {
      bgTickRef.current++;
      const tick = bgTickRef.current;

      // 1. Process Keyboard Movement
      const keys = keysRef.current;
      let moveX = 0;
      let moveY = 0;
      if (keys['w'] || keys['arrowup']) moveY -= 6;
      if (keys['s'] || keys['arrowdown']) moveY += 6;
      if (keys['a'] || keys['arrowleft']) moveX -= 6;
      if (keys['d'] || keys['arrowright']) moveX += 6;

      // Continuous firing if space/click is held
      if (keys[' '] || isMouseDownRef.current) {
        shootTimerRef.current++;
        if (shootTimerRef.current % 10 === 0) {
          shootMagic();
        }
      } else {
        shootTimerRef.current = 0;
      }

      setPlayer((prev) => {
        let nTargetX = prev.targetX + moveX;
        let nTargetY = prev.targetY + moveY;
        nTargetX = Math.max(50, Math.min(480, nTargetX));
        nTargetY = Math.max(60, Math.min(580, nTargetY));

        const nx = prev.x + (nTargetX - prev.x) * prev.speed;
        const ny = prev.y + (nTargetY - prev.y) * prev.speed;

        // Scarf physics trail
        const trail = scarfTrailRef.current;
        trail.unshift({ x: nx - 6, y: ny + 3 });
        if (trail.length > 12) trail.pop();

        // Cooldown ticks
        const newHiggledyCd = Math.max(0, prev.higgledySkillCooldown - 1);
        const newDashCd = Math.max(0, prev.dashCooldown - 1);

        // Wind shield regeneration tick for warm scarf perk
        let newShield = prev.shield;
        let newShieldCd = prev.shieldCooldown;
        if (prev.perk.hasShield) {
          if (!newShield) {
            newShieldCd = Math.max(0, prev.shieldCooldown - 1);
            if (newShieldCd === 0) {
              newShield = true;
            }
          }
        }

        return {
          ...prev,
          x: nx,
          y: ny,
          targetX: nTargetX,
          targetY: nTargetY,
          higgledySkillCooldown: newHiggledyCd,
          dashCooldown: newDashCd,
          shield: newShield,
          shieldCooldown: newShieldCd,
        };
      });

      // 2. Clear & Draw Atmospheric Background
      drawBackground(ctx, currentChapter, tick);

      // 3. Update & Draw Particles (weather, clouds, leaves)
      updateAndDrawParticles(ctx, currentChapter, tick);

      // 4. Update & Draw Boss
      if (localBoss && localBoss.hp > 0 && currentChapter.id !== 'prologue' && currentChapter.id !== 'epilogue') {
        localBoss = updateAndDrawBoss(ctx, localBoss, tick);
      }

      // 5. Update & Draw Player & Higgledy Spirits
      drawPlayerAndHiggledies(ctx, player, tick);

      // 6. Handle Bullets & Collisions
      handleBulletsAndCombat(ctx, localBoss);

      animationFrameRef.current = requestAnimationFrame(render);
    };

    // Helper: Draw Background
    const drawBackground = (c: CanvasRenderingContext2D, chapter: ChapterConfig, tick: number) => {
      const grad = c.createLinearGradient(0, 0, 0, 640);
      grad.addColorStop(0, chapter.bgGradTop);
      grad.addColorStop(0.55, chapter.bgGradMid);
      grad.addColorStop(1, chapter.bgGradBottom);
      c.fillStyle = grad;
      c.fillRect(0, 0, 960, 640);

      // Specialized scenery based on chapter
      if (chapter.id === 'prologue') {
        // Attic window with soft rain streaks
        c.fillStyle = 'rgba(255, 255, 255, 0.04)';
        for (let i = 0; i < 40; i++) {
          const rx = (i * 27 + tick * 4) % 960;
          const ry = (i * 39 + tick * 9) % 640;
          c.fillRect(rx, ry, 1.5, 14);
        }
        // Warm attic lantern light beam
        const lamp = c.createRadialGradient(200, 280, 10, 200, 280, 250);
        lamp.addColorStop(0, 'rgba(251, 191, 36, 0.18)');
        lamp.addColorStop(1, 'rgba(251, 191, 36, 0)');
        c.fillStyle = lamp;
        c.fillRect(0, 0, 960, 640);
      } else if (chapter.id === 'ch1_wind') {
        // Wind Valley: Distant mountains & floating cloud islands
        c.fillStyle = 'rgba(255, 255, 255, 0.25)';
        for (let i = 0; i < 5; i++) {
          const cx = (1000 - ((tick * (0.4 + i * 0.2) + i * 220) % 1200)) - 100;
          const cy = 100 + i * 90;
          c.beginPath();
          c.arc(cx, cy, 45, 0, Math.PI * 2);
          c.arc(cx + 40, cy - 10, 55, 0, Math.PI * 2);
          c.arc(cx + 80, cy, 45, 0, Math.PI * 2);
          c.fill();
        }
      } else if (chapter.id === 'ch2_clocktower') {
        // Steam Clocktower: Amber sunset & silhouette of giant clock gears
        c.save();
        c.fillStyle = 'rgba(69, 26, 3, 0.35)';
        // Giant background gear
        const gx = 800;
        const gy = 200;
        c.translate(gx, gy);
        c.rotate(tick * 0.005);
        c.beginPath();
        c.arc(0, 0, 140, 0, Math.PI * 2);
        c.fill();
        for (let i = 0; i < 8; i++) {
          const ga = (i / 8) * Math.PI * 2;
          c.fillRect(Math.cos(ga) * 130 - 15, Math.sin(ga) * 130 - 15, 30, 30);
        }
        c.restore();
      } else if (chapter.id === 'ch3_forest') {
        // Fluorescent Naucy Forest: Glowing giant mushroom trees
        for (let i = 0; i < 6; i++) {
          const mx = (i * 180 + 60);
          const my = 520;
          c.fillStyle = 'rgba(16, 185, 129, 0.2)';
          c.beginPath();
          c.arc(mx, my, 40 + (i % 3) * 15, Math.PI, 0);
          c.fill();
        }
      } else if (chapter.id === 'ch4_celestial') {
        // Golden Palace: Floating stardust & celestial pillars
        c.fillStyle = 'rgba(253, 224, 71, 0.15)';
        for (let i = 0; i < 30; i++) {
          const sx = (i * 35 + tick * 0.5) % 960;
          const sy = (i * 23 + Math.sin(tick * 0.02 + i) * 20) % 640;
          c.fillRect(sx, sy, 3, 3);
        }
      }
    };

    // Helper: Update Particles
    const updateAndDrawParticles = (c: CanvasRenderingContext2D, chapter: ChapterConfig, tick: number) => {
      // Ambient atmospheric generation
      if (tick % 8 === 0 && particlesRef.current.length < 90) {
        if (chapter.id === 'ch1_wind') {
          // Dandelion seed or leaf
          particlesRef.current.push({
            x: 960,
            y: Math.random() * 640,
            vx: -2 - Math.random() * 3,
            vy: (Math.random() - 0.5) * 1,
            life: 200,
            maxLife: 200,
            size: 3 + Math.random() * 3,
            color: Math.random() > 0.5 ? '#fef08a' : '#86efac',
            alpha: 0.7,
            shape: 'leaf',
            rotation: Math.random() * Math.PI,
            vRot: 0.05,
          });
        } else if (chapter.id === 'ch3_forest') {
          // Glowing fluorescent spore
          particlesRef.current.push({
            x: Math.random() * 960,
            y: 640,
            vx: (Math.random() - 0.5) * 1.5,
            vy: -1 - Math.random() * 1.5,
            life: 180,
            maxLife: 180,
            size: 2.5 + Math.random() * 3,
            color: Math.random() > 0.5 ? '#34d399' : '#38bdf8',
            alpha: 0.8,
            shape: 'circle',
          });
        }
      }

      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        p.alpha = Math.max(0, p.life / p.maxLife);

        c.save();
        c.fillStyle = p.color;
        c.globalAlpha = p.alpha;
        if (p.shape === 'star') {
          c.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        } else if (p.shape === 'leaf') {
          c.beginPath();
          c.ellipse(p.x, p.y, p.size * 1.5, p.size * 0.7, p.rotation || 0, 0, Math.PI * 2);
          c.fill();
        } else {
          c.beginPath();
          c.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();

        if (p.life <= 0 || p.x < -30 || p.y < -30 || p.y > 670) {
          particlesRef.current.splice(i, 1);
        }
      }
    };

    // Helper: Update Boss
    const updateAndDrawBoss = (c: CanvasRenderingContext2D, b: BossState, tick: number): BossState => {
      const updated = { ...b };
      updated.attackTimer++;

      // Floating bob motion
      const bossY = updated.y + Math.sin(updated.attackTimer * 0.04) * 25;
      const bossX = updated.x;

      // Boss Attack Patterns based on Chapter
      if (updated.attackTimer % 65 === 0) {
        if (updated.chapter === 'ch1_wind') {
          // Storm Bird: triple feather spread
          for (let i = -1; i <= 1; i++) {
            enemyBulletsRef.current.push({
              id: Date.now() + i,
              x: bossX - 35,
              y: bossY + i * 20,
              vx: -5.5,
              vy: i * 1.8,
              size: 7,
              color: '#38bdf8',
              damage: 15,
              isPlayer: false,
            });
          }
        } else if (updated.chapter === 'ch2_clocktower') {
          // Clockwork Golem: gear rings
          for (let i = -2; i <= 2; i++) {
            enemyBulletsRef.current.push({
              id: Date.now() + i,
              x: bossX - 40,
              y: bossY,
              vx: -4.8,
              vy: i * 1.5,
              size: 8,
              color: '#f59e0b',
              damage: 18,
              isPlayer: false,
            });
          }
        } else if (updated.chapter === 'ch3_forest') {
          // Abyss Tree: dark thorn barrage
          for (let i = 0; i < 4; i++) {
            const angle = Math.PI - 0.5 + (i / 3) * 1.0;
            enemyBulletsRef.current.push({
              id: Date.now() + i,
              x: bossX - 30,
              y: bossY,
              vx: Math.cos(angle) * 5,
              vy: Math.sin(angle) * 5,
              size: 7,
              color: '#a855f7',
              damage: 20,
              isPlayer: false,
            });
          }
        } else if (updated.chapter === 'ch4_celestial') {
          // Obsidian Shade: celestial tear spirals
          const count = 5;
          for (let i = 0; i < count; i++) {
            const a = (i / count) * Math.PI * 0.8 + Math.PI * 0.6;
            enemyBulletsRef.current.push({
              id: Date.now() + i,
              x: bossX - 30,
              y: bossY,
              vx: Math.cos(a) * 4.5,
              vy: Math.sin(a) * 4.5,
              size: 8,
              color: '#ec4899',
              damage: 22,
              isPlayer: false,
            });
          }
        }
      }

      // Render Boss on Screen
      c.save();
      c.translate(bossX, bossY);

      // Invulnerability shield bubble
      if (!updated.isVulnerable) {
        c.strokeStyle = '#f59e0b';
        c.lineWidth = 3;
        c.setLineDash([8, 4]);
        c.beginPath();
        c.arc(0, 0, 68, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = 'rgba(245, 158, 11, 0.15)';
        c.fill();
      }

      // Main Boss Avatar
      if (updated.chapter === 'ch1_wind') {
        // Mechanical Storm Bird
        c.fillStyle = '#475569';
        c.beginPath();
        c.ellipse(0, 0, 48, 30, 0, 0, Math.PI * 2);
        c.fill();
        // Wings flapping
        const wingFlap = Math.sin(tick * 0.12) * 22;
        c.fillStyle = '#64748b';
        c.beginPath();
        c.moveTo(-20, -10);
        c.lineTo(-60, -45 + wingFlap);
        c.lineTo(10, -20);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(-20, 10);
        c.lineTo(-60, 45 - wingFlap);
        c.lineTo(10, 20);
        c.closePath();
        c.fill();
        // Beak & Eye
        c.fillStyle = '#f59e0b';
        c.beginPath();
        c.moveTo(-45, 0);
        c.lineTo(-70, 0);
        c.lineTo(-45, 10);
        c.closePath();
        c.fill();
        c.fillStyle = '#38bdf8';
        c.beginPath();
        c.arc(-25, -5, 6, 0, Math.PI * 2);
        c.fill();
      } else if (updated.chapter === 'ch2_clocktower') {
        // Brass Gear Golem
        c.fillStyle = '#78350f';
        c.fillRect(-45, -50, 90, 100);
        // Spinning chest gear
        c.save();
        c.rotate(tick * 0.04);
        c.fillStyle = '#f59e0b';
        c.beginPath();
        c.arc(0, 0, 26, 0, Math.PI * 2);
        c.fill();
        c.restore();
        // Glowing red visor
        c.fillStyle = updated.isVulnerable ? '#ef4444' : '#64748b';
        c.fillRect(-35, -35, 70, 12);
      } else if (updated.chapter === 'ch3_forest') {
        // Ancient Deep Forest Tree
        c.fillStyle = '#14532d';
        c.beginPath();
        c.arc(0, 0, 52, 0, Math.PI * 2);
        c.fill();
        // Glowing purple fungal core
        c.fillStyle = '#a855f7';
        c.beginPath();
        c.arc(0, 0, 24, 0, Math.PI * 2);
        c.fill();
        // Sweeping thorny roots
        c.strokeStyle = '#052e16';
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(-20, 40);
        c.quadraticCurveTo(-60, 70, -80, 50 + Math.sin(tick * 0.06) * 15);
        c.stroke();
      } else {
        // Celestial Obsidian Shade
        c.fillStyle = '#1e1b4b';
        c.beginPath();
        c.arc(0, 0, 52, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#ec4899';
        c.lineWidth = 4;
        c.stroke();
        // Heart lock gem
        c.fillStyle = '#fde047';
        c.beginPath();
        c.arc(0, 0, 18, 0, Math.PI * 2);
        c.fill();
      }

      c.restore();

      setBoss(updated);
      return updated;
    };

    // Helper: Draw Player & Higgledies
    const drawPlayerAndHiggledies = (c: CanvasRenderingContext2D, p: PlayerState, tick: number) => {
      // 1. Draw Higgledies floating around Elliot
      higgledySpiritsRef.current.forEach((h, idx) => {
        h.angle += h.speed;
        const bob = Math.sin(tick * 0.08 + h.bobOffset) * 6;
        const hx = p.x + Math.cos(h.angle) * h.distance;
        const hy = p.y + Math.sin(h.angle) * (h.distance * 0.6) + bob;

        c.save();
        // Higgledy Body (Cute bean/drop shape)
        c.fillStyle = h.color;
        c.beginPath();
        c.arc(hx, hy, 7, 0, Math.PI * 2);
        c.fill();

        // Little leaf on head
        c.fillStyle = h.headLeafColor;
        c.beginPath();
        c.ellipse(hx, hy - 8, 4, 2, Math.PI / 4, 0, Math.PI * 2);
        c.fill();

        // Cute dark eyes
        c.fillStyle = h.eyeColor;
        c.beginPath();
        c.arc(hx + 2, hy - 1, 1.5, 0, Math.PI * 2);
        c.fill();
        c.restore();
      });

      // 2. Draw Elliot's Flowing Red Scarf
      const trail = scarfTrailRef.current;
      if (trail.length > 2) {
        c.save();
        c.strokeStyle = '#ef4444';
        c.lineWidth = 5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(p.x - 6, p.y + 4);
        for (let i = 0; i < trail.length; i++) {
          c.lineTo(trail[i].x - i * 3, trail[i].y + Math.sin(tick * 0.15 + i * 0.5) * 4);
        }
        c.stroke();
        c.restore();
      }

      // 3. Draw Elliot & Glider
      c.save();
      c.translate(p.x, p.y);

      // Glider Wings
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(22, 0);
      c.lineTo(-24, -20);
      c.lineTo(-12, 0);
      c.lineTo(-24, 20);
      c.closePath();
      c.fill();
      c.strokeStyle = '#d97706';
      c.lineWidth = 1.5;
      c.stroke();

      // Elliot's body / cape
      c.fillStyle = '#dc2626';
      c.beginPath();
      c.arc(0, 0, 10, 0, Math.PI * 2);
      c.fill();

      // Elliot's hair
      c.fillStyle = '#78350f';
      c.beginPath();
      c.arc(2, -4, 6, 0, Math.PI * 2);
      c.fill();

      // Fairy Lulu (with shiny yellow nose lantern)
      c.save();
      c.translate(12, -12 + Math.sin(tick * 0.1) * 3);
      c.fillStyle = '#f59e0b';
      c.beginPath();
      c.arc(0, 0, 5, 0, Math.PI * 2);
      c.fill();
      // Lantern nose
      c.fillStyle = '#fef08a';
      c.beginPath();
      c.arc(5, 0, 3.5, 0, Math.PI * 2);
      c.fill();
      c.restore();

      // Shield Bubble if active
      if (p.shield) {
        c.strokeStyle = 'rgba(56, 189, 248, 0.7)';
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(0, 0, 26, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = 'rgba(56, 189, 248, 0.12)';
        c.fill();
      }

      c.restore();
    };

    // Helper: Combat and Bullet Collision
    const handleBulletsAndCombat = (c: CanvasRenderingContext2D, b: BossState | null) => {
      // 1. Player Bullets
      for (let i = bulletsRef.current.length - 1; i >= 0; i--) {
        const bl = bulletsRef.current[i];
        bl.x += bl.vx;
        bl.y += bl.vy;

        c.save();
        c.fillStyle = bl.color;
        c.beginPath();
        c.arc(bl.x, bl.y, bl.size, 0, Math.PI * 2);
        c.fill();
        c.restore();

        // Hit Boss check
        if (b && b.hp > 0 && Math.hypot(bl.x - b.x, bl.y - b.y) < 55) {
          // If boss is invulnerable in chapter 2, clank
          if (!b.isVulnerable && currentChapter.id === 'ch2_clocktower') {
            sound.playHitSound(true);
            bulletsRef.current.splice(i, 1);
            continue;
          }

          b.hp -= bl.damage;
          sound.playHitSound(false);

          // Star explosion particles
          for (let p = 0; p < 4; p++) {
            particlesRef.current.push({
              x: bl.x,
              y: bl.y,
              vx: (Math.random() - 0.5) * 4,
              vy: (Math.random() - 0.5) * 4,
              life: 15,
              maxLife: 15,
              size: 3,
              color: bl.color,
              alpha: 1,
              shape: 'star',
            });
          }

          setPlayer((prev) => ({ ...prev, score: prev.score + 25 }));
          bulletsRef.current.splice(i, 1);

          if (b.hp <= 0) {
            onBossDefeated();
          }
          continue;
        }

        if (bl.x > 980) bulletsRef.current.splice(i, 1);
      }

      // 2. Enemy Bullets
      for (let i = enemyBulletsRef.current.length - 1; i >= 0; i--) {
        const eb = enemyBulletsRef.current[i];
        eb.x += eb.vx;
        eb.y += eb.vy;

        c.save();
        c.fillStyle = eb.color;
        c.beginPath();
        c.arc(eb.x, eb.y, eb.size, 0, Math.PI * 2);
        c.fill();
        c.restore();

        // Hit player check
        if (!isInvulnerableRef.current && Math.hypot(eb.x - player.x, eb.y - player.y) < 22) {
          enemyBulletsRef.current.splice(i, 1);

          // Shield pop check
          if (player.shield) {
            setPlayer((prev) => ({
              ...prev,
              shield: false,
              shieldCooldown: 480, // 8s
            }));
            sound.playHitSound(false);
          } else {
            sound.playHitSound(true);
            setPlayer((prev) => {
              const nextHp = prev.hp - eb.damage;
              if (nextHp <= 0) {
                // Gentle revival with encouragement
                return {
                  ...prev,
                  hp: Math.round(prev.maxHp * 0.7),
                };
              }
              return { ...prev, hp: nextHp };
            });
          }
          continue;
        }

        if (eb.x < -30) enemyBulletsRef.current.splice(i, 1);
      }
    };

    animationFrameRef.current = requestAnimationFrame(render);
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [boss, currentChapter, onBossDefeated, player, setBoss, setPlayer, shootMagic]);

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      <canvas
        ref={canvasRef}
        width={960}
        height={640}
        className="w-full h-full object-contain max-h-[92vh] aspect-[3/2] cursor-crosshair"
        onMouseDown={() => {
          isMouseDownRef.current = true;
          shootMagic();
        }}
        onMouseUp={() => {
          isMouseDownRef.current = false;
        }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const scaleX = 960 / rect.width;
          const scaleY = 640 / rect.height;
          const canvasX = (e.clientX - rect.left) * scaleX;
          const canvasY = (e.clientY - rect.top) * scaleY;

          // Gentle mouse follow if user prefers mouse navigation
          setPlayer((prev) => ({
            ...prev,
            targetX: Math.max(50, Math.min(480, canvasX)),
            targetY: Math.max(60, Math.min(580, canvasY)),
          }));
        }}
      />
    </div>
  );
};
