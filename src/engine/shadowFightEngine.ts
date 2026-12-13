import { EnemyArchetype, SkillId } from '../types/game';
import { drawCatalogBoss } from './bossRenderers';

export const ARENA_WIDTH = 1040;
export const ARENA_HEIGHT = 440;
export const GROUND_Y = 368;
export const STAGE_LEFT = 62;
export const STAGE_RIGHT = ARENA_WIDTH - 62;

export type FighterAction =
  | 'idle'
  | 'walk'
  | 'jump'
  | 'guard'
  | 'dash'
  | 'light1'
  | 'light2'
  | 'light3'
  | 'heavy'
  | 'skill'
  | 'hurt'
  | 'ko';

export interface FighterEntity {
  id: string;
  name: string;
  isPlayer: boolean;
  archetype?: EnemyArchetype;
  isBoss?: boolean;
  scale: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  atk: number;
  action: FighterAction;
  actionTimer: number;
  actionDuration: number;
  hasHitThisSwing: boolean;
  comboStep: number;
  comboWindow: number;
  hitFlash: number;
  guardBrokenTimer: number;
  bastionTimer: number;
  invulnTimer: number;
  aiThinkTimer: number;
  windupGlow: boolean;
  accentColor: string;
  coatTrail: { x: number; y: number }[];
  afterimages: { x: number; y: number; alpha: number; facing: 1 | -1 }[];
}

export interface SlashArc {
  x: number;
  y: number;
  facing: 1 | -1;
  radius: number;
  startAngle: number;
  endAngle: number;
  color: string;
  life: number;
  maxLife: number;
  width: number;
}

export interface ArenaProjectile {
  id: string;
  fromPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  radius: number;
  color: string;
  damage: number;
  pctHpDamage?: number;
  hitIds: Set<string>;
  life: number;
}

export interface ArenaParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

export interface CanvasFloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
}

export const SKILL_ACCENT_HEX: Record<SkillId, string> = {
  healer: '#10B981',
  defender: '#22D3EE',
  attacker: '#FBBF24',
  mage: '#FF6B2B',
};

export function createPlayerFighter(
  skill: SkillId,
  hp: number,
  maxHp: number,
  swordAtk: number
): FighterEntity {
  return {
    id: 'hero',
    name: 'Lone Swordsman',
    isPlayer: true,
    scale: 1,
    x: 240,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    facing: 1,
    hp,
    maxHp,
    atk: swordAtk,
    action: 'idle',
    actionTimer: 0,
    actionDuration: 0,
    hasHitThisSwing: false,
    comboStep: 0,
    comboWindow: 0,
    hitFlash: 0,
    guardBrokenTimer: 0,
    bastionTimer: 0,
    invulnTimer: 0,
    aiThinkTimer: 0,
    windupGlow: false,
    accentColor: SKILL_ACCENT_HEX[skill],
    coatTrail: [
      { x: 240, y: GROUND_Y - 50 },
      { x: 225, y: GROUND_Y - 35 },
      { x: 215, y: GROUND_Y - 15 },
    ],
    afterimages: [],
  };
}

export function createEnemyFighter(params: {
  id: string;
  name: string;
  archetype: EnemyArchetype;
  hp: number;
  maxHp: number;
  atk: number;
  isBoss: boolean;
}): FighterEntity {
  const accentMap: Record<EnemyArchetype, string> = {
    slime: '#99AA2E',
    goblin: '#84CC16',
    skeleton: '#EAECC2',
    hound: '#939BA3',
    knight: '#E6E2EE',
    elemental: '#96C926',
    wraith: '#7DD3E8',
    crypt_sentinel: '#00D2FF',
    abyssal_sentinel: '#38BDF8',
    boss_shadow_vanguard: '#22D3EE',
    boss_ashen_warden: '#E88C1E',
    boss_duskblade: '#A855F7',
    boss_tempest: '#38BDF8',
    boss_colossus: '#38BDF8',
    boss_cinder: '#DC2626',
    boss_gatekeeper: '#F97316',
    boss_ronin: '#60A5FA',
    boss_executioner: '#F59E0B',
    boss_reaper: '#EF4444',
    boss_wyrm: '#C084FC',
    boss_vortex: '#CBD5E1',
    boss_necromancer: '#9333EA',
    boss_voidreaver: '#A855F7',
    boss_eclipse: '#FBBF24',
    boss_celestial: '#FACC15',
    boss_warden: '#FF6B2B',
    boss_minotaur: '#EF4444',
    boss_lich: '#22D3EE',
    boss_dragon: '#FF6B2B',
    boss_sovereign: '#EF4444',
  };

  return {
    id: params.id,
    name: params.name,
    isPlayer: false,
    archetype: params.archetype,
    isBoss: params.isBoss,
    scale: params.isBoss ? 1.26 : 1.0,
    x: 790,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    facing: -1,
    hp: params.hp,
    maxHp: params.maxHp,
    atk: params.atk,
    action: 'idle',
    actionTimer: 0,
    actionDuration: 0,
    hasHitThisSwing: false,
    comboStep: 0,
    comboWindow: 0,
    hitFlash: 0,
    guardBrokenTimer: 0,
    bastionTimer: 0,
    invulnTimer: 0,
    aiThinkTimer: 0.45,
    windupGlow: false,
    accentColor: accentMap[params.archetype] ?? '#EF4444',
    coatTrail: [],
    afterimages: [],
  };
}

export function spawnParticles(
  list: ArenaParticle[],
  x: number,
  y: number,
  color: string,
  count: number,
  speed = 240
) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const mag = (0.35 + Math.random() * 0.85) * speed;
    list.push({
      x,
      y,
      vx: Math.cos(angle) * mag,
      vy: Math.sin(angle) * mag - 60,
      size: 2 + Math.random() * 3.5,
      color,
      life: 0.28 + Math.random() * 0.25,
      maxLife: 0.53,
      gravity: 480,
    });
  }
}

