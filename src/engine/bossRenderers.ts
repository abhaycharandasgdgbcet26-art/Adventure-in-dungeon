import type { FighterEntity } from './shadowFightEngine';

interface BossPose {
  hipY: number;
  bodyLean: number;
  frontArmAngle: number;
  backArmAngle: number;
  weaponAngle: number;
  frontFootX: number;
  backFootX: number;
  kneeBend: number;
  koFallAngle: number;
  isSwinging: boolean;
  swingProg: number;
}

function drawCapsuleLimb(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  w1: number,
  w2: number,
  color: string,
  outline?: string
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = w1 + 3;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    ctx.lineWidth = w2 + 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.strokeStyle = color;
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

function computeBossPose(
  f: FighterEntity,
  time: number,
  style: 'martial' | 'heavy' | 'caster' | 'agile'
): BossPose {
  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const breath = Math.sin(time * (style === 'heavy' ? 2.8 : 3.8) + 0.7) * 2.2;

  let hipY = (style === 'heavy' ? -54 : -56) + breath * 0.4;
  let bodyLean = style === 'agile' ? 0.2 : 0.08;
  let frontArmAngle = style === 'caster' ? -0.45 : -0.22;
  let backArmAngle = style === 'caster' ? -0.9 : 0.48;
  let weaponAngle = style === 'heavy' ? -0.85 : -0.48;
  let frontFootX = 18;
  let backFootX = -18;
  let kneeBend = 4;
  let koFallAngle = 0;
  let isSwinging = false;
  let swingProg = 0;

  switch (f.action) {
    case 'walk': {
      const freq = style === 'heavy' ? 7.5 : style === 'agile' ? 13.5 : 10.5;
      const stride = Math.sin(time * freq);
      frontFootX = stride * (style === 'heavy' ? 16 : 23);
      backFootX = -frontFootX;
      hipY += Math.abs(stride) * 3;
      bodyLean = style === 'heavy' ? 0.14 : 0.24;
      frontArmAngle = -0.2 + stride * 0.28;
      backArmAngle = 0.4 - stride * 0.28;
      weaponAngle = style === 'heavy' ? -0.95 : -0.6;
      break;
    }
    case 'dash': {
      hipY += 6;
      bodyLean = 0.48;
      frontFootX = 26;
      backFootX = -26;
      frontArmAngle = 0.75;
      backArmAngle = 1.0;
      weaponAngle = 0.85;
      break;
    }
    case 'jump': {
      hipY -= 8;
      kneeBend = 14;
      frontFootX = 12;
      backFootX = -14;
      frontArmAngle = -0.85;
      weaponAngle = -1.15;
      break;
    }
    case 'guard': {
      hipY += 8;
      kneeBend = 12;
      bodyLean = -0.06;
      frontArmAngle = -1.05;
      backArmAngle = -0.7;
      weaponAngle = -1.45;
      break;
    }
    case 'light1':
    case 'light2':
    case 'light3': {
      if (p < 0.34) {
        const w = p / 0.34;
        bodyLean = -0.14 * w;
        frontArmAngle = -1.45 * w;
        backArmAngle = 0.55;
        weaponAngle = -1.75 * w;
      } else {
        isSwinging = p < 0.86;
        swingProg = Math.min(1, (p - 0.34) / 0.38);
        bodyLean = -0.14 + swingProg * 0.48;
        frontFootX = 25;
        backFootX = -22;
        frontArmAngle = -1.45 + swingProg * 2.25;
        backArmAngle = style === 'agile' ? -0.9 + swingProg * 1.4 : 0.45 - swingProg * 0.6;
        weaponAngle = frontArmAngle + 0.35;
      }
      break;
    }
    case 'heavy': {
      if (p < 0.48) {
        const w = p / 0.48;
        hipY -= 4 * w;
        bodyLean = -0.22 * w;
        frontArmAngle = -2.2 * w;
        backArmAngle = -1.7 * w;
        weaponAngle = -2.45 * w;
      } else {
        isSwinging = p < 0.9;
        swingProg = Math.min(1, (p - 0.48) / 0.34);
        hipY += 6 * Math.sin(swingProg * Math.PI);
        bodyLean = -0.22 + swingProg * 0.64;
        frontFootX = 28;
        backFootX = -26;
        frontArmAngle = -2.2 + swingProg * 3.05;
        backArmAngle = -1.7 + swingProg * 2.15;
        weaponAngle = frontArmAngle + 0.25;
      }
      break;
    }
    case 'hurt': {
      bodyLean = -0.28;
      frontArmAngle = -0.9;
      weaponAngle = -1.4;
      break;
    }
    case 'ko': {
      koFallAngle = -Math.min(Math.PI / 2, p * Math.PI * 0.6);
      hipY += p * 30;
      break;
    }
    case 'idle':
    default:
      break;
  }

  return {
    hipY,
    bodyLean,
    frontArmAngle,
    backArmAngle,
    weaponAngle,
    frontFootX,
    backFootX,
    kneeBend,
    koFallAngle,
    isSwinging,
    swingProg,
  };
}

export function drawCatalogBoss(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number
): boolean {
  switch (f.archetype) {
    case 'boss_minotaur':
      drawCrimsonMinotaur(ctx, f, time);
      return true;
    case 'boss_colossus':
      drawRuneboundColossus(ctx, f, time);
      return true;
    case 'boss_dragon':
      drawObsidianDrake(ctx, f, time);
      return true;
    case 'boss_wyrm':
      drawAbyssalWyrm(ctx, f, time);
      return true;
    case 'boss_sovereign':
      drawAbyssalSovereign(ctx, f, time);
      return true;
    case 'boss_duskblade':
    case 'boss_tempest':
    case 'boss_lich':
    case 'boss_cinder':
    case 'boss_gatekeeper':
    case 'boss_ronin':
    case 'boss_executioner':
    case 'boss_reaper':
    case 'boss_vortex':
    case 'boss_necromancer':
    case 'boss_voidreaver':
    case 'boss_eclipse':
    case 'boss_celestial':
      drawStyledBossHumanoid(ctx, f, time);
      return true;
    default:
      return false;
  }
}

function drawBossWindupAndGuard(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  accent: string,
  radius = 54
) {
  if (f.windupGlow) {
    ctx.save();
    ctx.strokeStyle = f.action === 'heavy' ? '#EF4444' : accent;
    ctx.lineWidth = 2.8;
    ctx.shadowColor = f.action === 'heavy' ? '#EF4444' : accent;
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(0, -54, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (f.action === 'guard') {
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(18, -52, radius * 0.78, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }
}

// Floor 20: Crimson Minotaur — hulking crimson-red bull demon with curved horns & fists
function drawCrimsonMinotaur(ctx: CanvasRenderingContext2D, f: FighterEntity, time: number) {
  const pose = computeBossPose(f, time, 'heavy');
  const flash = f.hitFlash > 0;
  const skinLight = flash ? '#FFFFFF' : '#EF4444';
  const skinMid = flash ? '#FFFFFF' : '#B91C1C';
  const skinDark = flash ? '#FFFFFF' : '#7F1D1D';
  const outline = f.windupGlow ? '#FBBF24' : '#1A0909';

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing * f.scale, f.scale);
  if (pose.koFallAngle !== 0) ctx.rotate(pose.koFallAngle);

  drawBossWindupAndGuard(ctx, f, '#EF4444', 56);

  // Legs + Hooves
  drawCapsuleLimb(ctx, -10, pose.hipY + 6, pose.backFootX - 6, -24 + pose.kneeBend * 0.4, pose.backFootX, 0, 14, 11, skinDark, outline);
  drawCapsuleLimb(ctx, 10, pose.hipY + 6, pose.frontFootX + 4, -25 + pose.kneeBend * 0.4, pose.frontFootX, 0, 14, 11, skinMid, outline);

  const sx = Math.sin(pose.bodyLean) * 38;
  const sy = pose.hipY - Math.cos(pose.bodyLean) * 38;

  // Back Muscular Arm & Spiked Gauntlet
  const bx = sx + Math.cos(pose.backArmAngle) * 32;
  const by = sy + Math.sin(pose.backArmAngle) * 32;
  drawCapsuleLimb(ctx, sx - 6, sy + 4, (sx + bx) * 0.5 - 4, (sy + by) * 0.5 + 4, bx, by, 13, 12, skinDark, outline);

  // Torso
  ctx.save();
  ctx.translate(0, pose.hipY);
  ctx.rotate(pose.bodyLean);

  // Torn dark leather kilt
  ctx.fillStyle = flash ? '#FFFFFF' : '#291D1A';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, 4);
  ctx.lineTo(16, 4);
  ctx.lineTo(20, 22);
  ctx.lineTo(8, 17);
  ctx.lineTo(0, 24);
  ctx.lineTo(-10, 18);
  ctx.lineTo(-19, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hulking crimson chest
  const grad = ctx.createLinearGradient(-22, -46, 22, 6);
  grad.addColorStop(0, skinLight);
  grad.addColorStop(0.55, skinMid);
  grad.addColorStop(1, skinDark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-15, 6);
  ctx.lineTo(-24, -40);
  ctx.quadraticCurveTo(0, -52, 24, -38);
  ctx.lineTo(15, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Minotaur Bull Head + Huge Curved Horns + Nose Ring
  const hy = -54;
  ctx.fillStyle = skinMid;
  ctx.beginPath();
  ctx.ellipse(4, hy, 14, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Snout
  ctx.fillStyle = skinDark;
  ctx.beginPath();
  ctx.roundRect(8, hy - 3, 12, 10, 4);
  ctx.fill();
  ctx.stroke();

  // Huge curved horns
  ctx.fillStyle = flash ? '#FFFFFF' : '#E7E5E4';
  ctx.beginPath();
  ctx.moveTo(-4, hy - 8);
  ctx.quadraticCurveTo(-24, hy - 22, -16, hy - 36);
  ctx.quadraticCurveTo(-12, hy - 22, 2, hy - 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = flash ? '#FFFFFF' : '#1C1917';
  ctx.beginPath();
  ctx.moveTo(8, hy - 8);
  ctx.quadraticCurveTo(28, hy - 20, 24, hy - 35);
  ctx.quadraticCurveTo(18, hy - 20, 4, hy - 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    // Nose ring & glowing eyes
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(17, hy + 6, 4.2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#FACC15';
    ctx.shadowColor = '#FACC15';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.ellipse(9, hy - 4, 3, 1.8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();

  // Front Muscular Arm & Giant Fist
  const fx = sx + Math.cos(pose.frontArmAngle) * 34;
  const fy = sy + Math.sin(pose.frontArmAngle) * 34;
  drawCapsuleLimb(ctx, sx + 4, sy + 4, (sx + fx) * 0.5 + 4, (sy + fy) * 0.5 + 4, fx, fy, 13.5, 13, skinLight, outline);
  ctx.fillStyle = flash ? '#FFFFFF' : '#292524';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(fx, fy, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

// Floor 35: Runebound Colossus — rocky slate stone giant with glowing electric-cyan runes
function drawRuneboundColossus(ctx: CanvasRenderingContext2D, f: FighterEntity, time: number) {
  const pose = computeBossPose(f, time, 'heavy');
  const flash = f.hitFlash > 0;
  const stoneLight = flash ? '#FFFFFF' : '#64748B';
  const stoneMid = flash ? '#FFFFFF' : '#334155';
  const stoneDark = flash ? '#FFFFFF' : '#1E293B';
  const runeCyan = flash ? '#FFFFFF' : '#38BDF8';
  const outline = f.windupGlow ? '#FBBF24' : '#0F172A';

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing * f.scale, f.scale);
  if (pose.koFallAngle !== 0) ctx.rotate(pose.koFallAngle);

  drawBossWindupAndGuard(ctx, f, '#38BDF8', 58);

  drawCapsuleLimb(ctx, -11, pose.hipY + 6, pose.backFootX - 6, -24 + pose.kneeBend * 0.3, pose.backFootX, 0, 15, 13, stoneDark, outline);
  drawCapsuleLimb(ctx, 11, pose.hipY + 6, pose.frontFootX + 4, -24 + pose.kneeBend * 0.3, pose.frontFootX, 0, 15, 13, stoneMid, outline);

  const sx = Math.sin(pose.bodyLean) * 38;
  const sy = pose.hipY - Math.cos(pose.bodyLean) * 38;
  const bx = sx + Math.cos(pose.backArmAngle) * 32;
  const by = sy + Math.sin(pose.backArmAngle) * 32;
  drawCapsuleLimb(ctx, sx - 6, sy + 4, (sx + bx) * 0.5 - 4, (sy + by) * 0.5 + 4, bx, by, 14, 14, stoneDark, outline);

  ctx.save();
  ctx.translate(0, pose.hipY);
  ctx.rotate(pose.bodyLean);

  // Rocky boulder chest
  ctx.fillStyle = stoneMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-18, 6);
  ctx.lineTo(-27, -38);
  ctx.lineTo(-8, -50);
  ctx.lineTo(24, -44);
  ctx.lineTo(26, -18);
  ctx.lineTo(16, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Giant rocky shoulder pauldrons
  ctx.fillStyle = stoneLight;
  ctx.beginPath();
  ctx.roundRect(-30, -48, 20, 22, 4);
  ctx.fill();
  ctx.stroke();

  // Craggy stone head
  const hy = -54;
  ctx.fillStyle = stoneLight;
  ctx.beginPath();
  ctx.roundRect(-8, hy - 14, 22, 22, 4);
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    // Glowing electric-cyan carved runes on chest, shoulder & eyes
    ctx.strokeStyle = runeCyan;
    ctx.lineWidth = 2.3;
    ctx.shadowColor = runeCyan;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(4, -36);
    ctx.lineTo(12, -26);
    ctx.lineTo(4, -14);
    ctx.lineTo(-4, -26);
    ctx.closePath();
    ctx.moveTo(-24, -42);
    ctx.lineTo(-16, -34);
    ctx.lineTo(-23, -30);
    ctx.stroke();

    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.ellipse(7, hy - 5, 3, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();

  const fx = sx + Math.cos(pose.frontArmAngle) * 35;
  const fy = sy + Math.sin(pose.frontArmAngle) * 35;
  drawCapsuleLimb(ctx, sx + 4, sy + 4, (sx + fx) * 0.5 + 4, (sy + fy) * 0.5 + 4, fx, fy, 15, 15, stoneLight, outline);
  ctx.fillStyle = stoneLight;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(fx - 12, fy - 12, 24, 24, 5);
  ctx.fill();
  ctx.stroke();
  if (!flash) {
    ctx.strokeStyle = runeCyan;
    ctx.lineWidth = 2;
    ctx.strokeRect(fx - 6, fy - 6, 12, 12);
  }

  ctx.restore();
}

// Floor 40: Obsidian Drake — winged black obsidian dragon with molten crimson lava veins & fire breath
function drawObsidianDrake(ctx: CanvasRenderingContext2D, f: FighterEntity, time: number) {
  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const wingFlap = Math.sin(time * 5.2) * 0.18;
  const flash = f.hitFlash > 0;
  const scaleDark = flash ? '#FFFFFF' : '#111827';
  const scaleMid = flash ? '#FFFFFF' : '#1F2937';
  const lavaRed = flash ? '#FFFFFF' : '#EF4444';
  const lavaGlow = flash ? '#FFFFFF' : '#FB923C';
  const outline = f.windupGlow ? '#FBBF24' : '#090A0F';

  let lean = 0.08;
  let headForward = 0;
  let isBreathing = false;
  let koRot = 0;

  if (f.action === 'light1' || f.action === 'heavy') {
    if (p < 0.4) {
      lean = -0.18 * (p / 0.4);
      headForward = -10 * (p / 0.4);
    } else {
      isBreathing = p < 0.85;
      lean = 0.25;
      headForward = 16;
    }
  } else if (f.action === 'hurt') {
    lean = -0.22;
  } else if (f.action === 'ko') {
    koRot = -Math.min(Math.PI / 2, p * Math.PI * 0.55);
  }

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing * f.scale, f.scale);
  if (koRot !== 0) ctx.rotate(koRot);

  drawBossWindupAndGuard(ctx, f, '#EF4444', 58);

  ctx.save();
  ctx.rotate(lean);

  // Huge Crimson-Membrane Bat-Dragon Wings
  ctx.save();
  ctx.translate(-14, -74);
  ctx.rotate(-0.15 + wingFlap);
  ctx.fillStyle = flash ? '#FFFFFF' : '#991B1B';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-42, -38);
  ctx.quadraticCurveTo(-56, -10, -48, 12);
  ctx.quadraticCurveTo(-36, 2, -28, 14);
  ctx.quadraticCurveTo(-18, 2, -10, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Spiked Obsidian Tail
  ctx.strokeStyle = scaleDark;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -34);
  ctx.quadraticCurveTo(-46, -24, -56, -46 + Math.sin(time * 5) * 6);
  ctx.stroke();

  // Sturdy clawed drake legs
  drawCapsuleLimb(ctx, -10, -34, -14, -18, -10, 0, 13, 10, scaleDark, outline);
  drawCapsuleLimb(ctx, 10, -34, 16, -18, 14, 0, 13, 10, scaleMid, outline);

  // Armored Obsidian Torso with molten lava chest veins
  ctx.fillStyle = scaleMid;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(2, -52, 22, 30, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    ctx.strokeStyle = lavaGlow;
    ctx.lineWidth = 2.2;
    ctx.shadowColor = lavaRed;
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.moveTo(-4, -64);
    ctx.lineTo(8, -54);
    ctx.lineTo(2, -40);
    ctx.moveTo(8, -54);
    ctx.lineTo(18, -50);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // Draconic Horned Head & Snapping Jaws
  ctx.save();
  ctx.translate(22 + headForward, -86);
  ctx.fillStyle = scaleDark;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  // Curved horns
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(-24, -26);
  ctx.lineTo(-2, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Upper & lower dragon skull jaw
  ctx.fillStyle = scaleMid;
  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.lineTo(22, -6);
  ctx.lineTo(20, 4);
  ctx.lineTo(4, 4);
  ctx.lineTo(18, 10);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    ctx.fillStyle = lavaGlow;
    ctx.beginPath();
    ctx.ellipse(4, -5, 3, 1.8, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Fire breath burst!
    if (isBreathing) {
      const fireGrad = ctx.createLinearGradient(18, 2, 74, 2);
      fireGrad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      fireGrad.addColorStop(0.5, 'rgba(249, 115, 22, 0.85)');
      fireGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = fireGrad;
      ctx.beginPath();
      ctx.moveTo(16, 2);
      ctx.lineTo(78, -18);
      ctx.lineTo(72, 2);
      ctx.lineTo(78, 22);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  ctx.restore();
  ctx.restore();
}

// Floor 70: Abyssal Wyrm — coiling wingless purple void-serpent dragon
function drawAbyssalWyrm(ctx: CanvasRenderingContext2D, f: FighterEntity, time: number) {
  const p = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const coilWave = Math.sin(time * 4.5) * 6;
  const flash = f.hitFlash > 0;
  const bodyDark = flash ? '#FFFFFF' : '#3B0764';
  const bodyMid = flash ? '#FFFFFF' : '#6B21A8';
  const spineBright = flash ? '#FFFFFF' : '#C084FC';
  const outline = f.windupGlow ? '#FBBF24' : '#140524';

  let strikeX = 0;
  let koRot = 0;
  if (f.action === 'light1' || f.action === 'heavy') {
    strikeX = p < 0.36 ? -14 * (p / 0.36) : 28 * Math.sin(Math.min(1, (p - 0.36) / 0.45) * Math.PI);
  } else if (f.action === 'ko') {
    koRot = -Math.min(Math.PI / 2, p * Math.PI * 0.55);
  }

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing * f.scale, f.scale);
  if (koRot !== 0) ctx.rotate(koRot);

  drawBossWindupAndGuard(ctx, f, '#C084FC', 56);

  // Serpentine S-coil body
  ctx.lineCap = 'round';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(-26, -6);
  ctx.bezierCurveTo(-48, -38, 12, -52 + coilWave, -8, -78);
  ctx.quadraticCurveTo(-4, -92, 16 + strikeX, -94);
  ctx.stroke();

  ctx.strokeStyle = bodyMid;
  ctx.lineWidth = 24;
  ctx.stroke();

  // Dorsal violet energy spines along coil
  if (!flash) {
    ctx.fillStyle = spineBright;
    for (let i = 0; i < 6; i++) {
      const sy = -18 - i * 13;
      const sx = -24 + Math.sin(i * 1.1) * 14 + (i > 3 ? strikeX * 0.4 : 0);
      ctx.beginPath();
      ctx.moveTo(sx - 6, sy);
      ctx.lineTo(sx - 16, sy - 9);
      ctx.lineTo(sx - 2, sy - 8);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Horned Serpent Wyrm Head + Glowing Magenta Jaws
  ctx.save();
  ctx.translate(18 + strikeX, -94);
  ctx.fillStyle = bodyDark;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-14, -12);
  ctx.lineTo(-28, -26);
  ctx.lineTo(-4, -14);
  ctx.lineTo(24, -6);
  ctx.lineTo(20, 4);
  ctx.lineTo(4, 3);
  ctx.lineTo(18, 11);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    ctx.fillStyle = '#F0ABFC';
    ctx.shadowColor = '#D946EF';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.ellipse(4, -5, 3.2, 1.8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();

  ctx.restore();
}

// Floor 100: Abyssal Sovereign — colossal obsidian-and-crimson overlord with giant demon wings
function drawAbyssalSovereign(ctx: CanvasRenderingContext2D, f: FighterEntity, time: number) {
  const pose = computeBossPose(f, time, 'heavy');
  const flash = f.hitFlash > 0;
  const armorDark = flash ? '#FFFFFF' : '#0F172A';
  const armorMid = flash ? '#FFFFFF' : '#1E293B';
  const crimson = flash ? '#FFFFFF' : '#DC2626';
  const magmaGlow = flash ? '#FFFFFF' : '#F87171';
  const outline = f.windupGlow ? '#FBBF24' : '#09090B';

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing * f.scale, f.scale);
  if (pose.koFallAngle !== 0) ctx.rotate(pose.koFallAngle);

  drawBossWindupAndGuard(ctx, f, '#EF4444', 62);

  // Giant Tattered Crimson Dragon-Demon Wings behind Sovereign
  if (f.action !== 'ko') {
    const flap = Math.sin(time * 3.8) * 0.14;
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * 6, pose.hipY - 34);
      ctx.scale(dir, 1);
      ctx.rotate(-0.18 + flap);
      ctx.fillStyle = flash ? '#FFFFFF' : '#7F1D1D';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(44, -44);
      ctx.quadraticCurveTo(64, -10, 56, 22);
      ctx.lineTo(40, 10);
      ctx.lineTo(30, 22);
      ctx.lineTo(18, 10);
      ctx.lineTo(6, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Heavy Obsidian Greaves
  drawCapsuleLimb(ctx, -10, pose.hipY + 6, pose.backFootX - 6, -24 + pose.kneeBend * 0.4, pose.backFootX, 0, 14, 11, armorDark, outline);
  drawCapsuleLimb(ctx, 10, pose.hipY + 6, pose.frontFootX + 4, -25 + pose.kneeBend * 0.4, pose.frontFootX, 0, 14, 11, armorMid, outline);

  const sx = Math.sin(pose.bodyLean) * 38;
  const sy = pose.hipY - Math.cos(pose.bodyLean) * 38;
  const bx = sx + Math.cos(pose.backArmAngle) * 32;
  const by = sy + Math.sin(pose.backArmAngle) * 32;
  drawCapsuleLimb(ctx, sx - 6, sy + 4, (sx + bx) * 0.5 - 4, (sy + by) * 0.5 + 4, bx, by, 12, 10, armorDark, outline);

  ctx.save();
  ctx.translate(0, pose.hipY);
  ctx.rotate(pose.bodyLean);

  // Spiked Obsidian Overlord Torso with Crimson Molten Chest Core
  ctx.fillStyle = armorDark;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-15, 8);
  ctx.lineTo(-24, -40);
  ctx.lineTo(24, -40);
  ctx.lineTo(15, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Giant Spiked Shoulder Pauldrons
  ctx.fillStyle = armorMid;
  ctx.beginPath();
  ctx.moveTo(-22, -38);
  ctx.lineTo(-34, -56);
  ctx.lineTo(-10, -44);
  ctx.moveTo(22, -38);
  ctx.lineTo(34, -56);
  ctx.lineTo(10, -44);
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    ctx.strokeStyle = crimson;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = crimson;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(-10, -28);
    ctx.lineTo(0, -18);
    ctx.lineTo(10, -28);
    ctx.moveTo(0, -34);
    ctx.lineTo(0, -6);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // Towering Multi-Horned Demon Crown Helm
  const hy = -54;
  ctx.fillStyle = armorDark;
  ctx.beginPath();
  ctx.arc(2, hy, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = armorMid;
  ctx.beginPath();
  ctx.moveTo(-10, hy - 8);
  ctx.lineTo(-18, hy - 30);
  ctx.lineTo(-5, hy - 15);
  ctx.lineTo(2, hy - 34);
  ctx.lineTo(9, hy - 15);
  ctx.lineTo(20, hy - 28);
  ctx.lineTo(12, hy - 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    ctx.fillStyle = magmaGlow;
    ctx.shadowColor = crimson;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.ellipse(8, hy - 2, 4.2, 2, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();

  // Front Arm + Jagged Crimson-Veined Obsidian Greatsword
  const fx = sx + Math.cos(pose.frontArmAngle) * 34;
  const fy = sy + Math.sin(pose.frontArmAngle) * 34;
  drawCapsuleLimb(ctx, sx + 4, sy + 4, (sx + fx) * 0.5 + 4, (sy + fy) * 0.5 + 4, fx, fy, 12, 10, armorMid, outline);

  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(pose.weaponAngle);
  ctx.fillStyle = armorDark;
  ctx.strokeStyle = crimson;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(4, -5);
  ctx.lineTo(64, -7);
  ctx.lineTo(74, 0);
  ctx.lineTo(64, 7);
  ctx.lineTo(4, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

// Bespoke Humanoid / Armored / Samurai / Mage Bosses (Floors 15, 25, 30, 45, 50, 55, 60, 65, 75, 80, 85, 90, 95)
function drawStyledBossHumanoid(ctx: CanvasRenderingContext2D, f: FighterEntity, time: number) {
  const style: 'martial' | 'heavy' | 'caster' | 'agile' =
    f.archetype === 'boss_executioner' || f.archetype === 'boss_gatekeeper' || f.archetype === 'boss_eclipse'
      ? 'heavy'
      : f.archetype === 'boss_lich' || f.archetype === 'boss_necromancer'
        ? 'caster'
        : f.archetype === 'boss_cinder' || f.archetype === 'boss_duskblade'
          ? 'agile'
          : 'martial';

  const pose = computeBossPose(f, time, style);
  const flash = f.hitFlash > 0;
  const outline = f.windupGlow ? '#FBBF24' : '#0B0D12';

  // Per-boss palette & visual config
  const cfgMap: Record<
    string,
    {
      armor: string;
      trim: string;
      accent: string;
      cape?: string;
      skin?: string;
    }
  > = {
    boss_duskblade: { armor: '#1E1B2E', trim: '#A855F7', accent: '#C084FC', cape: '#3B0764' },
    boss_tempest: { armor: '#1E293B', trim: '#38BDF8', accent: '#38BDF8', cape: '#0F172A' },
    boss_lich: { armor: '#1E293B', trim: '#CA8A04', accent: '#22D3EE', cape: '#0F172A', skin: '#E5E7EB' },
    boss_cinder: { armor: '#18181B', trim: '#DC2626', accent: '#FB923C', cape: '#991B1B' },
    boss_gatekeeper: { armor: '#1C1917', trim: '#F97316', accent: '#FBBF24' },
    boss_ronin: { armor: '#1E293B', trim: '#60A5FA', accent: '#E2E8F0', cape: '#0F172A' },
    boss_executioner: { armor: '#44403C', trim: '#78716C', accent: '#F59E0B', skin: '#C89B7B' },
    boss_reaper: { armor: '#18181B', trim: '#DC2626', accent: '#EF4444', cape: '#450A0A', skin: '#E5E7EB' },
    boss_vortex: { armor: '#475569', trim: '#CBD5E1', accent: '#93C5FD', cape: '#1E293B' },
    boss_necromancer: { armor: '#2E1065', trim: '#9333EA', accent: '#C084FC', cape: '#1E1B4B' },
    boss_voidreaver: { armor: '#111827', trim: '#A855F7', accent: '#C084FC', cape: '#3B0764' },
    boss_eclipse: { armor: '#111827', trim: '#FBBF24', accent: '#F59E0B', cape: '#1E293B' },
    boss_celestial: { armor: '#F1F5F9', trim: '#FACC15', accent: '#FDE047', cape: '#FEF08A' },
  };

  const cfg = cfgMap[f.archetype ?? 'boss_duskblade'] ?? cfgMap.boss_duskblade;
  const armorCol = flash ? '#FFFFFF' : cfg.armor;
  const trimCol = flash ? '#FFFFFF' : cfg.trim;
  const accentCol = flash ? '#FFFFFF' : cfg.accent;

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing * f.scale, f.scale);
  if (pose.koFallAngle !== 0) ctx.rotate(pose.koFallAngle);

  drawBossWindupAndGuard(ctx, f, cfg.accent, 54);

  // Special back-ground aura/wings/vortex/moon/eclipse BEFORE body
  if (f.action !== 'ko' && !flash) {
    if (f.archetype === 'boss_celestial') {
      // Huge Radiant Angel Wings!
      const flap = Math.sin(time * 4.2) * 0.14;
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.translate(dir * 6, pose.hipY - 34);
        ctx.scale(dir, 1);
        ctx.rotate(-0.15 + flap);
        const wGrad = ctx.createLinearGradient(0, 0, 56, -24);
        wGrad.addColorStop(0, '#FEF08A');
        wGrad.addColorStop(0.5, '#FFFFFF');
        wGrad.addColorStop(1, 'rgba(250, 204, 21, 0.45)');
        ctx.fillStyle = wGrad;
        ctx.strokeStyle = '#CA8A04';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(32, -46, 58, -32);
        ctx.quadraticCurveTo(46, -8, 42, 10);
        ctx.quadraticCurveTo(26, 2, 16, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else if (f.archetype === 'boss_eclipse') {
      // Blazing Dark Solar Eclipse Halo behind helm!
      ctx.save();
      ctx.translate(2, pose.hipY - 54);
      ctx.fillStyle = '#090A0F';
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#F59E0B';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (f.archetype === 'boss_vortex') {
      // Swirling Wind Vortex Rings behind shoulders
      ctx.save();
      ctx.translate(0, pose.hipY - 26);
      ctx.rotate(time * 2.5);
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
      ctx.lineWidth = 3;
      for (let r = 0; r < 2; r++) {
        ctx.beginPath();
        ctx.arc(0, 0, 34 + r * 11, r * 1.4, r * 1.4 + Math.PI * 1.3);
        ctx.stroke();
      }
      ctx.restore();
    } else if (f.archetype === 'boss_ronin') {
      // Pale Full Moon halo behind Ronin
      ctx.save();
      ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
      ctx.beginPath();
      ctx.arc(-4, pose.hipY - 50, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (f.archetype === 'boss_voidreaver') {
      // Floating Violet Crystal Shards orbiting shoulders
      ctx.save();
      ctx.fillStyle = '#A855F7';
      ctx.strokeStyle = '#E9D5FF';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) {
        const sy = pose.hipY - 46 + i * 16 + Math.sin(time * 4 + i) * 4;
        const sx = -32 + (i % 2) * 64;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 8);
        ctx.lineTo(sx + 5, sy);
        ctx.lineTo(sx, sy + 8);
        ctx.lineTo(sx - 5, sy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    } else if (f.archetype === 'boss_necromancer') {
      // Miniature Floating Purple Skull Spirits beside robes
      ctx.save();
      for (const dir of [-1, 1]) {
        const mx = dir * 32;
        const my = pose.hipY - 12 + Math.sin(time * 5 + dir) * 5;
        ctx.fillStyle = '#4C1D95';
        ctx.strokeStyle = '#C084FC';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(mx, my, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#E9D5FF';
        ctx.fillRect(mx - 3, my - 1, 2, 2);
        ctx.fillRect(mx + 1, my - 1, 2, 2);
      }
      ctx.restore();
    } else if (f.archetype === 'boss_tempest') {
      // Crackling Blue Lightning Bolts around shoulders
      ctx.save();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 10;
      const j = Math.sin(time * 18) * 4;
      ctx.beginPath();
      ctx.moveTo(-26, pose.hipY - 52);
      ctx.lineTo(-16 + j, pose.hipY - 38);
      ctx.lineTo(-24, pose.hipY - 24);
      ctx.moveTo(26, pose.hipY - 50);
      ctx.lineTo(18 - j, pose.hipY - 36);
      ctx.lineTo(25, pose.hipY - 20);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Flowing Cape / Robe Tails
  if (cfg.cape && f.action !== 'ko') {
    ctx.save();
    ctx.fillStyle = flash ? '#FFFFFF' : cfg.cape;
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.3;
    const wave = Math.sin(time * 6) * 4;
    ctx.beginPath();
    ctx.moveTo(-6, pose.hipY - 32);
    ctx.quadraticCurveTo(-28, pose.hipY - 4 + wave, -36, pose.hipY + 38);
    ctx.lineTo(-10, pose.hipY + 34);
    ctx.lineTo(4, pose.hipY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Legs
  drawCapsuleLimb(ctx, -5, pose.hipY + 6, pose.backFootX - 4, -22 + pose.kneeBend * 0.4, pose.backFootX, 0, 10, 8, armorCol, outline);
  drawCapsuleLimb(ctx, 5, pose.hipY + 6, pose.frontFootX + 2, -23 + pose.kneeBend * 0.4, pose.frontFootX, 0, 10, 8, armorCol, outline);

  const sx = Math.sin(pose.bodyLean) * 34;
  const sy = pose.hipY - Math.cos(pose.bodyLean) * 34;

  // Back Arm
  const bx = sx + Math.cos(pose.backArmAngle) * 26;
  const by = sy + Math.sin(pose.backArmAngle) * 26;
  const armCol = cfg.skin && f.archetype === 'boss_executioner' && !flash ? cfg.skin : armorCol;
  drawCapsuleLimb(ctx, sx - 4, sy + 4, (sx + bx) * 0.5 - 4, (sy + by) * 0.5 + 4, bx, by, 8.5, 7, armCol, outline);

  // Off-hand special items (Lich soul orb / Necromancer orb / Cinder second dagger / Vortex storm dagger / Celestial kite shield)
  if (!flash) {
    if (f.archetype === 'boss_lich' || f.archetype === 'boss_necromancer') {
      ctx.save();
      ctx.fillStyle = accentCol;
      ctx.shadowColor = accentCol;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(bx, by, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (f.archetype === 'boss_cinder' || f.archetype === 'boss_vortex') {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(pose.backArmAngle);
      ctx.fillStyle = accentCol;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -2.5);
      ctx.lineTo(26, 0);
      ctx.lineTo(0, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (f.archetype === 'boss_celestial') {
      // Gold-rimmed Radiant Kite Shield
      ctx.save();
      ctx.translate(bx + 6, by);
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-10, -14);
      ctx.lineTo(10, -14);
      ctx.lineTo(10, 4);
      ctx.lineTo(0, 18);
      ctx.lineTo(-10, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Torso & Head
  ctx.save();
  ctx.translate(0, pose.hipY);
  ctx.rotate(pose.bodyLean);

  ctx.fillStyle = f.archetype === 'boss_executioner' && !flash ? (cfg.skin ?? armorCol) : armorCol;
  ctx.strokeStyle = trimCol;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-12, 10);
  ctx.lineTo(-15, -36);
  ctx.lineTo(15, -36);
  ctx.lineTo(11, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Boss-specific torso accents (leather harness / magma veins / armor plates)
  if (!flash) {
    if (f.archetype === 'boss_gatekeeper') {
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-8, -28);
      ctx.lineTo(0, -18);
      ctx.lineTo(8, -28);
      ctx.moveTo(0, -18);
      ctx.lineTo(0, -2);
      ctx.stroke();
    } else if (f.archetype === 'boss_executioner') {
      ctx.strokeStyle = '#292524';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-14, -32);
      ctx.lineTo(12, 2);
      ctx.moveTo(14, -32);
      ctx.lineTo(-12, 2);
      ctx.stroke();
    } else if (f.archetype === 'boss_lich') {
      // Exposed ribcage lines
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 2;
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        ctx.moveTo(-7, -26 + r * 6);
        ctx.lineTo(7, -26 + r * 6);
        ctx.stroke();
      }
    }
  }

  // Spiked Shoulder Pauldrons for armored knights
  if (
    f.archetype === 'boss_vortex' ||
    f.archetype === 'boss_voidreaver' ||
    f.archetype === 'boss_eclipse' ||
    f.archetype === 'boss_celestial' ||
    f.archetype === 'boss_gatekeeper' ||
    f.archetype === 'boss_reaper'
  ) {
    ctx.fillStyle = armorCol;
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-16, -32);
    ctx.lineTo(-27, -45);
    ctx.lineTo(-9, -37);
    ctx.moveTo(16, -32);
    ctx.lineTo(27, -45);
    ctx.lineTo(9, -37);
    ctx.fill();
    ctx.stroke();
  }

  // Head & Headgear per Boss
  const hy = -50;
  ctx.fillStyle = cfg.skin && !flash ? cfg.skin : armorCol;
  ctx.strokeStyle = trimCol;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(2, hy, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (f.archetype === 'boss_ronin') {
    // Wide Conical Woven Bamboo Straw Hat (Kasa)!
    ctx.fillStyle = flash ? '#FFFFFF' : '#B48A5A';
    ctx.strokeStyle = flash ? '#FFFFFF' : '#573B1E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-26, hy - 4);
    ctx.lineTo(2, hy - 22);
    ctx.lineTo(30, hy - 4);
    ctx.quadraticCurveTo(2, hy - 9, -26, hy - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (f.archetype === 'boss_tempest') {
    // Wild Spiky Windswept White Hair!
    ctx.fillStyle = flash ? '#FFFFFF' : '#F8FAFC';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-8, hy - 8);
    ctx.lineTo(-20, hy - 18);
    ctx.lineTo(-10, hy - 18);
    ctx.lineTo(-14, hy - 27);
    ctx.lineTo(-2, hy - 20);
    ctx.lineTo(4, hy - 27);
    ctx.lineTo(8, hy - 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (
    f.archetype === 'boss_duskblade' ||
    f.archetype === 'boss_cinder' ||
    f.archetype === 'boss_executioner' ||
    f.archetype === 'boss_reaper' ||
    f.archetype === 'boss_necromancer'
  ) {
    // Pointed Hood!
    ctx.fillStyle = f.archetype === 'boss_cinder' && !flash ? '#991B1B' : armorCol;
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-12, hy + 6);
    ctx.quadraticCurveTo(-16, hy - 14, -4, hy - 18);
    ctx.quadraticCurveTo(10, hy - 16, 15, hy - 4);
    ctx.lineTo(6, hy - 6);
    ctx.quadraticCurveTo(-5, hy - 6, -6, hy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (
    f.archetype === 'boss_lich' ||
    f.archetype === 'boss_voidreaver' ||
    f.archetype === 'boss_eclipse' ||
    f.archetype === 'boss_vortex' ||
    f.archetype === 'boss_gatekeeper' ||
    f.archetype === 'boss_celestial'
  ) {
    // Crown / Horned Helm Spikes!
    ctx.fillStyle = trimCol;
    ctx.beginPath();
    ctx.moveTo(-9, hy - 10);
    ctx.lineTo(-13, hy - 25);
    ctx.lineTo(-3, hy - 14);
    ctx.lineTo(2, hy - 26);
    ctx.lineTo(7, hy - 14);
    ctx.lineTo(16, hy - 24);
    ctx.lineTo(11, hy - 10);
    ctx.closePath();
    ctx.fill();
  }

  // Glowing Eyes
  if (!flash) {
    ctx.fillStyle = f.windupGlow ? '#FBBF24' : accentCol;
    ctx.shadowColor = accentCol;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.ellipse(8, hy - 2, 3.8, 1.8, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  ctx.restore(); // end torso/head

  // Front Arm + Signature Weapon!
  const fx = sx + Math.cos(pose.frontArmAngle) * 28;
  const fy = sy + Math.sin(pose.frontArmAngle) * 28;
  drawCapsuleLimb(ctx, sx + 3, sy + 4, (sx + fx) * 0.5 + 3, (sy + fy) * 0.5 + 4, fx, fy, 8.5, 7, armCol, outline);

  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(pose.weaponAngle);

  if (f.archetype === 'boss_executioner') {
    // Massive Notched Crescent Executioner Greataxe
    ctx.fillStyle = '#57534E';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.6;
    ctx.fillRect(-10, -2.5, 62, 5);
    ctx.strokeRect(-10, -2.5, 62, 5);
    ctx.fillStyle = flash ? '#FFFFFF' : '#78716C';
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, 0);
    ctx.quadraticCurveTo(56, -24, 62, -4);
    ctx.quadraticCurveTo(64, 16, 46, 26);
    ctx.quadraticCurveTo(44, 10, 36, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (f.archetype === 'boss_reaper') {
    // Huge Curved Crimson-Edged War Scythe
    ctx.fillStyle = '#27272A';
    ctx.fillRect(-14, -2.2, 68, 4.4);
    ctx.fillStyle = flash ? '#FFFFFF' : '#18181B';
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(46, 0);
    ctx.quadraticCurveTo(66, -22, 42, -38);
    ctx.quadraticCurveTo(54, -18, 40, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (f.archetype === 'boss_gatekeeper') {
    // Blazing Magma War-Mace / Torch Staff
    ctx.fillStyle = '#292524';
    ctx.fillRect(-10, -2.5, 52, 5);
    ctx.fillStyle = flash ? '#FFFFFF' : '#F97316';
    ctx.shadowColor = '#FBBF24';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(46, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  } else if (f.archetype === 'boss_eclipse' || f.archetype === 'boss_celestial') {
    // Golden Paladin Halberd / Radiant Spear
    ctx.fillStyle = '#475569';
    ctx.fillRect(-14, -2.2, 62, 4.4);
    ctx.fillStyle = trimCol;
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(46, -6);
    ctx.lineTo(74, 0);
    ctx.lineTo(46, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (f.archetype === 'boss_cinder') {
    // Fiery Ember Dagger
    ctx.fillStyle = trimCol;
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -3.5);
    ctx.lineTo(36, 0);
    ctx.lineTo(0, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (f.archetype === 'boss_necromancer' || f.archetype === 'boss_lich') {
    // Arcane Casting Staff / Wand Burst
    ctx.fillStyle = armorCol;
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.6;
    ctx.fillRect(-10, -2.2, 50, 4.4);
    ctx.fillStyle = accentCol;
    ctx.shadowColor = accentCol;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(44, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  } else {
    // Duskblade Rapier / Tempest Greatsword / Ronin Katana / Vortex Sword / Voidreaver Blade
    const len = f.archetype === 'boss_tempest' || f.archetype === 'boss_voidreaver' ? 68 : 58;
    ctx.fillStyle = armorCol;
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -3.5);
    ctx.lineTo(len - 8, -4);
    ctx.lineTo(len, 0);
    ctx.lineTo(len - 8, 4);
    ctx.lineTo(0, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}
