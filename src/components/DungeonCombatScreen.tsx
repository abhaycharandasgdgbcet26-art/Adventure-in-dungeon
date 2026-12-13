import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BASE_MAX_HP,
  MAX_DUNGEON_FLOOR,
  SKILLS,
  WEAPONS,
  generateFloorEncounter,
  getBossChestStoreChoices,
  getEffectiveSwordAtk,
  getFloorClearGoldReward,
  getNextBossFloorNumber,
  getWeaponById,
  isBossFloorNumber,
} from '../data/dungeonData';
import {
  ARENA_HEIGHT,
  ARENA_WIDTH,
  ArenaParticle,
  ArenaProjectile,
  CanvasFloatingText,
  FighterAction,
  FighterEntity,
  GROUND_Y,
  InputState,
  SKILL_ACCENT_HEX,
  STAGE_LEFT,
  STAGE_RIGHT,
  SlashArc,
  createEnemyFighter,
  createPlayerFighter,
  renderShadowArena,
  spawnParticles,
} from '../engine/shadowFightEngine';
import { CombatLogEntry, Enemy, GameScreen, RunStats, SkillId, Weapon } from '../types/game';
import { soundFX } from '../utils/sound';
import { BossChestIllustration, DungeonBackdrop, HeroPortrait } from './DungeonArtwork';

interface DungeonCombatScreenProps {
  selectedSkill: SkillId;
  floor: number;
  playerHp: number;
  equippedWeaponId: string;
  unlockedWeaponIds: string[];
  stats: RunStats;
  screenState: Exclude<GameScreen, 'SKILL_SELECT'>;
  muted: boolean;
  onToggleMute: () => void;
  onUpdateRun: (patch: {
    floor?: number;
    playerHp?: number;
    equippedWeaponId?: string;
    unlockedWeaponIds?: string[];
    stats?: RunStats;
    screenState?: Exclude<GameScreen, 'SKILL_SELECT'>;
  }) => void;
  onReturnToSkillSelect: () => void;
  onRestartRun: () => void;
}