export function renderShadowArena(
  ctx: CanvasRenderingContext2D,
  time: number,
  floor: number,
  player: FighterEntity,
  enemy: FighterEntity | null,
  slashArcs: SlashArc[],
  projectiles: ArenaProjectile[],
  particles: ArenaParticle[],
  floatingTexts: CanvasFloatingText[],
  cameraShake: number,
  chestState: 'none' | 'locked' | 'opened' = 'none'
) {
  ctx.save();
  if (cameraShake > 0.2) {
    const sx = (Math.random() - 0.5) * cameraShake * 2;
    const sy = (Math.random() - 0.5) * cameraShake * 1.4;
    ctx.translate(sx, sy);
  }

  // 1. Atmospheric Shadow Fight Backdrop
  const isBoss = floor % 5 === 0;
  const bgGrad = ctx.createLinearGradient(0, 0, 0, ARENA_HEIGHT);
  if (isBoss) {
    bgGrad.addColorStop(0, '#0D0B12');
    bgGrad.addColorStop(0.58, '#281114');
    bgGrad.addColorStop(1, '#120C0F');
  } else if (floor % 20 >= 10) {
    bgGrad.addColorStop(0, '#0B0F17');
    bgGrad.addColorStop(0.58, '#14202E');
    bgGrad.addColorStop(1, '#0F131A');
  } else {
    bgGrad.addColorStop(0, '#0D0E14');
    bgGrad.addColorStop(0.58, '#251713');
    bgGrad.addColorStop(1, '#121318');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

  // Subtle Radial Arena Spotlight behind fighters
  const spotGrad = ctx.createRadialGradient(
    ARENA_WIDTH * 0.5,
    GROUND_Y - 90,
    30,
    ARENA_WIDTH * 0.5,
    GROUND_Y - 70,
    470
  );
  spotGrad.addColorStop(0, isBoss ? 'rgba(255, 107, 43, 0.22)' : 'rgba(255, 140, 82, 0.16)');
  spotGrad.addColorStop(0.6, 'rgba(34, 211, 238, 0.04)');
  spotGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spotGrad;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

  // Distant Dungeon Stone Pillars & Gothic Arches (Silhouetted)
  ctx.fillStyle = 'rgba(12, 13, 18, 0.72)';
  const pillarPositions = [110, 320, 520, 720, 930];
  pillarPositions.forEach((px, idx) => {
    ctx.fillRect(px - 22, 0, 44, GROUND_Y);
    // Arch ribs
    ctx.beginPath();
    ctx.arc(px + 105, 85, 105, Math.PI, 0, false);
    ctx.lineWidth = 18;
    ctx.strokeStyle = 'rgba(14, 15, 22, 0.78)';
    if (idx < pillarPositions.length - 1) {
      ctx.stroke();
    }

    // Hanging Chains
    ctx.strokeStyle = 'rgba(38, 42, 54, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + 55, 0);
    ctx.lineTo(px + 55, 90 + (idx % 2) * 35);
    ctx.stroke();

    // Flickering Torch Ember on Pillars 1 and 3
    if (idx === 1 || idx === 3) {
      const flicker = 0.75 + Math.sin(time * 9 + idx * 2) * 0.25;
      const torchGrad = ctx.createRadialGradient(px, 145, 2, px, 145, 58 * flicker);
      torchGrad.addColorStop(0, 'rgba(255, 190, 90, 0.75)');
      torchGrad.addColorStop(0.35, 'rgba(255, 107, 43, 0.32)');
      torchGrad.addColorStop(1, 'rgba(255, 107, 43, 0)');
      ctx.fillStyle = torchGrad;
      ctx.beginPath();
      ctx.arc(px, 145, 58 * flicker, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(12, 13, 18, 0.72)';
    }
  });

  // Drifting mist along the stone floor
  for (let m = 0; m < 4; m++) {
    const mx = ((time * (18 + m * 6) + m * 280) % (ARENA_WIDTH + 300)) - 150;
    const mistGrad = ctx.createRadialGradient(mx, GROUND_Y - 12, 10, mx, GROUND_Y - 12, 150);
    mistGrad.addColorStop(0, 'rgba(243, 244, 246, 0.05)');
    mistGrad.addColorStop(1, 'rgba(243, 244, 246, 0)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(mx - 150, GROUND_Y - 60, 300, 70);
  }

  // Ground Floor Plane
  const floorGrad = ctx.createLinearGradient(0, GROUND_Y, 0, ARENA_HEIGHT);
  floorGrad.addColorStop(0, '#191B22');
  floorGrad.addColorStop(0.25, '#111218');
  floorGrad.addColorStop(1, '#090A0E');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, GROUND_Y, ARENA_WIDTH, ARENA_HEIGHT - GROUND_Y);

  // Crisp Horizon Rim Line
  ctx.strokeStyle = isBoss ? 'rgba(255, 107, 43, 0.45)' : 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(ARENA_WIDTH, GROUND_Y);
  ctx.stroke();

  // Floor perspective tiles
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let i = -4; i <= 14; i++) {
    const topX = i * 90;
    const botX = ARENA_WIDTH / 2 + (topX - ARENA_WIDTH / 2) * 1.35;
    ctx.beginPath();
    ctx.moveTo(topX, GROUND_Y);
    ctx.lineTo(botX, ARENA_HEIGHT);
    ctx.stroke();
  }

  // 2. Contact Shadows
  drawContactShadow(ctx, player);
  if (enemy) drawContactShadow(ctx, enemy);

  // 2.5 Boss Chest on Stone Floor
  if (chestState !== 'none') {
    const chestX = enemy && enemy.hp > 0 ? ARENA_WIDTH - 95 : 740;
    const chestY = GROUND_Y;
    const pulse = 0.75 + Math.sin(time * 4) * 0.25;
    ctx.save();
    const glow = ctx.createRadialGradient(chestX, chestY - 24, 6, chestX, chestY - 24, 58 * pulse);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.45)');
    glow.addColorStop(1, 'rgba(255, 107, 43, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(chestX, chestY - 24, 58 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Base box
    ctx.fillStyle = '#191B22';
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 2.5;
    ctx.fillRect(chestX - 24, chestY - 30, 48, 28);
    ctx.strokeRect(chestX - 24, chestY - 30, 48, 28);

    // Lid
    ctx.fillStyle = '#282C38';
    ctx.beginPath();
    if (chestState === 'opened') {
      ctx.moveTo(chestX - 24, chestY - 32);
      ctx.lineTo(chestX - 18, chestY - 48);
      ctx.lineTo(chestX + 26, chestY - 48);
      ctx.lineTo(chestX + 24, chestY - 32);
    } else {
      ctx.moveTo(chestX - 24, chestY - 30);
      ctx.quadraticCurveTo(chestX, chestY - 50, chestX + 24, chestY - 30);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lock clasp
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(chestX - 5, chestY - 34, 10, 9);
    ctx.restore();
  }

  // 3. Draw Afterimages (Shadow Dash)
  player.afterimages.forEach((img) => {
    ctx.save();
    ctx.globalAlpha = img.alpha * 0.38;
    drawShadowSilhouetteSimple(ctx, img.x, img.y, img.facing, player.accentColor);
    ctx.restore();
  });

  // 4. Draw Fighters (Enemy first, then Player on top during overlaps)
  if (enemy) {
    drawArticulatedFighter(ctx, enemy, time);
  }
  drawArticulatedFighter(ctx, player, time);

  // 5. Slash Trails
  slashArcs.forEach((arc) => {
    const alpha = Math.max(0, arc.life / arc.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(arc.x, arc.y);
    ctx.scale(arc.facing, 1);
    ctx.beginPath();
    ctx.arc(0, 0, arc.radius, arc.startAngle, arc.endAngle, false);
    ctx.strokeStyle = arc.color;
    ctx.lineWidth = arc.width * alpha;
    ctx.lineCap = 'round';
    ctx.shadowColor = arc.color;
    ctx.shadowBlur = 14;
    ctx.stroke();

    // Inner bright core
    ctx.beginPath();
    ctx.arc(0, 0, arc.radius - 2, arc.startAngle + 0.1, arc.endAngle - 0.1, false);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(1.5, arc.width * 0.35 * alpha);
    ctx.stroke();
    ctx.restore();
  });

  // 6. Projectiles (Fire Magic Wave)
  projectiles.forEach((proj) => {
    ctx.save();
    const grad = ctx.createRadialGradient(proj.x, proj.y, 4, proj.x, proj.y, proj.radius * 1.5);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.35, proj.color);
    grad.addColorStop(1, 'rgba(255, 107, 43, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(proj.x, proj.y, proj.radius * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Flame crescent shape
    const dir = proj.vx >= 0 ? 1 : -1;
    ctx.translate(proj.x, proj.y);
    ctx.scale(dir, 1);
    ctx.fillStyle = proj.color;
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.quadraticCurveTo(4, 0, 0, -proj.radius);
    ctx.fill();
    ctx.restore();
  });

  // 7. Sparks & Embers
  particles.forEach((p) => {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // 8. Floating Combat Callouts
  floatingTexts.forEach((ft) => {
    const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.6);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `700 ${Math.round(20 * ft.scale)}px "Cuprum", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#090A0E';
    ctx.fillText(ft.text, ft.x + 2, ft.y + 2);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  });

  ctx.restore();
}

function drawContactShadow(ctx: CanvasRenderingContext2D, f: FighterEntity) {
  const heightAboveGround = Math.max(0, GROUND_Y - f.y);
  const scale = Math.max(0.35, 1 - heightAboveGround / 220) * f.scale;
  const rx =
    f.archetype === 'slime'
      ? 46 * scale
      : f.archetype === 'hound' ||
          f.archetype === 'crypt_sentinel' ||
          f.archetype === 'abyssal_sentinel' ||
          f.archetype === 'boss_colossus' ||
          f.archetype === 'boss_dragon' ||
          f.archetype === 'boss_sovereign'
        ? 52 * scale
        : f.archetype === 'elemental' ||
            f.archetype === 'boss_ashen_warden' ||
            f.archetype === 'boss_minotaur' ||
            f.archetype === 'boss_wyrm'
          ? 48 * scale
          : 34 * scale;
  const ry =
    f.archetype === 'slime' ||
    f.archetype === 'hound' ||
    f.archetype === 'elemental' ||
    f.archetype === 'crypt_sentinel' ||
    f.archetype === 'abyssal_sentinel'
      ? 10 * scale
      : 8 * scale;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 4, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShadowSilhouetteSimple(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: 1 | -1,
  rimColor: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.fillStyle = '#08090D';
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(4, -92, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -78);
  ctx.lineTo(14, -76);
  ctx.lineTo(8, -22);
  ctx.lineTo(-22, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawArticulatedFighter(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number
) {
  if (f.archetype === 'slime') {
    drawSlimeMonster(ctx, f, time);
    return;
  }
  if (f.archetype === 'goblin') {
    drawGoblinMonster(ctx, f, time);
    return;
  }
  if (f.archetype === 'skeleton') {
    drawSkeletonMonster(ctx, f, time);
    return;
  }
  if (f.archetype === 'hound') {
    drawHoundMonster(ctx, f, time);
    return;
  }
  if (f.archetype === 'knight') {
    drawKnightMonster(ctx, f, time);
    return;
  }
  if (f.archetype === 'elemental') {
    drawElementalMonster(ctx, f, time);
    return;
  }
  if (f.archetype === 'wraith') {
    drawWraithMonster(ctx, f, time);
    return;
  }
  if (f.archetype === 'crypt_sentinel') {
    drawCryptSentinelMonster(ctx, f, time);
    return;
  }
  if (f.archetype === 'abyssal_sentinel') {
    drawAbyssalSentinelMonster(ctx, f, time);
    return;
  }
  if (f.archetype === 'boss_shadow_vanguard') {
    drawShadowVanguardBoss(ctx, f, time);
    return;
  }
  if (f.archetype === 'boss_ashen_warden') {
    drawAshenWardenBoss(ctx, f, time);
    return;
  }
  if (drawCatalogBoss(ctx, f, time)) {
    return;
  }

  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const breath = Math.sin(time * 4.2 + (f.isPlayer ? 0 : 2)) * 2.5;

  // Determine pose kinematics in local space (0,0 = ground feet center, facing right = +X)
  let bodyLean = 0.08;
  let hipY = -58 + breath * 0.4;
  let torsoRot = 0.08;
  let frontArmAngle = -0.35;
  let backArmAngle = 0.55;
  let swordAngle = -0.55;
  let frontLegStride = 16;
  let backLegStride = -18;
  let kneeBend = 0;
  let koFallAngle = 0;

  switch (f.action) {
    case 'walk': {
      const stride = Math.sin(time * 13);
      frontLegStride = stride * 24;
      backLegStride = -stride * 24;
      hipY = -57 + Math.abs(stride) * 3;
      bodyLean = 0.18;
      frontArmAngle = -0.25 + stride * 0.2;
      swordAngle = -0.7;
      break;
    }
    case 'jump': {
      hipY = -64;
      kneeBend = 14;
      frontLegStride = 12;
      backLegStride = -14;
      frontArmAngle = -0.9;
      swordAngle = -1.2;
      break;
    }
    case 'guard': {
      hipY = -48;
      kneeBend = 12;
      bodyLean = -0.05;
      frontArmAngle = -1.1;
      backArmAngle = -0.7;
      swordAngle = -1.45; // Sword held vertically in guard!
      break;
    }
    case 'dash': {
      hipY = -50;
      bodyLean = 0.48;
      frontLegStride = 26;
      backLegStride = -28;
      frontArmAngle = 0.8;
      swordAngle = 1.1;
      break;
    }
    case 'light1': {
      // Quick horizontal forward slash
      const swing = p < 0.35 ? -1.4 : -1.4 + ((p - 0.35) / 0.65) * 2.3;
      bodyLean = 0.28;
      frontLegStride = 24;
      frontArmAngle = swing;
      swordAngle = swing + 0.35;
      break;
    }
    case 'light2': {
      // Rising uppercut slash
      const swing = p < 0.3 ? 1.0 : 1.0 - ((p - 0.3) / 0.7) * 2.5;
      bodyLean = 0.22;
      frontLegStride = 22;
      frontArmAngle = swing;
      swordAngle = swing - 0.25;
      break;
    }
    case 'light3': {
      // Lunging thrust finisher
      const thrust = p < 0.3 ? -0.4 : 0.15;
      bodyLean = 0.42;
      hipY = -52;
      frontLegStride = 30;
      backLegStride = -26;
      frontArmAngle = thrust;
      swordAngle = 0.05;
      break;
    }
    case 'heavy': {
      // Telegraphed overhead cleave
      const swing = p < 0.45 ? -2.2 : -2.2 + ((p - 0.45) / 0.55) * 3.1;
      bodyLean = p < 0.45 ? -0.18 : 0.38;
      hipY = p < 0.45 ? -62 : -52;
      frontLegStride = 26;
      frontArmAngle = swing;
      swordAngle = swing + 0.2;
      break;
    }
    case 'skill': {
      bodyLean = 0.15;
      frontArmAngle = -0.1;
      backArmAngle = -1.5;
      swordAngle = -0.35;
      break;
    }
    case 'hurt': {
      bodyLean = -0.35;
      hipY = -55;
      frontArmAngle = -1.2;
      swordAngle = -1.7;
      break;
    }
    case 'ko': {
      koFallAngle = -Math.min(Math.PI / 2, p * Math.PI * 0.6);
      hipY = -50 + p * 34;
      break;
    }
    case 'idle':
    default:
      break;
  }

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing * f.scale, f.scale);
  if (koFallAngle !== 0) {
    ctx.rotate(koFallAngle);
  }

  const silhouetteColor = f.hitFlash > 0 ? '#FFFFFF' : '#07080C';
  const rimColor = f.windupGlow ? '#FBBF24' : f.accentColor;

  // Aura ring if Bastion Parry or Guard or Boss windup
  if (f.bastionTimer > 0) {
    ctx.save();
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#22D3EE';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(0, -56, 48, -Math.PI * 0.65, Math.PI * 0.35);
    ctx.stroke();
    ctx.restore();
  } else if (f.action === 'guard') {
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(14, -56, 36, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  // Flowing Black Coat Tails (Hero only)
  if (f.isPlayer && f.coatTrail.length >= 2) {
    ctx.save();
    ctx.fillStyle = silhouetteColor;
    ctx.strokeStyle = f.accentColor;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4, hipY - 6);
    ctx.quadraticCurveTo(-24 - Math.abs(f.vx) * 0.04, hipY + 18, -32 - Math.abs(f.vx) * 0.06, hipY + 46);
    ctx.lineTo(-8, hipY + 40);
    ctx.lineTo(4, hipY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Back Leg
  drawLimb(ctx, -4, hipY + 8, backLegStride - 4, -22 + kneeBend * 0.4, backLegStride, 0, 10, 8, silhouetteColor);
  // Front Leg
  drawLimb(ctx, 4, hipY + 8, frontLegStride + 2, -24 + kneeBend * 0.4, frontLegStride, 0, 10, 8, silhouetteColor);

  // Back Arm
  const shoulderX = Math.sin(bodyLean) * 34;
  const shoulderY = hipY - Math.cos(bodyLean) * 34;
  const backHandX = shoulderX + Math.cos(backArmAngle) * 26;
  const backHandY = shoulderY + Math.sin(backArmAngle) * 26;
  drawLimb(
    ctx,
    shoulderX - 4,
    shoulderY + 4,
    (shoulderX + backHandX) * 0.5 - 4,
    (shoulderY + backHandY) * 0.5 + 4,
    backHandX,
    backHandY,
    7.5,
    6,
    silhouetteColor
  );

  // Torso
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(bodyLean + torsoRot * 0.25);
  ctx.fillStyle = silhouetteColor;
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = f.windupGlow ? 2.2 : 1.1;
  ctx.beginPath();
  ctx.moveTo(-11, 10);
  ctx.lineTo(-14, -36);
  ctx.lineTo(14, -36);
  ctx.lineTo(10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Boss shoulder pauldrons / spikes
  if (f.isBoss) {
    ctx.beginPath();
    ctx.moveTo(-18, -32);
    ctx.lineTo(-26, -48);
    ctx.lineTo(-8, -38);
    ctx.moveTo(18, -32);
    ctx.lineTo(26, -48);
    ctx.lineTo(8, -38);
    ctx.fill();
    ctx.stroke();
  }

  // Head
  const headY = -50;
  ctx.beginPath();
  ctx.arc(2, headY, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head silhouette adornments (Horns / Crown / Flowing Headband)
  if (f.isPlayer) {
    // Flowing martial headband ribbon
    const ribbonWave = Math.sin(time * 8) * 4;
    ctx.strokeStyle = f.accentColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, headY - 3);
    ctx.quadraticCurveTo(-24, headY - 4 + ribbonWave, -34, headY + 4 - ribbonWave);
    ctx.stroke();
  } else if (f.archetype === 'boss_warden') {
    // Jagged Shadow Crown fallback
    ctx.fillStyle = rimColor;
    ctx.beginPath();
    ctx.moveTo(-9, headY - 11);
    ctx.lineTo(-10, headY - 23);
    ctx.lineTo(-3, headY - 15);
    ctx.lineTo(2, headY - 26);
    ctx.lineTo(7, headY - 15);
    ctx.lineTo(13, headY - 22);
    ctx.lineTo(11, headY - 11);
    ctx.closePath();
    ctx.fill();
  }

  // Glowing Shadow Fight Eyes!
  ctx.save();
  ctx.fillStyle = f.windupGlow ? '#FBBF24' : f.isPlayer ? '#FFFFFF' : f.accentColor;
  ctx.shadowColor = f.accentColor;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.ellipse(8, headY - 2, 3.8, 1.8, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore(); // end torso/head

  // Front Arm + Weapon!
  const handX = shoulderX + Math.cos(frontArmAngle) * 28;
  const handY = shoulderY + Math.sin(frontArmAngle) * 28;
  drawLimb(
    ctx,
    shoulderX + 3,
    shoulderY + 2,
    (shoulderX + handX) * 0.5 + 3,
    (shoulderY + handY) * 0.5 + 5,
    handX,
    handY,
    8,
    6.2,
    silhouetteColor
  );

  // Draw Sword / Boss Weapon in Front Hand
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(swordAngle);

  const bladeLen = f.isPlayer ? 62 : f.isBoss ? 78 : 52;
  const bladeWidth = f.isBoss ? 7 : 4.5;

  // Hilt & Crossguard
  ctx.fillStyle = '#07080C';
  ctx.fillRect(-10, -2.5, 14, 5);
  ctx.fillStyle = f.accentColor;
  ctx.fillRect(2, -9, 3.5, 18);

  // Glowing Shadow Blade
  ctx.fillStyle = '#0A0B10';
  ctx.strokeStyle = f.windupGlow ? '#FBBF24' : f.accentColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(5, -bladeWidth * 0.5);
  ctx.lineTo(5 + bladeLen - 8, -bladeWidth * 0.35);
  ctx.lineTo(5 + bladeLen, 0);
  ctx.lineTo(5 + bladeLen - 8, bladeWidth * 0.55);
  ctx.lineTo(5, bladeWidth * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawSlimeMonster(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number
) {
  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const pulse = Math.sin(time * 3.8 + 1.1);

  let scaleX = 1 + pulse * 0.04;
  let scaleY = 1 - pulse * 0.04;
  let tiltAngle = 0;
  let offsetX = 0;
  let offsetY = 0;
  let isTackling = false;
  let isWindup = false;

  switch (f.action) {
    case 'walk': {
      const hopPhase = Math.abs(Math.sin(time * 9.5));
      offsetY = -hopPhase * 13;
      scaleX = 1.07 - hopPhase * 0.14;
      scaleY = 0.93 + hopPhase * 0.14;
      tiltAngle = 0.06;
      break;
    }
    case 'guard': {
      scaleX = 1.18;
      scaleY = 0.76;
      break;
    }
    case 'light1':
    case 'heavy': {
      const isHeavy = f.action === 'heavy';
      if (p < 0.42) {
        // Coiled windup squash before Body Tackle
        const wind = p / 0.42;
        const tremor = Math.sin(time * 45) * 1.8 * wind;
        isWindup = true;
        offsetX = -wind * (isHeavy ? 12 : 8) + tremor;
        scaleX = 1 + wind * (isHeavy ? 0.34 : 0.24);
        scaleY = 1 - wind * (isHeavy ? 0.36 : 0.26);
        tiltAngle = -0.14 * wind;
      } else if (p < 0.78) {
        // Active Body Tackle horizontal lunge
        isTackling = true;
        offsetY = -8;
        scaleX = isHeavy ? 1.36 : 1.26;
        scaleY = isHeavy ? 0.76 : 0.82;
        tiltAngle = isHeavy ? 0.26 : 0.2;
      } else {
        // Jiggle recovery
        const rec = (p - 0.78) / 0.22;
        const wobble = Math.sin(rec * Math.PI * 2) * (1 - rec) * 0.15;
        scaleX = 1 + wobble;
        scaleY = 1 - wobble;
      }
      break;
    }
    case 'hurt': {
      scaleX = 0.82;
      scaleY = 1.18;
      tiltAngle = -0.22;
      break;
    }
    case 'ko': {
      const melt = Math.min(1, p * 1.25);
      scaleX = 1 + melt * 0.52;
      scaleY = Math.max(0.24, 1 - melt * 0.74);
      break;
    }
    case 'idle':
    default:
      break;
  }

  ctx.save();
  ctx.translate(f.x + f.facing * offsetX, f.y + offsetY);
  ctx.scale(f.facing * f.scale, f.scale);
  if (tiltAngle !== 0) {
    ctx.rotate(tiltAngle);
  }
  ctx.scale(scaleX, scaleY);

  const halfW = 46;
  const domeH = 68;

  // Motion streak trail during active Body Tackle
  if (isTackling) {
    ctx.save();
    for (let i = 1; i <= 3; i++) {
      ctx.fillStyle = `rgba(153, 170, 46, ${0.22 - i * 0.05})`;
      ctx.beginPath();
      ctx.ellipse(-i * 18, -28, 30 - i * 4, 18 - i * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(244, 140, 114, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-halfW - 4, -42);
    ctx.lineTo(-halfW - 34, -42);
    ctx.moveTo(-halfW + 2, -24);
    ctx.lineTo(-halfW - 44, -24);
    ctx.moveTo(-halfW - 2, -10);
    ctx.lineTo(-halfW - 28, -10);
    ctx.stroke();
    ctx.restore();
  }

  // Windup telegraph aura before Body Tackle
  if (isWindup || f.windupGlow) {
    ctx.save();
    ctx.strokeStyle = f.action === 'heavy' ? '#EF4444' : '#FBBF24';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = f.action === 'heavy' ? '#EF4444' : '#FBBF24';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.ellipse(0, -domeH * 0.44, halfW + 7, domeH * 0.54, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Guard bubble shield
  if (f.action === 'guard') {
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(16, -30, 42, -Math.PI * 0.48, Math.PI * 0.42);
    ctx.stroke();
    ctx.restore();
  }

  // Helper path matching the wide rounded-base dome silhouette of the reference slime
  const traceDomePath = () => {
    ctx.beginPath();
    ctx.moveTo(-halfW + 9, 0);
    ctx.bezierCurveTo(-halfW - 4, -2, -halfW - 2, -32, -halfW + 10, -48);
    ctx.bezierCurveTo(-24, -domeH - 2, 24, -domeH - 2, halfW - 10, -48);
    ctx.bezierCurveTo(halfW + 2, -32, halfW + 4, -2, halfW - 9, 0);
    ctx.closePath();
  };

  // Outer olive-lime translucent gel body
  traceDomePath();
  if (f.hitFlash > 0) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  } else {
    const gelGrad = ctx.createLinearGradient(0, -domeH, 0, 0);
    gelGrad.addColorStop(0, '#CBD864');
    gelGrad.addColorStop(0.28, '#9FB02E');
    gelGrad.addColorStop(0.72, '#869720');
    gelGrad.addColorStop(1, '#717E18');
    ctx.fillStyle = gelGrad;
    ctx.fill();

    // Inner clipped shading & warm coral-peach core
    ctx.save();
    traceDomePath();
    ctx.clip();

    // Warm coral-peach inner core glow (from reference picture)
    const coreGrad = ctx.createRadialGradient(2, -26, 4, 2, -26, 36);
    coreGrad.addColorStop(0, 'rgba(255, 168, 138, 0.96)');
    coreGrad.addColorStop(0.55, 'rgba(242, 122, 98, 0.88)');
    coreGrad.addColorStop(0.85, 'rgba(218, 92, 68, 0.48)');
    coreGrad.addColorStop(1, 'rgba(218, 92, 68, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.ellipse(2, -26, 36, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle warm coral bottom edge reflection
    const bottomTint = ctx.createLinearGradient(0, -10, 0, 2);
    bottomTint.addColorStop(0, 'rgba(235, 118, 90, 0)');
    bottomTint.addColorStop(1, 'rgba(235, 118, 90, 0.42)');
    ctx.fillStyle = bottomTint;
    ctx.fillRect(-halfW - 4, -10, halfW * 2 + 8, 12);

    // Subtle golden-amber bubbles near lower corners
    const bubbles = [
      { x: -33, y: -11, r: 3.2 },
      { x: -27, y: -6, r: 2.0 },
      { x: -37, y: -17, r: 1.8 },
      { x: 31, y: -10, r: 2.6 },
      { x: 36, y: -16, r: 1.7 },
    ];
    bubbles.forEach((b) => {
      ctx.fillStyle = 'rgba(250, 204, 65, 0.5)';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Top-left glossy cream-white rim highlight (reference image curve)
    ctx.strokeStyle = 'rgba(252, 254, 232, 0.92)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-31, -46);
    ctx.quadraticCurveTo(-10, -64, 15, -60);
    ctx.stroke();

    // Soft secondary specular sheen right above the coral core
    const topSheen = ctx.createRadialGradient(-8, -50, 2, -8, -50, 24);
    topSheen.addColorStop(0, 'rgba(255, 255, 245, 0.58)');
    topSheen.addColorStop(1, 'rgba(255, 255, 245, 0)');
    ctx.fillStyle = topSheen;
    ctx.beginPath();
    ctx.ellipse(-6, -49, 22, 10, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Tiny glossy white gel droplets on upper right & left curves
    ctx.fillStyle = 'rgba(255, 255, 245, 0.85)';
    ctx.beginPath();
    ctx.arc(28, -48, 1.8, 0, Math.PI * 2);
    ctx.arc(33, -43, 1.3, 0, Math.PI * 2);
    ctx.arc(-38, -32, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Glossy bottom-right gel catchlight
    ctx.strokeStyle = 'rgba(255, 255, 240, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(34, -9, 6, 0.2, 1.35);
    ctx.stroke();

    ctx.restore(); // end clip
  }

  // Crisp outer contour
  traceDomePath();
  ctx.strokeStyle = f.windupGlow ? '#FBBF24' : '#3C4512';
  ctx.lineWidth = f.windupGlow ? 2.6 : 2.1;
  ctx.stroke();

  // Cute large glossy eyes (facing direction)
  if (f.action !== 'ko') {
    const eyes = [
      { x: -11, y: -32, rx: 6.0, ry: 6.8 },
      { x: 18, y: -31, rx: 6.4, ry: 7.2 },
    ];

    eyes.forEach((eye) => {
      if (f.action === 'hurt') {
        // Cute hurt squint
        ctx.strokeStyle = '#1E1A08';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(eye.x - 4, eye.y - 3);
        ctx.lineTo(eye.x + 3, eye.y);
        ctx.lineTo(eye.x - 4, eye.y + 3);
        ctx.stroke();
        return;
      }

      const ry = isTackling ? eye.ry * 0.78 : eye.ry;
      const eyeGrad = ctx.createRadialGradient(
        eye.x - 1,
        eye.y - 2,
        1,
        eye.x,
        eye.y,
        eye.ry + 1
      );
      eyeGrad.addColorStop(0, '#5A501C');
      eyeGrad.addColorStop(0.55, '#2A230D');
      eyeGrad.addColorStop(1, '#161206');

      ctx.fillStyle = eyeGrad;
      ctx.strokeStyle = '#141105';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(eye.x, eye.y, eye.rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Subtle warm amber-coral lower iris bounce
      ctx.fillStyle = 'rgba(232, 138, 92, 0.42)';
      ctx.beginPath();
      ctx.ellipse(eye.x + 0.5, eye.y + ry * 0.42, eye.rx * 0.56, ry * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();

      // Big bright upper-left white specular highlight
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(eye.x - eye.rx * 0.28, eye.y - ry * 0.34, eye.rx * 0.36, ry * 0.32, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Secondary lower-right crisp white dot
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(eye.x + eye.rx * 0.35, eye.y + ry * 0.28, 1.35, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

function drawGoblinMonster(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number
) {
  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const breath = Math.sin(time * 4.5 + 0.8) * 1.8;

  let bodyLean = 0.04;
  let hipY = -28 + breath * 0.4;
  let frontArmAngle = -0.55;
  let backArmAngle = 1.25;
  let clubAngle = -1.15;
  let frontLegStride = 9;
  let backLegStride = -9;
  let koFallAngle = 0;
  let headBob = breath * 0.5;
  let isSwinging = false;

  switch (f.action) {
    case 'walk': {
      const stride = Math.sin(time * 13.5);
      frontLegStride = stride * 14;
      backLegStride = -stride * 14;
      hipY = -28 + Math.abs(stride) * 2.5;
      headBob = Math.abs(stride) * 2;
      bodyLean = 0.14;
      backArmAngle = 1.2 + stride * 0.35;
      frontArmAngle = -0.35 - stride * 0.25;
      clubAngle = -0.85 - stride * 0.2;
      break;
    }
    case 'guard': {
      hipY = -24;
      bodyLean = -0.08;
      frontArmAngle = -1.05;
      backArmAngle = 0.9;
      clubAngle = -1.55;
      break;
    }
    case 'light1': {
      // Quick spiked club bash
      if (p < 0.38) {
        const w = p / 0.38;
        bodyLean = -0.15 * w;
        frontArmAngle = -1.35 * w - 0.3;
        clubAngle = -2.05 * w - 0.5;
      } else {
        isSwinging = p < 0.78;
        const s = Math.min(1, (p - 0.38) / 0.32);
        bodyLean = 0.28 * s;
        frontArmAngle = -1.65 + s * 2.15;
        clubAngle = -2.55 + s * 3.1;
      }
      break;
    }
    case 'heavy': {
      // Big windup overhead spiked club smash
      if (p < 0.48) {
        const w = p / 0.48;
        hipY = -30;
        bodyLean = -0.24 * w;
        frontArmAngle = -0.55 - w * 1.45;
        clubAngle = -1.1 - w * 1.7;
      } else {
        isSwinging = p < 0.84;
        const s = Math.min(1, (p - 0.48) / 0.28);
        hipY = -25;
        bodyLean = 0.36 * s;
        frontArmAngle = -2.0 + s * 2.65;
        clubAngle = -2.8 + s * 3.55;
      }
      break;
    }
    case 'hurt': {
      bodyLean = -0.3;
      hipY = -26;
      frontArmAngle = -1.1;
      clubAngle = -1.7;
      break;
    }
    case 'ko': {
      koFallAngle = -Math.min(Math.PI / 2, p * Math.PI * 0.62);
      hipY = -24 + p * 16;
      break;
    }
    case 'idle':
    default:
      break;
  }

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing * f.scale, f.scale);
  if (koFallAngle !== 0) {
    ctx.rotate(koFallAngle);
  }

  const outline = f.windupGlow ? '#FBBF24' : '#141A07';
  const flash = f.hitFlash > 0;
  const skinMid = flash ? '#FFFFFF' : '#85CC16';
  const skinDark = flash ? '#FFFFFF' : '#5EA00A';
  const skinLight = flash ? '#FFFFFF' : '#B1EC2E';

  // Windup telegraph glow
  if (f.windupGlow) {
    ctx.save();
    ctx.strokeStyle = f.action === 'heavy' ? '#EF4444' : '#FBBF24';
    ctx.lineWidth = 2.4;
    ctx.shadowColor = f.action === 'heavy' ? '#EF4444' : '#FBBF24';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, -48, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Guard bubble shield
  if (f.action === 'guard') {
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(18, -42, 38, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  // Helper to draw a chunky cartoon goblin leg + brown cuffed boot
  const drawGoblinLeg = (hipX: number, footX: number, isBack: boolean) => {
    ctx.save();
    // Green thigh/calf
    ctx.strokeStyle = outline;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX, hipY + 3);
    ctx.lineTo(footX, -9);
    ctx.stroke();
    ctx.strokeStyle = isBack ? skinDark : skinMid;
    ctx.lineWidth = 6.8;
    ctx.stroke();

    // Brown leather boot
    ctx.fillStyle = flash ? '#FFFFFF' : isBack ? '#683412' : '#8C481C';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(footX - 6, -11);
    ctx.lineTo(footX + 5, -11);
    ctx.quadraticCurveTo(footX + 12, -8, footX + 10, -1);
    ctx.quadraticCurveTo(footX + 4, 1, footX - 5, 0);
    ctx.quadraticCurveTo(footX - 7, -5, footX - 6, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Boot top cuff
    ctx.fillStyle = flash ? '#FFFFFF' : '#A45A26';
    ctx.fillRect(footX - 6.5, -13.5, 12, 4.5);
    ctx.strokeRect(footX - 6.5, -13.5, 12, 4.5);
    ctx.restore();
  };

  // Back Leg
  drawGoblinLeg(-5, backLegStride - 3, true);
  // Front Leg
  drawGoblinLeg(5, frontLegStride + 2, false);

  // Back Arm (hanging/swinging behind)
  const shoulderX = Math.sin(bodyLean) * 18;
  const shoulderY = hipY - Math.cos(bodyLean) * 18;
  const backHandX = shoulderX - 11 + Math.cos(backArmAngle) * 16;
  const backHandY = shoulderY + 2 + Math.sin(backArmAngle) * 16;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 10.5;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 8, shoulderY + 2);
  ctx.lineTo(backHandX, backHandY);
  ctx.stroke();
  ctx.strokeStyle = skinMid;
  ctx.lineWidth = 7;
  ctx.stroke();
  // Knuckled green fist
  ctx.fillStyle = skinMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(backHandX, backHandY, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Torso + Ragged Loincloth + Oversized Head
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(bodyLean);

  // Compact green torso
  const torsoGrad = ctx.createLinearGradient(-12, -24, 12, 6);
  torsoGrad.addColorStop(0, skinLight);
  torsoGrad.addColorStop(0.55, skinMid);
  torsoGrad.addColorStop(1, skinDark);
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.quadraticCurveTo(-13, -12, -10, -23);
  ctx.lineTo(10, -23);
  ctx.quadraticCurveTo(13, -12, 11, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle cartoon pectoral line
  if (!flash) {
    ctx.strokeStyle = '#4B8206';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-5, -13);
    ctx.quadraticCurveTo(1, -10, 8, -13);
    ctx.stroke();
  }

  // Ragged brown fur loincloth
  ctx.fillStyle = flash ? '#FFFFFF' : '#8A471A';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.lineTo(12, -2);
  ctx.lineTo(13, 8);
  ctx.lineTo(7, 5);
  ctx.lineTo(3, 10);
  ctx.lineTo(-2, 5);
  ctx.lineTo(-7, 10);
  ctx.lineTo(-13, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // --- OVERSIZED GOBLIN HEAD (matching reference picture) ---
  ctx.save();
  ctx.translate(2, -41 + headBob);

  // Far/Front pointed ear (peeking behind right side of head)
  ctx.fillStyle = skinDark;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(14, -8);
  ctx.quadraticCurveTo(28, -22, 38, -24);
  ctx.quadraticCurveTo(30, -9, 17, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head main dome
  const headGrad = ctx.createRadialGradient(-6, -10, 4, 0, -2, 28);
  headGrad.addColorStop(0, skinLight);
  headGrad.addColorStop(0.58, skinMid);
  headGrad.addColorStop(1, skinDark);
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.ellipse(0, -2, 23, 21.5, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Big Back Pointed Bat Ear (angled left with notch & silver hoop earring!)
  ctx.fillStyle = skinMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.quadraticCurveTo(-34, -18, -50, -22);
  ctx.lineTo(-42, -14);
  ctx.lineTo(-44, -11); // slight ear notch like picture
  ctx.quadraticCurveTo(-32, -2, -16, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner ear fold crease
  if (!flash) {
    ctx.strokeStyle = '#4B8206';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.quadraticCurveTo(-31, -10, -41, -14);
    ctx.stroke();
  }

  // Silver hoop earring on back ear lobe!
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.arc(-21, 5.5, 4.2, -0.4, Math.PI * 1.45);
  ctx.stroke();
  ctx.strokeStyle = flash ? '#FFFFFF' : '#CBD5E1';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-21, 5.5, 4.2, -0.4, Math.PI * 1.45);
  ctx.stroke();

  if (f.action !== 'ko') {
    // Wide mischievous toothy grin
    ctx.fillStyle = flash ? '#FFFFFF' : '#6A1422';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-6, 7);
    ctx.quadraticCurveTo(6, 10, 17, 6);
    ctx.quadraticCurveTo(11, 17, -4, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bright white upper teeth
    if (!flash) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-3.5, 7.8);
      ctx.quadraticCurveTo(6, 10.2, 15, 7);
      ctx.quadraticCurveTo(10, 12.6, -2.5, 11.4);
      ctx.closePath();
      ctx.fill();
    }

    // Back eye (left-center)
    ctx.fillStyle = '#FEF9C3';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(2, -5, 5.2, 5.6, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Front eye (right side)
    ctx.beginPath();
    ctx.ellipse(14.5, -5.5, 4.4, 5.0, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pupils
    if (!flash) {
      ctx.fillStyle = '#141706';
      ctx.beginPath();
      ctx.arc(3.5, -4.5, 1.8, 0, Math.PI * 2);
      ctx.arc(15.5, -5, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Furrowed angry goblin brow
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -12);
    ctx.lineTo(7, -8.5);
    ctx.moveTo(10, -8.5);
    ctx.lineTo(19, -12);
    ctx.stroke();

    // Long pointed hooked goblin nose!
    ctx.fillStyle = skinLight;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, -4);
    ctx.quadraticCurveTo(21, -3, 27, 4.5);
    ctx.quadraticCurveTo(18, 6.5, 7, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore(); // end head
  ctx.restore(); // end torso/loincloth/head

  // Front Arm + Spiked Wooden Club!
  const handX = shoulderX + 6 + Math.cos(frontArmAngle) * 17;
  const handY = shoulderY + 3 + Math.sin(frontArmAngle) * 17;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 10.5;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 6, shoulderY + 3);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  ctx.strokeStyle = skinMid;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.restore();

  // Draw Spiked Wooden Club in Front Hand
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(clubAngle);

  // Motion smear arc during active club swing
  if (isSwinging) {
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 48, -0.95, 0.25);
    ctx.stroke();
    ctx.restore();
  }

  // Spikes along upper club head
  const spikeCoords = [
    { x: 24, y: -6, dx: 2, dy: -6 },
    { x: 34, y: -8, dx: 3, dy: -6.5 },
    { x: 44, y: -8.5, dx: 4, dy: -6.5 },
    { x: 52, y: -5, dx: 6, dy: -4 },
    { x: 26, y: 6, dx: 2, dy: 6 },
    { x: 37, y: 8, dx: 3, dy: 6.5 },
    { x: 47, y: 7.5, dx: 5, dy: 5.5 },
  ];
  ctx.fillStyle = flash ? '#FFFFFF' : '#E7D4B5';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.6;
  spikeCoords.forEach((sp) => {
    ctx.beginPath();
    ctx.moveTo(sp.x - 3, sp.y);
    ctx.lineTo(sp.x + sp.dx, sp.y + sp.dy);
    ctx.lineTo(sp.x + 3, sp.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Wooden club body (narrow handle to thick bulbous tip)
  const clubGrad = ctx.createLinearGradient(0, -9, 0, 9);
  clubGrad.addColorStop(0, flash ? '#FFFFFF' : '#AD5F2D');
  clubGrad.addColorStop(0.55, flash ? '#FFFFFF' : '#85421C');
  clubGrad.addColorStop(1, flash ? '#FFFFFF' : '#582A10');
  ctx.fillStyle = clubGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-8, -3);
  ctx.lineTo(14, -5);
  ctx.quadraticCurveTo(38, -11, 51, -8);
  ctx.quadraticCurveTo(59, 0, 51, 8);
  ctx.quadraticCurveTo(38, 11, 14, 5);
  ctx.lineTo(-8, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner wood grain & rivet dots on club face
  if (!flash) {
    ctx.fillStyle = '#E7D4B5';
    [
      [29, -2],
      [39, 3],
      [46, -2.5],
    ].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Green gripping fist over club handle
  ctx.fillStyle = skinMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawSkeletonMonster(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number
) {
  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const breath = Math.sin(time * 4.0 + 1.4) * 2.0;

  let bodyLean = 0.06;
  let hipY = -52 + breath * 0.4;
  let frontArmAngle = 0.42;
  let backArmAngle = 1.15;
  let maceAngle = 0.55;
  let frontLegStride = 13;
  let backLegStride = -14;
  let kneeBend = 0;
  let jawDrop = 0;
  let koFallAngle = 0;
  let isSwinging = false;

  switch (f.action) {
    case 'walk': {
      const stride = Math.sin(time * 12);
      frontLegStride = stride * 20;
      backLegStride = -stride * 20;
      hipY = -51 + Math.abs(stride) * 3;
      bodyLean = 0.14;
      backArmAngle = 1.2 + stride * 0.35;
      frontArmAngle = 0.35 - stride * 0.25;
      maceAngle = 0.45 - stride * 0.2;
      break;
    }
    case 'guard': {
      hipY = -44;
      kneeBend = 10;
      bodyLean = -0.06;
      frontArmAngle = -0.85;
      backArmAngle = 0.75;
      maceAngle = -1.4;
      break;
    }
    case 'light1': {
      // Quick Morning Star smash
      if (p < 0.38) {
        const w = p / 0.38;
        bodyLean = -0.14 * w;
        frontArmAngle = 0.2 - w * 1.45;
        maceAngle = 0.2 - w * 1.95;
        jawDrop = 2.5 * w;
      } else {
        isSwinging = p < 0.78;
        const s = Math.min(1, (p - 0.38) / 0.3);
        bodyLean = 0.28 * s;
        frontArmAngle = -1.25 + s * 2.05;
        maceAngle = -1.75 + s * 2.55;
        jawDrop = 3.5 * (1 - s);
      }
      break;
    }
    case 'heavy': {
      // Heavy windup overhead Morning Star crush
      if (p < 0.48) {
        const w = p / 0.48;
        hipY = -54;
        bodyLean = -0.22 * w;
        frontArmAngle = 0.2 - w * 2.1;
        maceAngle = 0.1 - w * 2.4;
        jawDrop = 4 * w;
      } else {
        isSwinging = p < 0.84;
        const s = Math.min(1, (p - 0.48) / 0.28);
        hipY = -48;
        bodyLean = 0.36 * s;
        frontArmAngle = -1.9 + s * 2.75;
        maceAngle = -2.3 + s * 3.15;
        jawDrop = 4.5 * (1 - s);
      }
      break;
    }
    case 'hurt': {
      bodyLean = -0.32;
      hipY = -49;
      frontArmAngle = -0.9;
      maceAngle = -1.3;
      jawDrop = 3;
      break;
    }
    case 'ko': {
      koFallAngle = -Math.min(Math.PI / 2, p * Math.PI * 0.62);
      hipY = -46 + p * 32;
      jawDrop = 3;
      break;
    }
    case 'idle':
    default:
      break;
  }

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing * f.scale, f.scale);
  if (koFallAngle !== 0) {
    ctx.rotate(koFallAngle);
  }

  const outline = f.windupGlow ? '#FBBF24' : '#181A10';
  const flash = f.hitFlash > 0;
  const boneLight = flash ? '#FFFFFF' : '#ECEEC4';
  const boneMid = flash ? '#FFFFFF' : '#C9CD9A';
  const boneDark = flash ? '#FFFFFF' : '#969B6A';
  const leatherMid = flash ? '#FFFFFF' : '#B34420';
  const leatherDark = flash ? '#FFFFFF' : '#7E2B11';
  const mailMid = flash ? '#FFFFFF' : '#4E535B';
  const mailDark = flash ? '#FFFFFF' : '#26292E';

  // Windup telegraph glow
  if (f.windupGlow) {
    ctx.save();
    ctx.strokeStyle = f.action === 'heavy' ? '#EF4444' : '#FBBF24';
    ctx.lineWidth = 2.4;
    ctx.shadowColor = f.action === 'heavy' ? '#EF4444' : '#FBBF24';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, -56, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Guard bubble shield
  if (f.action === 'guard') {
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(16, -56, 38, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  // Helper: draw skeletal leg with femur, knee knob, studded red-brown shin greave, and bony foot
  const drawSkeletonLeg = (hipX: number, footX: number, isBack: boolean) => {
    const kneeX = (hipX + footX) * 0.5 + 3;
    const kneeY = hipY * 0.48 + kneeBend * 0.4;
    const bColor = isBack ? boneDark : boneLight;

    ctx.save();
    ctx.lineCap = 'round';
    // Femur
    ctx.strokeStyle = outline;
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY + 4);
    ctx.lineTo(kneeX, kneeY);
    ctx.stroke();
    ctx.strokeStyle = bColor;
    ctx.lineWidth = 5.2;
    ctx.stroke();

    // Knee cap bone
    ctx.fillStyle = bColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(kneeX, kneeY, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lower shin tibia
    ctx.strokeStyle = outline;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(kneeX, kneeY);
    ctx.lineTo(footX, -4);
    ctx.stroke();
    ctx.strokeStyle = bColor;
    ctx.lineWidth = 4.5;
    ctx.stroke();

    // Studded red-brown leather shin greave!
    const greaveTopX = kneeX + (footX - kneeX) * 0.22;
    const greaveTopY = kneeY + (-4 - kneeY) * 0.22;
    const greaveBotX = kneeX + (footX - kneeX) * 0.85;
    const greaveBotY = kneeY + (-4 - kneeY) * 0.85;
    const gAngle = Math.atan2(greaveBotY - greaveTopY, greaveBotX - greaveTopX);
    const gLen = Math.hypot(greaveBotX - greaveTopX, greaveBotY - greaveTopY);

    ctx.save();
    ctx.translate(greaveTopX, greaveTopY);
    ctx.rotate(gAngle);
    ctx.fillStyle = isBack ? leatherDark : leatherMid;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.8;
    ctx.fillRect(0, -5.5, gLen, 11);
    ctx.strokeRect(0, -5.5, gLen, 11);
    // Studs on greave
    if (!flash) {
      ctx.fillStyle = '#D97746';
      for (let sx = 3; sx < gLen - 2; sx += 4.5) {
        ctx.beginPath();
        ctx.arc(sx, -2.5, 1.3, 0, Math.PI * 2);
        ctx.arc(sx, 2.5, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Skeletal bony foot with toe segments
    ctx.fillStyle = bColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(footX - 4, -5);
    ctx.lineTo(footX + 3, -5);
    ctx.lineTo(footX + 13, -1);
    ctx.lineTo(footX + 12, 1);
    ctx.lineTo(footX - 4, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  };

  // Back Leg
  drawSkeletonLeg(-4, backLegStride - 2, true);
  // Front Leg
  drawSkeletonLeg(5, frontLegStride + 2, false);

  // Back Arm + Studded Bracer + Bony Hand
  const shoulderX = Math.sin(bodyLean) * 30;
  const shoulderY = hipY - Math.cos(bodyLean) * 30;
  const backElbowX = shoulderX - 7 + Math.cos(backArmAngle) * 12;
  const backElbowY = shoulderY + 3 + Math.sin(backArmAngle) * 12;
  const backHandX = backElbowX + Math.cos(backArmAngle - 0.15) * 13;
  const backHandY = backElbowY + Math.sin(backArmAngle - 0.15) * 13;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 7, shoulderY + 3);
  ctx.lineTo(backElbowX, backElbowY);
  ctx.lineTo(backHandX, backHandY);
  ctx.stroke();
  ctx.strokeStyle = boneDark;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Back bracer
  ctx.save();
  ctx.translate(backElbowX, backElbowY);
  ctx.rotate(Math.atan2(backHandY - backElbowY, backHandX - backElbowX));
  ctx.fillStyle = leatherDark;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.5;
  ctx.fillRect(2, -4.5, 9, 9);
  ctx.strokeRect(2, -4.5, 9, 9);
  ctx.restore();

  // Back bony fingers
  ctx.fillStyle = boneMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(backHandX, backHandY, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Torso: Spine + Ribcage + Tattered Chainmail Vest/Skirt + Belt + Cracked Skull
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(bodyLean);

  // Spine & Pelvis bones
  ctx.fillStyle = boneMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.6;
  ctx.fillRect(-3.5, -30, 7, 28);
  ctx.strokeRect(-3.5, -30, 7, 28);

  // Exposed Ivory Ribcage inside torn chainmail!
  for (let r = 0; r < 4; r++) {
    const ry = -27 + r * 5.2;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-9, ry);
    ctx.quadraticCurveTo(0, ry + 2.5, 10, ry);
    ctx.stroke();
    ctx.strokeStyle = boneLight;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }

  // Tattered Dark Chainmail Skirt (below waist)
  ctx.fillStyle = mailDark;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.lineTo(12, -2);
  ctx.lineTo(14, 15);
  ctx.lineTo(7, 12);
  ctx.lineTo(3, 17);
  ctx.lineTo(-3, 13);
  ctx.lineTo(-8, 17);
  ctx.lineTo(-13, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tattered Dark Chainmail Vest (with jagged tear on right-front exposing ribs!)
  ctx.fillStyle = mailMid;
  ctx.beginPath();
  ctx.moveTo(-11, -3);
  ctx.lineTo(-12, -32);
  ctx.lineTo(-4, -34);
  ctx.lineTo(0, -29);
  ctx.lineTo(6, -34);
  ctx.lineTo(12, -31);
  ctx.lineTo(11, -18);
  ctx.lineTo(3, -15); // jagged tear revealing ribs!
  ctx.lineTo(8, -9);
  ctx.lineTo(11, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle chainmail scale texture lines
  if (!flash) {
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    for (let y = -28; y <= 10; y += 5) {
      ctx.beginPath();
      ctx.moveTo(-9, y);
      ctx.lineTo(5, y);
      ctx.stroke();
    }
  }

  // Rust-Red-Brown Leather Belt + Silver Square Buckle
  ctx.fillStyle = leatherMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-13, -5);
  ctx.quadraticCurveTo(0, -2, 13, -5);
  ctx.lineTo(13, 1);
  ctx.quadraticCurveTo(0, 4, -13, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Silver Belt Buckle
  ctx.fillStyle = flash ? '#FFFFFF' : '#9CA3AF';
  ctx.fillRect(-3.5, -4, 7, 6.5);
  ctx.strokeRect(-3.5, -4, 7, 6.5);
  ctx.fillStyle = leatherDark;
  ctx.fillRect(-1.5, -2.2, 3, 3);

  // Segmented Neck Spine
  ctx.fillStyle = boneMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.5;
  for (let n = 0; n < 3; n++) {
    ctx.fillRect(-3.5, -36 - n * 3.5, 7, 3.5);
    ctx.strokeRect(-3.5, -36 - n * 3.5, 7, 3.5);
  }

  // --- DETAILED CRACKED SKULL (matching reference picture) ---
  ctx.save();
  ctx.translate(2, -55);

  // Articulated Lower Jaw with Teeth
  ctx.save();
  ctx.translate(0, jawDrop);
  ctx.fillStyle = boneMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-9, 2);
  ctx.lineTo(-5, 11);
  ctx.lineTo(9, 12);
  ctx.lineTo(11, 5);
  ctx.lineTo(2, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark mouth interior & lower teeth
  if (!flash) {
    ctx.fillStyle = '#12130D';
    ctx.fillRect(-2, 2, 12, 4.5);
    ctx.fillStyle = boneLight;
    for (let tx = 0; tx <= 9; tx += 3.2) {
      ctx.fillRect(tx, 3.8, 2.4, 2.6);
    }
  }
  ctx.restore();

  // Main Cranium + Cheekbones
  const skullGrad = ctx.createRadialGradient(-4, -8, 3, 0, -3, 20);
  skullGrad.addColorStop(0, boneLight);
  skullGrad.addColorStop(0.65, boneMid);
  skullGrad.addColorStop(1, boneDark);
  ctx.fillStyle = skullGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.bezierCurveTo(-15, -16, -5, -22, 5, -21);
  ctx.bezierCurveTo(15, -19, 16, -9, 13, -1);
  ctx.lineTo(14, 4);
  ctx.lineTo(-2, 4);
  ctx.lineTo(-6, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Upper teeth row
  if (!flash) {
    ctx.fillStyle = boneLight;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.1;
    for (let tx = 0; tx <= 10; tx += 3.2) {
      ctx.fillRect(tx, 2.5, 2.6, 3.2);
      ctx.strokeRect(tx, 2.5, 2.6, 3.2);
    }

    // Subtle dark skull cracks on forehead/temple (just like picture!)
    ctx.strokeStyle = '#3F4229';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-5, -19);
    ctx.lineTo(-2, -13);
    ctx.lineTo(-6, -9);
    ctx.moveTo(-2, -13);
    ctx.lineTo(2, -11);
    ctx.stroke();

    // Deep pitch-black eye sockets
    ctx.fillStyle = '#0D0E09';
    ctx.beginPath();
    ctx.ellipse(2, -6, 4.4, 4.2, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(10.5, -6, 3.2, 4.0, 0.12, 0, Math.PI * 2);
    ctx.fill();

    // Subtle windup eye ember if attacking
    if (f.windupGlow) {
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(2.5, -6, 1.4, 0, Math.PI * 2);
      ctx.arc(10.8, -6, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Triangular black nasal cavity
    ctx.fillStyle = '#0D0E09';
    ctx.beginPath();
    ctx.moveTo(7.5, -2.5);
    ctx.lineTo(9.5, 1.5);
    ctx.lineTo(5.8, 1.5);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore(); // end skull
  ctx.restore(); // end torso/chainmail/skull

  // Front Arm + Studded Red-Brown Bracer + Spiked Iron Morning Star Mace!
  const fElbowX = shoulderX + 5 + Math.cos(frontArmAngle) * 13;
  const fElbowY = shoulderY + 2 + Math.sin(frontArmAngle) * 13;
  const handX = fElbowX + Math.cos(frontArmAngle + 0.1) * 14;
  const handY = fElbowY + Math.sin(frontArmAngle + 0.1) * 14;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 5, shoulderY + 2);
  ctx.lineTo(fElbowX, fElbowY);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  ctx.strokeStyle = boneLight;
  ctx.lineWidth = 4.4;
  ctx.stroke();

  // Front studded leather bracer
  ctx.save();
  ctx.translate(fElbowX, fElbowY);
  ctx.rotate(Math.atan2(handY - fElbowY, handX - fElbowX));
  ctx.fillStyle = leatherMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.6;
  ctx.fillRect(2, -4.8, 10, 9.6);
  ctx.strokeRect(2, -4.8, 10, 9.6);
  if (!flash) {
    ctx.fillStyle = '#E08252';
    ctx.beginPath();
    ctx.arc(5, -2, 1.3, 0, Math.PI * 2);
    ctx.arc(9, -2, 1.3, 0, Math.PI * 2);
    ctx.arc(5, 2, 1.3, 0, Math.PI * 2);
    ctx.arc(9, 2, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();

  // Draw Dark Iron Spiked Morning Star Mace in Front Hand
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(maceAngle);

  // Motion smear arc during active mace swing
  if (isSwinging) {
    ctx.save();
    ctx.strokeStyle = 'rgba(229, 231, 235, 0.42)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 56, -0.9, 0.25);
    ctx.stroke();
    ctx.restore();
  }

  // Dark iron shaft
  const shaftGrad = ctx.createLinearGradient(0, -3, 0, 3);
  shaftGrad.addColorStop(0, flash ? '#FFFFFF' : '#4B5563');
  shaftGrad.addColorStop(0.5, flash ? '#FFFFFF' : '#1F2937');
  shaftGrad.addColorStop(1, flash ? '#FFFFFF' : '#0B0D12');
  ctx.fillStyle = shaftGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.7;
  ctx.fillRect(-10, -2.5, 58, 5);
  ctx.strokeRect(-10, -2.5, 58, 5);

  // Spiked Iron Morning Star Sphere at tip (x = 50)
  const ballX = 50;
  const spikeCount = 8;
  ctx.fillStyle = flash ? '#FFFFFF' : '#1F242B';
  ctx.strokeStyle = '#090B0E';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < spikeCount; i++) {
    const a = (i / spikeCount) * Math.PI * 2;
    const tipX = ballX + Math.cos(a) * 19;
    const tipY = Math.sin(a) * 19;
    const base1X = ballX + Math.cos(a - 0.35) * 9;
    const base1Y = Math.sin(a - 0.35) * 9;
    const base2X = ballX + Math.cos(a + 0.35) * 9;
    const base2Y = Math.sin(a + 0.35) * 9;
    ctx.beginPath();
    ctx.moveTo(base1X, base1Y);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(base2X, base2Y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  const ballGrad = ctx.createRadialGradient(ballX - 3, -3, 1.5, ballX, 0, 11);
  ballGrad.addColorStop(0, flash ? '#FFFFFF' : '#5B626E');
  ballGrad.addColorStop(0.55, flash ? '#FFFFFF' : '#252A32');
  ballGrad.addColorStop(1, flash ? '#FFFFFF' : '#0E1014');
  ctx.fillStyle = ballGrad;
  ctx.beginPath();
  ctx.arc(ballX, 0, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bony gripping hand over shaft
  ctx.fillStyle = boneLight;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawHoundMonster(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number
) {
  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const breath = Math.sin(time * 4.4 + 0.6) * 1.5;

  let bodyYOffset = 0;
  let bodyTilt = 0;
  let headTilt = 0;
  let tailAngle = Math.sin(time * 4.2) * 0.08;
  let frontStride = 0;
  let backStride = 0;
  let crouch = 0;
  let mouthOpen = 0.04;
  let showChompArc = false;
  let chompProgress = 0;
  let koFallAngle = 0;

  switch (f.action) {
    case 'walk': {
      const gallop = Math.sin(time * 14);
      frontStride = gallop * 16;
      backStride = -gallop * 15;
      bodyYOffset = -Math.abs(Math.sin(time * 14)) * 5;
      bodyTilt = gallop * 0.06;
      tailAngle = -0.25 + Math.sin(time * 10) * 0.1;
      mouthOpen = 0.12;
      break;
    }
    case 'guard': {
      crouch = 9;
      bodyTilt = -0.1;
      headTilt = 0.12;
      mouthOpen = 0.18;
      break;
    }
    case 'light1':
    case 'heavy': {
      const isHeavy = f.action === 'heavy';
      const windEnd = isHeavy ? 0.44 : 0.38;
      const lungeEnd = isHeavy ? 0.76 : 0.72;
      if (p < windEnd) {
        // Low predator crouch before leaping bite
        const w = p / windEnd;
        crouch = w * (isHeavy ? 14 : 10);
        bodyTilt = -0.14 * w;
        headTilt = 0.14 * w;
        frontStride = -8 * w;
        backStride = 8 * w;
        tailAngle = -0.35 * w;
        mouthOpen = 0.25 * w;
      } else if (p < lungeEnd) {
        // Springing forward + snapping jaws wide open then clamping!
        const l = (p - windEnd) / (lungeEnd - windEnd);
        bodyYOffset = -Math.sin(l * Math.PI) * (isHeavy ? 22 : 14);
        bodyTilt = 0.16 * (1 - l * 0.5);
        headTilt = 0.08;
        frontStride = 20 * Math.sin(l * Math.PI);
        backStride = -20 * Math.sin(l * Math.PI);
        tailAngle = -0.45;
        // Jaw opens wide early in lunge, then snaps shut at ~0.58 of lunge!
        mouthOpen = l < 0.52 ? 0.58 : Math.max(0.03, 0.58 * (1 - (l - 0.52) / 0.32));
        if (l >= 0.38 && l <= 0.88) {
          showChompArc = true;
          chompProgress = (l - 0.38) / 0.5;
        }
      } else {
        // Landing settle
        const rec = (p - lungeEnd) / (1 - lungeEnd);
        crouch = (1 - rec) * 5;
        mouthOpen = 0.08 * (1 - rec);
      }
      break;
    }
    case 'hurt': {
      crouch = 6;
      bodyTilt = -0.22;
      headTilt = -0.2;
      mouthOpen = 0.28;
      break;
    }
    case 'ko': {
      koFallAngle = -Math.min(Math.PI / 2, p * Math.PI * 0.58);
      bodyYOffset = p * 22;
      mouthOpen = 0.2;
      break;
    }
    case 'idle':
    default:
      break;
  }

  ctx.save();
  ctx.translate(f.x, f.y + bodyYOffset);
  ctx.scale(f.facing * f.scale, f.scale);
  if (koFallAngle !== 0) {
    ctx.rotate(koFallAngle);
  }

  const outline = f.windupGlow ? '#FBBF24' : '#1E2024';
  const flash = f.hitFlash > 0;
  const furLight = flash ? '#FFFFFF' : '#9AA2AA';
  const furMid = flash ? '#FFFFFF' : '#717780';
  const furDark = flash ? '#FFFFFF' : '#494C52';
  const furFar = flash ? '#FFFFFF' : '#35373C';
  const cream = flash ? '#FFFFFF' : '#EDE8DC';
  const creamShade = flash ? '#FFFFFF' : '#CFC7B8';

  // Windup predator aura
  if (f.windupGlow) {
    ctx.save();
    ctx.strokeStyle = f.action === 'heavy' ? '#EF4444' : '#FBBF24';
    ctx.lineWidth = 2.4;
    ctx.shadowColor = f.action === 'heavy' ? '#EF4444' : '#FBBF24';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(2, -46, 56, 36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Guard aura
  if (f.action === 'guard') {
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(24, -44, 40, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  const hipX = -28;
  const hipY = -44 + crouch + breath * 0.4;
  const shoulderX = 20;
  const shoulderY = -46 + crouch + breath * 0.4;

  // Helper: draw canine hind leg (thigh -> hock -> paw)
  const drawHindLeg = (ox: number, stride: number, isFar: boolean) => {
    const startX = hipX + ox;
    const startY = hipY + 4;
    const footX = startX - 6 + stride;
    const kneeX = startX + 4 + stride * 0.4;
    const kneeY = startY * 0.55;
    const hockX = footX - 7;
    const hockY = -16;

    ctx.save();
    ctx.fillStyle = isFar ? furFar : furMid;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(startX - 9, startY - 4);
    ctx.quadraticCurveTo(startX + 10, startY - 4, kneeX + 5, kneeY);
    ctx.lineTo(hockX + 4, hockY);
    ctx.lineTo(footX + 3, -4);
    ctx.lineTo(footX - 3, -4);
    ctx.lineTo(hockX - 3, hockY);
    ctx.quadraticCurveTo(startX - 12, kneeY + 4, startX - 9, startY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Paw
    ctx.fillStyle = isFar ? '#8B8579' : creamShade;
    ctx.beginPath();
    ctx.ellipse(footX + 3, -3, 7.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!flash) {
      ctx.beginPath();
      ctx.moveTo(footX + 3, -4);
      ctx.lineTo(footX + 3, 0);
      ctx.moveTo(footX + 6.5, -3.5);
      ctx.lineTo(footX + 6.5, 0);
      ctx.stroke();
    }
    ctx.restore();
  };

  // Helper: draw slender canine foreleg (shoulder -> elbow -> slender cream leg -> paw)
  const drawForeLeg = (ox: number, stride: number, isFar: boolean) => {
    const startX = shoulderX + ox;
    const startY = shoulderY + 4;
    const footX = startX + 2 + stride;
    const midX = (startX + footX) * 0.5 - 1;
    const midY = startY * 0.5;

    ctx.save();
    ctx.fillStyle = isFar ? creamShade : cream;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(startX - 6, startY - 4);
    ctx.lineTo(startX + 6, startY - 4);
    ctx.lineTo(midX + 4, midY);
    ctx.lineTo(footX + 3.2, -4);
    ctx.lineTo(footX - 3.2, -4);
    ctx.lineTo(midX - 4, midY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upper shoulder grey fur blend
    if (!flash) {
      ctx.fillStyle = isFar ? furFar : furMid;
      ctx.beginPath();
      ctx.moveTo(startX - 5.5, startY - 3);
      ctx.lineTo(startX + 5.5, startY - 3);
      ctx.lineTo(midX + 3.8, midY - 4);
      ctx.lineTo(midX - 3.8, midY - 4);
      ctx.closePath();
      ctx.fill();
    }

    // Canine paw
    ctx.fillStyle = isFar ? creamShade : cream;
    ctx.beginPath();
    ctx.ellipse(footX + 3.5, -3, 8, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!flash) {
      ctx.beginPath();
      ctx.moveTo(footX + 3.5, -4);
      ctx.lineTo(footX + 3.5, 0.5);
      ctx.moveTo(footX + 7, -3.5);
      ctx.lineTo(footX + 7, 0.5);
      ctx.stroke();
    }
    ctx.restore();
  };

  // Far legs first
  drawHindLeg(9, -backStride * 0.65, true);
  drawForeLeg(7, -frontStride * 0.65, true);

  // Body group (tilts during crouch & lunge)
  ctx.save();
  ctx.translate(0, -45 + crouch + breath * 0.4);
  ctx.rotate(bodyTilt);

  // Bushy tapering grey wolf tail!
  ctx.save();
  ctx.translate(-35, -3);
  ctx.rotate(tailAngle);
  const tailGrad = ctx.createLinearGradient(0, -4, -30, 32);
  tailGrad.addColorStop(0, furLight);
  tailGrad.addColorStop(0.55, furMid);
  tailGrad.addColorStop(1, furDark);
  ctx.fillStyle = tailGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, -4);
  ctx.quadraticCurveTo(-18, 2, -32, 31);
  ctx.lineTo(-22, 29);
  ctx.lineTo(-24, 34);
  ctx.lineTo(-14, 29);
  ctx.quadraticCurveTo(-4, 15, 6, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Muscular Wolf Torso
  const torsoGrad = ctx.createLinearGradient(0, -16, 0, 14);
  torsoGrad.addColorStop(0, furLight);
  torsoGrad.addColorStop(0.55, furMid);
  torsoGrad.addColorStop(1, furDark);
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-36, -3);
  ctx.bezierCurveTo(-30, -14, -10, -14, 18, -14);
  ctx.quadraticCurveTo(32, -13, 32, 2);
  ctx.quadraticCurveTo(26, 15, 6, 13);
  ctx.quadraticCurveTo(-14, 10, -28, 12);
  ctx.quadraticCurveTo(-39, 9, -36, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cream chest fur patch & jagged grey mane ruff
  ctx.fillStyle = cream;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.quadraticCurveTo(26, -6, 33, 2);
  ctx.lineTo(28, 13);
  ctx.lineTo(22, 9);
  ctx.lineTo(17, 16);
  ctx.lineTo(11, 10);
  ctx.lineTo(7, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Grey spiky shoulder ruff overlapping chest
  if (!flash) {
    ctx.fillStyle = furMid;
    ctx.beginPath();
    ctx.moveTo(4, -13);
    ctx.lineTo(14, -14);
    ctx.lineTo(10, -4);
    ctx.lineTo(16, 2);
    ctx.lineTo(5, 0);
    ctx.lineTo(9, 7);
    ctx.lineTo(-1, 2);
    ctx.closePath();
    ctx.fill();
  }

  // --- WOLF HEAD, NECK RUFF, EARS & SNAPPING JAW ---
  ctx.save();
  ctx.translate(30, -16);
  ctx.rotate(headTilt);

  // Fluffy layered neck mane behind head
  ctx.fillStyle = furMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, 6);
  ctx.lineTo(-19, -5);
  ctx.lineTo(-12, -8);
  ctx.lineTo(-15, -16);
  ctx.lineTo(-3, -17);
  ctx.lineTo(10, -14);
  ctx.lineTo(14, 4);
  ctx.lineTo(4, 18);
  ctx.lineTo(-5, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Far pointed wolf ear
  ctx.fillStyle = furDark;
  ctx.beginPath();
  ctx.moveTo(-1, -14);
  ctx.lineTo(4, -33);
  ctx.lineTo(10, -17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Articulated Lower Jaw (drops open wide during Bite Attack!)
  ctx.save();
  ctx.translate(4, 2);
  ctx.rotate(mouthOpen);

  // Dark mouth interior
  ctx.fillStyle = flash ? '#FFFFFF' : '#261015';
  ctx.beginPath();
  ctx.moveTo(-4, -3);
  ctx.lineTo(18, -2);
  ctx.lineTo(15, 5);
  ctx.lineTo(-4, 4);
  ctx.closePath();
  ctx.fill();

  // Lower sharp white fangs when mouth opens
  if (!flash && mouthOpen > 0.08) {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(11, 1);
    ctx.lineTo(13, -3.5);
    ctx.lineTo(15, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Cream lower jaw fur
  ctx.fillStyle = cream;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(18, 0);
  ctx.quadraticCurveTo(16, 6, 4, 6);
  ctx.lineTo(-7, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Main Wolf Skull & Cheek Ruff
  ctx.fillStyle = furLight;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.quadraticCurveTo(-12, -16, 2, -18);
  ctx.quadraticCurveTo(12, -17, 15, -7);
  ctx.lineTo(25, -4); // snout top
  ctx.quadraticCurveTo(27, 1, 22, 3);
  ctx.lineTo(6, 3);
  ctx.lineTo(-4, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cream cheek tufts & lower muzzle (signature look from wolf picture!)
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.moveTo(-8, 1);
  ctx.quadraticCurveTo(1, -5, 11, -1);
  ctx.lineTo(23, -1);
  ctx.quadraticCurveTo(24, 3, 18, 4);
  ctx.lineTo(5, 4);
  ctx.lineTo(-3, 7);
  ctx.lineTo(-10, 5);
  ctx.closePath();
  ctx.fill();

  // Upper sharp white fangs peeking below upper lip during Bite!
  if (!flash && mouthOpen > 0.08) {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(15, 2.5);
    ctx.lineTo(17, 7.5);
    ctx.lineTo(19, 2.5);
    ctx.moveTo(9, 2.5);
    ctx.lineTo(10.5, 6);
    ctx.lineTo(12, 2.5);
    ctx.fill();
    ctx.stroke();
  }

  // Near pointed wolf ear (with dark inner fur!)
  ctx.fillStyle = furMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-9, -12);
  ctx.lineTo(-7, -33);
  ctx.lineTo(2, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    ctx.fillStyle = '#383431';
    ctx.beginPath();
    ctx.moveTo(-7, -14);
    ctx.lineTo(-6, -28);
    ctx.lineTo(-1, -16);
    ctx.closePath();
    ctx.fill();

    // Pale cream eyebrow spot above eye
    ctx.fillStyle = cream;
    ctx.beginPath();
    ctx.ellipse(5, -10.5, 3, 1.4, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Piercing golden-amber wolf eye!
    ctx.fillStyle = f.windupGlow ? '#FBBF24' : '#F59E0B';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(7, -7, 3.3, 2.2, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pupil
    ctx.fillStyle = '#111214';
    ctx.beginPath();
    ctx.arc(7.6, -7, 1.15, 0, Math.PI * 2);
    ctx.fill();

    // Black rounded wolf nose
    ctx.fillStyle = '#121316';
    ctx.beginPath();
    ctx.ellipse(24, -2, 3.2, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Snapping Fang Chomp VFX right in front of snout during Bite Attack!
  if (showChompArc) {
    const snapGap = Math.max(0.08, 1 - Math.abs(chompProgress - 0.35) * 1.8);
    const alpha = Math.max(0, 1 - chompProgress);
    ctx.save();
    ctx.translate(30, 1);
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.92})`;
    ctx.fillStyle = `rgba(251, 191, 36, ${alpha * 0.85})`;
    ctx.lineWidth = 2.4;

    // Upper & lower fang snap arcs
    const spread = 14 * (1 - chompProgress * 0.75);
    ctx.beginPath();
    ctx.moveTo(-6, -spread);
    ctx.quadraticCurveTo(8, -spread * 0.7, 16, -spread * 0.15);
    ctx.moveTo(-6, spread);
    ctx.quadraticCurveTo(8, spread * 0.7, 16, spread * 0.15);
    ctx.stroke();

    // Crisp fang spikes
    if (snapGap > 0) {
      ctx.beginPath();
      ctx.moveTo(2, -spread * 0.65);
      ctx.lineTo(5, -spread * 0.15);
      ctx.lineTo(8, -spread * 0.55);
      ctx.moveTo(2, spread * 0.65);
      ctx.lineTo(5, spread * 0.15);
      ctx.lineTo(8, spread * 0.55);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore(); // end head
  ctx.restore(); // end torso/tail/head

  // Near legs drawn over torso lower seam
  drawHindLeg(0, backStride, false);
  drawForeLeg(-1, frontStride, false);

  ctx.restore();
}

function drawKnightMonster(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number
) {
  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const breath = Math.sin(time * 4.2 + 0.5) * 1.8;

  let bodyYOffset = 0;
  let bodyLean = 0.06;
  let cloakFlare = 0;
  let cloakLift = Math.sin(time * 5.2) * 2.5;
  let nailAngle = 0.04;
  let nailReach = 0;
  let isSlashing = false;
  let koFallAngle = 0;
  let legPhase = 0;

  switch (f.action) {
    case 'walk': {
      const stride = Math.sin(time * 13);
      bodyYOffset = -Math.abs(stride) * 4;
      bodyLean = 0.16;
      cloakFlare = 10 + Math.abs(stride) * 6;
      legPhase = stride * 11;
      nailAngle = -0.06;
      break;
    }
    case 'guard': {
      bodyYOffset = 4;
      bodyLean = -0.1;
      cloakFlare = 14;
      nailAngle = -1.35;
      nailReach = -4;
      break;
    }
    case 'light1': {
      if (p < 0.36) {
        const w = p / 0.36;
        bodyLean = -0.16 * w;
        cloakFlare = 8 * w;
        nailAngle = -1.1 * w;
        nailReach = -6 * w;
      } else {
        isSlashing = p < 0.78;
        const s = Math.min(1, (p - 0.36) / 0.28);
        bodyYOffset = -Math.sin(s * Math.PI) * 8;
        bodyLean = 0.32 * s;
        cloakFlare = 22 * s;
        nailAngle = -1.1 + s * 1.55;
        nailReach = 12 * s;
        legPhase = 10 * s;
      }
      break;
    }
    case 'heavy': {
      if (p < 0.48) {
        const w = p / 0.48;
        bodyYOffset = 5 * w;
        bodyLean = -0.22 * w;
        cloakFlare = 16 * w;
        nailAngle = -1.9 * w;
        nailReach = -8 * w;
      } else {
        isSlashing = p < 0.84;
        const s = Math.min(1, (p - 0.48) / 0.26);
        bodyYOffset = -Math.sin(s * Math.PI) * 14;
        bodyLean = 0.4 * s;
        cloakFlare = 28 * s;
        nailAngle = -1.9 + s * 2.55;
        nailReach = 16 * s;
        legPhase = 13 * s;
      }
      break;
    }
    case 'hurt': {
      bodyLean = -0.32;
      cloakFlare = 16;
      nailAngle = -0.6;
      break;
    }
    case 'ko': {
      koFallAngle = -Math.min(Math.PI / 2, p * Math.PI * 0.6);
      bodyYOffset = p * 26;
      break;
    }
    case 'idle':
    default:
      break;
  }

  ctx.save();
  ctx.translate(f.x, f.y + bodyYOffset);
  ctx.scale(f.facing * f.scale, f.scale);
  if (koFallAngle !== 0) {
    ctx.rotate(koFallAngle);
  }

  const outline = f.windupGlow ? '#FBBF24' : '#0E1017';
  const flash = f.hitFlash > 0;
  const maskLight = flash ? '#FFFFFF' : '#F6F4FB';
  const maskShade = flash ? '#FFFFFF' : '#CFCAD9';
  const cloakLight = flash ? '#FFFFFF' : '#5F667A';
  const cloakMid = flash ? '#FFFFFF' : '#434859';
  const cloakDark = flash ? '#FFFFFF' : '#2A2E3B';
  const voidColor = flash ? '#FFFFFF' : '#151821';
  const nailLight = flash ? '#FFFFFF' : '#E5DFEE';
  const nailShade = flash ? '#FFFFFF' : '#B7AFC4';

  // Windup aura
  if (f.windupGlow) {
    ctx.save();
    ctx.strokeStyle = f.action === 'heavy' ? '#EF4444' : '#FBBF24';
    ctx.lineWidth = 2.4;
    ctx.shadowColor = f.action === 'heavy' ? '#EF4444' : '#FBBF24';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, -48, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Guard bubble shield
  if (f.action === 'guard') {
    ctx.save();
    ctx.strokeStyle = 'rgba(229, 223, 238, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(16, -46, 38, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(0, -34 + breath * 0.4);
  ctx.rotate(bodyLean);

  // --- SLEEK DARK VOID BODY & AGILE LEGS (like reference jump pose!) ---
  ctx.fillStyle = voidColor;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;

  // Back bent leg
  ctx.beginPath();
  ctx.moveTo(2, 6);
  ctx.quadraticCurveTo(16 - legPhase * 0.3, 14, 10 - legPhase * 0.4, 24);
  ctx.quadraticCurveTo(4 - legPhase * 0.3, 26, -2, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Front grounded/tapered leg + dark torso
  ctx.beginPath();
  ctx.moveTo(-10, -8);
  ctx.lineTo(10, -8);
  ctx.quadraticCurveTo(11, 6, 4, 14);
  ctx.quadraticCurveTo(-2, 26, -5 + legPhase * 0.5, 34);
  ctx.quadraticCurveTo(-13 + legPhase * 0.3, 24, -12, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // --- TAPERED PALE-STEEL NOTCHED NAIL SWORD ---
  ctx.save();
  ctx.translate(8 + nailReach, -8);
  ctx.rotate(nailAngle);

  // Pale crescent slash arc during attack
  if (isSlashing) {
    ctx.save();
    ctx.strokeStyle = 'rgba(246, 244, 251, 0.85)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(4, 0, 56, -0.75, 0.45);
    ctx.stroke();
    ctx.restore();
  }

  const nailGrad = ctx.createLinearGradient(0, -7, 0, 7);
  nailGrad.addColorStop(0, nailLight);
  nailGrad.addColorStop(1, nailShade);
  ctx.fillStyle = nailGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -6.5);
  ctx.lineTo(48, 0);
  ctx.lineTo(-4, 6.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Signature etched blade notches / hairline cracks
  if (!flash) {
    ctx.strokeStyle = '#6E687A';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(14, -3.5);
    ctx.lineTo(18, 0.5);
    ctx.lineTo(15, 2.5);
    ctx.moveTo(28, -2);
    ctx.lineTo(31, 1.5);
    ctx.stroke();
  }
  ctx.restore();

  // --- BILLOWING LAYERED SLATE-GREY CLOAK ---
  ctx.save();
  // Rear sweeping wing ribbons of the tattered cloak
  ctx.fillStyle = cloakDark;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -15);
  ctx.quadraticCurveTo(-28 - cloakFlare, -20 + cloakLift, -44 - cloakFlare, -12 + cloakLift);
  ctx.quadraticCurveTo(-29 - cloakFlare * 0.7, -4 + cloakLift * 0.7, -18 - cloakFlare * 0.5, -2);
  ctx.quadraticCurveTo(-34 - cloakFlare * 0.9, 2 + cloakLift * 0.5, -40 - cloakFlare, 8 + cloakLift);
  ctx.quadraticCurveTo(-22 - cloakFlare * 0.6, 12, -8, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Front layered cloak folds wrapping shoulders
  const cloakGrad = ctx.createLinearGradient(-16, -16, 16, 12);
  cloakGrad.addColorStop(0, cloakLight);
  cloakGrad.addColorStop(0.55, cloakMid);
  cloakGrad.addColorStop(1, cloakDark);
  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(-14, -15);
  ctx.quadraticCurveTo(0, -10, 15, -15);
  ctx.quadraticCurveTo(24 + cloakFlare * 0.25, -8, 22, -2);
  ctx.quadraticCurveTo(16, 8, 2, 10);
  ctx.quadraticCurveTo(-18 - cloakFlare * 0.4, 12, -28 - cloakFlare * 0.6, 2 + cloakLift * 0.5);
  ctx.quadraticCurveTo(-16, -4, -14, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cloak fold contour lines
  if (!flash) {
    ctx.strokeStyle = '#1B1E28';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-16 - cloakFlare * 0.2, 2);
    ctx.quadraticCurveTo(-2, 7, 15, 0);
    ctx.moveTo(-22 - cloakFlare * 0.3, -4);
    ctx.quadraticCurveTo(-8, 1, 10, -6);
    ctx.stroke();
  }
  ctx.restore();

  // --- ICONIC PALE IVORY TWO-HORNED MASK ---
  ctx.save();
  ctx.translate(2, -31);

  const maskGrad = ctx.createLinearGradient(-16, -34, 16, 16);
  maskGrad.addColorStop(0, maskLight);
  maskGrad.addColorStop(0.75, maskLight);
  maskGrad.addColorStop(1, maskShade);
  ctx.fillStyle = maskGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;

  ctx.beginPath();
  // Bottom rounded chin -> right cheek -> right crescent horn -> top crown -> left crescent horn -> left cheek
  ctx.moveTo(-14, 10);
  ctx.quadraticCurveTo(0, 18, 15, 11);
  ctx.quadraticCurveTo(19, 3, 17, -10);
  // Right curved horn with signature inner-top notch
  ctx.bezierCurveTo(26, -18, 26, -34, 15, -42);
  ctx.lineTo(14, -37);
  ctx.lineTo(16, -34); // notch
  ctx.bezierCurveTo(18, -26, 14, -18, 8, -17);
  // Top mask crown
  ctx.quadraticCurveTo(0, -18, -9, -16);
  // Left curved horn with signature inner-top notch
  ctx.bezierCurveTo(-17, -18, -21, -28, -16, -39);
  ctx.lineTo(-14, -34);
  ctx.lineTo(-17, -32); // notch
  ctx.bezierCurveTo(-25, -24, -24, -12, -17, -8);
  // Left cheek back to chin
  ctx.quadraticCurveTo(-18, 4, -14, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Two large vertical pitch-black oval eye hollows!
  if (!flash) {
    ctx.fillStyle = f.windupGlow ? '#1F1406' : '#08090D';
    ctx.beginPath();
    ctx.ellipse(-2.5, 2, 5.2, 6.8, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(10.5, 2, 4.6, 6.4, 0.05, 0, Math.PI * 2);
    ctx.fill();

    if (f.windupGlow) {
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(-2.5, 2, 2, 0, Math.PI * 2);
      ctx.arc(10.5, 2, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore(); // end mask
  ctx.restore(); // end bodyLean
  ctx.restore();
}

function drawElementalMonster(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number
) {
  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const breath = Math.sin(time * 3.2 + 0.9) * 1.6;

  let bodyYOffset = 0;
  let bodyLean = 0.06;
  let frontArmAngle = 0.35;
  let backArmAngle = 0.62;
  let frontLegStride = 11;
  let backLegStride = -11;
  let headBob = breath * 0.4;
  let koFallAngle = 0;
  let isSmashing = false;

  switch (f.action) {
    case 'walk': {
      const stride = Math.sin(time * 9.5);
      frontLegStride = stride * 13;
      backLegStride = -stride * 13;
      bodyYOffset = -Math.abs(stride) * 3.5;
      bodyLean = 0.12;
      frontArmAngle = 0.3 + stride * 0.35;
      backArmAngle = 0.65 - stride * 0.35;
      break;
    }
    case 'guard': {
      bodyYOffset = 4;
      bodyLean = -0.08;
      frontArmAngle = -0.85;
      backArmAngle = -0.55;
      break;
    }
    case 'light1': {
      // Heavy stone boulder-fist haymaker!
      if (p < 0.42) {
        const w = p / 0.42;
        bodyLean = -0.18 * w;
        frontArmAngle = 0.3 - w * 1.65;
        backArmAngle = 0.7 + w * 0.3;
      } else {
        isSmashing = p < 0.78;
        const s = Math.min(1, (p - 0.42) / 0.28);
        bodyLean = 0.32 * s;
        frontArmAngle = -1.35 + s * 1.85;
        backArmAngle = 1.0 - s * 0.5;
      }
      break;
    }
    case 'heavy': {
      // Twin overhead boulder smash!
      if (p < 0.48) {
        const w = p / 0.48;
        bodyYOffset = -4 * w;
        bodyLean = -0.22 * w;
        frontArmAngle = -0.2 - w * 1.95;
        backArmAngle = -0.1 - w * 1.95;
      } else {
        isSmashing = p < 0.84;
        const s = Math.min(1, (p - 0.48) / 0.26);
        bodyYOffset = 5 * Math.sin(s * Math.PI);
        bodyLean = 0.36 * s;
        frontArmAngle = -2.15 + s * 2.75;
        backArmAngle = -2.05 + s * 2.55;
      }
      break;
    }
    case 'hurt': {
      bodyLean = -0.24;
      frontArmAngle = -0.4;
      break;
    }
    case 'ko': {
      koFallAngle = -Math.min(Math.PI / 2, p * Math.PI * 0.6);
      bodyYOffset = p * 26;
      break;
    }
    case 'idle':
    default:
      break;
  }

  ctx.save();
  ctx.translate(f.x, f.y + bodyYOffset);
  ctx.scale(f.facing * f.scale, f.scale);
  if (koFallAngle !== 0) {
    ctx.rotate(koFallAngle);
  }

  const outline = f.windupGlow ? '#FBBF24' : '#1E1915';
  const flash = f.hitFlash > 0;
  const stoneLight = flash ? '#FFFFFF' : '#968474';
  const stoneMid = flash ? '#FFFFFF' : '#716052';
  const stoneDark = flash ? '#FFFFFF' : '#4E4137';
  const stoneShadow = flash ? '#FFFFFF' : '#3A2F27';
  const limeRim = flash ? '#FFFFFF' : '#B5D62A';
  const mossLight = flash ? '#FFFFFF' : '#95CF24';
  const mossDark = flash ? '#FFFFFF' : '#5E9112';

  // Windup telegraph aura
  if (f.windupGlow) {
    ctx.save();
    ctx.strokeStyle = f.action === 'heavy' ? '#EF4444' : '#FBBF24';
    ctx.lineWidth = 2.6;
    ctx.shadowColor = f.action === 'heavy' ? '#EF4444' : '#FBBF24';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(0, -52, 54, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Guard shield
  if (f.action === 'guard') {
    ctx.save();
    ctx.strokeStyle = 'rgba(181, 214, 42, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(18, -50, 44, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  // Helper: draw chunky stone golem leg & clawed block foot
  const drawGolemLeg = (hipX: number, footX: number, isBack: boolean) => {
    const colMain = isBack ? stoneDark : stoneMid;
    const colRim = isBack ? stoneShadow : stoneLight;

    ctx.save();
    // Chunky stone thigh/pillar
    ctx.fillStyle = colMain;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(hipX - 10, -34);
    ctx.quadraticCurveTo(hipX - 12, -16, footX - 9, -6);
    ctx.lineTo(footX + 9, -6);
    ctx.quadraticCurveTo(hipX + 11, -18, hipX + 9, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bright lime-yellow inner rim highlight on leg
    if (!flash && !isBack) {
      ctx.strokeStyle = limeRim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hipX + 7, -30);
      ctx.lineTo(footX + 7, -8);
      ctx.stroke();
    }

    // Blocky trapezoidal stone foot
    ctx.fillStyle = colRim;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(footX - 10, -10);
    ctx.lineTo(footX + 8, -10);
    ctx.lineTo(footX + 16, -2);
    ctx.lineTo(footX + 14, 1);
    ctx.lineTo(footX - 10, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3 dark rocky toe-claws on front edge of foot (signature detail!)
    if (!flash) {
      ctx.fillStyle = '#4B4845';
      for (let t = 0; t < 3; t++) {
        const tx = footX + 5 + t * 3.5;
        ctx.beginPath();
        ctx.moveTo(tx - 1.5, -2);
        ctx.lineTo(tx + 0.5, -6);
        ctx.lineTo(tx + 2, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  // Helper: draw massive sculpted stone arm & boulder fist
  const drawGolemArm = (shX: number, shY: number, angle: number, isBack: boolean) => {
    ctx.save();
    ctx.translate(shX, shY);
    ctx.rotate(angle);

    // Subtle smash arc when swinging
    if (!isBack && isSmashing) {
      ctx.save();
      ctx.strokeStyle = 'rgba(181, 214, 42, 0.55)';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(10, 0, 52, -0.8, 0.35);
      ctx.stroke();
      ctx.restore();
    }

    const armGrad = ctx.createLinearGradient(0, -14, 48, 14);
    armGrad.addColorStop(0, isBack ? stoneDark : stoneLight);
    armGrad.addColorStop(0.6, isBack ? stoneShadow : stoneMid);
    armGrad.addColorStop(1, stoneDark);

    // Hulking upper shoulder boulder + forearm + blocky fist
    ctx.fillStyle = armGrad;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.quadraticCurveTo(4, -18, 18, -12);
    ctx.lineTo(36, -12);
    ctx.lineTo(52, -10);
    ctx.lineTo(55, 8);
    ctx.lineTo(38, 13);
    ctx.lineTo(16, 10);
    ctx.quadraticCurveTo(-2, 14, -10, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lime-yellow inner rim highlight on stone arm (from reference image!)
    if (!flash) {
      ctx.strokeStyle = limeRim;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(14, -10);
      ctx.lineTo(48, -9);
      ctx.stroke();

      // Cracked stone forearm lines & knuckle blocks
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(22, -10);
      ctx.lineTo(25, 2);
      ctx.moveTo(43, -9);
      ctx.lineTo(43, 9);
      ctx.moveTo(43, -2);
      ctx.lineTo(53, -2);
      ctx.moveTo(43, 4);
      ctx.lineTo(53, 4);
      ctx.stroke();

      // Clinging green moss patch on forearm
      if (!isBack) {
        ctx.fillStyle = mossLight;
        ctx.strokeStyle = mossDark;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(8, -11);
        ctx.quadraticCurveTo(16, -15, 23, -10);
        ctx.lineTo(20, -4);
        ctx.lineTo(14, -7);
        ctx.lineTo(10, -3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.restore();
  };

  // Back Arm behind torso
  drawGolemArm(14, -66 + bodyYOffset * 0.2, backArmAngle, true);

  // Legs
  drawGolemLeg(-8, backLegStride - 4, true);
  drawGolemLeg(8, frontLegStride + 4, false);

  // --- BROAD SCULPTED STONE TORSO & MOSS ---
  ctx.save();
  ctx.translate(0, -34 + breath * 0.4);
  ctx.rotate(bodyLean);

  const torsoGrad = ctx.createLinearGradient(-22, -50, 22, 6);
  torsoGrad.addColorStop(0, stoneLight);
  torsoGrad.addColorStop(0.55, stoneMid);
  torsoGrad.addColorStop(1, stoneDark);
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-14, 4);
  ctx.quadraticCurveTo(-28, -16, -24, -44);
  ctx.quadraticCurveTo(-10, -54, 14, -50);
  ctx.quadraticCurveTo(28, -42, 24, -14);
  ctx.quadraticCurveTo(16, 4, 2, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    // Lime-yellow inner chest/shoulder rim glow
    ctx.strokeStyle = limeRim;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(4, 6);
    ctx.quadraticCurveTo(18, -4, 22, -24);
    ctx.stroke();

    // Sculpted stone chest pec line
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-10, -18);
    ctx.quadraticCurveTo(4, -12, 19, -20);
    ctx.stroke();

    // Chartreuse-green moss cluster on lower belly/hip
    ctx.fillStyle = mossLight;
    ctx.strokeStyle = mossDark;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.quadraticCurveTo(6, -12, 13, -5);
    ctx.lineTo(10, 2);
    ctx.lineTo(5, -1);
    ctx.lineTo(1, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // --- BLOCKY CRAGGY STONE HEAD ---
  ctx.save();
  ctx.translate(10, -45 + headBob);

  // Lower jagged stone jaw + 4 sharp stone fangs
  ctx.fillStyle = stoneMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-14, -2);
  ctx.lineTo(18, -2);
  ctx.lineTo(17, 9);
  ctx.lineTo(2, 12);
  ctx.lineTo(-14, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark mouth slit + jagged rocky teeth
  if (!flash) {
    ctx.fillStyle = '#181410';
    ctx.fillRect(-4, -3, 21, 5);
    ctx.fillStyle = '#8F8B86';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.2;
    [
      [-2, 2],
      [4, 2],
      [11, 2],
      [15, 2],
    ].forEach(([tx, ty]) => {
      ctx.beginPath();
      ctx.moveTo(tx - 2.2, ty + 1);
      ctx.lineTo(tx, ty - 4.5);
      ctx.lineTo(tx + 2.2, ty + 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }

  // Upper rocky cranium + heavy protruding stone brow!
  const headGrad = ctx.createLinearGradient(-15, -24, 18, -2);
  headGrad.addColorStop(0, stoneLight);
  headGrad.addColorStop(0.65, stoneMid);
  headGrad.addColorStop(1, stoneDark);
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-16, -2);
  ctx.lineTo(-17, -18);
  ctx.lineTo(-6, -24);
  ctx.lineTo(15, -22);
  ctx.lineTo(19, -11);
  ctx.lineTo(19, -4);
  ctx.lineTo(-6, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Small rocky ear-knob on back of head
  ctx.fillStyle = stoneDark;
  ctx.fillRect(-19, -15, 4, 6);
  ctx.strokeRect(-19, -15, 4, 6);

  if (!flash) {
    // Narrow glowing yellow-amber eyes under heavy stone brow!
    ctx.fillStyle = '#181410';
    ctx.fillRect(-4, -10, 21, 5.5);

    ctx.fillStyle = f.windupGlow ? '#FF6B2B' : '#FACC15';
    ctx.beginPath();
    ctx.ellipse(2, -7.5, 3.2, 2.0, 0, 0, Math.PI * 2);
    ctx.ellipse(13, -7.5, 2.8, 1.9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Heavy horizontal stone brow ledge
    ctx.fillStyle = stoneLight;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.9;
    ctx.fillRect(-6, -15, 26, 5.5);
    ctx.strokeRect(-6, -15, 26, 5.5);

    // Dripping green moss cap on top of head!
    ctx.fillStyle = mossLight;
    ctx.strokeStyle = mossDark;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-8, -23);
    ctx.lineTo(7, -23);
    ctx.lineTo(5, -17);
    ctx.lineTo(1, -20);
    ctx.lineTo(-3, -15);
    ctx.lineTo(-7, -19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore(); // end head

  // Front Massive Boulder Arm & Fist
  drawGolemArm(-10, -28, frontArmAngle, false);

  ctx.restore(); // end torso
  ctx.restore();
}

function drawWraithMonster(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number
) {
  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const hoverBob = Math.sin(time * 4.4 + 1.2) * 5.5;
  const wingFlap = Math.sin(time * 6.2) * 0.16;

  let bodyYOffset = -20 + hoverBob;
  let bodyLean = 0.08;
  let headTilt = 0.04;
  let frontArmAngle = 0.15;
  let backArmAngle = 0.35;
  let wingSpread = wingFlap;
  let koFallAngle = 0;
  let koFade = 1;
  let isSlashing = false;
  let slashProgress = 0;

  switch (f.action) {
    case 'walk': {
      bodyLean = 0.24;
      headTilt = 0.12;
      bodyYOffset = -22 + Math.sin(time * 7.5) * 4.5;
      wingSpread = Math.sin(time * 9.5) * 0.25 - 0.12;
      frontArmAngle = 0.35;
      backArmAngle = 0.55;
      break;
    }
    case 'dash': {
      bodyLean = 0.42;
      headTilt = 0.18;
      bodyYOffset = -24 + hoverBob * 0.5;
      wingSpread = -0.35;
      frontArmAngle = 0.65;
      backArmAngle = 0.78;
      break;
    }
    case 'jump': {
      bodyYOffset = -28;
      wingSpread = 0.35;
      frontArmAngle = -0.35;
      backArmAngle = -0.2;
      break;
    }
    case 'guard': {
      bodyLean = -0.06;
      bodyYOffset = -18 + hoverBob * 0.5;
      wingSpread = 0.38;
      frontArmAngle = -0.65;
      backArmAngle = -0.45;
      break;
    }
    case 'light1':
    case 'light2':
    case 'light3': {
      if (p < 0.34) {
        const w = p / 0.34;
        bodyLean = -0.18 * w;
        wingSpread = 0.35 * w;
        frontArmAngle = -1.25 * w;
        backArmAngle = 0.45;
      } else {
        isSlashing = p < 0.84;
        slashProgress = Math.min(1, (p - 0.34) / 0.38);
        bodyLean = -0.18 + slashProgress * 0.52;
        wingSpread = 0.35 - slashProgress * 0.55;
        frontArmAngle = -1.25 + slashProgress * 1.95;
        backArmAngle = 0.5 - slashProgress * 0.8;
      }
      break;
    }
    case 'heavy': {
      if (p < 0.46) {
        const w = p / 0.46;
        bodyYOffset = -24 - 10 * w;
        bodyLean = -0.24 * w;
        wingSpread = 0.48 * w;
        frontArmAngle = -1.65 * w;
        backArmAngle = -1.4 * w;
      } else {
        isSlashing = p < 0.88;
        slashProgress = Math.min(1, (p - 0.46) / 0.32);
        bodyYOffset = -34 + slashProgress * 20;
        bodyLean = -0.24 + slashProgress * 0.65;
        wingSpread = 0.48 - slashProgress * 0.78;
        frontArmAngle = -1.65 + slashProgress * 2.55;
        backArmAngle = -1.4 + slashProgress * 2.15;
      }
      break;
    }
    case 'hurt': {
      bodyLean = -0.28;
      headTilt = -0.15;
      wingSpread = 0.32;
      frontArmAngle = -0.45;
      break;
    }
    case 'ko': {
      koFallAngle = -Math.min(Math.PI * 0.42, p * Math.PI * 0.5);
      bodyYOffset = -18 + p * 28;
      koFade = Math.max(0.25, 1 - p * 0.72);
      break;
    }
    case 'idle':
    default:
      break;
  }

  ctx.save();
  ctx.globalAlpha *= koFade;
  ctx.translate(f.x, f.y + bodyYOffset);
  ctx.scale(f.facing * f.scale, f.scale);
  if (koFallAngle !== 0) {
    ctx.rotate(koFallAngle);
  }

  const flash = f.hitFlash > 0;
  const outline = f.windupGlow ? '#FBBF24' : '#14191F';
  const robeLight = flash ? '#FFFFFF' : '#E2F1F5';
  const robeMid = flash ? '#FFFFFF' : '#A9C6CE';
  const robeDark = flash ? '#FFFFFF' : '#6E8F99';
  const tearColor = flash ? '#FFFFFF' : '#1B3138';
  const wingLight = flash ? '#FFFFFF' : '#DB52A0';
  const wingMid = flash ? '#FFFFFF' : '#A62F74';
  const wingDark = flash ? '#FFFFFF' : '#6C1B4B';
  const liningColor = flash ? '#FFFFFF' : '#A83277';
  const liningDark = flash ? '#FFFFFF' : '#6F1C4D';

  // Windup telegraph aura
  if (f.windupGlow) {
    ctx.save();
    ctx.strokeStyle = f.action === 'heavy' ? '#EF4444' : '#FBBF24';
    ctx.lineWidth = 2.6;
    ctx.shadowColor = f.action === 'heavy' ? '#EF4444' : '#FBBF24';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(0, -48, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Guard spectral barrier
  if (f.action === 'guard') {
    ctx.save();
    ctx.strokeStyle = 'rgba(219, 82, 160, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(16, -46, 40, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  // Helper: draw feathered magenta-purple wing
  const drawWraithWing = (pivotX: number, pivotY: number, rotAngle: number, scaleX: number, isBack: boolean) => {
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(rotAngle);
    ctx.scale(scaleX, 1);

    const wingGrad = ctx.createLinearGradient(0, -10, -40, 22);
    wingGrad.addColorStop(0, wingLight);
    wingGrad.addColorStop(0.55, wingMid);
    wingGrad.addColorStop(1, isBack ? wingDark : wingMid);

    ctx.fillStyle = wingGrad;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.0;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(-18, -16, -42, 10);
    ctx.quadraticCurveTo(-36, 17, -28, 11);
    ctx.quadraticCurveTo(-26, 20, -19, 13);
    ctx.quadraticCurveTo(-17, 21, -10, 13);
    ctx.quadraticCurveTo(-7, 19, -2, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Feather ridge lines
    if (!flash) {
      ctx.strokeStyle = wingDark;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-6, 1);
      ctx.lineTo(-27, 10);
      ctx.moveTo(-4, 4);
      ctx.lineTo(-18, 12);
      ctx.moveTo(-2, 7);
      ctx.lineTo(-10, 12);
      ctx.stroke();
    }
    ctx.restore();
  };

  // Helper: draw drooping tattered sleeve + magenta inner lining + ghostly claw hand
  const drawWraithArm = (shoulderX: number, shoulderY: number, angle: number, isBack: boolean) => {
    ctx.save();
    ctx.translate(shoulderX, shoulderY);
    ctx.rotate(angle);

    // Translucent spectral white claw hand emerging from sleeve opening
    if (!flash) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.strokeStyle = 'rgba(226, 241, 245, 0.9)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(14, 14);
      ctx.lineTo(25, 11);
      ctx.lineTo(29, 14);
      ctx.lineTo(23, 16);
      ctx.lineTo(30, 19);
      ctx.lineTo(23, 20);
      ctx.lineTo(27, 24);
      ctx.lineTo(19, 22);
      ctx.lineTo(13, 21);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Magenta-violet inner sleeve lining
    ctx.fillStyle = isBack ? liningDark : liningColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(4, 10);
    ctx.quadraticCurveTo(18, 22, 14, 44);
    ctx.lineTo(5, 36);
    ctx.quadraticCurveTo(4, 22, 1, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tattered ice-teal outer drooping sleeve
    ctx.fillStyle = isBack ? robeDark : robeMid;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.quadraticCurveTo(4, -7, 10, 4);
    ctx.quadraticCurveTo(18, 22, 13, 45);
    ctx.lineTo(7, 34);
    ctx.lineTo(3, 40);
    ctx.lineTo(-4, 28);
    ctx.quadraticCurveTo(-9, 12, -6, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rim highlight + ragged dark tear patches on sleeve
    if (!flash && !isBack) {
      ctx.fillStyle = robeLight;
      ctx.beginPath();
      ctx.moveTo(-3, 2);
      ctx.quadraticCurveTo(3, 10, 8, 26);
      ctx.lineTo(5, 32);
      ctx.quadraticCurveTo(-1, 16, -3, 2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = tearColor;
      ctx.beginPath();
      ctx.ellipse(3, 22, 2.5, 4.5, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  // Main Wraith body rotation
  ctx.save();
  ctx.translate(0, -14);
  ctx.rotate(bodyLean);

  // 1. Pale glowing cream-yellow jagged flame tail under robe hem
  if (f.action !== 'ko') {
    const tailWave = Math.sin(time * 9) * 3.5;
    const tailGrad = ctx.createLinearGradient(0, -4, 0, 26);
    tailGrad.addColorStop(0, flash ? '#FFFFFF' : 'rgba(254, 249, 195, 0.92)');
    tailGrad.addColorStop(0.65, flash ? '#FFFFFF' : 'rgba(254, 243, 199, 0.68)');
    tailGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
    ctx.fillStyle = tailGrad;
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(13, -4);
    ctx.lineTo(14 + tailWave * 0.4, 12);
    ctx.lineTo(8 + tailWave * 0.6, 8);
    ctx.lineTo(2 + tailWave, 24);
    ctx.lineTo(-5 + tailWave * 0.5, 11);
    ctx.lineTo(-11 + tailWave * 0.4, 19);
    ctx.lineTo(-14, 7);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Back & Front Feathered Magenta Wings
  drawWraithWing(-10, -44, -0.22 - wingSpread, 1, true);
  drawWraithWing(10, -42, 0.12 + wingSpread * 0.8, -0.82, true);

  // 3. Back Arm Sleeve
  drawWraithArm(9, -38, backArmAngle, true);

  // 4. Tattered Ice-Teal Robe Body
  const robeGrad = ctx.createLinearGradient(-16, -48, 16, 4);
  robeGrad.addColorStop(0, robeMid);
  robeGrad.addColorStop(0.55, robeLight);
  robeGrad.addColorStop(1, robeMid);

  ctx.fillStyle = robeGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -44);
  ctx.quadraticCurveTo(0, -50, 14, -43);
  ctx.quadraticCurveTo(21, -20, 20, -2);
  // Jagged tattered bottom hem
  ctx.lineTo(13, 3);
  ctx.lineTo(9, -4);
  ctx.lineTo(3, 5);
  ctx.lineTo(0, -5);
  ctx.lineTo(-4, 4);
  ctx.lineTo(-12, -2);
  ctx.lineTo(-18, 2);
  ctx.quadraticCurveTo(-18, -22, -14, -44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center fold shadow & ragged hole patches on robe
  if (!flash) {
    ctx.fillStyle = robeDark;
    ctx.beginPath();
    ctx.moveTo(-1, -40);
    ctx.lineTo(3, -10);
    ctx.lineTo(0, -5);
    ctx.lineTo(-3, -12);
    ctx.closePath();
    ctx.fill();

    // Dark ragged tear blotches near hem
    ctx.fillStyle = tearColor;
    ctx.beginPath();
    ctx.moveTo(7, -14);
    ctx.lineTo(13, -16);
    ctx.lineTo(15, -7);
    ctx.lineTo(9, -5);
    ctx.lineTo(6, -10);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(-9, -8, 3.2, 4.2, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Shoulder seam stitches
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-13, -40);
    ctx.lineTo(-9, -37);
    ctx.moveTo(-12, -35);
    ctx.lineTo(-8, -32);
    ctx.stroke();
  }

  // 5. Peaked Hood, Magenta Collar Lining, Pitch-Black Face & Glowing White Eyes
  ctx.save();
  ctx.translate(1, -50);
  ctx.rotate(headTilt);

  // Magenta inner collar flaps below hood opening
  ctx.fillStyle = liningColor;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-12, 8);
  ctx.quadraticCurveTo(-6, 15, 0, 10);
  ctx.quadraticCurveTo(8, 15, 14, 7);
  ctx.lineTo(16, -2);
  ctx.lineTo(-14, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Outer peaked hood + drooping curved tip at back
  const hoodGrad = ctx.createLinearGradient(-16, -28, 18, 8);
  hoodGrad.addColorStop(0, robeMid);
  hoodGrad.addColorStop(0.5, robeLight);
  hoodGrad.addColorStop(1, robeDark);

  ctx.fillStyle = hoodGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  // Drooping hood tail at back
  ctx.moveTo(-16, -12);
  ctx.quadraticCurveTo(-24, -14, -26, -4);
  ctx.quadraticCurveTo(-22, -7, -17, -4);
  // Front-bottom rim of hood
  ctx.quadraticCurveTo(-18, 6, -8, 10);
  ctx.quadraticCurveTo(6, 10, 18, 1);
  // Peaked dome curving up and over
  ctx.quadraticCurveTo(21, -18, 4, -27);
  ctx.quadraticCurveTo(-10, -30, -16, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Magenta inner rim visible around hood face opening
  ctx.fillStyle = liningColor;
  ctx.beginPath();
  ctx.moveTo(-8, 9);
  ctx.quadraticCurveTo(6, 10, 17, 1);
  ctx.quadraticCurveTo(15, -9, 6, -10);
  ctx.quadraticCurveTo(-9, -9, -10, 2);
  ctx.closePath();
  ctx.fill();

  // Pitch-black void face interior
  ctx.fillStyle = flash ? '#FFFFFF' : '#08090D';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-7, 7);
  ctx.quadraticCurveTo(5, 8, 14, -1);
  ctx.quadraticCurveTo(13, -9, 4, -9);
  ctx.quadraticCurveTo(-8, -8, -8, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    // Ragged tear markings & comic highlight on top of hood
    ctx.fillStyle = tearColor;
    ctx.beginPath();
    ctx.moveTo(-9, -15);
    ctx.lineTo(-3, -18);
    ctx.lineTo(0, -12);
    ctx.lineTo(-6, -10);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(-11, -5, 2.5, 3.6, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Glowing white slanted eyes inside the black void
    ctx.save();
    ctx.fillStyle = f.windupGlow ? '#FBBF24' : '#FFFFFF';
    ctx.shadowColor = f.windupGlow ? '#FBBF24' : '#E0F2FE';
    ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.ellipse(2, -3.2, 3.2, 1.5, 0.25, 0, Math.PI * 2);
    ctx.ellipse(10.5, -3.8, 3.0, 1.45, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore(); // end hood

  // 6. Front Arm Sleeve + Spectral Claw Hand
  drawWraithArm(-6, -38, frontArmAngle, false);

  // 7. Spectral claw slash trail during attacks
  if (isSlashing && !flash) {
    ctx.save();
    const arcAlpha = Math.max(0, 1 - Math.abs(slashProgress - 0.5) * 1.6);
    ctx.strokeStyle = f.action === 'heavy'
      ? `rgba(219, 82, 160, ${0.82 * arcAlpha})`
      : `rgba(125, 211, 232, ${0.8 * arcAlpha})`;
    ctx.lineWidth = f.action === 'heavy' ? 4 : 2.8;
    ctx.lineCap = 'round';
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.arc(14, -26 + c * 6, 34 + c * 3, -0.75 + slashProgress * 0.4, 0.55 + slashProgress * 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore(); // end body
  ctx.restore();
}

function drawCryptSentinelMonster(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number
) {
  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const breath = Math.sin(time * 2.8 + 0.6) * 2.4;
  const corePulse = 0.8 + Math.sin(time * 5.2) * 0.2;

  let bodyYOffset = 0;
  let bodyLean = 0.08;
  let frontArmAngle = -0.18;
  let backArmAngle = 0.42;
  let frontFootX = 18;
  let backFootX = -18;
  let koFallAngle = 0;
  let isSmashing = false;

  switch (f.action) {
    case 'walk': {
      const stride = Math.sin(time * 6.8);
      frontFootX = 16 + stride * 13;
      backFootX = -16 - stride * 13;
      bodyYOffset = -Math.abs(stride) * 3.5;
      bodyLean = 0.14;
      frontArmAngle = -0.2 + stride * 0.35;
      backArmAngle = 0.35 - stride * 0.35;
      break;
    }
    case 'dash': {
      bodyLean = 0.28;
      frontFootX = 24;
      backFootX = -22;
      frontArmAngle = 0.45;
      backArmAngle = 0.72;
      break;
    }
    case 'jump': {
      bodyYOffset = -10;
      frontArmAngle = -0.75;
      backArmAngle = -0.5;
      break;
    }
    case 'guard': {
      bodyYOffset = 4;
      bodyLean = -0.05;
      frontArmAngle = -0.82;
      backArmAngle = -0.58;
      break;
    }
    case 'light1':
    case 'light2':
    case 'light3': {
      if (p < 0.36) {
        const w = p / 0.36;
        bodyLean = -0.16 * w;
        frontArmAngle = -1.25 * w;
        backArmAngle = 0.55;
      } else {
        const s = Math.min(1, (p - 0.36) / 0.38);
        bodyLean = -0.16 + s * 0.45;
        frontArmAngle = -1.25 + s * 1.95;
        backArmAngle = 0.55 - s * 0.4;
      }
      break;
    }
    case 'heavy': {
      if (p < 0.48) {
        const w = p / 0.48;
        bodyYOffset = -5 * w;
        bodyLean = -0.22 * w;
        frontArmAngle = -2.15 * w;
        backArmAngle = -1.95 * w;
      } else {
        isSmashing = p < 0.85;
        const s = Math.min(1, (p - 0.48) / 0.28);
        bodyYOffset = 6 * Math.sin(s * Math.PI);
        bodyLean = -0.22 + s * 0.58;
        frontArmAngle = -2.15 + s * 2.75;
        backArmAngle = -1.95 + s * 2.45;
      }
      break;
    }
    case 'hurt': {
      bodyLean = -0.22;
      frontArmAngle = -0.45;
      break;
    }
    case 'ko': {
      koFallAngle = -Math.min(Math.PI / 2, p * Math.PI * 0.6);
      bodyYOffset = p * 28;
      break;
    }
    case 'idle':
    default:
      break;
  }

  ctx.save();
  ctx.translate(f.x, f.y + bodyYOffset);
  ctx.scale(f.facing * f.scale, f.scale);
  if (koFallAngle !== 0) {
    ctx.rotate(koFallAngle);
  }

  const flash = f.hitFlash > 0;
  const outline = f.windupGlow ? '#FBBF24' : '#0D1317';
  const stoneLight = flash ? '#FFFFFF' : '#3E525C';
  const stoneMid = flash ? '#FFFFFF' : '#26343B';
  const stoneDark = flash ? '#FFFFFF' : '#182227';
  const capLight = flash ? '#FFFFFF' : '#969C90';
  const capDark = flash ? '#FFFFFF' : '#6D7369';
  const blueCore = flash ? '#FFFFFF' : f.windupGlow ? '#FBBF24' : '#00D8FF';
  const blueGlow = flash ? '#FFFFFF' : f.windupGlow ? '#F59E0B' : '#0284C7';
  const runeStroke = flash ? '#FFFFFF' : '#1FA8E0';

  const drawSpiralRune = (cx: number, cy: number, size: number, glowing: boolean) => {
    if (flash) return;
    ctx.save();
    ctx.strokeStyle = glowing ? blueCore : runeStroke;
    ctx.lineWidth = glowing ? 2.1 : 1.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (glowing) {
      ctx.shadowColor = blueCore;
      ctx.shadowBlur = 8;
    }
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.6, cy + size * 0.5);
    ctx.lineTo(cx - size * 0.6, cy - size * 0.6);
    ctx.lineTo(cx + size * 0.65, cy - size * 0.6);
    ctx.lineTo(cx + size * 0.65, cy + size * 0.45);
    ctx.lineTo(cx - size * 0.1, cy + size * 0.45);
    ctx.lineTo(cx - size * 0.1, cy - size * 0.1);
    ctx.lineTo(cx + size * 0.25, cy - size * 0.1);
    ctx.stroke();
    ctx.restore();
  };

  if (f.windupGlow) {
    ctx.save();
    ctx.strokeStyle = f.action === 'heavy' ? '#EF4444' : '#00D8FF';
    ctx.lineWidth = 2.8;
    ctx.shadowColor = f.action === 'heavy' ? '#EF4444' : '#00D8FF';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(0, -52, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (f.action === 'guard') {
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 216, 255, 0.78)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(18, -50, 44, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  // Helper: heavy angular stone leg with knee spiral rune & 2-toed boulder foot
  const drawSentinelLeg = (hipX: number, footX: number, isBack: boolean) => {
    ctx.save();
    ctx.fillStyle = isBack ? stoneDark : stoneMid;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(hipX - 11, -34);
    ctx.lineTo(hipX + 10, -34);
    ctx.lineTo(footX + 12, -10);
    ctx.lineTo(footX - 10, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Knee plate
    ctx.fillStyle = isBack ? stoneMid : stoneLight;
    ctx.beginPath();
    ctx.moveTo(hipX - 6, -26);
    ctx.lineTo(hipX + 12, -26);
    ctx.lineTo(footX + 12, -14);
    ctx.lineTo(footX - 5, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSpiralRune(footX + 3, -20, 4.2, false);

    // Massive chunky 2-toed stone foot
    ctx.fillStyle = isBack ? stoneDark : stoneMid;
    ctx.beginPath();
    ctx.moveTo(footX - 12, -13);
    ctx.lineTo(footX + 12, -13);
    ctx.lineTo(footX + 20, -2);
    ctx.lineTo(footX + 16, 2);
    ctx.lineTo(footX - 12, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(footX + 8, -7);
      ctx.lineTo(footX + 17, 1);
      ctx.stroke();
    }
    ctx.restore();
  };

  drawSentinelLeg(-10, backFootX, true);
  drawSentinelLeg(8, frontFootX, false);

  // Pelvis / Belt stone block
  ctx.fillStyle = stoneDark;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, -40);
  ctx.lineTo(22, -40);
  ctx.lineTo(18, -28);
  ctx.lineTo(-18, -28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Torso Pivot
  ctx.save();
  ctx.translate(0, -40 + breath * 0.5);
  ctx.rotate(bodyLean);

  // Glowing electric-blue waist & shoulder core energy!
  if (!flash) {
    ctx.save();
    ctx.fillStyle = blueCore;
    ctx.shadowColor = blueCore;
    ctx.shadowBlur = 16 * corePulse;
    ctx.beginPath();
    ctx.ellipse(2, -4, 21, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Shoulder socket blue energy flares
    ctx.beginPath();
    ctx.ellipse(-20, -34, 9, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(22, -32, 9, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Helper: gigantic faceted stone arm & curled boulder fist
  const drawSentinelArm = (sx: number, sy: number, angle: number, isBack: boolean) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(angle);

    // Shoulder boulder pauldron
    ctx.fillStyle = isBack ? stoneDark : stoneLight;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    ctx.lineTo(6, -18);
    ctx.lineTo(16, -4);
    ctx.lineTo(12, 12);
    ctx.lineTo(-12, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSpiralRune(1, -2, 5.5, !isBack);

    // Huge forearm boulder
    ctx.fillStyle = isBack ? stoneDark : stoneMid;
    ctx.beginPath();
    ctx.moveTo(-11, 10);
    ctx.lineTo(13, 10);
    ctx.lineTo(17, 36);
    ctx.lineTo(-14, 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSpiralRune(1, 22, 5.2, true);

    // Clenched boulder fist with curled rock fingers
    ctx.fillStyle = isBack ? stoneDark : stoneLight;
    ctx.beginPath();
    ctx.moveTo(-14, 34);
    ctx.lineTo(16, 34);
    ctx.lineTo(18, 52);
    ctx.lineTo(8, 58);
    ctx.lineTo(-10, 56);
    ctx.lineTo(-16, 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-4, 42);
      ctx.lineTo(-4, 55);
      ctx.moveTo(6, 42);
      ctx.lineTo(6, 56);
      ctx.stroke();

      if (isSmashing && !isBack) {
        ctx.fillStyle = 'rgba(0, 216, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(2, 54, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  // Back Boulder Arm
  drawSentinelArm(20, -34, backArmAngle, true);

  // Massive hunched stone upper torso boulders
  const torsoGrad = ctx.createLinearGradient(-28, -56, 28, -4);
  torsoGrad.addColorStop(0, stoneLight);
  torsoGrad.addColorStop(0.55, stoneMid);
  torsoGrad.addColorStop(1, stoneDark);

  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-26, -34);
  ctx.lineTo(-22, -52);
  ctx.lineTo(-4, -58);
  ctx.lineTo(22, -50);
  ctx.lineTo(29, -28);
  ctx.lineTo(21, -8);
  ctx.lineTo(-20, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Chest boulder bevel lines + glowing blue chest spiral rune!
  if (!flash) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-18, -32);
    ctx.lineTo(-4, -28);
    ctx.lineTo(22, -32);
    ctx.moveTo(0, -40);
    ctx.lineTo(-2, -10);
    ctx.stroke();

    // Glowing electric-blue chest core crack & square spiral rune
    ctx.strokeStyle = blueGlow;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(1, -24);
    ctx.lineTo(13, -24);
    ctx.stroke();
  }
  drawSpiralRune(9, -22, 8.2, true);

  // Cylindrical stone head with pale grey top cap & glowing blue keyhole visor
  ctx.save();
  ctx.translate(4, -50);

  // Neck blue energy glow
  if (!flash) {
    ctx.fillStyle = blueCore;
    ctx.beginPath();
    ctx.ellipse(0, 2, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark stone cylinder head
  ctx.fillStyle = stoneMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(-10, -17);
  ctx.lineTo(10, -17);
  ctx.lineTo(11, 0);
  ctx.quadraticCurveTo(0, 4, -11, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pale grey-tan flat octagonal top cap (signature Blue Sentinel head!)
  ctx.fillStyle = capLight;
  ctx.beginPath();
  ctx.moveTo(-11, -15);
  ctx.lineTo(-6, -21);
  ctx.lineTo(6, -21);
  ctx.lineTo(11, -15);
  ctx.lineTo(6, -11);
  ctx.lineTo(-6, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    ctx.fillStyle = capDark;
    ctx.beginPath();
    ctx.moveTo(-10, -15);
    ctx.lineTo(-6, -11);
    ctx.lineTo(6, -11);
    ctx.lineTo(10, -15);
    ctx.lineTo(10, -10);
    ctx.lineTo(-10, -10);
    ctx.closePath();
    ctx.fill();

    // Keyhole slot with glowing electric-cyan orb eye
    ctx.fillStyle = blueCore;
    ctx.shadowColor = blueCore;
    ctx.shadowBlur = 11;
    ctx.beginPath();
    ctx.arc(4, -6.5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(2.6, -5, 2.8, 7.5);
    ctx.fillStyle = '#E0F7FF';
    ctx.beginPath();
    ctx.arc(4, -6.8, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  ctx.restore(); // end head

  // Front Massive Boulder Arm
  drawSentinelArm(-17, -36, frontArmAngle, false);

  ctx.restore(); // end torso
  ctx.restore();
}

function drawAbyssalSentinelMonster(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number
) {
  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const breath = Math.sin(time * 3.0 + 1.1) * 2.5;
  const specterWave = Math.sin(time * 4.2) * 5;

  let bodyYOffset = 0;
  let bodyLean = 0.06;
  let frontArmAngle = 0.1;
  let backArmAngle = 0.28;
  let frontFootX = 16;
  let backFootX = -16;
  let koFallAngle = 0;
  let specterForward = 0;
  let isSmashing = false;

  switch (f.action) {
    case 'walk': {
      const stride = Math.sin(time * 7.2);
      frontFootX = 15 + stride * 12;
      backFootX = -15 - stride * 12;
      bodyYOffset = -Math.abs(stride) * 3;
      bodyLean = 0.14;
      frontArmAngle = 0.1 + stride * 0.35;
      backArmAngle = 0.25 - stride * 0.35;
      break;
    }
    case 'dash': {
      bodyLean = 0.28;
      frontFootX = 24;
      backFootX = -20;
      frontArmAngle = 0.55;
      backArmAngle = 0.68;
      specterForward = 10;
      break;
    }
    case 'jump': {
      bodyYOffset = -11;
      frontArmAngle = -0.6;
      backArmAngle = -0.45;
      break;
    }
    case 'guard': {
      bodyYOffset = 4;
      bodyLean = -0.04;
      frontArmAngle = -0.8;
      backArmAngle = -0.55;
      break;
    }
    case 'light1':
    case 'light2':
    case 'light3': {
      if (p < 0.35) {
        const w = p / 0.35;
        bodyLean = -0.15 * w;
        frontArmAngle = -1.3 * w;
        specterForward = -6 * w;
      } else {
        const s = Math.min(1, (p - 0.35) / 0.38);
        bodyLean = -0.15 + s * 0.45;
        frontArmAngle = -1.3 + s * 2.0;
        specterForward = 18 * Math.sin(s * Math.PI);
      }
      break;
    }
    case 'heavy': {
      if (p < 0.46) {
        const w = p / 0.46;
        bodyYOffset = -5 * w;
        bodyLean = -0.22 * w;
        frontArmAngle = -2.1 * w;
        backArmAngle = -1.9 * w;
        specterForward = -8 * w;
      } else {
        isSmashing = p < 0.85;
        const s = Math.min(1, (p - 0.46) / 0.28);
        bodyYOffset = 6 * Math.sin(s * Math.PI);
        bodyLean = -0.22 + s * 0.56;
        frontArmAngle = -2.1 + s * 2.7;
        backArmAngle = -1.9 + s * 2.4;
        specterForward = 24 * Math.sin(s * Math.PI);
      }
      break;
    }
    case 'hurt': {
      bodyLean = -0.24;
      frontArmAngle = -0.4;
      specterForward = -10;
      break;
    }
    case 'ko': {
      koFallAngle = -Math.min(Math.PI / 2, p * Math.PI * 0.6);
      bodyYOffset = p * 28;
      break;
    }
    case 'idle':
    default:
      break;
  }

  ctx.save();
  ctx.translate(f.x, f.y + bodyYOffset);
  ctx.scale(f.facing * f.scale, f.scale);
  if (koFallAngle !== 0) {
    ctx.rotate(koFallAngle);
  }

  const flash = f.hitFlash > 0;
  const outline = f.windupGlow ? '#FBBF24' : '#151513';
  const rockLight = flash ? '#FFFFFF' : '#858278';
  const rockMid = flash ? '#FFFFFF' : '#5E5C54';
  const rockDark = flash ? '#FFFFFF' : '#3C3B36';
  const cyanCrack = flash ? '#FFFFFF' : f.windupGlow ? '#FBBF24' : '#38BDF8';
  const cyanCore = flash ? '#FFFFFF' : '#E0F7FF';

  if (f.windupGlow) {
    ctx.save();
    ctx.strokeStyle = f.action === 'heavy' ? '#EF4444' : '#38BDF8';
    ctx.lineWidth = 2.8;
    ctx.shadowColor = f.action === 'heavy' ? '#EF4444' : '#38BDF8';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(0, -54, 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (f.action === 'guard') {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(18, -50, 44, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  // 1. Hovering Abyssal Shadow Specter behind the golem's shoulder/back!
  if (f.action !== 'ko') {
    ctx.save();
    ctx.translate(-22 + specterForward, -88 + specterWave * 0.65);

    // Dark smoky aura behind specter
    if (!flash) {
      const auraGrad = ctx.createRadialGradient(0, -6, 4, 0, -6, 36);
      auraGrad.addColorStop(0, 'rgba(8, 10, 16, 0.75)');
      auraGrad.addColorStop(0.7, 'rgba(15, 23, 42, 0.35)');
      auraGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, -6, 36, 0, Math.PI * 2);
      ctx.fill();
    }

    const specCol = flash ? '#FFFFFF' : '#080A0F';
    const specEdge = flash ? '#FFFFFF' : '#334155';

    // Flowing wispy shadow tendrils streaming upward & backward
    ctx.strokeStyle = specCol;
    ctx.lineCap = 'round';
    for (let t = 0; t < 4; t++) {
      const tw = Math.sin(time * 6 + t * 1.4) * 5;
      ctx.lineWidth = 4 - t * 0.6;
      ctx.beginPath();
      ctx.moveTo(-2, -16 + t * 4);
      ctx.quadraticCurveTo(-18, -28 - t * 3 + tw, -30 - t * 2, -20 - t * 6 - tw * 0.5);
      ctx.stroke();
    }

    // Slender spectral torso & tapering lower wisp
    ctx.fillStyle = specCol;
    ctx.strokeStyle = specEdge;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9, -18);
    ctx.lineTo(8, -18);
    ctx.quadraticCurveTo(6, 2, 12, 22);
    ctx.quadraticCurveTo(0, 10, -8, 20);
    ctx.quadraticCurveTo(-8, 2, -9, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Clawed shadow arms extending menacingly
    ctx.strokeStyle = specCol;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(6, -15);
    ctx.quadraticCurveTo(18, -14, 24, -4);
    ctx.moveTo(-7, -14);
    ctx.quadraticCurveTo(-16, -6, -18, 6);
    ctx.stroke();

    // Specter head & glowing white eyes
    ctx.fillStyle = specCol;
    ctx.beginPath();
    ctx.arc(1, -24, 8, 0, Math.PI * 2);
    ctx.fill();
    if (!flash) {
      ctx.fillStyle = '#F8FAFC';
      ctx.shadowColor = '#7DD3FC';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.ellipse(4.5, -24.5, 2.5, 1.3, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  // 2. Heavy weathered stone legs with knee boulders
  const drawAbyssalLeg = (hipX: number, footX: number, isBack: boolean) => {
    ctx.save();
    ctx.fillStyle = isBack ? rockDark : rockMid;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(hipX - 10, -34);
    ctx.lineTo(hipX + 10, -34);
    ctx.lineTo(footX + 10, -9);
    ctx.lineTo(footX - 9, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rounded boulder kneecap
    ctx.fillStyle = isBack ? rockMid : rockLight;
    ctx.beginPath();
    ctx.ellipse(footX + 2, -21, 8.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Heavy flat stone boot
    ctx.fillStyle = isBack ? rockDark : rockMid;
    ctx.beginPath();
    ctx.moveTo(footX - 10, -10);
    ctx.lineTo(footX + 10, -10);
    ctx.lineTo(footX + 17, -2);
    ctx.lineTo(footX + 14, 2);
    ctx.lineTo(footX - 10, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  drawAbyssalLeg(-9, backFootX, true);
  drawAbyssalLeg(9, frontFootX, false);

  // Pelvis belt plate
  ctx.fillStyle = rockDark;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-18, -39);
  ctx.lineTo(18, -39);
  ctx.lineTo(14, -27);
  ctx.lineTo(-14, -27);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Torso Pivot
  ctx.save();
  ctx.translate(0, -38 + breath * 0.5);
  ctx.rotate(bodyLean);

  // Helper: massive domed shoulder + cyan-cracked boulder forearm + round clenched fist
  const drawAbyssalArm = (sx: number, sy: number, angle: number, isBack: boolean) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(angle);

    // Domed shoulder boulder
    ctx.fillStyle = isBack ? rockDark : rockLight;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.ellipse(0, -2, 15, 16, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Heavy rounded boulder forearm
    ctx.fillStyle = isBack ? rockDark : rockMid;
    ctx.beginPath();
    ctx.moveTo(-11, 10);
    ctx.quadraticCurveTo(-15, 24, -12, 38);
    ctx.lineTo(13, 38);
    ctx.quadraticCurveTo(16, 24, 11, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing cyan lightning cracks on forearm
    if (!flash) {
      ctx.save();
      ctx.strokeStyle = cyanCrack;
      ctx.lineWidth = 2.0;
      ctx.shadowColor = cyanCrack;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(-7, 17);
      ctx.lineTo(0, 24);
      ctx.lineTo(-3, 33);
      ctx.moveTo(0, 24);
      ctx.lineTo(8, 22);
      ctx.stroke();
      ctx.restore();
    }

    // Big rounded stone boulder fist
    ctx.fillStyle = isBack ? rockDark : rockLight;
    ctx.beginPath();
    ctx.ellipse(1, 46, 15, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(3, 47, 7, 0.1, Math.PI * 1.1);
      ctx.stroke();

      if (isSmashing && !isBack) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.beginPath();
        ctx.arc(2, 54, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  // Back Boulder Arm
  drawAbyssalArm(19, -35, backArmAngle, true);

  // Broad Weathered Rock Torso + Thick Rocky Collar
  const torsoGrad = ctx.createLinearGradient(-24, -54, 24, -4);
  torsoGrad.addColorStop(0, rockLight);
  torsoGrad.addColorStop(0.55, rockMid);
  torsoGrad.addColorStop(1, rockDark);

  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-22, -34);
  ctx.quadraticCurveTo(-24, -52, 0, -56);
  ctx.quadraticCurveTo(24, -52, 24, -34);
  ctx.lineTo(18, -4);
  ctx.lineTo(-18, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing cyan arcane diamond sigil + lightning cracks across chest!
  if (!flash) {
    ctx.save();
    ctx.strokeStyle = cyanCrack;
    ctx.lineWidth = 2.4;
    ctx.shadowColor = cyanCrack;
    ctx.shadowBlur = 11;
    // Branching lightning cracks
    ctx.beginPath();
    ctx.moveTo(-14, -38);
    ctx.lineTo(-6, -32);
    ctx.lineTo(3, -30);
    ctx.lineTo(14, -35);
    ctx.moveTo(-12, -20);
    ctx.lineTo(-2, -24);
    ctx.lineTo(12, -19);
    ctx.stroke();

    // Glowing arcane chest rune diamond
    ctx.fillStyle = cyanCore;
    ctx.beginPath();
    ctx.moveTo(4, -36);
    ctx.lineTo(10, -29);
    ctx.lineTo(4, -22);
    ctx.lineTo(-2, -29);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Craggy Rock Head with Heavy Underbite Jaw & Glowing Cyan Eyes
  ctx.save();
  ctx.translate(4, -56);

  // Rocky collar rim
  ctx.fillStyle = rockDark;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(-2, 4, 15, 7, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head boulder
  ctx.fillStyle = rockLight;
  ctx.beginPath();
  ctx.moveTo(-12, 2);
  ctx.lineTo(-14, -13);
  ctx.lineTo(-5, -20);
  ctx.lineTo(8, -19);
  ctx.lineTo(14, -10);
  ctx.lineTo(12, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy jutting rock underbite jaw
  ctx.fillStyle = rockMid;
  ctx.beginPath();
  ctx.moveTo(-8, 1);
  ctx.lineTo(14, 1);
  ctx.lineTo(13, 8);
  ctx.lineTo(-4, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    // Rugged brow & glowing icy-cyan eyes
    ctx.fillStyle = '#181A1D';
    ctx.fillRect(-1, -11, 13, 5);
    ctx.fillStyle = cyanCore;
    ctx.shadowColor = cyanCrack;
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.ellipse(2.5, -8.5, 2.3, 1.5, 0.2, 0, Math.PI * 2);
    ctx.ellipse(9.5, -8.5, 2.1, 1.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  ctx.restore(); // end head

  // Front Boulder Arm
  drawAbyssalArm(-16, -34, frontArmAngle, false);

  ctx.restore(); // end torso
  ctx.restore();
}

function drawShadowVanguardBoss(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number
) {
  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const breath = Math.sin(time * 4.5) * 2.2;
  const scarfWave = Math.sin(time * 9.2) * 5;

  let bodyLean = 0.22;
  let hipY = -52 + breath * 0.4;
  let frontArmAngle = 0.55;
  let backArmAngle = 1.05;
  let swordAngle = 0.15;
  let frontFootX = 18;
  let backFootX = -18;
  let kneeBend = 8;
  let koFallAngle = 0;
  let isSlashing = false;
  let slashProgress = 0;

  switch (f.action) {
    case 'walk': {
      const stride = Math.sin(time * 14);
      frontFootX = stride * 24;
      backFootX = -stride * 24;
      hipY = -50 + Math.abs(stride) * 3;
      bodyLean = 0.3;
      frontArmAngle = 0.35 + stride * 0.25;
      backArmAngle = 0.85 - stride * 0.25;
      swordAngle = -0.35;
      break;
    }
    case 'dash': {
      bodyLean = 0.54;
      hipY = -44;
      frontFootX = 28;
      backFootX = -28;
      frontArmAngle = 1.25;
      backArmAngle = 1.45;
      swordAngle = 0.45;
      break;
    }
    case 'jump': {
      hipY = -58;
      kneeBend = 18;
      frontFootX = 14;
      backFootX = -16;
      frontArmAngle = -0.7;
      swordAngle = -1.1;
      break;
    }
    case 'guard': {
      hipY = -44;
      kneeBend = 14;
      bodyLean = 0.05;
      frontArmAngle = -1.05;
      backArmAngle = -0.7;
      swordAngle = -1.45;
      break;
    }
    case 'light1':
    case 'light2':
    case 'light3': {
      if (p < 0.32) {
        const w = p / 0.32;
        bodyLean = 0.12 - 0.25 * w;
        frontArmAngle = 0.65 - 1.9 * w;
        swordAngle = -1.2 * w;
      } else {
        isSlashing = p < 0.85;
        slashProgress = Math.min(1, (p - 0.32) / 0.36);
        bodyLean = 0.46;
        frontFootX = 26;
        backFootX = -24;
        frontArmAngle = -1.25 + slashProgress * 2.15;
        swordAngle = frontArmAngle + 0.3;
      }
      break;
    }
    case 'heavy': {
      if (p < 0.44) {
        const w = p / 0.44;
        hipY = -55;
        bodyLean = -0.15 * w;
        frontArmAngle = -2.2 * w;
        backArmAngle = -1.6 * w;
        swordAngle = -2.5 * w;
      } else {
        isSlashing = p < 0.9;
        slashProgress = Math.min(1, (p - 0.44) / 0.34);
        hipY = -44;
        bodyLean = 0.56;
        frontFootX = 30;
        backFootX = -28;
        frontArmAngle = -2.2 + slashProgress * 2.85;
        swordAngle = frontArmAngle + 0.25;
      }
      break;
    }
    case 'hurt': {
      bodyLean = -0.28;
      frontArmAngle = -0.8;
      swordAngle = -1.3;
      break;
    }
    case 'ko': {
      koFallAngle = -Math.min(Math.PI / 2, p * Math.PI * 0.6);
      hipY = -46 + p * 30;
      break;
    }
    case 'idle':
    default:
      break;
  }

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing * f.scale, f.scale);
  if (koFallAngle !== 0) {
    ctx.rotate(koFallAngle);
  }

  const flash = f.hitFlash > 0;
  const bodyBlack = flash ? '#FFFFFF' : '#06070A';
  const cyanRim = flash ? '#FFFFFF' : f.windupGlow ? '#FBBF24' : '#22D3EE';
  const scarfLight = flash ? '#FFFFFF' : '#38BDF8';
  const scarfDark = flash ? '#FFFFFF' : '#0284C7';

  // Windup telegraph aura
  if (f.windupGlow) {
    ctx.save();
    ctx.strokeStyle = f.action === 'heavy' ? '#EF4444' : '#22D3EE';
    ctx.lineWidth = 2.6;
    ctx.shadowColor = f.action === 'heavy' ? '#EF4444' : '#22D3EE';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(0, -50, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (f.action === 'guard') {
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(16, -50, 38, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  // Helper: sleek cyan-rimmed ninja limb
  const drawNinjaLimb = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    w1: number,
    w2: number
  ) => {
    // Cyan rim under-stroke for crisp neon edge
    if (!flash) {
      drawLimb(ctx, x0, y0, x1, y1, x2, y2, w1 + 2.6, w2 + 2.4, cyanRim);
    }
    drawLimb(ctx, x0, y0, x1, y1, x2, y2, w1, w2, bodyBlack);
  };

  // Back & Front Athletic Ninja Legs
  drawNinjaLimb(-4, hipY + 6, backFootX - 6, -24 + kneeBend * 0.4, backFootX, 0, 9.5, 7.5);
  drawNinjaLimb(4, hipY + 6, frontFootX + 6, -25 + kneeBend * 0.4, frontFootX, 0, 9.5, 7.5);

  const shoulderX = Math.sin(bodyLean) * 32;
  const shoulderY = hipY - Math.cos(bodyLean) * 32;

  // Back Arm
  const backHandX = shoulderX + Math.cos(backArmAngle) * 24;
  const backHandY = shoulderY + Math.sin(backArmAngle) * 24;
  drawNinjaLimb(
    shoulderX - 3,
    shoulderY + 3,
    (shoulderX + backHandX) * 0.5 - 4,
    (shoulderY + backHandY) * 0.5 + 3,
    backHandX,
    backHandY,
    7.5,
    6
  );

  // Flowing Cyan Ninja Scarf Tail behind shoulder!
  if (f.action !== 'ko') {
    ctx.save();
    ctx.fillStyle = scarfLight;
    ctx.strokeStyle = scarfDark;
    ctx.lineWidth = 1.4;
    const speedPull = Math.min(18, Math.abs(f.vx) * 0.04);
    ctx.beginPath();
    ctx.moveTo(shoulderX - 2, shoulderY - 4);
    ctx.quadraticCurveTo(
      shoulderX - 18 - speedPull,
      shoulderY - 2 + scarfWave * 0.6,
      shoulderX - 34 - speedPull,
      shoulderY + 14 - scarfWave * 0.7
    );
    ctx.lineTo(shoulderX - 28 - speedPull, shoulderY + 19 - scarfWave * 0.6);
    ctx.quadraticCurveTo(
      shoulderX - 14 - speedPull * 0.6,
      shoulderY + 5 + scarfWave * 0.4,
      shoulderX + 1,
      shoulderY + 3
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Torso & Rounded Ninja Head
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(bodyLean);

  // Lean athletic torso with cyan rim outline
  ctx.fillStyle = bodyBlack;
  ctx.strokeStyle = cyanRim;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-9, 8);
  ctx.lineTo(-12, -32);
  ctx.lineTo(12, -32);
  ctx.lineTo(8, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bright cyan scarf collar wrap around neck
  ctx.fillStyle = scarfLight;
  ctx.strokeStyle = scarfDark;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(2, -33, 11, 5, 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Round Ninja Head with tied headband knot at crown
  const headY = -48;
  ctx.fillStyle = bodyBlack;
  ctx.strokeStyle = cyanRim;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(3, headY, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tied headband cloth ears sticking up at crown
  ctx.fillStyle = bodyBlack;
  ctx.strokeStyle = cyanRim;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-2, headY - 12);
  ctx.lineTo(-9, headY - 20);
  ctx.lineTo(-4, headY - 16);
  ctx.lineTo(-2, headY - 22);
  ctx.lineTo(2, headY - 13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fierce Slanted Glowing Cyan Ninja Eyes!
  if (!flash) {
    ctx.save();
    ctx.fillStyle = f.windupGlow ? '#FBBF24' : '#38BDF8';
    ctx.shadowColor = '#22D3EE';
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.moveTo(2, headY - 4);
    ctx.quadraticCurveTo(7, headY - 2, 9, headY + 2);
    ctx.quadraticCurveTo(4, headY + 3, 2, headY - 4);
    ctx.moveTo(15, headY - 5);
    ctx.quadraticCurveTo(11, headY - 2, 11, headY + 2);
    ctx.quadraticCurveTo(15, headY + 2, 15, headY - 5);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore(); // end torso/head

  // Front Arm + Sleek Katana & Cyan-Teal Energy Blade Wave
  const handX = shoulderX + Math.cos(frontArmAngle) * 26;
  const handY = shoulderY + Math.sin(frontArmAngle) * 26;
  drawNinjaLimb(
    shoulderX + 2,
    shoulderY + 2,
    (shoulderX + handX) * 0.5 + 3,
    (shoulderY + handY) * 0.5 + 3,
    handX,
    handY,
    7.5,
    6
  );

  // Sweeping Blue-Emerald Crescent Slash Aura (signature visual from reference image!)
  if (isSlashing && !flash) {
    ctx.save();
    const waveAlpha = Math.max(0.15, 1 - Math.abs(slashProgress - 0.5) * 1.4);
    const waveGrad = ctx.createLinearGradient(handX - 10, handY - 60, handX + 48, handY + 10);
    waveGrad.addColorStop(0, `rgba(16, 185, 129, ${0.55 * waveAlpha})`);
    waveGrad.addColorStop(0.55, `rgba(14, 165, 233, ${0.82 * waveAlpha})`);
    waveGrad.addColorStop(1, `rgba(34, 211, 238, ${0.95 * waveAlpha})`);

    ctx.fillStyle = waveGrad;
    ctx.beginPath();
    ctx.moveTo(handX - 24, handY - 58);
    ctx.quadraticCurveTo(handX + 46, handY - 42, handX + 54, handY + 18);
    ctx.quadraticCurveTo(handX + 22, handY - 22, handX - 24, handY - 58);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Sleek Curved Ninja Katana
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(swordAngle);
  // Hilt
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = cyanRim;
  ctx.lineWidth = 1.2;
  ctx.fillRect(-10, -2.5, 13, 5);
  ctx.strokeRect(-10, -2.5, 13, 5);
  // Curved gleaming katana blade
  ctx.fillStyle = flash ? '#FFFFFF' : '#0F172A';
  ctx.strokeStyle = flash ? '#FFFFFF' : '#E0F7FF';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(3, -3);
  ctx.quadraticCurveTo(32, -4, 58, 1);
  ctx.lineTo(52, 4);
  ctx.quadraticCurveTo(28, 1, 3, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawAshenWardenBoss(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number
) {
  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const breath = Math.sin(time * 3.1) * 2.0;

  let bodyYOffset = 0;
  let bodyLean = 0.08;
  let rifleRecoilX = 0;
  let riflePitch = 0.06;
  let frontFootX = 18;
  let backFootX = -18;
  let koFallAngle = 0;
  let isFiring = false;
  let blastProgress = 0;

  switch (f.action) {
    case 'walk': {
      const stride = Math.sin(time * 7.6);
      frontFootX = 16 + stride * 14;
      backFootX = -16 - stride * 14;
      bodyYOffset = -Math.abs(stride) * 3;
      bodyLean = 0.14;
      riflePitch = 0.1 + stride * 0.04;
      break;
    }
    case 'dash': {
      bodyLean = 0.28;
      frontFootX = 24;
      backFootX = -22;
      riflePitch = 0.18;
      break;
    }
    case 'jump': {
      bodyYOffset = -10;
      riflePitch = -0.05;
      break;
    }
    case 'guard': {
      bodyYOffset = 4;
      bodyLean = -0.06;
      riflePitch = -0.35;
      break;
    }
    case 'light1':
    case 'light2':
    case 'light3': {
      if (p < 0.42) {
        const w = p / 0.42;
        bodyLean = 0.08 + 0.08 * w;
        riflePitch = 0.06 - 0.1 * w;
      } else {
        isFiring = p < 0.85;
        blastProgress = Math.min(1, (p - 0.42) / 0.35);
        const kick = Math.sin(blastProgress * Math.PI);
        rifleRecoilX = -8 * kick;
        bodyLean = 0.16 - 0.12 * kick;
        riflePitch = -0.04 - 0.12 * kick;
      }
      break;
    }
    case 'heavy': {
      if (p < 0.5) {
        const w = p / 0.5;
        bodyYOffset = 3 * w;
        bodyLean = 0.16 * w;
        riflePitch = -0.06 * w;
      } else {
        isFiring = p < 0.88;
        blastProgress = Math.min(1, (p - 0.5) / 0.3);
        const kick = Math.sin(blastProgress * Math.PI);
        rifleRecoilX = -14 * kick;
        bodyLean = 0.16 - 0.22 * kick;
        riflePitch = -0.04 - 0.22 * kick;
      }
      break;
    }
    case 'hurt': {
      bodyLean = -0.22;
      riflePitch = -0.25;
      break;
    }
    case 'ko': {
      koFallAngle = -Math.min(Math.PI / 2, p * Math.PI * 0.6);
      bodyYOffset = p * 28;
      break;
    }
    case 'idle':
    default:
      break;
  }

  ctx.save();
  ctx.translate(f.x, f.y + bodyYOffset);
  ctx.scale(f.facing * f.scale, f.scale);
  if (koFallAngle !== 0) {
    ctx.rotate(koFallAngle);
  }

  const flash = f.hitFlash > 0;
  const outline = f.windupGlow ? '#FBBF24' : '#181A1E';
  const orangeLight = flash ? '#FFFFFF' : '#F39C2B';
  const orangeMid = flash ? '#FFFFFF' : '#D97B12';
  const orangeDark = flash ? '#FFFFFF' : '#9C5109';
  const metalLight = flash ? '#FFFFFF' : '#565C64';
  const metalMid = flash ? '#FFFFFF' : '#3A3E44';
  const metalDark = flash ? '#FFFFFF' : '#22252A';
  const pantsColor = flash ? '#FFFFFF' : '#6A6552';
  const pantsDark = flash ? '#FFFFFF' : '#4E4B3C';
  const ropeColor = flash ? '#FFFFFF' : '#BFB07A';
  const skinBase = flash ? '#FFFFFF' : '#D99B7B';
  const skinShade = flash ? '#FFFFFF' : '#B57456';

  if (f.windupGlow) {
    ctx.save();
    ctx.strokeStyle = f.action === 'heavy' ? '#EF4444' : '#F39C2B';
    ctx.lineWidth = 2.6;
    ctx.shadowColor = f.action === 'heavy' ? '#EF4444' : '#F39C2B';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(0, -52, 54, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (f.action === 'guard') {
    ctx.save();
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(20, -50, 40, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  // Helper: olive-khaki cargo pants + charcoal knee pad + bulky orange exo-greave boot
  const drawWardenLeg = (hipX: number, footX: number, isBack: boolean) => {
    ctx.save();
    // Thigh cargo pants
    ctx.fillStyle = isBack ? pantsDark : pantsColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(hipX - 10, -40);
    ctx.lineTo(hipX + 10, -40);
    ctx.lineTo(footX + 9, -22);
    ctx.lineTo(footX - 9, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thigh tactical pistol holster on back leg
    if (isBack && !flash) {
      ctx.fillStyle = metalDark;
      ctx.fillRect(hipX - 12, -37, 8, 12);
      ctx.strokeRect(hipX - 12, -37, 8, 12);
    }

    // Charcoal knee pad
    ctx.fillStyle = isBack ? metalDark : metalMid;
    ctx.beginPath();
    ctx.ellipse(footX + 2, -23, 8, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bulky orange-armored exo-greave shin
    ctx.fillStyle = isBack ? orangeDark : orangeMid;
    ctx.beginPath();
    ctx.moveTo(footX - 10, -21);
    ctx.lineTo(footX + 11, -21);
    ctx.lineTo(footX + 13, -6);
    ctx.lineTo(footX - 11, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!flash && !isBack) {
      ctx.fillStyle = orangeLight;
      ctx.fillRect(footX - 3, -19, 10, 9);
    }

    // Charcoal steel toe-cap, straps & heavy treaded boot sole
    ctx.fillStyle = isBack ? metalDark : metalLight;
    ctx.beginPath();
    ctx.moveTo(footX - 11, -7);
    ctx.lineTo(footX + 13, -7);
    ctx.lineTo(footX + 19, -1);
    ctx.lineTo(footX + 17, 2);
    ctx.lineTo(footX - 11, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  };

  drawWardenLeg(-9, backFootX, true);
  drawWardenLeg(9, frontFootX, false);

  // Torso Pivot
  ctx.save();
  ctx.translate(0, -42 + breath * 0.4);
  ctx.rotate(bodyLean);

  // Heavy rear charcoal backpack & curved power hose looping behind elbow
  if (!flash) {
    ctx.strokeStyle = metalDark;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-16, -34);
    ctx.quadraticCurveTo(-30, -18, -16, -2);
    ctx.stroke();
  }
  ctx.fillStyle = metalMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.roundRect(-24, -46, 13, 24, 3);
  ctx.fill();
  ctx.stroke();

  // Coiled tan salvage ropes hanging at waist/hip
  if (!flash) {
    ctx.strokeStyle = ropeColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-6, 4, 5, 9, 0.15, 0, Math.PI * 2);
    ctx.ellipse(-2, 5, 4.5, 8, -0.1, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Belt & groin armor plate
  ctx.fillStyle = metalDark;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.9;
  ctx.fillRect(-16, -4, 32, 9);
  ctx.strokeRect(-16, -4, 32, 9);

  // Heavy Orange Armored Chest & Curved Exo-Collar Cowl
  const chestGrad = ctx.createLinearGradient(-20, -46, 20, -4);
  chestGrad.addColorStop(0, orangeLight);
  chestGrad.addColorStop(0.55, orangeMid);
  chestGrad.addColorStop(1, orangeDark);

  ctx.fillStyle = chestGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-19, -36);
  ctx.quadraticCurveTo(-22, -52, 0, -54);
  ctx.quadraticCurveTo(22, -52, 22, -32);
  ctx.lineTo(17, -4);
  ctx.lineTo(-16, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gunmetal inner neck/collar ring + glowing green chest sensor light!
  ctx.fillStyle = metalDark;
  ctx.beginPath();
  ctx.ellipse(3, -38, 15, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    ctx.save();
    ctx.fillStyle = '#4ADE80';
    ctx.shadowColor = '#22C55E';
    ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.arc(14, -31, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Unhelmeted Gruff Face & Short Dark Cropped Hair inside the orange exo-collar
  ctx.save();
  ctx.translate(4, -44);

  // Orange armored cowl framing back & top of head
  ctx.fillStyle = orangeMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(-2, -1, 15, Math.PI * 0.6, Math.PI * 1.85);
  ctx.stroke();
  ctx.fill();

  // Tanned weathered face
  ctx.fillStyle = skinBase;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-8, -11, 17, 17, 4);
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    // Cheek shadow & stern scar/tech mark
    ctx.fillStyle = skinShade;
    ctx.fillRect(-6, -2, 6, 6);
    ctx.strokeStyle = '#7C2D12';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(4, -4);
    ctx.lineTo(6, 1);
    ctx.stroke();

    // Short dark cropped hair
    ctx.fillStyle = '#242220';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9, -6);
    ctx.lineTo(-8, -13);
    ctx.lineTo(7, -14);
    ctx.lineTo(9, -8);
    ctx.lineTo(5, -7);
    ctx.lineTo(-5, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Stern brows & intense eyes
    ctx.fillStyle = '#18181B';
    ctx.fillRect(-1, -5, 4, 2);
    ctx.fillRect(5, -5, 4, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, -3, 2.5, 1.8);
    ctx.fillRect(6, -3, 2.5, 1.8);
  }
  ctx.restore(); // end head

  // Orange Shoulder Pauldron + Forearm + Heavy Gunmetal Combat Shotgun / Rifle
  ctx.save();
  ctx.translate(rifleRecoilX, -24);
  ctx.rotate(riflePitch);

  // Orange exo-armor shoulder pauldron & charcoal bicep
  ctx.fillStyle = orangeLight;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.roundRect(-21, -13, 18, 16, 4);
  ctx.fill();
  ctx.stroke();

  // Rear support arm reaching forward under gun barrel
  ctx.fillStyle = metalMid;
  ctx.beginPath();
  ctx.roundRect(-12, 2, 32, 9, 3);
  ctx.fill();
  ctx.stroke();

  // Heavy Gunmetal Combat Shotgun / Pulse Rifle held across chest!
  const gunGrad = ctx.createLinearGradient(-4, -12, 48, 8);
  gunGrad.addColorStop(0, metalLight);
  gunGrad.addColorStop(0.5, metalMid);
  gunGrad.addColorStop(1, metalDark);

  ctx.fillStyle = gunGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.0;
  // Main blocky receiver + barrel shroud
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(48, -6);
  ctx.lineTo(48, 5);
  ctx.lineTo(14, 6);
  ctx.lineTo(12, 13);
  ctx.lineTo(2, 13);
  ctx.lineTo(0, 6);
  ctx.lineTo(-8, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top optic scope & orange forearm gauntlet gripping receiver
  ctx.fillStyle = metalDark;
  ctx.fillRect(8, -13, 14, 5);
  ctx.strokeRect(8, -13, 14, 5);

  // Ventilated barrel rail slots
  if (!flash) {
    ctx.fillStyle = '#181A1D';
    ctx.fillRect(26, -3, 16, 3);
    ctx.fillRect(18, 1, 20, 2.5);
  }

  // Front armored orange gauntlet & dark glove holding gun grip
  ctx.fillStyle = orangeMid;
  ctx.beginPath();
  ctx.roundRect(-16, -2, 16, 11, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = metalDark;
  ctx.beginPath();
  ctx.arc(2, 4, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fiery Amber-Orange Shotgun Muzzle Blast & Buckshot Tracers on attack!
  if (isFiring && !flash) {
    ctx.save();
    const mAlpha = Math.max(0.2, 1 - Math.abs(blastProgress - 0.35) * 1.5);
    const muzzleGrad = ctx.createRadialGradient(54, -1, 2, 74, -1, 32);
    muzzleGrad.addColorStop(0, `rgba(255, 255, 255, ${mAlpha})`);
    muzzleGrad.addColorStop(0.35, `rgba(251, 191, 36, ${0.92 * mAlpha})`);
    muzzleGrad.addColorStop(0.75, `rgba(249, 115, 22, ${0.68 * mAlpha})`);
    muzzleGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');

    ctx.fillStyle = muzzleGrad;
    ctx.beginPath();
    ctx.moveTo(49, -2);
    ctx.lineTo(96, -20);
    ctx.lineTo(86, -2);
    ctx.lineTo(98, 16);
    ctx.closePath();
    ctx.fill();

    // Buckshot tracer streaks
    ctx.strokeStyle = `rgba(253, 224, 71, ${0.85 * mAlpha})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(52, -2);
    ctx.lineTo(106, -12);
    ctx.moveTo(52, 0);
    ctx.lineTo(114, 1);
    ctx.moveTo(52, 2);
    ctx.lineTo(102, 14);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // end gun/arm

  ctx.restore(); // end torso
  ctx.restore();
}

function drawLimb(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  w1: number,
  w2: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.lineWidth = w1;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  ctx.lineWidth = w2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}