export const DungeonCombatScreen: React.FC<DungeonCombatScreenProps> = ({
  selectedSkill,
  floor,
  playerHp,
  equippedWeaponId,
  unlockedWeaponIds,
  stats,
  screenState,
  muted,
  onToggleMute,
  onUpdateRun,
  onReturnToSkillSelect,
  onRestartRun,
}) => {
  const skill = SKILLS[selectedSkill];
  const equippedWeapon = getWeaponById(equippedWeaponId);
  const bonusMaxHp = stats.bonusMaxHp ?? 0;
  const bonusAtk = stats.bonusAtk ?? 0;
  const effectiveMaxHp = BASE_MAX_HP + bonusMaxHp;
  const swordAtk = getEffectiveSwordAtk(equippedWeapon, selectedSkill, bonusAtk);
  const nextBossFloor = getNextBossFloorNumber(floor);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // React UI state synced cleanly from the 60fps simulation
  const [hudPlayerHp, setHudPlayerHp] = useState<number>(playerHp);
  const [hudEnemy, setHudEnemy] = useState<{
    name: string;
    hp: number;
    maxHp: number;
    atk: number;
    isBoss: boolean;
    remainingOnFloor: number;
    totalOnFloor: number;
  } | null>(null);
  const [comboDisplay, setComboDisplay] = useState<number>(0);
  const [floorSkillUsed, setFloorSkillUsed] = useState<boolean>(false);
  const [mageCooldown, setMageCooldown] = useState<number>(0);
  const [autoFight, setAutoFight] = useState<boolean>(false);
  const [bottomTab, setBottomTab] = useState<'armoury' | 'log'>('armoury');
  const [chestRewardId, setChestRewardId] = useState<string | null>(null);
  const [chestWeaponChoices, setChestWeaponChoices] = useState<Weapon[]>([]);
  const [chestPendingOpen, setChestPendingOpen] = useState<boolean>(false);
  const [relicReward, setRelicReward] = useState<{ hp: number; atk: number; gold: number } | null>(
    null
  );
  const [hudGold, setHudGold] = useState<number>(stats.gold ?? 0);
  const [lastFloorGoldReward, setLastFloorGoldReward] = useState<number>(0);
  const [storeOpen, setStoreOpen] = useState<boolean>(false);
  const [combatLog, setCombatLog] = useState<CombatLogEntry[]>([]);

  // Mutable simulation refs for 60fps loop without React re-render lag
  const simRef = useRef<{
    player: FighterEntity;
    queue: Enemy[];
    totalQueueCount: number;
    activeEnemy: FighterEntity | null;
    slashArcs: SlashArc[];
    projectiles: ArenaProjectile[];
    particles: ArenaParticle[];
    floatingTexts: CanvasFloatingText[];
    input: InputState;
    cameraShake: number;
    hitStop: number;
    timeScale: number;
    koDelay: number;
    mageCd: number;
    dashCd: number;
    skillUsed: boolean;
    comboHits: number;
    comboResetTimer: number;
    stats: RunStats;
    floorCleared: boolean;
    playerDead: boolean;
  } | null>(null);

  // Refs to latest callbacks/props for inside requestAnimationFrame
  const latestRef = useRef({
    selectedSkill,
    floor,
    equippedWeapon,
    swordAtk,
    unlockedWeaponIds,
    equippedWeaponId,
    autoFight,
    screenState,
    chestPendingOpen,
    storeOpen,
    effectiveMaxHp,
    onUpdateRun,
  });
  latestRef.current = {
    selectedSkill,
    floor,
    equippedWeapon,
    swordAtk,
    unlockedWeaponIds,
    equippedWeaponId,
    autoFight,
    screenState,
    chestPendingOpen,
    storeOpen,
    effectiveMaxHp,
    onUpdateRun,
  };

  const pushLog = useCallback((text: string, tone: CombatLogEntry['tone']) => {
    setCombatLog((prev) => [
      { id: `${Date.now()}-${Math.random()}`, turn: latestRef.current.floor, text, tone },
      ...prev.slice(0, 24),
    ]);
  }, []);

  // Initialize floor simulation whenever floor changes
  useEffect(() => {
    const encounter = generateFloorEncounter(floor);
    const first = encounter[0];
    const remaining = encounter.slice(1);
    const player = createPlayerFighter(selectedSkill, effectiveMaxHp, effectiveMaxHp, swordAtk);
    const enemyFighter = first
      ? createEnemyFighter({
          id: first.id,
          name: first.name,
          archetype: first.archetype,
          hp: first.hp,
          maxHp: first.maxHp,
          atk: first.atk,
          isBoss: first.isBoss,
        })
      : null;

    simRef.current = {
      player,
      queue: remaining,
      totalQueueCount: encounter.length,
      activeEnemy: enemyFighter,
      slashArcs: [],
      projectiles: [],
      particles: [],
      floatingTexts: [],
      input: { left: false, right: false, up: false, down: false },
      cameraShake: 0,
      hitStop: 0,
      timeScale: 1,
      koDelay: 0,
      mageCd: 0,
      dashCd: 0,
      skillUsed: false,
      comboHits: 0,
      comboResetTimer: 0,
      stats: { ...stats },
      floorCleared: false,
      playerDead: false,
    };

    setHudPlayerHp(effectiveMaxHp);
    setHudGold(stats.gold ?? 0);
    setLastFloorGoldReward(0);
    setStoreOpen(false);
    setFloorSkillUsed(false);
    setMageCooldown(0);
    setComboDisplay(0);
    setChestRewardId(null);
    setChestWeaponChoices([]);
    setChestPendingOpen(false);
    setRelicReward(null);
    if (enemyFighter) {
      setHudEnemy({
        name: enemyFighter.name,
        hp: enemyFighter.hp,
        maxHp: enemyFighter.maxHp,
        atk: enemyFighter.atk,
        isBoss: Boolean(enemyFighter.isBoss),
        remainingOnFloor: encounter.length,
        totalOnFloor: encounter.length,
      });
    }
    pushLog(
      floor % 10 === 0
        ? `Boss Duel on Floor ${floor}: ${first?.name ?? 'Boss'}!`
        : `Floor ${floor} Duel started against ${encounter.length} challenger(s).`,
      'system'
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [floor]);

  // Keep player ATK synced if player swaps weapons in Armoury mid-floor
  useEffect(() => {
    if (simRef.current) {
      simRef.current.player.atk = swordAtk;
    }
  }, [swordAtk]);

  // Trigger player combat actions
  const performLightAttack = useCallback(() => {
    const sim = simRef.current;
    if (!sim || latestRef.current.screenState !== 'COMBAT' || sim.floorCleared || sim.playerDead)
      return;
    const p = sim.player;
    if (p.action === 'hurt' || p.action === 'ko' || p.action === 'heavy' || p.action === 'skill')
      return;

    const canChain =
      (p.action === 'light1' || p.action === 'light2') && p.actionTimer >= p.actionDuration * 0.55;
    const isFree =
      p.action === 'idle' || p.action === 'walk' || p.action === 'jump' || p.action === 'guard';

    if (!isFree && !canChain) return;

    let nextStep = 1;
    if (p.action === 'light1' || (p.comboWindow > 0 && p.comboStep === 1)) nextStep = 2;
    else if (p.action === 'light2' || (p.comboWindow > 0 && p.comboStep === 2)) nextStep = 3;

    const actionName: FighterAction =
      nextStep === 1 ? 'light1' : nextStep === 2 ? 'light2' : 'light3';
    p.action = actionName;
    p.actionTimer = 0;
    p.actionDuration = nextStep === 3 ? 0.34 : 0.25;
    p.hasHitThisSwing = false;
    p.comboStep = nextStep;
    p.comboWindow = 0.48;
    p.vx = p.facing * (nextStep === 3 ? 280 : 120);
    soundFX.playWhoosh(false);
  }, []);

  const performHeavyAttack = useCallback(() => {
    const sim = simRef.current;
    if (!sim || latestRef.current.screenState !== 'COMBAT' || sim.floorCleared || sim.playerDead)
      return;
    const p = sim.player;
    if (
      p.action !== 'idle' &&
      p.action !== 'walk' &&
      p.action !== 'jump' &&
      p.action !== 'guard'
    )
      return;

    p.action = 'heavy';
    p.actionTimer = 0;
    p.actionDuration = 0.44;
    p.hasHitThisSwing = false;
    p.vx = p.facing * 170;
    soundFX.playWhoosh(true);
  }, []);

  const performDash = useCallback((dir?: 1 | -1) => {
    const sim = simRef.current;
    if (!sim || latestRef.current.screenState !== 'COMBAT' || sim.floorCleared || sim.playerDead)
      return;
    const p = sim.player;
    if (sim.dashCd > 0 || p.action === 'hurt' || p.action === 'ko') return;

    const dashDir = dir ?? (sim.input.left ? -1 : sim.input.right ? 1 : p.facing);
    p.action = 'dash';
    p.actionTimer = 0;
    p.actionDuration = 0.22;
    p.invulnTimer = 0.22;
    p.vx = dashDir * 640;
    sim.dashCd = 0.55;
    soundFX.playWhoosh(false);
  }, []);

  const performJump = useCallback(() => {
    const sim = simRef.current;
    if (!sim || latestRef.current.screenState !== 'COMBAT' || sim.floorCleared || sim.playerDead)
      return;
    const p = sim.player;
    if (p.y >= GROUND_Y - 2 && p.action !== 'hurt' && p.action !== 'ko') {
      p.vy = -590;
      p.action = 'jump';
      p.actionTimer = 0;
      p.actionDuration = 0.55;
    }
  }, []);

  const performDisciplineSkill = useCallback(() => {
    const sim = simRef.current;
    if (!sim || latestRef.current.screenState !== 'COMBAT' || sim.floorCleared || sim.playerDead)
      return;
    const p = sim.player;
    const currSkill = latestRef.current.selectedSkill;

    if (currSkill === 'mage') {
      if (sim.mageCd > 0) return;
      p.action = 'skill';
      p.actionTimer = 0;
      p.actionDuration = 0.34;
      sim.mageCd = 2.4;
      setMageCooldown(2.4);
      soundFX.playFireMagic();

      // Launch blazing Fire Wave across the arena
      sim.projectiles.push({
        id: `fire-${Date.now()}`,
        fromPlayer: true,
        x: p.x + p.facing * 42,
        y: GROUND_Y - 62,
        vx: p.facing * 720,
        radius: 30,
        color: '#FF6B2B',
        damage: Math.max(8, Math.round(p.atk * 0.45)),
        pctHpDamage: 0.035,
        hitIds: new Set<string>(),
        life: 1.4,
      });

      // Scorch any queued reserve challengers on the floor (-3.5% HP)
      if (sim.queue.length > 0) {
        sim.queue = sim.queue.map((q) => {
          const burn = Math.max(4, Math.ceil(q.maxHp * 0.035));
          return { ...q, hp: Math.max(1, q.hp - burn) };
        });
      }
      pushLog(`Cast Fire Magic wave (-3.5% Enemy HP + Ember)!`, 'fire');
      return;
    }

    if (sim.skillUsed) return;

    if (currSkill === 'healer') {
      sim.skillUsed = true;
      setFloorSkillUsed(true);
      const healAmt = Math.round(BASE_MAX_HP * 0.3);
      const nextHp = Math.min(BASE_MAX_HP, p.hp + healAmt);
      const actual = nextHp - p.hp;
      p.hp = nextHp;
      p.invulnTimer = 0.45;
      setHudPlayerHp(nextHp);
      sim.stats.totalHealed += actual;
      soundFX.playHeal();
      spawnParticles(sim.particles, p.x, p.y - 55, '#10B981', 22, 220);
      sim.floatingTexts.push({
        x: p.x,
        y: p.y - 115,
        vy: -55,
        text: `+${actual || healAmt} HP`,
        color: '#10B981',
        life: 0.9,
        maxLife: 0.9,
        scale: 1.2,
      });
      pushLog(`Restorative Light restored +${actual} HP!`, 'heal');
      return;
    }

    if (currSkill === 'defender') {
      sim.skillUsed = true;
      setFloorSkillUsed(true);
      p.bastionTimer = 1.6;
      soundFX.playShield();
      spawnParticles(sim.particles, p.x, p.y - 55, '#22D3EE', 18, 200);
      sim.floatingTexts.push({
        x: p.x,
        y: p.y - 115,
        vy: -45,
        text: 'BASTION PARRY',
        color: '#22D3EE',
        life: 0.9,
        maxLife: 0.9,
        scale: 1.15,
      });
      pushLog(`Bastion Parry active! Absorbs 85% damage & counters.`, 'system');
      return;
    }

    if (currSkill === 'attacker') {
      sim.skillUsed = true;
      setFloorSkillUsed(true);
      p.action = 'skill';
      p.actionTimer = 0;
      p.actionDuration = 0.32;
      p.hasHitThisSwing = false;
      p.invulnTimer = 0.3;
      p.vx = p.facing * 760;
      soundFX.playWhoosh(true);
      sim.floatingTexts.push({
        x: p.x,
        y: p.y - 115,
        vy: -45,
        text: 'CRIMSON DASH!',
        color: '#FBBF24',
        life: 0.85,
        maxLife: 0.85,
        scale: 1.2,
      });
    }
  }, [pushLog]);

  const handleClaimChestWeapon = useCallback(
    (weapon: Weapon) => {
      soundFX.playSelect();
      const nextUnlocked = unlockedWeaponIds.includes(weapon.id)
        ? unlockedWeaponIds
        : [...unlockedWeaponIds, weapon.id];
      const baseStats = simRef.current?.stats ?? stats;
      const nextStats: RunStats = {
        ...baseStats,
        chestsOpened:
          chestRewardId === null ? (baseStats.chestsOpened ?? 0) + 1 : (baseStats.chestsOpened ?? 0),
      };
      if (simRef.current) {
        simRef.current.stats = nextStats;
      }
      setChestRewardId(weapon.id);
      onUpdateRun({
        unlockedWeaponIds: nextUnlocked,
        equippedWeaponId: weapon.id,
        stats: nextStats,
      });
      pushLog(`Claimed ${weapon.name} from Boss Chest!`, 'loot');
    },
    [unlockedWeaponIds, stats, chestRewardId, onUpdateRun, pushLog]
  );

  const handleOpenBossChest = useCallback(() => {
    if (!chestPendingOpen) return;
    soundFX.playChestUnlock();
    setChestPendingOpen(false);

    if (simRef.current) {
      spawnParticles(simRef.current.particles, 740, GROUND_Y - 30, '#FBBF24', 32, 340);
      spawnParticles(simRef.current.particles, 740, GROUND_Y - 30, '#FF6B2B', 16, 260);
    }

    const baseStats = simRef.current?.stats ?? stats;

    if (chestWeaponChoices.length > 0) {
      const primaryWeapon = chestWeaponChoices[0];
      const nextUnlocked = unlockedWeaponIds.includes(primaryWeapon.id)
        ? unlockedWeaponIds
        : [...unlockedWeaponIds, primaryWeapon.id];
      const nextStats: RunStats = {
        ...baseStats,
        chestsOpened: (baseStats.chestsOpened ?? 0) + 1,
      };
      if (simRef.current) {
        simRef.current.stats = nextStats;
      }
      setChestRewardId(primaryWeapon.id);
      onUpdateRun({
        unlockedWeaponIds: nextUnlocked,
        equippedWeaponId: primaryWeapon.id,
        stats: nextStats,
      });
      pushLog(`Opened Boss Chest! Store weapon ${primaryWeapon.name} unlocked & equipped.`, 'loot');
    } else if (relicReward) {
      const nextStats: RunStats = {
        ...baseStats,
        chestsOpened: (baseStats.chestsOpened ?? 0) + 1,
        bonusMaxHp: (baseStats.bonusMaxHp ?? 0) + relicReward.hp,
        bonusAtk: (baseStats.bonusAtk ?? 0) + relicReward.atk,
        gold: (baseStats.gold ?? 0) + relicReward.gold,
      };
      if (simRef.current) {
        simRef.current.stats = nextStats;
      }
      setHudGold(nextStats.gold ?? 0);
      onUpdateRun({
        playerHp: BASE_MAX_HP + (nextStats.bonusMaxHp ?? 0),
        stats: nextStats,
      });
      pushLog(
        `Opened Boss Chest! Gained +${relicReward.hp} Max HP, +${relicReward.atk} ATK, and +${relicReward.gold}G.`,
        'loot'
      );
    }
  }, [chestPendingOpen, chestWeaponChoices, relicReward, unlockedWeaponIds, stats, onUpdateRun, pushLog]);

  const handleBuyStoreWeapon = useCallback(
    (weapon: Weapon) => {
      const baseStats = simRef.current?.stats ?? stats;
      const currentGold = Math.max(baseStats.gold ?? 0, hudGold);
      if (unlockedWeaponIds.includes(weapon.id) || currentGold < weapon.costGold) return;
      soundFX.playChestUnlock();
      const nextUnlocked = [...unlockedWeaponIds, weapon.id];
      const nextGold = currentGold - weapon.costGold;
      const nextStats: RunStats = {
        ...baseStats,
        gold: nextGold,
      };
      if (simRef.current) {
        simRef.current.stats = nextStats;
      }
      setHudGold(nextGold);
      onUpdateRun({
        unlockedWeaponIds: nextUnlocked,
        equippedWeaponId: weapon.id,
        stats: nextStats,
      });
      pushLog(`Purchased ${weapon.name} from Store for ${weapon.costGold}G!`, 'loot');
    },
    [stats, hudGold, unlockedWeaponIds, onUpdateRun, pushLog]
  );

  // Keyboard Listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      if (latestRef.current.storeOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setStoreOpen(false);
        }
        return;
      }

      if (latestRef.current.screenState === 'FLOOR_CLEAR') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (chestPendingOpen) {
            handleOpenBossChest();
            return;
          }
          const f = latestRef.current.floor;
          soundFX.playSelect();
          if (f >= MAX_DUNGEON_FLOOR) {
            latestRef.current.onUpdateRun({
              playerHp: latestRef.current.effectiveMaxHp,
              screenState: 'VICTORY',
            });
          } else {
            latestRef.current.onUpdateRun({
              floor: f + 1,
              playerHp: latestRef.current.effectiveMaxHp,
              screenState: 'COMBAT',
            });
          }
        }
        return;
      }

      const sim = simRef.current;
      if (!sim) return;

      if (key === 'a' || e.key === 'ArrowLeft') {
        sim.input.left = true;
      } else if (key === 'd' || e.key === 'ArrowRight') {
        sim.input.right = true;
      } else if (key === 'w' || e.key === 'ArrowUp') {
        e.preventDefault();
        performJump();
      } else if (key === 's' || e.key === 'ArrowDown') {
        e.preventDefault();
        sim.input.down = true;
      } else if (key === 'j' || e.key === ' ') {
        e.preventDefault();
        performLightAttack();
      } else if (key === 'k') {
        e.preventDefault();
        performHeavyAttack();
      } else if (key === 'l' || e.key === 'Shift') {
        e.preventDefault();
        performDash();
      } else if (key === 'e') {
        e.preventDefault();
        performDisciplineSkill();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const sim = simRef.current;
      if (!sim) return;
      const key = e.key.toLowerCase();
      if (key === 'a' || e.key === 'ArrowLeft') sim.input.left = false;
      if (key === 'd' || e.key === 'ArrowRight') sim.input.right = false;
      if (key === 's' || e.key === 'ArrowDown') sim.input.down = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    performJump,
    performLightAttack,
    performHeavyAttack,
    performDash,
    performDisciplineSkill,
    chestPendingOpen,
    handleOpenBossChest,
    effectiveMaxHp,
  ]);

  // Main 60fps Shadow Fight Game Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let totalTime = 0;

    const handleFloorComplete = () => {
      const sim = simRef.current;
      if (!sim || sim.floorCleared) return;
      sim.floorCleared = true;

      const { floor: currFloor, unlockedWeaponIds: unlocked, onUpdateRun } = latestRef.current;
      const isBossFloor = isBossFloorNumber(currFloor);
      const storeChoices = isBossFloor ? getBossChestStoreChoices(currFloor, unlocked) : [];
      const floorGoldBonus = getFloorClearGoldReward(currFloor);

      if (isBossFloor) {
        setAutoFight(false);
        setChestPendingOpen(true);
        setChestWeaponChoices(storeChoices);
        setChestRewardId(null);
        if (storeChoices.length === 0) {
          setRelicReward({ hp: 20, atk: 4, gold: 250 });
        } else {
          setRelicReward(null);
        }
        soundFX.playChestUnlock();
        pushLog(`Boss defeated! A Boss Chest appeared on Floor ${currFloor}.`, 'loot');
      } else {
        soundFX.playHeal();
      }

      const nextGold = (sim.stats.gold ?? 0) + floorGoldBonus;
      const nextStats: RunStats = {
        ...sim.stats,
        gold: nextGold,
        bossesDefeated: isBossFloor ? sim.stats.bossesDefeated + 1 : sim.stats.bossesDefeated,
      };
      sim.stats = nextStats;
      setHudGold(nextGold);
      setLastFloorGoldReward(floorGoldBonus);
      pushLog(`Cleared Floor ${currFloor}! +${floorGoldBonus}G floor reward.`, 'loot');

      onUpdateRun({
        playerHp: latestRef.current.effectiveMaxHp,
        stats: nextStats,
        screenState: 'FLOOR_CLEAR',
      });
    };

    const tick = (now: number) => {
      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const sim = simRef.current;

      if (sim && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        const dt = sim.hitStop > 0 ? 0 : rawDt * sim.timeScale;
        if (sim.hitStop > 0) {
          sim.hitStop = Math.max(0, sim.hitStop - rawDt);
        } else {
          totalTime += dt;
        }

        const p = sim.player;
        const e = sim.activeEnemy;

        // Cooldowns & timers
        if (sim.mageCd > 0) {
          sim.mageCd = Math.max(0, sim.mageCd - rawDt);
          setMageCooldown(Number(sim.mageCd.toFixed(1)));
        }
        if (sim.dashCd > 0) sim.dashCd = Math.max(0, sim.dashCd - rawDt);
        if (sim.cameraShake > 0) sim.cameraShake = Math.max(0, sim.cameraShake - rawDt * 28);
        if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - rawDt);
        if (p.bastionTimer > 0) p.bastionTimer = Math.max(0, p.bastionTimer - rawDt);
        if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - rawDt);
        if (p.comboWindow > 0) p.comboWindow = Math.max(0, p.comboWindow - rawDt);
        if (sim.comboResetTimer > 0) {
          sim.comboResetTimer -= rawDt;
          if (sim.comboResetTimer <= 0) {
            sim.comboHits = 0;
            setComboDisplay(0);
          }
        }

        if (e) {
          if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - rawDt);
          if (e.guardBrokenTimer > 0) e.guardBrokenTimer = Math.max(0, e.guardBrokenTimer - rawDt);
        }

        // Only update combat physics while on COMBAT screen and Store modal is closed
        if (latestRef.current.screenState === 'COMBAT' && !latestRef.current.storeOpen && dt > 0) {
          // Optional Smart Auto-Fight AI for player
          if (latestRef.current.autoFight && e && e.hp > 0 && p.hp > 0) {
            const dist = Math.abs(e.x - p.x);
            const dirToEnemy: 1 | -1 = e.x >= p.x ? 1 : -1;
            p.facing = dirToEnemy;

            sim.input.left = false;
            sim.input.right = false;
            sim.input.down = false;

            if (e.windupGlow && dist < (e.archetype === 'slime' || e.archetype === 'hound' ? 175 : 135)) {
              if (latestRef.current.selectedSkill === 'defender' && !sim.skillUsed) {
                performDisciplineSkill();
              } else {
                sim.input.down = true; // Smart block!
              }
            } else if (
              latestRef.current.selectedSkill === 'healer' &&
              !sim.skillUsed &&
              p.hp <= BASE_MAX_HP * 0.65
            ) {
              performDisciplineSkill();
            } else if (
              latestRef.current.selectedSkill === 'mage' &&
              sim.mageCd <= 0 &&
              dist > 140
            ) {
              performDisciplineSkill();
            } else if (
              latestRef.current.selectedSkill === 'attacker' &&
              !sim.skillUsed &&
              dist < 220
            ) {
              performDisciplineSkill();
            } else if (dist > 102) {
              if (dirToEnemy === 1) sim.input.right = true;
              else sim.input.left = true;
            } else if (e.action === 'guard') {
              performHeavyAttack();
            } else {
              performLightAttack();
            }
          }

          // 1. Update Player Kinematics
          const isPlayerActionLocked =
            p.action === 'light1' ||
            p.action === 'light2' ||
            p.action === 'light3' ||
            p.action === 'heavy' ||
            p.action === 'skill' ||
            p.action === 'dash' ||
            p.action === 'hurt' ||
            p.action === 'ko';

          if (p.action === 'dash') {
            p.afterimages.push({ x: p.x, y: p.y, alpha: 0.9, facing: p.facing });
          }
          p.afterimages.forEach((img) => {
            img.alpha -= dt * 4.5;
          });
          p.afterimages = p.afterimages.filter((img) => img.alpha > 0);

          if (!isPlayerActionLocked) {
            if (e && e.hp > 0) {
              p.facing = e.x >= p.x ? 1 : -1;
            }
            if (sim.input.down && p.y >= GROUND_Y - 2) {
              p.action = 'guard';
              p.vx = 0;
            } else if (sim.input.left && !sim.input.right) {
              p.vx = -290;
              if (p.y >= GROUND_Y - 2) p.action = 'walk';
            } else if (sim.input.right && !sim.input.left) {
              p.vx = 290;
              if (p.y >= GROUND_Y - 2) p.action = 'walk';
            } else {
              p.vx = 0;
              if (p.y >= GROUND_Y - 2) p.action = 'idle';
            }
          } else {
            p.actionTimer += dt;
            if (p.action === 'hurt' || p.action === 'light1' || p.action === 'light2') {
              p.vx *= Math.pow(0.05, dt);
            }
            if (p.action !== 'ko' && p.actionTimer >= p.actionDuration) {
              p.action = p.y < GROUND_Y - 2 ? 'jump' : 'idle';
              p.actionTimer = 0;
              p.vx = 0;
            }
          }

          // Gravity & Position
          p.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, p.x + p.vx * dt));
          p.vy += 1550 * dt;
          p.y += p.vy * dt;
          if (p.y >= GROUND_Y) {
            p.y = GROUND_Y;
            p.vy = 0;
            if (p.action === 'jump') p.action = 'idle';
          }

          // Player Attack Hitbox Resolution
          if (
            e &&
            e.hp > 0 &&
            !p.hasHitThisSwing &&
            (p.action === 'light1' ||
              p.action === 'light2' ||
              p.action === 'light3' ||
              p.action === 'heavy' ||
              (p.action === 'skill' && latestRef.current.selectedSkill === 'attacker'))
          ) {
            const progress = p.actionTimer / Math.max(0.01, p.actionDuration);
            const hitStart = p.action === 'heavy' ? 0.44 : 0.3;
            const hitEnd = 0.78;

            if (progress >= hitStart && progress <= hitEnd) {
              const reach =
                p.action === 'heavy' ? 132 : p.action === 'skill' ? 185 : p.action === 'light3' ? 128 : 114;
              const dx = (e.x - p.x) * p.facing;
              const dy = Math.abs(e.y - p.y);
              const inHorizontalRange =
                p.action === 'skill' ? Math.abs(e.x - p.x) <= reach : dx >= -24 && dx <= reach;

              if (inHorizontalRange && dy <= 95) {
                p.hasHitThisSwing = true;

                // Spawn glowing SlashArc
                const arcColor =
                  p.action === 'heavy' || p.action === 'skill'
                    ? '#FBBF24'
                    : SKILL_ACCENT_HEX[latestRef.current.selectedSkill];
                sim.slashArcs.push({
                  x: p.x + p.facing * 26,
                  y: p.y - 60,
                  facing: p.facing,
                  radius: p.action === 'heavy' ? 76 : 62,
                  startAngle: p.action === 'light2' ? 0.8 : -1.1,
                  endAngle: p.action === 'light2' ? -1.3 : 1.0,
                  color: arcColor,
                  life: 0.18,
                  maxLife: 0.18,
                  width: p.action === 'heavy' ? 12 : 8,
                });

                const isHeavy = p.action === 'heavy';
                const isCrimsonSkill = p.action === 'skill';
                const isEnemyGuarding = e.action === 'guard' && !isHeavy && !isCrimsonSkill;

                if (isEnemyGuarding) {
                  const chipDmg = Math.max(2, Math.round(p.atk * 0.25));
                  e.hp = Math.max(0, e.hp - chipDmg);
                  e.vx = p.facing * 110;
                  soundFX.playParryClang();
                  spawnParticles(sim.particles, e.x - e.facing * 20, e.y - 60, '#22D3EE', 12, 260);
                  sim.floatingTexts.push({
                    x: e.x,
                    y: e.y - 110,
                    vy: -45,
                    text: `BLOCKED (-${chipDmg})`,
                    color: '#22D3EE',
                    life: 0.7,
                    maxLife: 0.7,
                    scale: 0.95,
                  });
                } else {
                  const isCrit =
                    isCrimsonSkill || Math.random() < latestRef.current.equippedWeapon.critBonus;
                  let mult = 1;
                  if (p.action === 'light2') mult = 1.08;
                  if (p.action === 'light3') mult = 1.25;
                  if (isHeavy) mult = 1.45;
                  if (isCrimsonSkill) mult = 1.85;
                  if (isCrit && !isCrimsonSkill) mult *= 1.45;

                  const dmg = Math.max(4, Math.round(p.atk * mult));
                  e.hp = Math.max(0, e.hp - dmg);
                  e.hitFlash = 0.1;
                  e.windupGlow = false;
                  sim.stats.totalDamageDealt += dmg;

                  const wasGuardBreak = e.action === 'guard' && (isHeavy || isCrimsonSkill);
                  if (wasGuardBreak) {
                    e.guardBrokenTimer = 1.0;
                  }

                  e.action = e.hp <= 0 ? 'ko' : 'hurt';
                  e.actionTimer = 0;
                  e.actionDuration = e.hp <= 0 ? 0.9 : isHeavy ? 0.34 : 0.22;
                  e.vx = p.facing * (isHeavy || p.action === 'light3' ? 270 : 140);

                  sim.hitStop = isHeavy || isCrit ? 0.045 : 0.022;
                  sim.cameraShake = isHeavy || isCrit ? 7 : 3.5;

                  sim.comboHits += 1;
                  sim.comboResetTimer = 1.8;
                  setComboDisplay(sim.comboHits);

                  soundFX.playSlash(isCrit);
                  const hitParticleColor =
                    e.archetype === 'slime'
                      ? isCrit
                        ? '#F48C72'
                        : '#99AA2E'
                      : isCrit
                        ? '#FBBF24'
                        : '#FF6B2B';
                  spawnParticles(
                    sim.particles,
                    e.x,
                    e.archetype === 'slime' ? e.y - 32 : e.y - 58,
                    hitParticleColor,
                    isCrit ? 16 : 10,
                    280
                  );

                  sim.floatingTexts.push({
                    x: e.x,
                    y: e.y - 115,
                    vy: -60,
                    text: wasGuardBreak
                      ? `GUARD BREAK -${dmg}!`
                      : isCrit
                        ? `CRIT -${dmg}!`
                        : `-${dmg}`,
                    color: isCrit || wasGuardBreak ? '#FBBF24' : '#F3F4F6',
                    life: 0.85,
                    maxLife: 0.85,
                    scale: isCrit || wasGuardBreak ? 1.22 : 1,
                  });

                  if (e.hp <= 0) {
                    const goldGain = e.isBoss
                      ? 45 + latestRef.current.floor * 6
                      : 12 + latestRef.current.floor * 3;
                    sim.stats.monstersSlain += 1;
                    sim.stats.gold = (sim.stats.gold ?? 0) + goldGain;
                    setHudGold(sim.stats.gold);
                    sim.timeScale = 0.38;
                    sim.koDelay = 0.72;
                    soundFX.playKO();
                    pushLog(`Defeated ${e.name}! +${goldGain}G`, 'player');
                  }
                }
              }
            }
          }

          // 2. Update Active Enemy AI & Kinematics
          if (e) {
            if (e.hp <= 0) {
              e.actionTimer += dt;
              e.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, e.x + e.vx * dt));
              e.vx *= Math.pow(0.05, dt);

              sim.koDelay -= rawDt;
              if (sim.koDelay <= 0) {
                sim.timeScale = 1;
                if (sim.queue.length > 0) {
                  const nextEnemyData = sim.queue.shift()!;
                  const nextFighter = createEnemyFighter({
                    id: nextEnemyData.id,
                    name: nextEnemyData.name,
                    archetype: nextEnemyData.archetype,
                    hp: nextEnemyData.hp,
                    maxHp: nextEnemyData.maxHp,
                    atk: nextEnemyData.atk,
                    isBoss: nextEnemyData.isBoss,
                  });
                  nextFighter.x = STAGE_RIGHT - 30;
                  sim.activeEnemy = nextFighter;
                  pushLog(`Next challenger enters: ${nextFighter.name}!`, 'system');
                } else {
                  sim.activeEnemy = null;
                  handleFloorComplete();
                }
              }
            } else {
              // Alive Enemy AI
              const dist = Math.abs(e.x - p.x);
              const dirToPlayer: 1 | -1 = p.x >= e.x ? 1 : -1;

              const isEnemyLocked =
                e.action === 'light1' ||
                e.action === 'heavy' ||
                e.action === 'hurt' ||
                e.action === 'guard';

              if (!isEnemyLocked) {
                e.facing = dirToPlayer;
                e.aiThinkTimer -= dt;
                const isSlime = e.archetype === 'slime';
                const isHound = e.archetype === 'hound';
                const idealRange = isSlime ? 148 : isHound ? 136 : e.isBoss ? 116 : 98;

                if (dist > idealRange + 14) {
                  e.action = 'walk';
                  e.vx = dirToPlayer * (isSlime ? 185 : isHound ? 245 : e.isBoss ? 175 : 210);
                } else {
                  e.vx = 0;
                  e.action = 'idle';
                  if (e.aiThinkTimer <= 0 && p.hp > 0) {
                    const roll = Math.random();
                    const guardChance = isSlime || isHound ? 0.12 : 0.22;
                    if (
                      roll < guardChance &&
                      e.guardBrokenTimer <= 0 &&
                      (p.action === 'light1' || p.action === 'light2')
                    ) {
                      e.action = 'guard';
                      e.actionTimer = 0;
                      e.actionDuration = 0.55;
                      e.aiThinkTimer = 0.55;
                    } else if (roll < 0.68) {
                      // Telegraphed Light Slash (or Slime Body Tackle / Hound Quick Bite)
                      e.action = 'light1';
                      e.actionTimer = 0;
                      e.actionDuration = isSlime ? 0.68 : isHound ? 0.60 : e.isBoss ? 0.62 : 0.58;
                      e.hasHitThisSwing = false;
                      e.windupGlow = true;
                      e.aiThinkTimer = isSlime ? 0.62 : isHound ? 0.52 : e.isBoss ? 0.52 : 0.68;
                    } else {
                      // Telegraphed Heavy Strike (or Slime Heavy Body Tackle / Hound Feral Bite)
                      e.action = 'heavy';
                      e.actionTimer = 0;
                      e.actionDuration = isSlime ? 0.84 : isHound ? 0.78 : e.isBoss ? 0.78 : 0.74;
                      e.hasHitThisSwing = false;
                      e.windupGlow = true;
                      e.aiThinkTimer = isSlime ? 0.76 : isHound ? 0.68 : e.isBoss ? 0.65 : 0.85;
                    }
                  }
                }
              } else {
                const isSlime = e.archetype === 'slime';
                const isHound = e.archetype === 'hound';
                const isLungeMob = isSlime || isHound;
                e.actionTimer += dt;
                const prog = e.actionTimer / Math.max(0.01, e.actionDuration);

                if (e.action === 'hurt') {
                  e.vx *= Math.pow(0.05, dt);
                } else if (isLungeMob && (e.action === 'light1' || e.action === 'heavy')) {
                  const windEnd = isHound ? (e.action === 'heavy' ? 0.44 : 0.38) : 0.42;
                  const lungeEnd = isHound ? (e.action === 'heavy' ? 0.76 : 0.72) : 0.78;
                  if (prog < windEnd) {
                    e.vx = 0;
                  } else if (prog < lungeEnd) {
                    if (!e.hasHitThisSwing) {
                      const lungeSpeed = isHound
                        ? e.action === 'heavy'
                          ? 580
                          : 480
                        : e.action === 'heavy'
                          ? 560
                          : 450;
                      e.vx = e.facing * lungeSpeed;
                    } else {
                      e.vx *= Math.pow(0.08, dt);
                    }
                  } else {
                    e.vx *= Math.pow(0.04, dt);
                  }
                } else {
                  e.vx = 0;
                }

                // Enemy Hitbox Frame (after clear windup!)
                if (
                  !e.hasHitThisSwing &&
                  (e.action === 'light1' || e.action === 'heavy') &&
                  p.hp > 0
                ) {
                  const inHitWindow = isSlime
                    ? prog >= 0.43 && prog <= 0.78
                    : isHound
                      ? prog >= (e.action === 'heavy' ? 0.46 : 0.40) && prog <= 0.74
                      : prog >= (e.action === 'heavy' ? 0.62 : 0.55) && prog <= 0.85;

                  if (inHitWindow) {
                    if (!isLungeMob) {
                      e.hasHitThisSwing = true;
                      e.windupGlow = false;
                    } else if (prog >= 0.46) {
                      e.windupGlow = false;
                    }

                    const isAshenWarden = e.archetype === 'boss_ashen_warden';
                    const reach = isSlime
                      ? e.action === 'heavy'
                        ? 74
                        : 66
                      : isHound
                        ? e.action === 'heavy'
                          ? 84
                          : 76
                        : isAshenWarden
                          ? e.action === 'heavy'
                            ? 185
                            : 158
                          : e.isBoss
                            ? 132
                            : 112;
                    const dx = (p.x - e.x) * e.facing;
                    const dy = Math.abs(p.y - e.y);
                    const inHorizontalHit = isSlime
                      ? Math.abs(p.x - e.x) <= reach
                      : isHound
                        ? dx >= -16 && dx <= reach
                        : dx >= -20 && dx <= reach;
                    const maxHeightHit = isSlime ? 68 : isHound ? 78 : 88;

                    if (inHorizontalHit && dy <= maxHeightHit && p.invulnTimer <= 0) {
                      e.hasHitThisSwing = true;
                      e.windupGlow = false;
                      if (isSlime) {
                        // Bounce recoil on body tackle impact
                        e.vx = -e.facing * 150;
                        spawnParticles(sim.particles, e.x + e.facing * 24, e.y - 30, '#99AA2E', 10, 230);
                        spawnParticles(sim.particles, e.x + e.facing * 20, e.y - 34, '#F48C72', 6, 200);
                      } else if (isHound) {
                        // Snap recoil on Bite impact
                        e.vx = -e.facing * 110;
                        spawnParticles(sim.particles, p.x, p.y - 46, '#FBBF24', 8, 220);
                        spawnParticles(sim.particles, p.x, p.y - 48, '#EF4444', 8, 250);
                      } else if (isAshenWarden) {
                        spawnParticles(sim.particles, e.x + e.facing * 54, e.y - 68, '#FBBF24', 10, 280);
                        spawnParticles(sim.particles, p.x, p.y - 54, '#FB923C', 10, 260);
                      }

                      const defMult = 1 - SKILLS[latestRef.current.selectedSkill].damageReduction;
                      let dmg = Math.round(
                        e.atk * (e.action === 'heavy' ? 1.35 : 1.0) * defMult
                      );

                      if (p.bastionTimer > 0) {
                        // Defender Bastion Parry!
                        dmg = Math.max(1, Math.round(dmg * 0.15));
                        p.hp = Math.max(0, p.hp - dmg);
                        const counterDmg = p.atk;
                        e.hp = Math.max(0, e.hp - counterDmg);
                        e.hitFlash = 0.12;
                        e.action = e.hp <= 0 ? 'ko' : 'hurt';
                        e.actionTimer = 0;
                        e.actionDuration = e.hp <= 0 ? 0.9 : 0.35;
                        e.vx = -e.facing * 240;
                        soundFX.playParryClang();
                        spawnParticles(sim.particles, p.x, p.y - 58, '#22D3EE', 18, 280);
                        sim.floatingTexts.push({
                          x: e.x,
                          y: e.y - 115,
                          vy: -55,
                          text: `COUNTER -${counterDmg}!`,
                          color: '#22D3EE',
                          life: 0.9,
                          maxLife: 0.9,
                          scale: 1.15,
                        });
                        if (e.hp <= 0) {
                          const goldGain = e.isBoss
                            ? 45 + latestRef.current.floor * 6
                            : 12 + latestRef.current.floor * 3;
                          sim.stats.monstersSlain += 1;
                          sim.stats.gold = (sim.stats.gold ?? 0) + goldGain;
                          setHudGold(sim.stats.gold);
                          sim.timeScale = 0.38;
                          sim.koDelay = 0.72;
                          soundFX.playKO();
                        }
                      } else if (p.action === 'guard') {
                        dmg = Math.max(1, Math.round(dmg * 0.3));
                        p.hp = Math.max(0, p.hp - dmg);
                        p.vx = e.facing * 120;
                        soundFX.playParryClang();
                        spawnParticles(sim.particles, p.x + p.facing * 18, p.y - 58, '#22D3EE', 12, 240);
                        sim.floatingTexts.push({
                          x: p.x,
                          y: p.y - 110,
                          vy: -45,
                          text: `BLOCKED -${dmg}`,
                          color: '#22D3EE',
                          life: 0.75,
                          maxLife: 0.75,
                          scale: 0.95,
                        });
                      } else {
                        dmg = Math.max(1, dmg);
                        p.hp = Math.max(0, p.hp - dmg);
                        p.hitFlash = 0.1;
                        p.action = p.hp <= 0 ? 'ko' : 'hurt';
                        p.actionTimer = 0;
                        p.actionDuration = p.hp <= 0 ? 0.9 : 0.24;
                        p.vx = e.facing * (isSlime ? 235 : isHound ? 210 : 200);
                        sim.cameraShake = isSlime || isHound ? 6.5 : 5.5;
                        soundFX.playEnemyHit();
                        spawnParticles(sim.particles, p.x, p.y - 58, '#EF4444', 12, 240);
                        sim.floatingTexts.push({
                          x: p.x,
                          y: p.y - 115,
                          vy: -55,
                          text: isSlime
                            ? `TACKLE -${dmg}`
                            : isHound
                              ? `BITE -${dmg}`
                              : `-${dmg}`,
                          color: '#EF4444',
                          life: 0.85,
                          maxLife: 0.85,
                          scale: 1.1,
                        });
                      }

                      if (p.hp <= 0 && !sim.playerDead) {
                        sim.playerDead = true;
                        setAutoFight(false);
                        soundFX.playKO();
                        pushLog(`Fallen to ${e.name} on Floor ${latestRef.current.floor}.`, 'enemy');
                        latestRef.current.onUpdateRun({
                          playerHp: 0,
                          stats: sim.stats,
                          screenState: 'GAME_OVER',
                        });
                      }
                    }
                  }
                }

                if (e.actionTimer >= e.actionDuration) {
                  e.action = 'idle';
                  e.actionTimer = 0;
                  e.windupGlow = false;
                }
              }

              e.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, e.x + e.vx * dt));
            }
          }

          // 3. Update Fire Magic Projectiles
          sim.projectiles.forEach((proj) => {
            proj.x += proj.vx * dt;
            proj.life -= dt;
            if (Math.random() < 0.7) {
              spawnParticles(sim.particles, proj.x, proj.y, '#FF6B2B', 1, 90);
            }
            if (proj.fromPlayer && e && e.hp > 0 && !proj.hitIds.has(e.id)) {
              if (Math.abs(proj.x - e.x) < proj.radius + 32) {
                proj.hitIds.add(e.id);
                const pctDmg = proj.pctHpDamage ? Math.ceil(e.maxHp * proj.pctHpDamage) : 0;
                const dmg = Math.max(8, pctDmg + proj.damage);
                e.hp = Math.max(0, e.hp - dmg);
                e.hitFlash = 0.12;
                e.vx = (proj.vx >= 0 ? 1 : -1) * 190;
                sim.stats.totalDamageDealt += dmg;
                sim.cameraShake = 5;
                spawnParticles(sim.particles, e.x, e.y - 58, '#FF6B2B', 20, 310);
                sim.floatingTexts.push({
                  x: e.x,
                  y: e.y - 120,
                  vy: -60,
                  text: `FIRE -${dmg}!`,
                  color: '#FF6B2B',
                  life: 0.9,
                  maxLife: 0.9,
                  scale: 1.2,
                });
                if (e.hp <= 0) {
                  const goldGain = e.isBoss
                    ? 45 + latestRef.current.floor * 6
                    : 12 + latestRef.current.floor * 3;
                  e.action = 'ko';
                  e.actionTimer = 0;
                  e.actionDuration = 0.9;
                  sim.stats.monstersSlain += 1;
                  sim.stats.gold = (sim.stats.gold ?? 0) + goldGain;
                  setHudGold(sim.stats.gold);
                  sim.timeScale = 0.38;
                  sim.koDelay = 0.72;
                  soundFX.playKO();
                }
              }
            }
          });
          sim.projectiles = sim.projectiles.filter(
            (proj) => proj.life > 0 && proj.x > -40 && proj.x < ARENA_WIDTH + 40
          );

          // 4. Update Slash Arcs, Particles, Floating Texts
          sim.slashArcs.forEach((a) => (a.life -= dt));
          sim.slashArcs = sim.slashArcs.filter((a) => a.life > 0);

          sim.particles.forEach((pt) => {
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            pt.vy += pt.gravity * dt;
            pt.life -= dt;
          });
          sim.particles = sim.particles.filter((pt) => pt.life > 0);

          sim.floatingTexts.forEach((ft) => {
            ft.y += ft.vy * dt;
            ft.life -= dt;
          });
          sim.floatingTexts = sim.floatingTexts.filter((ft) => ft.life > 0);

          // Sync HUD smoothly
          setHudPlayerHp(p.hp);
          if (sim.activeEnemy) {
            setHudEnemy({
              name: sim.activeEnemy.name,
              hp: sim.activeEnemy.hp,
              maxHp: sim.activeEnemy.maxHp,
              atk: sim.activeEnemy.atk,
              isBoss: Boolean(sim.activeEnemy.isBoss),
              remainingOnFloor: sim.queue.length + (sim.activeEnemy.hp > 0 ? 1 : 0),
              totalOnFloor: sim.totalQueueCount,
            });
          }
        }

        // Render Frame
        if (ctx) {
          const chestVisualState = !isBossFloorNumber(latestRef.current.floor)
            ? 'none'
            : latestRef.current.screenState === 'FLOOR_CLEAR' && !latestRef.current.chestPendingOpen
              ? 'opened'
              : 'locked';

          renderShadowArena(
            ctx,
            totalTime,
            latestRef.current.floor,
            sim.player,
            sim.activeEnemy,
            sim.slashArcs,
            sim.projectiles,
            sim.particles,
            sim.floatingTexts,
            sim.cameraShake,
            chestVisualState
          );
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [performDisciplineSkill, performHeavyAttack, performLightAttack, pushLog]);

  const handleDescendNextFloor = () => {
    soundFX.playSelect();
    if (floor >= MAX_DUNGEON_FLOOR) {
      onUpdateRun({
        playerHp: effectiveMaxHp,
        screenState: 'VICTORY',
      });
      return;
    }
    onUpdateRun({
      floor: floor + 1,
      playerHp: effectiveMaxHp,
      screenState: 'COMBAT',
    });
  };

  const handleChallengeNextBoss = () => {
    if (nextBossFloor === floor && screenState === 'COMBAT') return;
    setAutoFight(false);
    soundFX.playSelect();
    onUpdateRun({
      floor: nextBossFloor,
      playerHp: effectiveMaxHp,
      screenState: 'COMBAT',
    });
  };

  const setHoldInput = (key: keyof InputState, active: boolean) => {
    if (simRef.current) {
      simRef.current.input[key] = active;
    }
  };

  const heroHpPct = Math.max(0, Math.min(100, Math.round((hudPlayerHp / effectiveMaxHp) * 100)));
  const enemyHpPct = hudEnemy
    ? Math.max(0, Math.min(100, Math.round((hudEnemy.hp / hudEnemy.maxHp) * 100)))
    : 0;
  const chestRewardWeapon = chestRewardId ? getWeaponById(chestRewardId) : null;

  return (
    <div className="relative min-h-screen w-full flex flex-col bg-dark-surface overflow-hidden">
      <DungeonBackdrop opacityClass="opacity-15" />

      {/* Top Header */}
      <header className="relative z-10 w-full bg-dark-surface-container-low/90 border-b border-dark-outline-variant px-gutter-md md:px-gutter-xl py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <span
            role="status"
            className={`inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high border border-dark-outline-variant font-mono text-label-sm tabular-nums whitespace-nowrap shrink-0 ${
              isBossFloorNumber(floor) ? 'text-gold-loot' : 'text-magic-fire'
            }`}
          >
            {isBossFloorNumber(floor) ? `FLOOR ${floor} • BOSS CHEST` : `FLOOR ${floor} / 100`}
          </span>
          <h1 className="font-display text-headline-md md:text-headline-lg text-dark-on-surface whitespace-nowrap">
            ADVENTURING IN DUNGEON
          </h1>
        </div>

        <div className="flex items-center gap-gutter-sm md:gap-gutter-md flex-wrap">
          <button
            type="button"
            onClick={() => {
              soundFX.playSelect();
              setStoreOpen(true);
            }}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded font-mono text-label-sm border border-gold-loot bg-dark-surface-container-high text-gold-loot hover:bg-dark-surface transition-colors cursor-pointer whitespace-nowrap tabular-nums"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              storefront
            </span>
            <span>Weapon Store · {hudGold}G</span>
          </button>

          {!isBossFloorNumber(floor) && (
            <button
              type="button"
              onClick={handleChallengeNextBoss}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded font-mono text-label-sm border border-gold-loot/60 bg-dark-surface-container-high text-gold-loot hover:border-gold-loot hover:bg-dark-surface transition-colors cursor-pointer whitespace-nowrap tabular-nums"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                inventory_2
              </span>
              <span>Challenge Floor {nextBossFloor} Boss</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setAutoFight((v) => !v)}
            aria-pressed={autoFight}
            className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded font-mono text-label-sm border transition-colors cursor-pointer whitespace-nowrap ${
              autoFight
                ? 'bg-dark-primary text-dark-on-primary border-magic-fire'
                : 'bg-dark-surface-container-high text-dark-on-surface-variant border-dark-outline-variant hover:text-dark-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {autoFight ? 'pause' : 'smart_toy'}
            </span>
            <span>{autoFight ? 'Auto-Fight: ON' : 'Auto-Fight'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {muted ? 'volume_off' : 'volume_up'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAutoFight(false);
              onReturnToSkillSelect();
            }}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-dark-surface-container-high border border-dark-outline-variant font-mono text-label-sm text-dark-on-surface-variant hover:text-dark-on-surface transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Disciplines</span>
          </button>
        </div>
      </header>

      {/* Main Arena Wrapper */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-md flex flex-col gap-gutter-md">
        {/* Shadow Fight Versus HUD Strip */}
        <section className="rounded-md bg-dark-surface-container/95 border border-dark-outline-variant p-gutter-md grid grid-cols-1 md:grid-cols-11 gap-gutter-md items-center">
          {/* Player Bar (5 cols) */}
          <div className="md:col-span-5 flex items-center gap-gutter-sm">
            <HeroPortrait className="w-12 h-12 rounded object-cover border-2 border-magic-fire shrink-0" />
            <div className="flex flex-col gap-1 flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-headline text-title-md text-dark-on-surface truncate">
                    Lone Swordsman
                  </span>
                  <span className={`font-mono text-label-sm ${skill.textColorClass}`}>
                    · {skill.name}
                  </span>
                </div>
                <span className="font-mono text-label-sm text-hp-crimson tabular-nums whitespace-nowrap">
                  {hudPlayerHp} / {effectiveMaxHp}
                </span>
              </div>
              <div className="w-full h-3 rounded-sm bg-dark-surface-container-high border border-dark-outline-variant overflow-hidden">
                <div
                  className="h-full bg-hp-crimson transition-transform duration-75 origin-left"
                  style={{ transform: `scaleX(${heroHpPct / 100})` }}
                />
              </div>
              <div className="flex items-center justify-between font-mono text-label-sm text-dark-on-surface-variant">
                <span className="text-gold-loot truncate">
                  {equippedWeapon.name} ({swordAtk} ATK)
                </span>
                {comboDisplay >= 2 && (
                  <span className="text-magic-fire tabular-nums">{comboDisplay} HIT COMBO</span>
                )}
              </div>
            </div>
          </div>

          {/* Center VS / Floor Badge (1 col) */}
          <div className="md:col-span-1 flex md:flex-col items-center justify-center gap-1">
            <span className="font-display text-headline-md text-magic-fire">VS</span>
            {hudEnemy && (
              <span className="font-mono text-label-sm text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                {hudEnemy.remainingOnFloor}/{hudEnemy.totalOnFloor} FOE
              </span>
            )}
          </div>

          {/* Enemy Bar (5 cols) */}
          <div className="md:col-span-5 flex flex-col gap-1">
            {hudEnemy ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-label-sm text-hp-crimson tabular-nums whitespace-nowrap">
                    {hudEnemy.hp} / {hudEnemy.maxHp}
                  </span>
                  <span
                    className={`font-headline text-title-md truncate ${
                      hudEnemy.isBoss ? 'text-gold-loot' : 'text-dark-on-surface'
                    }`}
                  >
                    {hudEnemy.isBoss ? `BOSS: ${hudEnemy.name}` : hudEnemy.name}
                  </span>
                </div>
                <div className="w-full h-3 rounded-sm bg-dark-surface-container-high border border-dark-outline-variant overflow-hidden">
                  <div
                    className={`h-full transition-transform duration-75 origin-right ${
                      hudEnemy.isBoss ? 'bg-magic-fire' : 'bg-hp-crimson'
                    }`}
                    style={{ transform: `scaleX(${enemyHpPct / 100})` }}
                  />
                </div>
                <div className="flex items-center justify-between font-mono text-label-sm text-dark-on-surface-variant">
                  <span>{skill.damageReduction > 0 ? `DEF -45% ACTIVE` : `GUARD [S]`}</span>
                  <span className="tabular-nums">{hudEnemy.atk} ATK</span>
                </div>
              </>
            ) : (
              <div className="text-right font-mono text-label-sm text-heal-emerald">
                FLOOR {floor} CLEARED
              </div>
            )}
          </div>
        </section>

        {/* Shadow Fight 2D Arena Viewport */}
        <section className="relative rounded-md bg-dark-surface-container border border-dark-outline-variant overflow-hidden shadow-2xl">
          <canvas
            ref={canvasRef}
            width={ARENA_WIDTH}
            height={ARENA_HEIGHT}
            className="w-full h-auto block select-none"
          />

          {/* Floor Clear / Interactive Boss Chest Overlay */}
          {screenState === 'FLOOR_CLEAR' && (
            <div className="absolute inset-0 bg-dark-surface/88 backdrop-blur-xs flex flex-col items-center justify-center text-center p-gutter-lg gap-gutter-md">
              <div className="flex flex-wrap items-center justify-center gap-gutter-md font-mono text-label-sm tabular-nums">
                <span className="text-heal-emerald">
                  FLOOR {floor} CLEARED • HP RESTORED TO {effectiveMaxHp}
                </span>
                {lastFloorGoldReward > 0 && (
                  <span className="inline-flex items-center gap-1 px-gutter-md py-1 rounded bg-dark-surface-container-high border border-gold-loot text-gold-loot">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      payments
                    </span>
                    <span>+{lastFloorGoldReward}G REWARD • GOLD: {hudGold}G</span>
                  </span>
                )}
              </div>

              {isBossFloorNumber(floor) ? (
                <>
                  <BossChestIllustration opened={!chestPendingOpen} />
                  <h2 className="font-display text-display-lg-mobile md:text-display-lg text-dark-on-surface">
                    {chestPendingOpen ? 'BOSS CHEST DROPPED' : 'BOSS CHEST UNLOCKED'}
                  </h2>

                  {chestPendingOpen ? (
                    <button
                      type="button"
                      onClick={handleOpenBossChest}
                      className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-gold-loot text-dark-on-primary font-label text-label-lg border border-gold-loot hover:bg-magic-fire hover:text-dark-on-surface transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        inventory_2
                      </span>
                      <span>Open Boss Chest [Enter]</span>
                    </button>
                  ) : (
                    <>
                      {chestWeaponChoices.length > 0 ? (
                        <div className="flex flex-col items-center gap-gutter-sm w-full max-w-2xl">
                          <span className="font-mono text-label-sm text-gold-loot">
                            STORE WEAPONS IN CHEST — PICK ONE TO EQUIP
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm w-full">
                            {chestWeaponChoices.map((w) => {
                              const isPicked = w.id === (chestRewardId ?? chestWeaponChoices[0].id);
                              const wAtk = getEffectiveSwordAtk(w, selectedSkill, bonusAtk);
                              return (
                                <button
                                  key={w.id}
                                  type="button"
                                  onClick={() => handleClaimChestWeapon(w)}
                                  className={`text-left rounded-md px-gutter-md py-gutter-sm border-2 transition-colors cursor-pointer flex flex-col gap-1 ${
                                    isPicked
                                      ? 'bg-dark-surface-container-high border-gold-loot'
                                      : 'bg-dark-surface-container border-dark-outline-variant hover:border-gold-loot/60'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-headline text-title-md text-gold-loot truncate">
                                      {w.name}
                                    </span>
                                    <span className="font-mono text-label-sm text-dark-on-surface tabular-nums">
                                      {wAtk} ATK
                                    </span>
                                  </div>
                                  <span className="font-mono text-label-sm text-dark-on-surface-variant tabular-nums">
                                    +{Math.round(w.critBonus * 100)}% Crit · Store: {w.costGold}G
                                  </span>
                                  <span
                                    className={`font-mono text-label-sm ${
                                      isPicked ? 'text-heal-emerald' : 'text-magic-fire'
                                    }`}
                                  >
                                    {isPicked ? 'CLAIMED & EQUIPPED' : 'Click to Claim Free'}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ) : relicReward ? (
                        <div className="rounded-md bg-dark-surface-container-high border border-gold-loot px-gutter-lg py-gutter-md flex flex-col gap-1 max-w-md">
                          <span className="font-mono text-label-sm text-gold-loot">
                            ALL STORE WEAPONS OWNED — RELIC CLAIMED
                          </span>
                          <span className="font-headline text-headline-md text-dark-on-surface">
                            +{relicReward.hp} Max HP · +{relicReward.atk} Base ATK · +{relicReward.gold}G
                          </span>
                          <span className="font-body text-body-md text-dark-on-surface-variant">
                            Permanent dungeon blessing applied for this run.
                          </span>
                        </div>
                      ) : null}

                      <div className="flex flex-wrap items-center justify-center gap-gutter-md">
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playSelect();
                            setStoreOpen(true);
                          }}
                          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-dark-surface-container-high text-gold-loot font-label text-label-lg border border-gold-loot hover:bg-dark-surface transition-colors cursor-pointer whitespace-nowrap tabular-nums"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            storefront
                          </span>
                          <span>Weapon Store ({hudGold}G)</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleDescendNextFloor}
                          className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-dark-primary text-dark-on-primary font-label text-label-lg border border-magic-fire hover:bg-dark-primary-container hover:text-dark-on-surface transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>
                            {floor >= MAX_DUNGEON_FLOOR
                              ? 'Claim Abyssal Victory'
                              : `Descend to Floor ${floor + 1}`}
                          </span>
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            arrow_forward
                          </span>
                        </button>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <>
                  <h2 className="font-display text-display-lg-mobile md:text-display-lg text-dark-on-surface">
                    VICTORY ON FLOOR {floor}
                  </h2>
                  <div className="flex flex-wrap items-center justify-center gap-gutter-md">
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playSelect();
                        setStoreOpen(true);
                      }}
                      className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-dark-surface-container-high text-gold-loot font-label text-label-lg border border-gold-loot hover:bg-dark-surface transition-colors cursor-pointer whitespace-nowrap tabular-nums"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        storefront
                      </span>
                      <span>Weapon Store ({hudGold}G)</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDescendNextFloor}
                      className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-dark-primary text-dark-on-primary font-label text-label-lg border border-magic-fire hover:bg-dark-primary-container hover:text-dark-on-surface transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Descend to Floor {floor + 1}</span>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        arrow_forward
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Game Over Overlay */}
          {screenState === 'GAME_OVER' && (
            <div className="absolute inset-0 bg-dark-surface/88 backdrop-blur-xs flex flex-col items-center justify-center text-center p-gutter-lg gap-gutter-md">
              <span className="font-mono text-label-sm text-hp-crimson">
                FALLEN ON FLOOR {floor}
              </span>
              <h2 className="font-display text-display-lg-mobile md:text-display-lg text-dark-on-surface">
                DEFEATED IN SHADOW COMBAT
              </h2>
              <p className="font-body text-body-md text-dark-on-surface-variant max-w-md">
                You fought as {skill.name}, defeating {stats.monstersSlain} challengers and{' '}
                {stats.bossesDefeated} floor bosses.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-gutter-md">
                <button
                  type="button"
                  onClick={onRestartRun}
                  className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-dark-primary text-dark-on-primary font-label text-label-lg border border-magic-fire hover:bg-dark-primary-container hover:text-dark-on-surface transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Retry Floor 1 as {skill.name}</span>
                </button>
                <button
                  type="button"
                  onClick={onReturnToSkillSelect}
                  className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-dark-surface-container-high text-dark-on-surface font-mono text-label-sm border border-dark-outline-variant hover:border-dark-outline transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Change Discipline</span>
                </button>
              </div>
            </div>
          )}

          {/* Victory Overlay */}
          {screenState === 'VICTORY' && (
            <div className="absolute inset-0 bg-dark-surface/88 backdrop-blur-xs flex flex-col items-center justify-center text-center p-gutter-lg gap-gutter-md">
              <span className="font-mono text-label-sm text-gold-loot">
                100-FLOOR DUNGEON CONQUERED
              </span>
              <h2 className="font-display text-display-lg-mobile md:text-display-lg text-dark-on-surface">
                MASTER OF THE SHADOW ABYSS
              </h2>
              <p className="font-body text-body-md text-dark-on-surface-variant max-w-md">
                You struck down the Abyssal Sovereign on Floor 100 as {skill.name}, wielding{' '}
                {equippedWeapon.name}!
              </p>
              <div className="flex flex-wrap items-center justify-center gap-gutter-md">
                <button
                  type="button"
                  onClick={onRestartRun}
                  className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-dark-primary text-dark-on-primary font-label text-label-lg border border-magic-fire hover:bg-dark-primary-container hover:text-dark-on-surface transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Start New Run</span>
                </button>
                <button
                  type="button"
                  onClick={onReturnToSkillSelect}
                  className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-dark-surface-container-high text-dark-on-surface font-mono text-label-sm border border-dark-outline-variant hover:border-dark-outline transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Choose Another Discipline</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Arcade Controls Bar (Touch / Mouse + Keyboard Hints) */}
        <section className="rounded-md bg-dark-surface-container/95 border border-dark-outline-variant p-gutter-md flex flex-col lg:flex-row items-center justify-between gap-gutter-md">
          {/* Movement Pad */}
          <div className="flex items-center gap-gutter-xs flex-wrap justify-center">
            <button
              type="button"
              onMouseDown={() => setHoldInput('left', true)}
              onMouseUp={() => setHoldInput('left', false)}
              onMouseLeave={() => setHoldInput('left', false)}
              onTouchStart={(e) => {
                e.preventDefault();
                setHoldInput('left', true);
              }}
              onTouchEnd={() => setHoldInput('left', false)}
              className="h-11 px-4 rounded bg-dark-surface-container-high border border-dark-outline-variant hover:border-dark-outline active:bg-dark-surface text-dark-on-surface font-mono text-label-sm cursor-pointer select-none"
            >
              ◄ [A]
            </button>
            <button
              type="button"
              onMouseDown={() => setHoldInput('right', true)}
              onMouseUp={() => setHoldInput('right', false)}
              onMouseLeave={() => setHoldInput('right', false)}
              onTouchStart={(e) => {
                e.preventDefault();
                setHoldInput('right', true);
              }}
              onTouchEnd={() => setHoldInput('right', false)}
              className="h-11 px-4 rounded bg-dark-surface-container-high border border-dark-outline-variant hover:border-dark-outline active:bg-dark-surface text-dark-on-surface font-mono text-label-sm cursor-pointer select-none"
            >
              [D] ►
            </button>
            <button
              type="button"
              onClick={performJump}
              className="h-11 px-4 rounded bg-dark-surface-container-high border border-dark-outline-variant hover:border-dark-outline active:bg-dark-surface text-dark-on-surface font-mono text-label-sm cursor-pointer select-none"
            >
              Jump [W]
            </button>
            <button
              type="button"
              onMouseDown={() => setHoldInput('down', true)}
              onMouseUp={() => setHoldInput('down', false)}
              onMouseLeave={() => setHoldInput('down', false)}
              onTouchStart={(e) => {
                e.preventDefault();
                setHoldInput('down', true);
              }}
              onTouchEnd={() => setHoldInput('down', false)}
              className="h-11 px-4 rounded bg-dark-surface-container-high border border-dark-outline-variant hover:border-magic-cyan active:bg-dark-surface text-magic-cyan font-mono text-label-sm cursor-pointer select-none"
            >
              Guard [S]
            </button>
            <button
              type="button"
              onClick={() => performDash()}
              className="h-11 px-4 rounded bg-dark-surface-container-high border border-dark-outline-variant hover:border-dark-outline active:bg-dark-surface text-dark-on-surface-variant font-mono text-label-sm cursor-pointer select-none"
            >
              Dash [L]
            </button>
          </div>

          {/* Attack Buttons */}
          <div className="flex items-center gap-gutter-sm flex-wrap justify-center">
            <button
              type="button"
              onClick={performLightAttack}
              className="h-11 px-5 rounded bg-dark-primary text-dark-on-primary border border-magic-fire hover:bg-dark-primary-container hover:text-dark-on-surface font-label text-label-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Slash Combo [J / Space]
            </button>
            <button
              type="button"
              onClick={performHeavyAttack}
              className="h-11 px-5 rounded bg-dark-surface-container-high border border-gold-loot text-gold-loot hover:bg-dark-surface font-label text-label-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Heavy Break [K]
            </button>
            <button
              type="button"
              disabled={
                selectedSkill === 'mage' ? mageCooldown > 0 : floorSkillUsed
              }
              onClick={performDisciplineSkill}
              className={`h-11 px-5 rounded bg-dark-surface-container-high border ${skill.borderColorClass} ${skill.textColorClass} hover:bg-dark-surface font-label text-label-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap tabular-nums`}
            >
              {skill.activeSkillName}{' '}
              {selectedSkill === 'mage'
                ? mageCooldown > 0
                  ? `(${mageCooldown}s)`
                  : '[E]'
                : floorSkillUsed
                  ? '(Used)'
                  : '[E]'}
            </button>
          </div>
        </section>

        {/* Bottom Weapon Store, Boss Chests & Run Telemetry */}
        <section className="rounded-md bg-dark-surface-container/95 border border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-dark-outline-variant pb-gutter-sm">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBottomTab('armoury')}
                className={`px-3 py-1 rounded-sm font-mono text-label-sm cursor-pointer transition-colors tabular-nums ${
                  bottomTab === 'armoury'
                    ? 'bg-dark-surface-container-high text-gold-loot border border-dark-outline-variant'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                WEAPON STORE & ARMOURY ({unlockedWeaponIds.length}/{WEAPONS.length})
              </button>
              <button
                type="button"
                onClick={() => setBottomTab('log')}
                className={`px-3 py-1 rounded-sm font-mono text-label-sm cursor-pointer transition-colors ${
                  bottomTab === 'log'
                    ? 'bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                DUEL LOG
              </button>
            </div>

            <div className="flex items-center gap-gutter-lg font-mono text-label-sm text-dark-on-surface-variant tabular-nums flex-wrap">
              <span className="text-gold-loot">GOLD: {hudGold} G</span>
              <span>NEXT CHEST: FLOOR {nextBossFloor}</span>
              <span>FOES SLAIN: {stats.monstersSlain}</span>
              <span>CHESTS: {stats.chestsOpened ?? 0}</span>
            </div>
          </div>

          {bottomTab === 'armoury' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm max-h-64 overflow-y-auto pr-1">
              {WEAPONS.map((weapon) => {
                const isUnlocked = unlockedWeaponIds.includes(weapon.id);
                const isEquipped = weapon.id === equippedWeaponId;
                const canAfford = !isUnlocked && hudGold >= weapon.costGold;
                const effAtk = getEffectiveSwordAtk(weapon, selectedSkill, bonusAtk);
                return (
                  <button
                    key={weapon.id}
                    type="button"
                    disabled={!isUnlocked && !canAfford}
                    onClick={() => {
                      if (isUnlocked) {
                        soundFX.playSelect();
                        onUpdateRun({ equippedWeaponId: weapon.id });
                      } else if (canAfford) {
                        handleBuyStoreWeapon(weapon);
                      }
                    }}
                    className={`text-left rounded px-gutter-md py-gutter-sm border transition-colors flex items-center justify-between gap-2 ${
                      isEquipped
                        ? 'bg-dark-surface-container-high border-gold-loot cursor-pointer'
                        : isUnlocked
                          ? 'bg-dark-surface-container-low border-dark-outline-variant hover:border-dark-outline cursor-pointer'
                          : canAfford
                            ? 'bg-dark-surface-container-low border-gold-loot/60 hover:border-gold-loot cursor-pointer'
                            : 'bg-dark-surface-container-low/60 border-dark-outline-variant opacity-70 cursor-default'
                    }`}
                  >
                    <div className="flex flex-col min-w-0">
                      <span
                        className={`font-headline text-title-md truncate ${
                          isEquipped
                            ? 'text-gold-loot'
                            : isUnlocked || canAfford
                              ? 'text-dark-on-surface'
                              : 'text-dark-on-surface-variant'
                        }`}
                      >
                        {weapon.name}
                      </span>
                      <span className="font-mono text-label-sm text-dark-on-surface-variant tabular-nums">
                        {isUnlocked
                          ? isEquipped
                            ? 'Equipped'
                            : `Owned · ${effAtk} ATK`
                          : `Chest Fl.${weapon.unlockedFloor} · ${effAtk} ATK`}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-label-sm tabular-nums whitespace-nowrap ${
                        isEquipped
                          ? 'text-gold-loot'
                          : isUnlocked
                            ? 'text-heal-emerald'
                            : canAfford
                              ? 'text-gold-loot'
                              : 'text-dark-on-surface-variant'
                      }`}
                    >
                      {isEquipped
                        ? `${effAtk} ATK`
                        : isUnlocked
                          ? 'EQUIP'
                          : `BUY ${weapon.costGold}G`}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-xs max-h-36 overflow-y-auto">
              {combatLog.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded bg-dark-surface-container-low px-gutter-md py-1.5 border border-dark-outline-variant font-body text-body-md truncate"
                >
                  <span
                    className={
                      entry.tone === 'fire'
                        ? 'text-magic-fire'
                        : entry.tone === 'heal'
                          ? 'text-heal-emerald'
                          : entry.tone === 'enemy'
                            ? 'text-hp-crimson'
                            : entry.tone === 'loot'
                              ? 'text-gold-loot'
                              : 'text-dark-on-surface'
                    }
                  >
                    {entry.text}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Weapon Store Modal */}
      {storeOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dungeon Weapon Store"
          className="fixed inset-0 z-50 bg-dark-surface/85 backdrop-blur-xs flex items-center justify-center p-gutter-md md:p-gutter-xl"
        >
          <div className="w-full max-w-5xl max-h-[88vh] rounded-md bg-dark-surface-container border border-gold-loot/60 shadow-2xl flex flex-col overflow-hidden">
            {/* Store Header */}
            <div className="px-gutter-lg py-gutter-md bg-dark-surface-container-low border-b border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <span className="material-symbols-outlined text-3xl text-gold-loot" aria-hidden="true">
                  storefront
                </span>
                <div className="flex flex-col">
                  <h2 className="font-display text-headline-lg text-dark-on-surface">
                    DUNGEON WEAPON STORE
                  </h2>
                  <span className="font-mono text-label-sm text-dark-on-surface-variant tabular-nums">
                    Equipped: {equippedWeapon.name} ({swordAtk} ATK) · Owned {unlockedWeaponIds.length}/{WEAPONS.length}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-gutter-md">
                <div className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-dark-surface-container-high border border-gold-loot font-mono text-label-lg text-gold-loot tabular-nums">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    payments
                  </span>
                  <span>{hudGold} G</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playSelect();
                    setStoreOpen(false);
                  }}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface hover:border-dark-outline font-mono text-label-sm cursor-pointer"
                >
                  <span>Close [Esc]</span>
                </button>
              </div>
            </div>

            {/* Store Weapon Grid */}
            <div className="p-gutter-lg overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
              {WEAPONS.map((weapon) => {
                const isOwned = unlockedWeaponIds.includes(weapon.id);
                const isEquipped = weapon.id === equippedWeaponId;
                const canAfford = !isOwned && hudGold >= weapon.costGold;
                const effAtk = getEffectiveSwordAtk(weapon, selectedSkill, bonusAtk);
                const atkDelta = effAtk - swordAtk;
                const critPct = Math.round(weapon.critBonus * 100);

                return (
                  <div
                    key={weapon.id}
                    className={`rounded-md p-gutter-md border flex flex-col justify-between gap-gutter-sm transition-colors ${
                      isEquipped
                        ? 'bg-dark-surface-container-high border-gold-loot'
                        : isOwned
                          ? 'bg-dark-surface-container-low border-heal-emerald/50'
                          : canAfford
                            ? 'bg-dark-surface-container-low border-gold-loot/60'
                            : 'bg-dark-surface-container-low/70 border-dark-outline-variant'
                    }`}
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-headline text-title-md truncate ${
                            isEquipped ? 'text-gold-loot' : 'text-dark-on-surface'
                          }`}
                        >
                          {weapon.name}
                        </span>
                        <span className="font-mono text-label-sm text-dark-on-surface-variant whitespace-nowrap">
                          {weapon.rarity}
                        </span>
                      </div>

                      <div className="flex items-center gap-gutter-sm font-mono text-label-sm tabular-nums">
                        <span className="text-magic-fire">{effAtk} ATK</span>
                        {atkDelta > 0 && !isEquipped && (
                          <span className="text-heal-emerald">(+{atkDelta})</span>
                        )}
                        <span className="text-dark-on-surface-variant">· +{critPct}% Crit</span>
                      </div>

                      <span className="font-body text-body-md text-dark-on-surface-variant">
                        {weapon.unlockedFloor > 1
                          ? `Price: ${weapon.costGold}G · Or Floor ${weapon.unlockedFloor} Boss Chest`
                          : weapon.bonusText}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={isEquipped || (!isOwned && !canAfford)}
                      onClick={() => {
                        if (isOwned && !isEquipped) {
                          soundFX.playSelect();
                          onUpdateRun({ equippedWeaponId: weapon.id });
                        } else if (canAfford) {
                          handleBuyStoreWeapon(weapon);
                        }
                      }}
                      className={`w-full py-gutter-xs px-gutter-md rounded font-label text-label-lg border transition-colors tabular-nums ${
                        isEquipped
                          ? 'bg-dark-surface border-gold-loot/40 text-gold-loot cursor-default'
                          : isOwned
                            ? 'bg-dark-surface-container-high border-heal-emerald text-heal-emerald hover:bg-dark-surface cursor-pointer'
                            : canAfford
                              ? 'bg-gold-loot border-gold-loot text-dark-on-primary hover:bg-magic-fire hover:border-magic-fire hover:text-dark-on-surface cursor-pointer'
                              : 'bg-dark-surface border-dark-outline-variant text-dark-on-surface-variant opacity-60 cursor-not-allowed'
                      }`}
                    >
                      {isEquipped
                        ? 'EQUIPPED'
                        : isOwned
                          ? 'EQUIP WEAPON'
                          : canAfford
                            ? `BUY FOR ${weapon.costGold} G`
                            : `NEED ${weapon.costGold - hudGold} G MORE`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
