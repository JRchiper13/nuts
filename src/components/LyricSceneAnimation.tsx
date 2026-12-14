import { useEffect, useRef } from 'react';
import { LyricSceneId } from '../types/music';

interface LyricSceneAnimationProps {
  scene: LyricSceneId;
  sceneLabel: string;
  activeLyricText: string;
  isPlaying: boolean;
  getAnalyser: () => AnalyserNode | null;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  kind: 'smoke' | 'spark' | 'petal' | 'frost';
}

interface AudioMetrics {
  bass: number;
  mids: number;
  highs: number;
  energy: number;
  bins: Uint8Array;
}

function drawManColored(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  options: {
    facing: 1 | -1;
    headTilt?: number;
    armPose?: 'relaxed' | 'reach' | 'around' | 'smoke' | 'seated';
    isSeated?: boolean;
    stride?: number;
    breeze?: number;
    blink?: boolean;
    smile?: boolean;
    warmLight?: string;
    eyeShimmer?: number;
    bodyLean?: number;
    gesture?: number;
    breath?: number;
  }
) {
  const {
    facing,
    headTilt = 0,
    armPose = 'relaxed',
    isSeated = false,
    stride = 0,
    breeze = 0,
    blink = false,
    smile = false,
    warmLight = 'rgba(255, 200, 140, 0.55)',
    eyeShimmer = 0,
    bodyLean = 0,
    gesture = 0,
    breath = 0,
  } = options;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);

  // Soft ground shadow if standing
  if (!isSeated && armPose !== 'seated') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 74, 18, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Legs & sneakers
  if (!isSeated && armPose !== 'seated') {
    const legSwing = Math.sin(stride) * 11;
    // Back leg
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.moveTo(-7, 2);
    ctx.lineTo(-10 - legSwing * 0.72, 68);
    ctx.lineTo(-2 - legSwing * 0.72, 68);
    ctx.lineTo(1, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.roundRect(-11 - legSwing * 0.72, 67, 13, 6.5, 3);
    ctx.fill();

    // Front leg
    ctx.fillStyle = '#2A3954';
    ctx.beginPath();
    ctx.moveTo(-1, 2);
    ctx.lineTo(2 + legSwing * 0.72, 68);
    ctx.lineTo(11 + legSwing * 0.72, 68);
    ctx.lineTo(9, 2);
    ctx.closePath();
    ctx.fill();
    // Subtle knee crease & denim highlight
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(8, 10);
    ctx.lineTo(9 + legSwing * 0.5, 58);
    ctx.stroke();

    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(1 + legSwing * 0.72, 67, 14.5, 6.5, 3);
    ctx.fill();
  } else {
    // Seated legs with folded knee shadow
    ctx.fillStyle = '#24324A';
    ctx.beginPath();
    ctx.roundRect(-9, -4, 31, 12.5, 5);
    ctx.fill();
    ctx.fillStyle = '#2C3D59';
    ctx.beginPath();
    ctx.roundRect(14, 2, 10, 22, 4);
    ctx.fill();
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.roundRect(14, 22, 15, 6, 3);
    ctx.fill();
  }

  // Upper body breathing & expressive lean
  ctx.save();
  ctx.rotate(bodyLean);
  ctx.translate(0, -breath * 1.4);

  // Torso: Wine jacket with collar & subtle fold shading
  ctx.fillStyle = '#5C1E33';
  ctx.beginPath();
  ctx.moveTo(-14, 4);
  ctx.quadraticCurveTo(-18, -28, -14, -56);
  ctx.quadraticCurveTo(-4, -64, 8, -62);
  ctx.quadraticCurveTo(17, -54, 15, -24);
  ctx.quadraticCurveTo(15, -4, 11, 6);
  ctx.closePath();
  ctx.fill();

  // Jacket front lapel
  ctx.fillStyle = '#732941';
  ctx.beginPath();
  ctx.moveTo(-2, -62);
  ctx.quadraticCurveTo(10, -56, 13, -24);
  ctx.lineTo(11, 5);
  ctx.lineTo(2, 5);
  ctx.quadraticCurveTo(3, -34, -2, -62);
  ctx.closePath();
  ctx.fill();

  // Inner cream shirt & subtle chain
  ctx.fillStyle = '#F1E6D8';
  ctx.beginPath();
  ctx.moveTo(2, -61);
  ctx.lineTo(9, -60);
  ctx.lineTo(6, -34);
  ctx.closePath();
  ctx.fill();

  // Jacket rim light
  ctx.strokeStyle = warmLight;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(7, -60);
  ctx.quadraticCurveTo(16, -50, 15, -22);
  ctx.stroke();

  // Arm with expressive gesture
  const armSwing = Math.sin(stride) * 7.5 + gesture * 3.5;
  const reachLift = gesture * 5;
  const smokeLift = gesture * 5.5;
  ctx.fillStyle = '#7E3149';
  ctx.beginPath();
  if (armPose === 'reach') {
    ctx.moveTo(5, -53);
    ctx.quadraticCurveTo(22, -45 - reachLift * 0.5, 35, -34 - reachLift);
    ctx.lineTo(31, -28 - reachLift);
    ctx.quadraticCurveTo(16, -37 - reachLift * 0.4, 2, -43);
  } else if (armPose === 'around') {
    ctx.moveTo(3, -53);
    ctx.quadraticCurveTo(22, -48 - gesture * 2.5, 32 + gesture * 1.5, -34 - gesture * 3);
    ctx.lineTo(27 + gesture * 1.5, -27 - gesture * 3);
    ctx.quadraticCurveTo(16, -39, 1, -42);
  } else if (armPose === 'smoke') {
    ctx.moveTo(5, -51);
    ctx.quadraticCurveTo(22, -45 - smokeLift * 0.3, 19 - smokeLift * 0.35, -67 - smokeLift);
    ctx.lineTo(13 - smokeLift * 0.35, -69 - smokeLift);
    ctx.quadraticCurveTo(14, -50, 2, -43);
  } else if (armPose === 'seated') {
    ctx.moveTo(4, -51);
    ctx.quadraticCurveTo(18 + gesture * 2, -32, 18 + gesture * 3, -12 - Math.abs(gesture) * 2);
    ctx.lineTo(11 + gesture * 3, -12 - Math.abs(gesture) * 2);
    ctx.quadraticCurveTo(11, -30, 1, -42);
  } else {
    ctx.moveTo(4, -51);
    ctx.quadraticCurveTo(17 + armSwing, -30, 14 + armSwing, -4);
    ctx.lineTo(7 + armSwing, -4);
    ctx.quadraticCurveTo(10 + armSwing, -28, 1, -42);
  }
  ctx.closePath();
  ctx.fill();

  // Hand
  ctx.fillStyle = '#E8B89A';
  if (armPose === 'reach') {
    ctx.beginPath();
    ctx.arc(34, -31 - reachLift, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (armPose === 'smoke') {
    ctx.beginPath();
    ctx.arc(16 - smokeLift * 0.35, -68 - smokeLift, 3.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (armPose === 'relaxed') {
    ctx.beginPath();
    ctx.arc(10.5 + armSwing, -3.5, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head & Neck
  ctx.save();
  ctx.translate(1, -66);
  ctx.rotate(headTilt);

  ctx.fillStyle = '#D9A486';
  ctx.fillRect(-5, -8, 10, 12);

  // Head shape
  ctx.fillStyle = '#E8B89A';
  ctx.beginPath();
  ctx.moveTo(-9, -6);
  ctx.quadraticCurveTo(-13, -18, -7, -27);
  ctx.quadraticCurveTo(2, -33, 11, -26);
  ctx.quadraticCurveTo(15, -20, 14, -15);
  ctx.lineTo(16, -12);
  ctx.lineTo(13, -9);
  ctx.quadraticCurveTo(12, -3, 5, -3);
  ctx.closePath();
  ctx.fill();

  // Ear
  ctx.fillStyle = '#DFAA8B';
  ctx.beginPath();
  ctx.ellipse(-6.5, -13, 2.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Blush
  ctx.fillStyle = 'rgba(235, 110, 110, 0.25)';
  ctx.beginPath();
  ctx.ellipse(6, -11, 4, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye with optional romantic shimmer
  ctx.strokeStyle = '#1E1B2E';
  ctx.fillStyle = '#1E1B2E';
  ctx.lineWidth = 1.6;
  if (blink) {
    ctx.beginPath();
    ctx.moveTo(5, -17);
    ctx.lineTo(10, -17);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(7.5, -17, 1.9, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(8.3, -17.9, 0.8 + eyeShimmer * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrow
  ctx.strokeStyle = '#2D243B';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(4.5, -21.5);
  ctx.quadraticCurveTo(8, -22.6, 11, -21);
  ctx.stroke();

  if (smile) {
    ctx.strokeStyle = '#9C5C4E';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(9, -8.5);
    ctx.quadraticCurveTo(11.5, -7.1, 13, -9);
    ctx.stroke();
  }

  // Tousled dark hair with swaying front lock
  ctx.fillStyle = '#1D2033';
  ctx.beginPath();
  ctx.moveTo(-11, -18);
  ctx.quadraticCurveTo(-15 - breeze * 1.4, -31, -4, -35);
  ctx.quadraticCurveTo(5, -37, 14, -28);
  ctx.quadraticCurveTo(9 + breeze * 0.35, -23, 5, -21);
  ctx.quadraticCurveTo(0, -24, -4, -18);
  ctx.quadraticCurveTo(-6, -14, -8, -14);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = warmLight;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-3, -34);
  ctx.quadraticCurveTo(7, -35, 13, -27);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
  ctx.restore();
}

function drawWomanColored(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  options: {
    facing: 1 | -1;
    headTilt?: number;
    armPose?: 'relaxed' | 'reach' | 'embrace' | 'seated';
    isSeated?: boolean;
    stride?: number;
    breeze?: number;
    blink?: boolean;
    smile?: boolean;
    warmLight?: string;
    eyeShimmer?: number;
    bodyLean?: number;
    gesture?: number;
    breath?: number;
  }
) {
  const {
    facing,
    headTilt = 0,
    armPose = 'relaxed',
    isSeated = false,
    stride = 0,
    breeze = 0,
    blink = false,
    smile = false,
    warmLight = 'rgba(255, 205, 150, 0.58)',
    eyeShimmer = 0,
    bodyLean = 0,
    gesture = 0,
    breath = 0,
  } = options;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);

  if (!isSeated && armPose !== 'seated') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
    ctx.beginPath();
    ctx.ellipse(0, 74, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Legs & boots
  if (!isSeated && armPose !== 'seated') {
    const legSwing = Math.sin(stride + Math.PI) * 10;
    ctx.fillStyle = '#33293A';
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.lineTo(-8 - legSwing * 0.65, 68);
    ctx.lineTo(-1 - legSwing * 0.65, 68);
    ctx.lineTo(1, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1E1A24';
    ctx.beginPath();
    ctx.roundRect(-9 - legSwing * 0.65, 67, 11, 7, 3);
    ctx.fill();

    ctx.fillStyle = '#40344A';
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(2 + legSwing * 0.65, 68);
    ctx.lineTo(9 + legSwing * 0.65, 68);
    ctx.lineTo(7, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#25202D';
    ctx.beginPath();
    ctx.roundRect(1 + legSwing * 0.65, 67, 12, 7, 3);
    ctx.fill();
  } else {
    ctx.fillStyle = '#3B3045';
    ctx.beginPath();
    ctx.roundRect(-6, -3, 26, 11, 5);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(12, 3, 8, 21, 4);
    ctx.fill();
    ctx.fillStyle = '#25202D';
    ctx.beginPath();
    ctx.roundRect(12, 22, 13, 6, 3);
    ctx.fill();
  }

  // Upper body breathing & expressive lean
  ctx.save();
  ctx.rotate(bodyLean);
  ctx.translate(0, -breath * 1.4);

  // Flowing amber-terracotta coat & lapel
  ctx.fillStyle = '#C96F4B';
  ctx.beginPath();
  ctx.moveTo(-12, 16);
  ctx.quadraticCurveTo(-13, -18, -10, -52);
  ctx.quadraticCurveTo(-3, -59, 6, -57);
  ctx.quadraticCurveTo(13, -49, 11, -22);
  ctx.quadraticCurveTo(13, 0, 15 + breeze * 1.25, 18);
  ctx.closePath();
  ctx.fill();

  // Scarf / collar accent
  ctx.fillStyle = '#E8A5B0';
  ctx.beginPath();
  ctx.moveTo(1, -56);
  ctx.lineTo(7, -55);
  ctx.lineTo(6 + breeze * 0.25, -24);
  ctx.lineTo(-1 + breeze * 0.2, -24);
  ctx.closePath();
  ctx.fill();

  // Coat belt/hem shadow
  ctx.strokeStyle = 'rgba(120, 45, 25, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-11, -18);
  ctx.lineTo(10, -18);
  ctx.stroke();

  // Rim highlight on coat
  ctx.strokeStyle = warmLight;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(6, -55);
  ctx.quadraticCurveTo(13, -44, 12, -16);
  ctx.stroke();

  // Arm with expressive gesture
  const armSwing = Math.sin(stride + Math.PI) * 6.5 + gesture * 3.5;
  const reachLift = gesture * 5;
  ctx.fillStyle = '#D87E59';
  ctx.beginPath();
  if (armPose === 'reach') {
    ctx.moveTo(4, -49);
    ctx.quadraticCurveTo(18, -42 - reachLift * 0.5, 31, -33 - reachLift);
    ctx.lineTo(28, -28 - reachLift);
    ctx.quadraticCurveTo(15, -35 - reachLift * 0.4, 2, -41);
  } else if (armPose === 'embrace') {
    ctx.moveTo(3, -49);
    ctx.quadraticCurveTo(18, -53 - gesture * 2.5, 27 + gesture * 1.5, -61 - gesture * 2.5);
    ctx.lineTo(23 + gesture * 1.5, -54 - gesture * 2.5);
    ctx.quadraticCurveTo(14, -44, 1, -41);
  } else if (armPose === 'seated') {
    ctx.moveTo(3, -48);
    ctx.quadraticCurveTo(15 + gesture * 2, -30, 14 + gesture * 2.5, -12 - Math.abs(gesture) * 2);
    ctx.lineTo(8 + gesture * 2.5, -12 - Math.abs(gesture) * 2);
    ctx.quadraticCurveTo(9, -28, 1, -40);
  } else {
    ctx.moveTo(3, -48);
    ctx.quadraticCurveTo(13 + armSwing, -28, 11 + armSwing, -4);
    ctx.lineTo(5 + armSwing, -4);
    ctx.quadraticCurveTo(7 + armSwing, -26, 1, -40);
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#F2C5AB';
  if (armPose === 'reach') {
    ctx.beginPath();
    ctx.arc(30, -30 - reachLift, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (armPose === 'relaxed') {
    ctx.beginPath();
    ctx.arc(8 + armSwing, -3.5, 3.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head & Multi-layered flowing hair
  ctx.save();
  ctx.translate(1, -61);
  ctx.rotate(headTilt);

  // Back hair layer 1
  ctx.fillStyle = '#4A2220';
  ctx.beginPath();
  ctx.moveTo(-3, -28);
  ctx.quadraticCurveTo(-18, -20, -21 - breeze * 2.5, 4);
  ctx.quadraticCurveTo(-25 - breeze * 3.4, 24, -13 - breeze * 2, 34);
  ctx.quadraticCurveTo(-5, 16, -4, -6);
  ctx.closePath();
  ctx.fill();

  // Flowing secondary hair wisp
  ctx.fillStyle = '#5C2C27';
  ctx.beginPath();
  ctx.moveTo(-6, -24);
  ctx.quadraticCurveTo(-23 - breeze * 2.8, -10, -26 - breeze * 3.8, 14);
  ctx.quadraticCurveTo(-16 - breeze * 2.2, 6, -8, -10);
  ctx.closePath();
  ctx.fill();

  // Copper sheen on hair
  ctx.strokeStyle = 'rgba(229, 138, 92, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-9, -18);
  ctx.quadraticCurveTo(-18 - breeze * 1.8, 0, -14 - breeze * 2, 24);
  ctx.stroke();

  ctx.fillStyle = '#E2B398';
  ctx.fillRect(-4, -7, 8, 11);

  // Face
  ctx.fillStyle = '#F2C5AB';
  ctx.beginPath();
  ctx.moveTo(-7, -6);
  ctx.quadraticCurveTo(-11, -18, -5, -26);
  ctx.quadraticCurveTo(3, -31, 10, -24);
  ctx.quadraticCurveTo(13, -18, 12, -14);
  ctx.lineTo(14, -11);
  ctx.lineTo(11, -8);
  ctx.quadraticCurveTo(10, -3, 4, -3);
  ctx.closePath();
  ctx.fill();

  // Blush
  ctx.fillStyle = 'rgba(244, 114, 132, 0.30)';
  ctx.beginPath();
  ctx.ellipse(5.5, -11, 3.8, 2.1, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye & eyelash detail
  ctx.strokeStyle = '#2B181C';
  ctx.fillStyle = '#2B181C';
  ctx.lineWidth = 1.5;
  if (blink) {
    ctx.beginPath();
    ctx.moveTo(5, -16.5);
    ctx.lineTo(9.5, -16.5);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(7.2, -16.5, 1.9, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(7.9, -17.3, 0.8 + eyeShimmer * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  if (smile) {
    ctx.strokeStyle = '#B85D68';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(8.5, -8.5);
    ctx.quadraticCurveTo(10.8, -7.1, 12.2, -9);
    ctx.stroke();
  }

  // Bangs
  ctx.fillStyle = '#582926';
  ctx.beginPath();
  ctx.moveTo(-8, -22);
  ctx.quadraticCurveTo(-2, -33, 10, -25);
  ctx.quadraticCurveTo(4, -25, -2, -20);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
  ctx.restore();
  ctx.restore();
}

function drawDetailedCityEnvironment(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  t: number,
  audio: AudioMetrics,
  activeScene: LyricSceneId,
  playing: boolean
) {
  const { bass, mids, highs, energy, bins } = audio;
  const isDawn = activeScene === 'bus' || activeScene === 'orbit' || activeScene === 'outro';

  // 1. Twinkling stars in upper sky (fade out smoothly at sunrise)
  if (!isDawn || activeScene === 'bus') {
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 157 + 23) % 1000) / 1000 * w;
      const sy = ((i * 239 + 11) % 520) / 1000 * h;
      const alpha = (isDawn ? 0.25 : 0.65) * (0.4 + 0.6 * Math.sin(t * 1.4 + i));
      ctx.fillStyle = `rgba(241, 245, 249, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 4 === 0 ? 1.4 : 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hidden letter 'A' (2nd letter of FABIANA) camouflaged as a faint 5-star constellation in 'eyes'
    if (activeScene === 'eyes') {
      const cx = w * 0.8;
      const cy = h * 0.2;
      const pts: [number, number][] = [
        [cx - 7, cy + 8],
        [cx, cy - 8],
        [cx + 7, cy + 8],
        [cx - 4, cy + 1],
        [cx + 4, cy + 1],
      ];
      ctx.strokeStyle = 'rgba(196, 224, 255, 0.085)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.lineTo(pts[2][0], pts[2][1]);
      ctx.moveTo(pts[3][0], pts[3][1]);
      ctx.lineTo(pts[4][0], pts[4][1]);
      ctx.stroke();

      pts.forEach(([px, py], idx) => {
        const starAlpha = 0.42 + 0.28 * Math.sin(t * 1.6 + idx);
        ctx.fillStyle = `rgba(224, 242, 254, ${starAlpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, idx === 1 ? 1.45 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Gentle shooting star gliding peacefully across the night sky
    if (!isDawn && playing) {
      const cycle = (t * 0.22) % 1;
      if (cycle < 0.28) {
        const p = cycle / 0.28;
        const sx = w * (0.28 + p * 0.42);
        const sy = h * (0.09 + p * 0.14);
        const tailAlpha = Math.sin(p * Math.PI) * 0.72;
        const tailGrad = ctx.createLinearGradient(sx, sy, sx - 28, sy - 9);
        tailGrad.addColorStop(0, `rgba(254, 243, 199, ${tailAlpha.toFixed(2)})`);
        tailGrad.addColorStop(1, 'rgba(254, 243, 199, 0)');
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 28, sy - 9);
        ctx.stroke();
      }
    }
  }

  // 2. Drifting subtle clouds in upper sky
  for (let c = 0; c < 4; c++) {
    const cx = ((c * 145 + t * (3.5 + c * 1.2)) % (w + 180)) - 90;
    const cy = h * (0.14 + c * 0.08);
    const cw = 90 + c * 20;
    ctx.fillStyle = isDawn
      ? 'rgba(255, 200, 170, 0.10)'
      : activeScene === 'heart'
        ? 'rgba(244, 150, 175, 0.09)'
        : 'rgba(196, 181, 253, 0.08)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 28, cy + 5, cw * 0.55, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 28, cy + 6, cw * 0.5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Celestial Orb (Moon or Rising Sun)
  const sunX = isDawn ? w * 0.72 : w * 0.22;
  const sunY = activeScene === 'bus' ? h * 0.62 : isDawn ? h * 0.44 : h * 0.23;
  const sunR = isDawn ? 34 : 21;

  const halo = ctx.createRadialGradient(
    sunX,
    sunY,
    sunR * 0.2,
    sunX,
    sunY,
    sunR * (3.8 + energy * 1.0)
  );
  halo.addColorStop(0, isDawn ? 'rgba(254, 215, 130, 0.92)' : 'rgba(224, 242, 254, 0.72)');
  halo.addColorStop(0.42, isDawn ? 'rgba(249, 115, 22, 0.36)' : 'rgba(165, 180, 252, 0.26)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 4.0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isDawn ? '#FDE68A' : '#F8FAFC';
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 0.58, 0, Math.PI * 2);
  ctx.fill();

  // 4. Far Suspension Bridge with Towers, Catenary Cables & Distant Hills Silhouette
  if (activeScene !== 'bus') {
    ctx.fillStyle = 'rgba(18, 16, 38, 0.78)';
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.quadraticCurveTo(w * 0.25, groundY - 38, w * 0.55, groundY - 12);
    ctx.quadraticCurveTo(w * 0.8, groundY - 46, w, groundY - 16);
    ctx.lineTo(w, groundY);
    ctx.closePath();
    ctx.fill();

    // Bridge deck & suspension cables spanning between towers
    const leftTowerX = w * 0.16;
    const rightTowerX = w * 0.84;
    const towerH = 74;
    const deckY = groundY - 24;

    ctx.strokeStyle = 'rgba(38, 34, 68, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, deckY);
    ctx.lineTo(w, deckY);
    ctx.stroke();

    // Main sweeping suspension cables
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, deckY);
    ctx.quadraticCurveTo(leftTowerX * 0.5, deckY - 6, leftTowerX, groundY - towerH + 4);
    ctx.quadraticCurveTo(w * 0.5, deckY - 4, rightTowerX, groundY - towerH + 4);
    ctx.quadraticCurveTo(rightTowerX + (w - rightTowerX) * 0.5, deckY - 6, w, deckY);
    ctx.stroke();

    // Vertical suspender cables + faint bridge roadway lights
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 0.8;
    for (let sx = leftTowerX + 18; sx < rightTowerX; sx += 22) {
      const u = (sx - leftTowerX) / (rightTowerX - leftTowerX);
      const sagY =
        (1 - u) * (1 - u) * (groundY - towerH + 4) +
        2 * (1 - u) * u * (deckY - 4) +
        u * u * (groundY - towerH + 4);
      ctx.beginPath();
      ctx.moveTo(sx, sagY);
      ctx.lineTo(sx, deckY);
      ctx.stroke();

      ctx.fillStyle = 'rgba(253, 224, 148, 0.35)';
      ctx.fillRect(sx - 1, deckY - 2, 2, 1.5);
    }

    // Twin bridge steel towers with crossbars & slow aviation beacons
    [leftTowerX, rightTowerX].forEach((tx, idx) => {
      ctx.fillStyle = 'rgba(24, 22, 48, 0.9)';
      ctx.fillRect(tx - 3.5, groundY - towerH, 2.5, towerH);
      ctx.fillRect(tx + 1, groundY - towerH, 2.5, towerH);
      ctx.fillRect(tx - 4.5, groundY - towerH + 14, 9, 2.5);
      ctx.fillRect(tx - 4.5, groundY - towerH + 34, 9, 2.5);
      const beaconAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.4 + idx * 1.5));
      ctx.fillStyle = `rgba(248, 113, 113, ${beaconAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(tx, groundY - towerH - 2, 2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // 5. Distinct Architectural Buildings (each structure has its own silhouette, roof, facade & window style)
  if (activeScene !== 'orbit' && activeScene !== 'outro') {
    const buildings = [
      { wPct: 0.09, h: 48, style: 'brownstone', color: '#281C3A', accent: '#3D294D' },
      { wPct: 0.12, h: 86, style: 'glass', color: '#17203D', accent: '#25345C' },
      { wPct: 0.10, h: 98, style: 'artdeco', color: '#1E1A3B', accent: '#332C5E' },
      { wPct: 0.13, h: 64, style: 'watertower', color: '#241B38', accent: '#362752' },
      { wPct: 0.09, h: 44, style: 'gabled', color: '#291E3C', accent: '#422E54' },
      { wPct: 0.13, h: 56, style: 'warehouse', color: '#231932', accent: '#4A2C3E' },
      { wPct: 0.10, h: 68, style: 'dome', color: '#1B1C3A', accent: '#2E345E' },
      { wPct: 0.13, h: 78, style: 'penthouse', color: '#1F1B3E', accent: '#352D61' },
      { wPct: 0.11, h: 58, style: 'mansard', color: '#271D3D', accent: '#3D2D59' },
    ] as const;

    const scrollOffset = activeScene === 'bus' ? (t * 22) % w : 0;

    for (let pass = 0; pass < (activeScene === 'bus' ? 2 : 1); pass++) {
      let bx = pass * w - scrollOffset;
      for (let i = 0; i < buildings.length; i++) {
        const b = buildings[i];
        const bw = w * b.wPct;
        const bh = b.h;
        const topY = groundY - bh;

        // Main building mass
        ctx.fillStyle = b.color;
        ctx.fillRect(bx, topY, bw + 0.8, bh);

        // Subtle side shade for 3D depth
        ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
        ctx.fillRect(bx + bw - Math.max(4, bw * 0.16), topY, Math.max(4, bw * 0.16), bh);

        if (b.style === 'brownstone') {
          // Stepped cornice + exterior iron fire-escape balconies
          ctx.fillStyle = b.accent;
          ctx.fillRect(bx - 1, topY - 4, bw + 2, 4);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
          ctx.lineWidth = 1;
          for (let fy = topY + 14; fy < groundY - 12; fy += 14) {
            ctx.strokeRect(bx + 4, fy, bw * 0.48, 4);
            ctx.beginPath();
            ctx.moveTo(bx + 6, fy + 4);
            ctx.lineTo(bx + bw * 0.46, fy + 14);
            ctx.stroke();
          }
          // Arched windows
          for (let wy = topY + 9; wy < groundY - 10; wy += 13) {
            for (let wx = bx + bw * 0.56; wx < bx + bw - 6; wx += 9) {
              ctx.fillStyle = ((wx + wy) | 0) % 2 === 0 ? 'rgba(253, 224, 148, 0.52)' : 'rgba(251, 191, 120, 0.28)';
              ctx.fillRect(wx, wy, 4, 6);
              ctx.beginPath();
              ctx.arc(wx + 2, wy, 2, Math.PI, 0);
              ctx.fill();
            }
          }
        } else if (b.style === 'glass') {
          // Sleek diagonal glass reflection + horizontal curtain-wall light bands + rooftop helipad frame
          ctx.fillStyle = 'rgba(147, 197, 253, 0.08)';
          ctx.beginPath();
          ctx.moveTo(bx, topY + 12);
          ctx.lineTo(bx + bw, topY + 34);
          ctx.lineTo(bx + bw, topY + 46);
          ctx.lineTo(bx, topY + 24);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = b.accent;
          ctx.fillRect(bx + 2, topY - 5, bw - 4, 5);

          for (let wy = topY + 8; wy < groundY - 8; wy += 9) {
            ctx.fillStyle = ((wy + i) % 18 === 0)
              ? 'rgba(186, 230, 253, 0.34)'
              : 'rgba(253, 224, 148, 0.24)';
            ctx.fillRect(bx + 4, wy, bw - 8, 3);
          }
        } else if (b.style === 'artdeco') {
          // Tiered Art Deco setbacks + glowing spire
          const tier1W = bw * 0.72;
          const tier2W = bw * 0.44;
          ctx.fillStyle = b.accent;
          ctx.fillRect(bx + (bw - tier1W) * 0.5, topY - 10, tier1W, 10);
          ctx.fillStyle = b.color;
          ctx.fillRect(bx + (bw - tier2W) * 0.5, topY - 19, tier2W, 9);

          // Spire & aviation beacon
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(bx + bw * 0.5, topY - 19);
          ctx.lineTo(bx + bw * 0.5, topY - 34);
          ctx.stroke();
          ctx.fillStyle = `rgba(248, 113, 113, ${(0.45 + 0.5 * Math.sin(t * 1.6)).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(bx + bw * 0.5, topY - 35, 1.8, 0, Math.PI * 2);
          ctx.fill();

          // Vertical Art Deco illuminated strips
          for (let wx = bx + 5; wx < bx + bw - 6; wx += 7) {
            ctx.fillStyle = 'rgba(253, 224, 148, 0.36)';
            ctx.fillRect(wx, topY + 8, 2.5, bh - 16);
          }
        } else if (b.style === 'watertower') {
          // Stone belt course + rooftop wooden water tower on steel stilts
          ctx.fillStyle = b.accent;
          ctx.fillRect(bx, topY, bw + 0.8, 4);
          ctx.fillRect(bx, topY + bh * 0.45, bw + 0.8, 2.5);

          const wtX = bx + bw * 0.38;
          const wtW = 14;
          ctx.strokeStyle = '#3B2F54';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(wtX + 2, topY);
          ctx.lineTo(wtX + 3, topY - 8);
          ctx.moveTo(wtX + wtW - 2, topY);
          ctx.lineTo(wtX + wtW - 3, topY - 8);
          ctx.stroke();

          ctx.fillStyle = '#332449';
          ctx.fillRect(wtX, topY - 18, wtW, 10);
          ctx.beginPath();
          ctx.moveTo(wtX - 1.5, topY - 18);
          ctx.lineTo(wtX + wtW * 0.5, topY - 24);
          ctx.lineTo(wtX + wtW + 1.5, topY - 18);
          ctx.closePath();
          ctx.fill();

          for (let wy = topY + 9; wy < groundY - 8; wy += 10) {
            for (let wx = bx + 5; wx < bx + bw - 7; wx += 9) {
              const hash = Math.floor(wx * 0.3 + wy * 0.7);
              if (hash % 3 !== 0) {
                ctx.fillStyle = hash % 2 === 0 ? 'rgba(253, 224, 148, 0.52)' : 'rgba(251, 191, 120, 0.3)';
                ctx.fillRect(wx, wy, 4, 4.5);
              }
            }
          }
        } else if (b.style === 'gabled') {
          // Pitched gable roof + brick chimney silhouette
          ctx.fillStyle = b.accent;
          ctx.beginPath();
          ctx.moveTo(bx - 2, topY);
          ctx.lineTo(bx + bw * 0.5, topY - 15);
          ctx.lineTo(bx + bw + 2, topY);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#1B142C';
          ctx.fillRect(bx + bw * 0.72, topY - 13, 4.5, 9);

          // Warm loft windows
          for (let wy = topY + 8; wy < groundY - 8; wy += 11) {
            for (let wx = bx + 5; wx < bx + bw - 6; wx += 10) {
              ctx.fillStyle = 'rgba(253, 215, 130, 0.45)';
              ctx.fillRect(wx, wy, 5, 6);
            }
          }
        } else if (b.style === 'warehouse') {
          // Industrial loft with sawtooth/arched factory windows & warm glowing rooftop neon sign frame
          ctx.fillStyle = b.accent;
          ctx.fillRect(bx, topY, bw + 0.8, 3);
          const signW = bw * 0.56;
          const signX = bx + (bw - signW) * 0.5;
          ctx.strokeStyle = 'rgba(251, 146, 60, 0.65)';
          ctx.lineWidth = 1.4;
          ctx.strokeRect(signX, topY - 12, signW, 8);
          ctx.fillStyle = `rgba(251, 146, 60, ${(0.22 + mids * 0.25).toFixed(2)})`;
          ctx.fillRect(signX + 2, topY - 10, signW - 4, 4);

          for (let wy = topY + 9; wy < groundY - 8; wy += 13) {
            for (let wx = bx + 5; wx < bx + bw - 9; wx += 12) {
              ctx.fillStyle = 'rgba(253, 224, 148, 0.4)';
              ctx.fillRect(wx, wy, 6.5, 7);
            }
          }

          // Hidden letter 'B' (3rd letter of FABIANA) subtly weathered onto brick facade in 'sound'
          if (activeScene === 'sound' && pass === 0) {
            ctx.save();
            ctx.font = '600 11px "Outfit", sans-serif';
            ctx.fillStyle = 'rgba(10, 8, 18, 0.35)';
            ctx.fillText('B', bx + bw * 0.48, topY + 28);
            ctx.fillStyle = 'rgba(253, 215, 130, 0.085)';
            ctx.fillText('B', bx + bw * 0.48 - 0.5, topY + 27.5);
            ctx.restore();
          }
        } else if (b.style === 'dome') {
          // Classical frieze & copper-style dome observatory roof
          ctx.fillStyle = b.accent;
          ctx.fillRect(bx - 1, topY - 3, bw + 2, 3);
          ctx.fillStyle = '#2B4C5E';
          ctx.beginPath();
          ctx.arc(bx + bw * 0.5, topY - 3, bw * 0.34, Math.PI, 0);
          ctx.fill();
          ctx.fillRect(bx + bw * 0.5 - 1, topY - 3 - bw * 0.34 - 5, 2, 5);

          for (let wy = topY + 8; wy < groundY - 10; wy += 12) {
            for (let wx = bx + 6; wx < bx + bw - 7; wx += 10) {
              ctx.fillStyle = 'rgba(254, 240, 195, 0.44)';
              ctx.beginPath();
              ctx.roundRect(wx, wy, 4.5, 7, [2.5, 2.5, 0, 0]);
              ctx.fill();
            }
          }
        } else if (b.style === 'penthouse') {
          // Stepped penthouse terrace with warm lit balcony rail & glass room
          const pentW = bw * 0.62;
          ctx.fillStyle = b.accent;
          ctx.fillRect(bx + 4, topY - 12, pentW, 12);
          ctx.fillStyle = 'rgba(253, 224, 148, 0.55)';
          ctx.fillRect(bx + 7, topY - 9, pentW - 6, 5);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
          ctx.lineWidth = 1;
          ctx.strokeRect(bx + 2, topY - 5, bw - 4, 5);

          for (let wy = topY + 8; wy < groundY - 8; wy += 11) {
            ctx.fillStyle = 'rgba(251, 191, 120, 0.32)';
            ctx.fillRect(bx + 5, wy, bw - 10, 4);
            ctx.strokeStyle = 'rgba(15, 12, 28, 0.5)';
            ctx.strokeRect(bx + 4, wy + 3, bw - 8, 2);
          }
        } else {
          // Mansard roof with glowing dormer windows
          ctx.fillStyle = b.accent;
          ctx.beginPath();
          ctx.moveTo(bx - 1, topY);
          ctx.lineTo(bx + 6, topY - 11);
          ctx.lineTo(bx + bw - 6, topY - 11);
          ctx.lineTo(bx + bw + 1, topY);
          ctx.closePath();
          ctx.fill();

          // Dormer peaks
          [0.3, 0.7].forEach((dp) => {
            ctx.fillStyle = 'rgba(253, 224, 148, 0.62)';
            ctx.fillRect(bx + bw * dp - 2, topY - 8, 4, 5);
          });

          for (let wy = topY + 8; wy < groundY - 8; wy += 10) {
            for (let wx = bx + 5; wx < bx + bw - 6; wx += 9) {
              const hash = Math.floor(wx * 0.4 + wy * 0.6);
              if (hash % 2 === 0) {
                ctx.fillStyle = 'rgba(253, 224, 148, 0.42)';
                ctx.fillRect(wx, wy, 3.8, 5);
              }
            }
          }
        }

        bx += bw;
      }
    }
  } else {
    // Scenic river & glowing sunrise reflections + distant wooden boathouse pier for orbit/outro
    const riverGrad = ctx.createLinearGradient(0, groundY - 22, 0, groundY);
    riverGrad.addColorStop(0, '#2B224B');
    riverGrad.addColorStop(1, '#583152');
    ctx.fillStyle = riverGrad;
    ctx.fillRect(0, groundY - 20, w, 20);

    // Distant riverside boathouse & wooden dock silhouette
    const dockX = w * 0.24;
    ctx.fillStyle = '#241838';
    ctx.fillRect(dockX, groundY - 29, 22, 11);
    ctx.beginPath();
    ctx.moveTo(dockX - 3, groundY - 29);
    ctx.lineTo(dockX + 11, groundY - 37);
    ctx.lineTo(dockX + 25, groundY - 29);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(253, 224, 148, 0.72)';
    ctx.fillRect(dockX + 8, groundY - 25, 5, 4);
    ctx.fillStyle = '#1E1430';
    ctx.fillRect(dockX + 22, groundY - 20, 20, 2.5);

    // Peaceful sailboat gliding slowly across the sunrise river
    const boatX = ((w * 0.42 + t * 5.5) % (w + 60)) - 30;
    const boatY = groundY - 12 + Math.sin(t * 1.6) * 0.8;
    ctx.fillStyle = '#241838';
    ctx.beginPath();
    ctx.moveTo(boatX - 9, boatY);
    ctx.lineTo(boatX + 9, boatY);
    ctx.lineTo(boatX + 6, boatY + 4);
    ctx.lineTo(boatX - 6, boatY + 4);
    ctx.closePath();
    ctx.fill();
    // Sail
    ctx.fillStyle = 'rgba(254, 226, 179, 0.55)';
    ctx.beginPath();
    ctx.moveTo(boatX, boatY - 1);
    ctx.lineTo(boatX, boatY - 15);
    ctx.lineTo(boatX + 7, boatY - 2);
    ctx.closePath();
    ctx.fill();
    // Tiny warm lantern reflection on water
    ctx.fillStyle = 'rgba(253, 224, 148, 0.45)';
    ctx.fillRect(boatX - 2, boatY + 5, 4, 1.5);

    // Shimmering sun reflection ripples on the water
    for (let r = 0; r < 7; r++) {
      const rw = 26 - r * 2.5 + Math.sin(t * 1.4 + r) * 3;
      const ry = groundY - 17 + r * 2.5;
      ctx.fillStyle = `rgba(253, 224, 148, ${(0.55 - r * 0.06).toFixed(2)})`;
      ctx.fillRect(sunX - rw * 0.5, ry, rw, 1.5);
    }

    // Gliding birds in dawn sky (6 birds gracefully soaring)
    ctx.strokeStyle = 'rgba(42, 24, 52, 0.72)';
    ctx.lineWidth = 1.6;
    for (let b = 0; b < 6; b++) {
      const birdX = ((w * 0.45 + b * 22 + t * (7 + (b % 2) * 2)) % (w + 45)) - 22;
      const birdY = h * 0.19 + (b % 4) * 9 + Math.sin(t * 1.6 + b) * 2.6;
      const wingFlap = Math.sin(t * 2.7 + b) * 2.0;
      ctx.beginPath();
      ctx.moveTo(birdX - 5, birdY + wingFlap);
      ctx.quadraticCurveTo(birdX - 2, birdY - 3, birdX, birdY);
      ctx.quadraticCurveTo(birdX + 2, birdY - 3, birdX + 5, birdY + wingFlap);
      ctx.stroke();
    }
  }

  // 6. Detailed Streetlamps, Terrace Lanterns & Music-Reactive String Lights depending on scene
  if (activeScene === 'intro' || activeScene === 'eyes' || activeScene === 'heart' || activeScene === 'smoke') {
    // Cozy swaying string of café lights twinkling softly to audio frequency bins
    const sag = 18 + Math.sin(t * 1.1) * 2.5 + bass * 2.0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.12);
    ctx.quadraticCurveTo(w * 0.5, h * 0.12 + sag, w, h * 0.1);
    ctx.stroke();

    for (let l = 1; l <= 9; l++) {
      const u = l / 10;
      const lx = u * w;
      const ly =
        (1 - u) * (1 - u) * (h * 0.12) +
        2 * (1 - u) * u * (h * 0.12 + sag) +
        u * u * (h * 0.1);
      const binPulse = playing ? (bins[(l * 3) % 32] || 0) / 255 : 0;

      // Socket cap
      ctx.fillStyle = '#1E1B2E';
      ctx.fillRect(lx - 1.5, ly - 1, 3, 2.5);

      const glowR = 12 + binPulse * 9 + highs * 4;
      const glow = ctx.createRadialGradient(lx, ly + 3, 0.5, lx, ly + 3, glowR);
      glow.addColorStop(0, `rgba(253, 224, 148, ${(0.78 + binPulse * 0.22).toFixed(2)})`);
      glow.addColorStop(1, 'rgba(253, 224, 148, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly + 3, glowR + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.arc(lx, ly + 3, 1.9 + binPulse * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Detailed Terrace Pillar Lanterns on left & right parapet
    [w * 0.08, w * 0.92].forEach((px) => {
      const postBase = groundY;
      const postH = 54;
      // Iron post + base collar
      ctx.fillStyle = '#141324';
      ctx.fillRect(px - 4, postBase - 8, 8, 8);
      ctx.fillRect(px - 2, postBase - postH, 4, postH);
      // Lantern glass housing & cap
      ctx.fillStyle = '#1C1B2E';
      ctx.fillRect(px - 7, postBase - postH - 13, 14, 13);
      ctx.beginPath();
      ctx.moveTo(px - 9, postBase - postH - 13);
      ctx.lineTo(px, postBase - postH - 20);
      ctx.lineTo(px + 9, postBase - postH - 13);
      ctx.closePath();
      ctx.fill();

      // Warm lantern glass glow & filament pulsing with music mids/bass
      const lGlowR = 36 + bass * 14 + mids * 8;
      const lGlow = ctx.createRadialGradient(px, postBase - postH - 6, 1, px, postBase - postH - 6, lGlowR);
      lGlow.addColorStop(0, `rgba(254, 215, 130, ${(0.82 + mids * 0.18).toFixed(2)})`);
      lGlow.addColorStop(0.45, `rgba(245, 158, 11, ${(0.22 + bass * 0.15).toFixed(2)})`);
      lGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = lGlow;
      ctx.beginPath();
      ctx.arc(px, postBase - postH - 6, lGlowR + 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(254, 243, 199, 0.92)';
      ctx.fillRect(px - 4, postBase - postH - 11, 8, 9);
    });
  } else if (activeScene === 'sound' || activeScene === 'bus') {
    // Detailed classic cast-iron streetlamps with tapered base, gooseneck arm, lantern & volumetric cone
    for (let i = 0; i < 4; i++) {
      const offset = ((t * (playing ? 46 : 10) + i * (w * 0.34)) % (w + 90)) - 45;
      const lx = w - offset;
      const postTop = groundY - 82;

      if (activeScene === 'sound') {
        // Tapered lamp post base & pole
        ctx.fillStyle = '#181A2E';
        ctx.beginPath();
        ctx.moveTo(lx - 5, groundY);
        ctx.lineTo(lx - 3, groundY - 18);
        ctx.lineTo(lx + 3, groundY - 18);
        ctx.lineTo(lx + 5, groundY);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#181A2E';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(lx, groundY);
        ctx.lineTo(lx, postTop);
        ctx.quadraticCurveTo(lx, postTop - 10, lx - 13, postTop - 10);
        ctx.stroke();

        // Lamp hood & glass housing
        ctx.fillStyle = '#181A2E';
        ctx.beginPath();
        ctx.moveTo(lx - 20, postTop - 8);
        ctx.lineTo(lx - 13, postTop - 13);
        ctx.lineTo(lx - 6, postTop - 8);
        ctx.closePath();
        ctx.fill();
      }

      const lampX = activeScene === 'sound' ? lx - 13 : lx;
      const lampY = activeScene === 'sound' ? postTop - 5 : groundY - 30;

      // Soft downward light cone on street pulsing subtly to music mids
      if (activeScene === 'sound') {
        const cone = ctx.createLinearGradient(lampX, lampY, lampX, groundY + 18);
        cone.addColorStop(0, `rgba(254, 215, 130, ${(0.20 + mids * 0.14).toFixed(2)})`);
        cone.addColorStop(1, 'rgba(254, 215, 130, 0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(lampX - 4, lampY);
        ctx.lineTo(lampX - 32 - bass * 5, groundY + 18);
        ctx.lineTo(lampX + 32 + bass * 5, groundY + 18);
        ctx.lineTo(lampX + 4, lampY);
        ctx.closePath();
        ctx.fill();
      }

      const bulbR = 26 + bass * 11 + highs * 6;
      const lg = ctx.createRadialGradient(lampX, lampY, 1, lampX, lampY, bulbR);
      lg.addColorStop(0, 'rgba(254, 235, 175, 0.96)');
      lg.addColorStop(0.4, `rgba(251, 191, 108, ${(0.35 + mids * 0.16).toFixed(2)})`);
      lg.addColorStop(1, 'rgba(253, 210, 120, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lampX, lampY, bulbR + 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (activeScene === 'orbit' || activeScene === 'outro') {
    // Promenade lantern post on the scenic overlook
    const lx = w * 0.1;
    const postTop = groundY - 68;
    ctx.fillStyle = '#1D182E';
    ctx.fillRect(lx - 3, groundY - 12, 6, 12);
    ctx.fillRect(lx - 1.5, postTop, 3, 68);
    ctx.fillRect(lx - 6, postTop - 10, 12, 10);
    const lR = 28 + mids * 10;
    const lg = ctx.createRadialGradient(lx, postTop - 5, 1, lx, postTop - 5, lR);
    lg.addColorStop(0, 'rgba(254, 230, 160, 0.88)');
    lg.addColorStop(1, 'rgba(254, 230, 160, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, postTop - 5, lR, 0, Math.PI * 2);
    ctx.fill();
  }

  // 7. Rich Foreground Ground / Rooftop Flagstones / Sidewalk & Asphalt / Scenic Earth & Boardwalk
  const groundGrad = ctx.createLinearGradient(0, groundY, 0, h);
  groundGrad.addColorStop(0, '#1B1633');
  groundGrad.addColorStop(0.45, '#130F24');
  groundGrad.addColorStop(1, '#080710');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, groundY, w, h - groundY);

  if (activeScene === 'intro' || activeScene === 'eyes' || activeScene === 'smoke' || activeScene === 'heart') {
    // Detailed brick rooftop parapet & stone cap + wrought-iron railing
    ctx.fillStyle = '#261F3E';
    ctx.fillRect(0, groundY - 7, w, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(0, groundY - 7, w, 1.5);
    // Stone cap joints along parapet
    ctx.strokeStyle = 'rgba(10, 8, 18, 0.55)';
    ctx.lineWidth = 1.2;
    for (let cx = 28; cx < w; cx += 46) {
      ctx.beginPath();
      ctx.moveTo(cx, groundY - 7);
      ctx.lineTo(cx, groundY);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, groundY - 17);
    ctx.lineTo(w, groundY - 17);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.lineWidth = 1.2;
    for (let rx = 14; rx < w; rx += 22) {
      ctx.beginPath();
      ctx.moveTo(rx, groundY - 17);
      ctx.lineTo(rx, groundY - 7);
      ctx.stroke();
    }

    // Perspective terracotta/stone rooftop flagstones on the floor
    const rowOffsets = [0, 8, 18, 30, 44, 62];
    for (let r = 0; r < rowOffsets.length - 1; r++) {
      const yTop = groundY + rowOffsets[r];
      const yBot = groundY + rowOffsets[r + 1];
      if (yTop >= h) break;

      // Subtle alternating stone tile tint
      ctx.fillStyle = r % 2 === 0 ? 'rgba(42, 34, 68, 0.45)' : 'rgba(30, 24, 52, 0.48)';
      ctx.fillRect(0, yTop, w, Math.min(yBot, h) - yTop);

      // Horizontal mortar seam + faint top bevel highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, yTop + 0.5);
      ctx.lineTo(w, yTop + 0.5);
      ctx.stroke();

      // Perspective angled vertical tile seams
      const tileW = 38 + r * 11;
      const stagger = (r % 2) * (tileW * 0.5);
      ctx.strokeStyle = 'rgba(8, 6, 16, 0.55)';
      ctx.beginPath();
      for (let tx = -tileW + stagger; tx < w + tileW; tx += tileW) {
        const lean = ((tx - w * 0.5) / w) * 16;
        ctx.moveTo(tx, yTop);
        ctx.lineTo(tx + lean, Math.min(yBot, h));
      }
      ctx.stroke();
    }

    // Cozy terracotta rooftop planters near edges with music-swaying foliage
    [w * 0.14, w * 0.86].forEach((px, pIdx) => {
      ctx.fillStyle = '#5B2B29';
      ctx.beginPath();
      ctx.moveTo(px - 10, groundY + 4);
      ctx.lineTo(px + 10, groundY + 4);
      ctx.lineTo(px + 8, groundY + 18);
      ctx.lineTo(px - 8, groundY + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#7C3A36';
      ctx.fillRect(px - 11, groundY + 2, 22, 3);

      // Leaves swaying softly with mids & breeze
      ctx.strokeStyle = '#2B5948';
      ctx.lineWidth = 2;
      for (let lf = -2; lf <= 2; lf++) {
        const sway = Math.sin(t * 1.4 + lf + pIdx) * (1.8 + mids * 2.4);
        ctx.beginPath();
        ctx.moveTo(px + lf * 2.5, groundY + 2);
        ctx.quadraticCurveTo(px + lf * 4 + sway * 0.5, groundY - 8, px + lf * 6 + sway, groundY - 14 - Math.abs(lf));
        ctx.stroke();
      }
    });

    // Warm lantern light pools projected onto the rooftop floor (music-reactive, crisp)
    [w * 0.08, w * 0.92].forEach((px) => {
      const floorPool = ctx.createRadialGradient(px, groundY + 12, 2, px, groundY + 12, 40 + bass * 14);
      floorPool.addColorStop(0, `rgba(253, 215, 130, ${(0.18 + mids * 0.12).toFixed(2)})`);
      floorPool.addColorStop(1, 'rgba(253, 215, 130, 0)');
      ctx.fillStyle = floorPool;
      ctx.beginPath();
      ctx.ellipse(px, groundY + 12, 42 + bass * 14, 10 + bass * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Heartbeat / acoustic glow pool on rooftop floor beneath the couple
    const centerPoolColor =
      activeScene === 'heart'
        ? `rgba(244, 63, 94, ${(0.14 + bass * 0.18).toFixed(2)})`
        : activeScene === 'eyes'
          ? `rgba(96, 165, 250, ${(0.10 + mids * 0.14).toFixed(2)})`
          : `rgba(251, 191, 108, ${(0.09 + bass * 0.12).toFixed(2)})`;
    const centerPool = ctx.createRadialGradient(w * 0.5, groundY + 16, 4, w * 0.5, groundY + 16, 65 + bass * 20);
    centerPool.addColorStop(0, centerPoolColor);
    centerPool.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = centerPool;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, groundY + 16, 70 + bass * 20, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Detailed Rooftop HVAC unit (louvered grille + exhaust duct) & Glass Skylight structure
    if (activeScene === 'intro' || activeScene === 'smoke') {
      const hvacX = w * 0.81;
      // Exhaust elbow pipe
      ctx.strokeStyle = '#252140';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(hvacX + 20, groundY - 18);
      ctx.lineTo(hvacX + 27, groundY - 18);
      ctx.lineTo(hvacX + 27, groundY - 26);
      ctx.stroke();

      // HVAC body & louver vents
      ctx.fillStyle = '#1B1733';
      ctx.fillRect(hvacX, groundY - 24, 24, 17);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;
      ctx.strokeRect(hvacX, groundY - 24, 24, 17);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      for (let ly = groundY - 20; ly < groundY - 10; ly += 3) {
        ctx.beginPath();
        ctx.moveTo(hvacX + 4, ly);
        ctx.lineTo(hvacX + 18, ly);
        ctx.stroke();
      }

      // Glowing glass skylight dome on opposite side
      const skyX = w * 0.16;
      ctx.fillStyle = '#241F3E';
      ctx.beginPath();
      ctx.moveTo(skyX, groundY - 7);
      ctx.lineTo(skyX + 6, groundY - 16);
      ctx.lineTo(skyX + 26, groundY - 16);
      ctx.lineTo(skyX + 32, groundY - 7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(253, 224, 148, 0.25)';
      ctx.beginPath();
      ctx.moveTo(skyX + 4, groundY - 8);
      ctx.lineTo(skyX + 8, groundY - 14);
      ctx.lineTo(skyX + 24, groundY - 14);
      ctx.lineTo(skyX + 28, groundY - 8);
      ctx.closePath();
      ctx.fill();
    }

    // Hidden letters on rooftop surfaces (F in 'intro', I in 'smoke', A in 'heart') — subtly carved into stone
    if (activeScene === 'intro') {
      ctx.save();
      ctx.translate(w * 0.23, groundY + 24);
      ctx.rotate(-0.12);
      ctx.transform(1, 0, -0.35, 0.72, 0, 0);
      ctx.font = '600 12px "Outfit", sans-serif';
      ctx.fillStyle = 'rgba(8, 6, 16, 0.42)';
      ctx.fillText('F', 0, 0);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.065)';
      ctx.fillText('F', -0.6, -0.6);
      ctx.restore();
    } else if (activeScene === 'smoke') {
      ctx.save();
      ctx.translate(w * 0.34, groundY - 1.5);
      ctx.font = '600 8px "Outfit", sans-serif';
      ctx.fillStyle = 'rgba(8, 6, 16, 0.48)';
      ctx.fillText('I', 0, 0);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillText('I', -0.4, -0.4);
      ctx.restore();
    } else if (activeScene === 'heart') {
      ctx.save();
      ctx.translate(w * 0.72, groundY + 24);
      ctx.rotate(0.1);
      ctx.transform(1, 0, 0.3, 0.72, 0, 0);
      ctx.font = '600 12px "Outfit", sans-serif';
      ctx.fillStyle = 'rgba(8, 6, 16, 0.42)';
      ctx.fillText('A', 0, 0);
      ctx.fillStyle = 'rgba(253, 164, 175, 0.085)';
      ctx.fillText('A', -0.5, -0.5);
      ctx.restore();
    }
  } else if (activeScene === 'sound') {
    const scrollPx = t * (playing ? 46 : 10);
    const sidewalkH = 26;
    const curbY = groundY + sidewalkH;

    // 1. Concrete Sidewalk + Expansion Joints
    const walkGrad = ctx.createLinearGradient(0, groundY, 0, curbY);
    walkGrad.addColorStop(0, '#27223F');
    walkGrad.addColorStop(1, '#1E1A33');
    ctx.fillStyle = walkGrad;
    ctx.fillRect(0, groundY, w, sidewalkH);

    // Concrete slab seams scrolling with stride
    ctx.strokeStyle = 'rgba(9, 8, 18, 0.55)';
    ctx.lineWidth = 1.4;
    const slabStep = 56;
    const slabShift = scrollPx % slabStep;
    for (let sx = -slabStep; sx < w + slabStep; sx += slabStep) {
      const px = sx - slabShift;
      ctx.beginPath();
      ctx.moveTo(px, groundY);
      ctx.lineTo(px - 10, curbY);
      ctx.stroke();
    }

    // 2. Raised Stone Curb + Drainage Grate
    ctx.fillStyle = '#332C4D';
    ctx.fillRect(0, curbY, w, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, curbY, w, 1.2);

    const drainX = w - ((scrollPx * 0.7) % (w + 120));
    ctx.fillStyle = '#110E1F';
    ctx.fillRect(drainX, curbY + 1, 24, 4);

    // 3. Textured Asphalt Street + Scrolling Yellow Dashed Lane Lines
    const roadY = curbY + 5;
    const roadGrad = ctx.createLinearGradient(0, roadY, 0, h);
    roadGrad.addColorStop(0, '#121020');
    roadGrad.addColorStop(1, '#080710');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, roadY, w, h - roadY);

    // Subtle asphalt grain pebbles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    for (let g = 0; g < 28; g++) {
      const gx = (w + ((g * 83 - scrollPx * 1.15) % w)) % w;
      const gy = roadY + 4 + ((g * 19) % Math.max(8, h - roadY - 6));
      ctx.fillRect(gx, gy, 2, 1.2);
    }

    // Dashed amber lane markings
    const dashStep = 74;
    const dashShift = (scrollPx * 1.2) % dashStep;
    ctx.fillStyle = 'rgba(251, 191, 36, 0.42)';
    for (let dx = -dashStep; dx < w + dashStep; dx += dashStep) {
      ctx.fillRect(dx - dashShift, roadY + 18, 34, 3);
    }

    // 4. Wet Rain Puddles + Music-Reactive Ripples & Streetlamp Reflections
    for (let i = 0; i < 4; i++) {
      const offset = ((scrollPx + i * (w * 0.34)) % (w + 90)) - 45;
      const rx = w - offset - 13;

      // Sidewalk puddle reflection
      const refGrad = ctx.createRadialGradient(rx, groundY + 13, 2, rx, groundY + 13, 30 + bass * 10);
      refGrad.addColorStop(0, `rgba(251, 191, 108, ${(0.28 + mids * 0.16).toFixed(2)})`);
      refGrad.addColorStop(1, 'rgba(251, 191, 108, 0)');
      ctx.fillStyle = refGrad;
      ctx.beginPath();
      ctx.ellipse(rx, groundY + 13, 30 + bass * 10, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Asphalt wet puddle with rhythmic water ripple
      const puddleX = rx - 18;
      const puddleY = roadY + 14;
      ctx.fillStyle = 'rgba(30, 41, 72, 0.52)';
      ctx.beginPath();
      ctx.ellipse(puddleX, puddleY, 22, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const pGlow = ctx.createRadialGradient(puddleX, puddleY, 1, puddleX, puddleY, 20 + bass * 8);
      pGlow.addColorStop(0, `rgba(253, 210, 125, ${(0.34 + highs * 0.2).toFixed(2)})`);
      pGlow.addColorStop(1, 'rgba(253, 210, 125, 0)');
      ctx.fillStyle = pGlow;
      ctx.beginPath();
      ctx.ellipse(puddleX, puddleY, 20 + bass * 8, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      if (playing && bass > 0.12) {
        ctx.strokeStyle = `rgba(253, 224, 148, ${(bass * 0.35).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(puddleX, puddleY, 9 + bass * 11, 2.2 + bass * 2.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  } else if (activeScene === 'orbit' || activeScene === 'outro') {
    // 1. Scenic Overlook Weathered Wooden Boardwalk along the rail fence
    const boardH = 20;
    const boardGrad = ctx.createLinearGradient(0, groundY, 0, groundY + boardH);
    boardGrad.addColorStop(0, '#3D2738');
    boardGrad.addColorStop(1, '#281A2A');
    ctx.fillStyle = boardGrad;
    ctx.fillRect(0, groundY, w, boardH);

    // Wooden plank seams & brass nail dots
    ctx.strokeStyle = 'rgba(15, 10, 20, 0.55)';
    ctx.lineWidth = 1.2;
    for (let px = 0; px < w; px += 44) {
      ctx.beginPath();
      ctx.moveTo(px, groundY);
      ctx.lineTo(px - 8, groundY + boardH);
      ctx.stroke();
      ctx.fillStyle = 'rgba(253, 224, 148, 0.22)';
      ctx.fillRect(px + 5, groundY + 4, 1.5, 1.5);
      ctx.fillRect(px + 3, groundY + 14, 1.5, 1.5);
    }
    ctx.fillStyle = 'rgba(251, 191, 120, 0.16)';
    ctx.fillRect(0, groundY, w, 1.5);

    // 2. Layered Natural Earth & Grassy Hillside below boardwalk
    const hillGrad = ctx.createLinearGradient(0, groundY + boardH, 0, h);
    hillGrad.addColorStop(0, '#231830');
    hillGrad.addColorStop(0.5, '#191326');
    hillGrad.addColorStop(1, '#0C0914');
    ctx.fillStyle = hillGrad;
    ctx.fillRect(0, groundY + boardH, w, h - (groundY + boardH));

    // Scenic overlook wooden rail fence with wood grain & carved post caps
    ctx.strokeStyle = 'rgba(72, 46, 78, 0.95)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, groundY - 14);
    ctx.lineTo(w, groundY - 14);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(253, 224, 148, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, groundY - 15.2);
    ctx.lineTo(w, groundY - 15.2);
    ctx.stroke();
    for (let px = 20; px < w; px += 48) {
      ctx.fillStyle = 'rgba(54, 34, 62, 0.95)';
      ctx.fillRect(px - 2, groundY - 18, 4, 18);
      ctx.fillStyle = 'rgba(253, 224, 148, 0.14)';
      ctx.fillRect(px - 2.5, groundY - 19, 5, 1.5);
    }

    // Hidden letter 'A' (7th letter of FABIANA) carved lightly into weathered boardwalk plank in 'orbit'/'outro'
    ctx.save();
    ctx.translate(w * 0.72, groundY + 13);
    ctx.transform(1, 0, -0.35, 0.76, 0, 0);
    ctx.font = '600 11px "Outfit", sans-serif';
    ctx.fillStyle = 'rgba(12, 8, 18, 0.45)';
    ctx.fillText('A', 0, 0);
    ctx.fillStyle = 'rgba(253, 224, 148, 0.075)';
    ctx.fillText('A', -0.5, -0.5);
    ctx.restore();

    // Small stepping pebbles & glowing wildflowers scattered across the grass
    for (let d = 0; d < 22; d++) {
      const dx = ((d * 97 + 19) % 1000) / 1000 * w;
      const dy = groundY + boardH + 5 + ((d * 53) % Math.max(10, h - groundY - boardH - 8));
      if (d % 3 === 0) {
        // Tiny wildflower catching dawn & music glow
        ctx.fillStyle = `rgba(253, 210, 148, ${(0.45 + highs * 0.45).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 1.6 + highs * 0.7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
        ctx.beginPath();
        ctx.ellipse(dx, dy, 2.5, 1.3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Multi-layered swaying grass blades along boardwalk edge & hillside
    ctx.lineWidth = 1.5;
    for (let gx = 4; gx < w; gx += 10) {
      const gh = 9 + ((gx * 7) % 11);
      const sway = Math.sin(t * 1.4 + gx * 0.08) * (2.4 + mids * 2.5);
      ctx.strokeStyle = gx % 20 === 0 ? 'rgba(92, 62, 92, 0.9)' : 'rgba(64, 42, 74, 0.92)';
      ctx.beginPath();
      ctx.moveTo(gx, groundY + boardH + 3);
      ctx.quadraticCurveTo(gx + sway * 0.5, groundY + boardH - gh * 0.5, gx + sway, groundY + boardH - gh);
      ctx.stroke();
    }

    // Warm sunrise spill across boardwalk & grass synced to music warmth
    const dawnSpill = ctx.createRadialGradient(sunX, groundY + 10, 8, sunX, groundY + 10, 100 + bass * 24);
    dawnSpill.addColorStop(0, `rgba(251, 191, 108, ${(0.16 + mids * 0.12).toFixed(2)})`);
    dawnSpill.addColorStop(1, 'rgba(251, 191, 108, 0)');
    ctx.fillStyle = dawnSpill;
    ctx.beginPath();
    ctx.ellipse(sunX, groundY + 12, 100 + bass * 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function LyricSceneAnimation({
  scene,
  sceneLabel,
  activeLyricText,
  isPlaying,
  getAnalyser,
}: LyricSceneAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<LyricSceneId>(scene);
  sceneRef.current = scene;
  const isPlayingRef = useRef<boolean>(isPlaying);
  isPlayingRef.current = isPlaying;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const freqData = new Uint8Array(64);
    const particles: FloatingParticle[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let rafId = 0;
    let t = 0;
    let smoothBass = 0;
    let smoothMids = 0;
    let smoothHighs = 0;

    const drawFrame = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w === 0 || h === 0) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const activeScene = sceneRef.current;
      const playing = isPlayingRef.current;

      let rawBass = 0;
      let rawMids = 0;
      let rawHighs = 0;
      const analyser = getAnalyser();
      if (analyser && playing) {
        analyser.getByteFrequencyData(freqData);
        rawBass = (freqData[0] + freqData[1] + freqData[2] + freqData[3]) / (4 * 255);
        let midSum = 0;
        for (let i = 4; i < 16; i++) midSum += freqData[i];
        rawMids = midSum / (12 * 255);
        let highSum = 0;
        for (let i = 16; i < 36; i++) highSum += freqData[i];
        rawHighs = highSum / (20 * 255);
      } else if (!playing) {
        freqData.fill(0);
      }

      smoothBass = smoothBass * 0.78 + rawBass * 0.22;
      smoothMids = smoothMids * 0.82 + rawMids * 0.18;
      smoothHighs = smoothHighs * 0.76 + rawHighs * 0.24;
      const energy = smoothBass * 0.5 + smoothMids * 0.35 + smoothHighs * 0.15;

      const audio: AudioMetrics = {
        bass: smoothBass,
        mids: smoothMids,
        highs: smoothHighs,
        energy,
        bins: freqData,
      };

      if (!prefersReducedMotion) {
        t += playing ? 0.018 + smoothBass * 0.005 : 0.006;
      }

      const blink = Math.sin(t * 0.85) > 0.965;

      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      if (activeScene === 'heart') {
        skyGrad.addColorStop(0, '#1B0E2E');
        skyGrad.addColorStop(0.5, '#591D42');
        skyGrad.addColorStop(1, '#D95D5B');
      } else if (activeScene === 'bus') {
        skyGrad.addColorStop(0, '#17153B');
        skyGrad.addColorStop(0.45, '#532B5C');
        skyGrad.addColorStop(0.8, '#C95A53');
        skyGrad.addColorStop(1, '#F59E56');
      } else if (activeScene === 'orbit' || activeScene === 'outro') {
        skyGrad.addColorStop(0, '#18163B');
        skyGrad.addColorStop(0.5, '#4A2B63');
        skyGrad.addColorStop(0.85, '#B65159');
        skyGrad.addColorStop(1, '#F29D5C');
      } else if (activeScene === 'eyes') {
        skyGrad.addColorStop(0, '#0D1B3E');
        skyGrad.addColorStop(0.55, '#25386B');
        skyGrad.addColorStop(1, '#584B84');
      } else if (activeScene === 'sound') {
        skyGrad.addColorStop(0, '#141136');
        skyGrad.addColorStop(0.55, '#3E2363');
        skyGrad.addColorStop(1, '#9E425D');
      } else {
        skyGrad.addColorStop(0, '#121333');
        skyGrad.addColorStop(0.55, '#312257');
        skyGrad.addColorStop(1, '#753953');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      const groundY = h * 0.77;
      drawDetailedCityEnvironment(ctx, w, h, groundY, t, audio, activeScene, playing);

      // Dynamic Scene Particles (delicate cigarette wisp, melting frost, subtle sparks)
      if (!prefersReducedMotion) {
        const currentSmokeCount = particles.filter((p) => p.kind === 'smoke').length;
        if (
          activeScene === 'smoke' &&
          currentSmokeCount < 6 &&
          Math.random() < (playing ? 0.09 : 0.04)
        ) {
          particles.push({
            x: w * 0.5 - 6,
            y: groundY - 72,
            vx: 0.16 + Math.random() * 0.2,
            vy: -0.45 - Math.random() * 0.25,
            r: 2.0 + Math.random() * 1.4,
            life: 0,
            maxLife: 48 + Math.random() * 18,
            kind: 'smoke',
          });
        } else if (activeScene === 'heart' && particles.length < 32 && Math.random() < (playing ? 0.32 + smoothBass * 0.25 : 0.15)) {
          const isEdge = Math.random() < 0.35;
          particles.push({
            x: isEdge ? Math.random() * w : w * 0.5 + (Math.random() - 0.5) * 110,
            y: isEdge ? 10 : groundY - 20 - Math.random() * 60,
            vx: (Math.random() - 0.5) * 0.25,
            vy: isEdge ? 0.3 : -0.28 - Math.random() * 0.32 - smoothBass * 0.25,
            r: 2.2 + Math.random() * 2.0,
            life: 0,
            maxLife: 100,
            kind: isEdge ? 'frost' : 'petal',
          });
        } else if (activeScene !== 'smoke' && particles.length < 22 && Math.random() < 0.14 + smoothHighs * 0.18) {
          particles.push({
            x: Math.random() * w,
            y: groundY - Math.random() * 35,
            vx: (Math.random() - 0.5) * 0.22,
            vy: -0.24 - Math.random() * 0.26 - smoothBass * 0.25,
            r: 1.4 + Math.random() * 1.8 + smoothHighs * 0.7,
            life: 0,
            maxLife: 110,
            kind: 'spark',
          });
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx + Math.sin(t * 0.9 + i) * 0.08;
        p.y += p.vy;
        p.life += 1;
        const lifePct = 1 - p.life / p.maxLife;
        if (p.kind === 'smoke') {
          p.r += 0.03;
          ctx.fillStyle = `rgba(226, 222, 244, ${(lifePct * 0.11).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'petal') {
          ctx.fillStyle = `rgba(251, 146, 156, ${(lifePct * (0.85 + smoothMids * 0.15)).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.r * 1.4, p.r * 0.7, t + i, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'frost') {
          ctx.fillStyle = `rgba(186, 230, 253, ${(lifePct * 0.55).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(253, 210, 125, ${(lifePct * Math.min(1, 0.75 + smoothHighs * 0.3)).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * (1 + smoothBass * 0.25), 0, Math.PI * 2);
          ctx.fill();
        }
        if (p.life >= p.maxLife) particles.splice(i, 1);
      }

      // Characters Choreographed with Lively, Expressive Gestures at a Smooth Pace
      const breeze = Math.sin(t * 1.1) * 2.2 + energy * 2.0;
      const bounce = playing ? Math.abs(Math.sin(t * 1.5)) * (1.4 + smoothBass * 2.2) : Math.sin(t) * 0.4;
      const grooveTilt = playing ? Math.sin(t * 1.4) * (0.016 + smoothBass * 0.02) : 0;
      const breath = 0.5 + 0.5 * Math.sin(t * 1.3);
      const idleGesture = Math.sin(t * 1.15);
      const centerX = w * 0.5;
      const figScale = Math.min(1.16, Math.max(0.84, w / 430));
      const standingY = groundY - 42;

      if (activeScene === 'intro') {
        drawManColored(ctx, centerX - 38 * figScale, standingY - bounce * 0.35, figScale, {
          facing: 1,
          headTilt: -0.08 + Math.sin(t * 0.8) * 0.06 + grooveTilt,
          bodyLean: Math.sin(t * 0.9) * 0.025,
          gesture: idleGesture * 0.85,
          breath,
          armPose: 'relaxed',
          breeze,
          blink,
        });
        drawWomanColored(ctx, centerX + 38 * figScale, standingY - bounce * 0.35, figScale, {
          facing: -1,
          headTilt: 0.06 - Math.sin(t * 0.85) * 0.06 - grooveTilt,
          bodyLean: -Math.sin(t * 0.9) * 0.025,
          gesture: -idleGesture * 0.75,
          breath: 1 - breath,
          armPose: 'relaxed',
          breeze,
          blink,
        });
      } else if (activeScene === 'eyes') {
        const gazeGlow = ctx.createRadialGradient(
          centerX,
          standingY - 64 * figScale,
          2,
          centerX,
          standingY - 64 * figScale,
          (52 + smoothMids * 18) * figScale
        );
        gazeGlow.addColorStop(0, `rgba(147, 197, 253, ${(0.36 + energy * 0.36).toFixed(2)})`);
        gazeGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gazeGlow;
        ctx.beginPath();
        ctx.arc(centerX, standingY - 64 * figScale, (52 + smoothMids * 18) * figScale, 0, Math.PI * 2);
        ctx.fill();

        const reachWave = 0.5 + 0.5 * Math.sin(t * 1.2);
        drawManColored(ctx, centerX - 24 * figScale, standingY - bounce * 0.28, figScale, {
          facing: 1,
          headTilt: 0.09 + grooveTilt * 0.8,
          bodyLean: 0.03 + reachWave * 0.02,
          gesture: reachWave * 0.65,
          breath,
          armPose: 'reach',
          breeze,
          blink,
          smile: true,
          eyeShimmer: 0.6 + energy,
          warmLight: 'rgba(147, 197, 253, 0.78)',
        });
        drawWomanColored(ctx, centerX + 24 * figScale, standingY - bounce * 0.28, figScale, {
          facing: -1,
          headTilt: -0.11 - grooveTilt * 0.8,
          bodyLean: 0.03 + reachWave * 0.02,
          gesture: reachWave * 0.65,
          breath: 1 - breath,
          armPose: 'reach',
          breeze,
          blink,
          smile: true,
          eyeShimmer: 0.6 + energy,
          warmLight: 'rgba(147, 197, 253, 0.78)',
        });
      } else if (activeScene === 'sound') {
        const stride = playing ? t * 2.1 : 0.4;
        const stepBob = playing ? Math.abs(Math.sin(stride)) * (2.5 + smoothBass * 1.4) : 0;
        drawManColored(ctx, centerX - 24 * figScale, standingY - stepBob, figScale, {
          facing: 1,
          headTilt: 0.04 + Math.sin(t * 1.1) * 0.05 + grooveTilt,
          bodyLean: 0.04,
          gesture: Math.sin(stride) * 0.4,
          breath,
          armPose: 'reach',
          stride,
          breeze: breeze + 2.8,
          blink,
          smile: true,
        });
        drawWomanColored(ctx, centerX + 22 * figScale, standingY - stepBob * 0.9, figScale, {
          facing: 1,
          headTilt: -0.05 + Math.cos(t * 1.1) * 0.05 + grooveTilt,
          bodyLean: 0.035,
          gesture: Math.cos(stride) * 0.5,
          breath: 1 - breath,
          armPose: 'relaxed',
          stride,
          breeze: breeze + 3.2,
          blink,
          smile: true,
        });
      } else if (activeScene === 'smoke') {
        const seatedY = groundY + 4;
        const smokeLift = 0.5 + 0.5 * Math.sin(t * 0.95);
        // Detailed wooden/brick rooftop bench + soft floor shadow under them
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        ctx.ellipse(centerX, seatedY + 15, 70 * figScale, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#2B203D';
        ctx.fillRect(centerX - 66 * figScale, seatedY - 5, 132 * figScale, 8);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(centerX - 66 * figScale, seatedY - 5, 132 * figScale, 1.5);
        ctx.fillStyle = '#1A142B';
        ctx.fillRect(centerX - 56 * figScale, seatedY + 3, 8, 12);
        ctx.fillRect(centerX + 48 * figScale, seatedY + 3, 8, 12);

        // Thin delicate cigarette moving smoothly with his hand + warm amber ember
        const handShiftX = -smokeLift * 1.9 * figScale;
        const handShiftY = (-smokeLift * 5.5 - breath * 1.4) * figScale;
        const cigBaseX = centerX - 10 * figScale + handShiftX;
        const cigBaseY = seatedY - 69 * figScale + handShiftY;
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cigBaseX, cigBaseY);
        ctx.lineTo(cigBaseX + 7 * figScale, cigBaseY - 3 * figScale);
        ctx.stroke();

        ctx.fillStyle = `rgba(251, 146, 60, ${(0.65 + smokeLift * 0.35).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(cigBaseX + 7 * figScale, cigBaseY - 3 * figScale, 1.8 + smokeLift * 0.5, 0, Math.PI * 2);
        ctx.fill();

        drawManColored(ctx, centerX - 24 * figScale, seatedY, figScale, {
          facing: 1,
          headTilt: -0.11 + smokeLift * 0.04 + grooveTilt * 0.7,
          bodyLean: -0.02,
          gesture: smokeLift,
          breath,
          armPose: 'smoke',
          isSeated: true,
          breeze,
          blink,
        });
        drawWomanColored(ctx, centerX + 20 * figScale, seatedY + 2, figScale, {
          facing: -1,
          headTilt: -0.09 + Math.sin(t * 0.85) * 0.05 - grooveTilt * 0.7,
          bodyLean: 0.03,
          gesture: idleGesture * 0.4,
          breath: 1 - breath,
          armPose: 'seated',
          isSeated: true,
          breeze,
          blink,
          smile: true,
        });
      } else if (activeScene === 'heart') {
        const pulseR = (62 + smoothBass * 34 + Math.sin(t * 2.5) * 7) * figScale;
        const warmAura = ctx.createRadialGradient(
          centerX,
          standingY - 42 * figScale,
          4,
          centerX,
          standingY - 42 * figScale,
          pulseR
        );
        warmAura.addColorStop(0, `rgba(244, 63, 94, ${(0.48 + smoothBass * 0.3).toFixed(2)})`);
        warmAura.addColorStop(0.55, 'rgba(251, 146, 60, 0.24)');
        warmAura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = warmAura;
        ctx.beginPath();
        ctx.arc(centerX, standingY - 42 * figScale, pulseR, 0, Math.PI * 2);
        ctx.fill();

        const embraceSway = Math.sin(t * 1.2) * 0.035;
        drawManColored(ctx, centerX - 12 * figScale, standingY - bounce * 0.25, figScale, {
          facing: 1,
          headTilt: 0.16 + grooveTilt * 0.6,
          bodyLean: 0.04 + embraceSway,
          gesture: 0.5 + 0.5 * Math.sin(t * 1.4),
          breath,
          armPose: 'around',
          breeze: breeze * 0.6,
          blink: true,
          smile: true,
          warmLight: 'rgba(253, 164, 175, 0.82)',
        });
        drawWomanColored(ctx, centerX + 12 * figScale, standingY - bounce * 0.25, figScale, {
          facing: -1,
          headTilt: -0.16 - grooveTilt * 0.6,
          bodyLean: 0.04 - embraceSway,
          gesture: 0.5 + 0.5 * Math.sin(t * 1.4),
          breath: 1 - breath,
          armPose: 'embrace',
          breeze: breeze * 0.6,
          blink: true,
          smile: true,
          warmLight: 'rgba(253, 164, 175, 0.82)',
        });
      } else if (activeScene === 'bus') {
        const busSway = playing ? Math.sin(t * 2.0) * (1.0 + smoothBass * 0.7) : 0;
        const seatedY = groundY + 6 + busSway;

        // 1. Bus Interior Ceiling Panel, Dome Lamps & Overhead Luggage Rack
        ctx.fillStyle = '#151229';
        ctx.fillRect(0, 0, w, 24);
        ctx.fillStyle = '#231D3F';
        ctx.fillRect(0, 24, w, 6);

        // Warm interior ceiling dome lamps casting soft pools downward (pulsing gently to mids)
        [0.25, 0.5, 0.75].forEach((lp) => {
          const lx = w * lp;
          const domeGlow = ctx.createRadialGradient(lx, 26, 2, lx, 26, 48 + smoothMids * 16);
          domeGlow.addColorStop(0, `rgba(254, 240, 195, ${(0.45 + smoothMids * 0.2).toFixed(2)})`);
          domeGlow.addColorStop(1, 'rgba(254, 240, 195, 0)');
          ctx.fillStyle = domeGlow;
          ctx.beginPath();
          ctx.arc(lx, 26, 48 + smoothMids * 16, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#FEF3C7';
          ctx.beginPath();
          ctx.roundRect(lx - 10, 21, 20, 4, 2);
          ctx.fill();
        });

        // Horizontal handrail + swaying hanging bus straps
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.30)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(14, 34);
        ctx.lineTo(w - 14, 34);
        ctx.stroke();

        [0.16, 0.3, 0.7, 0.84].forEach((spPct, idx) => {
          const sx = w * spPct;
          const sway = Math.sin(t * 1.7 + idx) * (playing ? 2.6 + smoothBass * 1.1 : 0.7);
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(sx, 34);
          ctx.lineTo(sx + sway, 54);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(sx + sway, 59, 5, 0, Math.PI * 2);
          ctx.stroke();
        });

        // 2. Curved Bus Window Frames & Rubber Seals
        ctx.strokeStyle = '#18152C';
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, w - 10, groundY - 2);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(12, 28, w * 0.31, groundY - 38, 8);
        ctx.roundRect(12 + w * 0.33, 28, w * 0.31, groundY - 38, 8);
        ctx.roundRect(12 + w * 0.66, 28, w * 0.31 - 12, groundY - 38, 8);
        ctx.stroke();

        // Small overhead bus destination/stop display & hidden 'N' (6th letter of FABIANA) traced in window mist
        ctx.fillStyle = '#1E1A33';
        ctx.fillRect(w * 0.5 - 24, 9, 48, 10);
        ctx.fillStyle = 'rgba(251, 146, 60, 0.38)';
        ctx.fillRect(w * 0.5 - 20, 12, 40, 4);

        ctx.save();
        ctx.translate(w * 0.87, groundY - 22);
        ctx.rotate(-0.08);
        ctx.strokeStyle = 'rgba(254, 243, 199, 0.105)';
        ctx.lineWidth = 1.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-3.5, 4);
        ctx.lineTo(-3.5, -4);
        ctx.lineTo(3.5, 4);
        ctx.lineTo(3.5, -4);
        ctx.stroke();
        ctx.restore();

        // Detailed Ribbed Bus Cabin Floor, Center Aisle Runner & Glowing Step Strips
        const busFloorGrad = ctx.createLinearGradient(0, groundY, 0, h);
        busFloorGrad.addColorStop(0, '#1B152C');
        busFloorGrad.addColorStop(1, '#0C0915');
        ctx.fillStyle = busFloorGrad;
        ctx.fillRect(0, groundY, w, h - groundY);

        // Non-slip ribbed floor seams
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1;
        for (let fy = groundY + 6; fy < h; fy += 6) {
          ctx.beginPath();
          ctx.moveTo(0, fy);
          ctx.lineTo(w, fy);
          ctx.stroke();
        }

        // Perspective center aisle carpet & glowing amber safety edge lights (pulsing with bass)
        ctx.fillStyle = '#251C3A';
        ctx.beginPath();
        ctx.moveTo(w * 0.41, groundY);
        ctx.lineTo(w * 0.59, groundY);
        ctx.lineTo(w * 0.68, h);
        ctx.lineTo(w * 0.32, h);
        ctx.closePath();
        ctx.fill();

        const aisleGlowAlpha = 0.25 + smoothBass * 0.45 + smoothMids * 0.18;
        ctx.strokeStyle = `rgba(251, 191, 36, ${aisleGlowAlpha.toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(w * 0.41, groundY);
        ctx.lineTo(w * 0.32, h);
        ctx.moveTo(w * 0.59, groundY);
        ctx.lineTo(w * 0.68, h);
        ctx.stroke();

        // Vertical yellow/chrome bus grab poles anchored to floor + red stop-request button
        [0.33, 0.67].forEach((polePct, pIdx) => {
          ctx.fillStyle = '#D97706';
          ctx.fillRect(w * polePct - 2, 24, 4, h - 24);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.fillRect(w * polePct - 1, 24, 1, h - 24);
          // Floor anchor flange
          ctx.fillStyle = '#475569';
          ctx.fillRect(w * polePct - 5, h - 6, 10, 6);
          if (pIdx === 0) {
            // Stop request button housing on left pole
            ctx.fillStyle = '#1E293B';
            ctx.fillRect(w * polePct - 3.5, groundY - 46, 7, 11);
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.arc(w * polePct, groundY - 40.5, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        // 3. Multiple Rows of Real Upholstered Bus Seats (Left & Right Rows + Floor Pedestals + Back Bench)
        [w * 0.09, w * 0.21].forEach((sx, rowIdx) => {
          const seatTop = groundY - 36 + rowIdx * 2 + busSway * 0.5;
          // Metal floor pedestal leg
          ctx.fillStyle = '#334155';
          ctx.fillRect(sx + 14 * figScale, seatTop + 40 * figScale, 5, 20);

          // Seat backrest
          ctx.fillStyle = rowIdx === 0 ? '#2E2242' : '#37284E';
          ctx.beginPath();
          ctx.roundRect(sx, seatTop, 36 * figScale, 42 * figScale, 7);
          ctx.fill();
          ctx.fillStyle = 'rgba(229, 152, 75, 0.22)';
          ctx.fillRect(sx + 4, seatTop + 10, 28 * figScale, 14);
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(sx + 6, seatTop - 4, 24 * figScale, 5, 2);
          ctx.stroke();
        });

        [w * 0.91 - 36 * figScale, w * 0.79 - 36 * figScale].forEach((sx, rowIdx) => {
          const seatTop = groundY - 36 + rowIdx * 2 + busSway * 0.5;
          ctx.fillStyle = '#334155';
          ctx.fillRect(sx + 14 * figScale, seatTop + 40 * figScale, 5, 20);

          ctx.fillStyle = rowIdx === 0 ? '#2E2242' : '#37284E';
          ctx.beginPath();
          ctx.roundRect(sx, seatTop, 36 * figScale, 42 * figScale, 7);
          ctx.fill();
          ctx.fillStyle = 'rgba(229, 152, 75, 0.22)';
          ctx.fillRect(sx + 4, seatTop + 10, 28 * figScale, 14);
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(sx + 6, seatTop - 4, 24 * figScale, 5, 2);
          ctx.stroke();
        });

        // Passing streetlamp amber floor sweep across the aisle
        const sweepX = w - ((t * (playing ? 58 : 12)) % (w + 160)) + 80;
        const floorSweep = ctx.createRadialGradient(sweepX, groundY + 26, 4, sweepX, groundY + 26, 70);
        floorSweep.addColorStop(0, `rgba(253, 210, 125, ${(0.16 + smoothMids * 0.14).toFixed(2)})`);
        floorSweep.addColorStop(1, 'rgba(253, 210, 125, 0)');
        ctx.fillStyle = floorSweep;
        ctx.beginPath();
        ctx.ellipse(sweepX, groundY + 26, 70, 16, 0, 0, Math.PI * 2);
        ctx.fill();

        // Wide Rear Bus Bench Seat (where the couple sits together)
        ctx.fillStyle = '#3F2B56';
        ctx.beginPath();
        ctx.roundRect(centerX - 54 * figScale, seatedY - 48 * figScale, 108 * figScale, 52 * figScale, 9);
        ctx.fill();
        ctx.fillStyle = 'rgba(229, 152, 75, 0.20)';
        ctx.fillRect(centerX - 46 * figScale, seatedY - 34 * figScale, 92 * figScale, 14 * figScale);
        // Rear bench headrests
        ctx.fillStyle = '#4B3466';
        ctx.beginPath();
        ctx.roundRect(centerX - 36 * figScale, seatedY - 56 * figScale, 28 * figScale, 12 * figScale, 5);
        ctx.roundRect(centerX + 8 * figScale, seatedY - 56 * figScale, 28 * figScale, 12 * figScale, 5);
        ctx.fill();

        drawManColored(ctx, centerX - 18 * figScale, seatedY, figScale, {
          facing: 1,
          headTilt: 0.1 + grooveTilt * 0.9,
          bodyLean: 0.03 + Math.sin(t * 1.3) * 0.015,
          gesture: idleGesture * 0.5,
          breath,
          armPose: 'seated',
          isSeated: true,
          breeze: 0.4,
          blink,
          smile: true,
          warmLight: 'rgba(253, 210, 130, 0.8)',
        });
        drawWomanColored(ctx, centerX + 16 * figScale, seatedY + 2, figScale, {
          facing: -1,
          headTilt: -0.17 + Math.sin(t * 0.9) * 0.04 - grooveTilt * 0.8,
          bodyLean: 0.05 + Math.sin(t * 1.3) * 0.015,
          gesture: -idleGesture * 0.4,
          breath: 1 - breath,
          armPose: 'seated',
          isSeated: true,
          breeze: 0.4,
          blink,
          smile: true,
          warmLight: 'rgba(253, 210, 130, 0.8)',
        });

        // Foreground bus seat cushion strip & floor trim
        ctx.fillStyle = '#241B38';
        ctx.fillRect(centerX - 56 * figScale, seatedY + 12, 112 * figScale, 18);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.fillRect(centerX - 56 * figScale, seatedY + 12, 112 * figScale, 1.5);
      } else {
        // 'orbit' & 'outro': holding hands & swinging gently at the scenic sunrise river overlook
        const handSway = 0.5 + 0.5 * Math.sin(t * 1.15);
        drawManColored(ctx, centerX - 18 * figScale, standingY - bounce * 0.3, figScale, {
          facing: 1,
          headTilt: 0.05 + Math.sin(t * 0.75) * 0.05 + grooveTilt,
          bodyLean: Math.sin(t * 0.9) * 0.025,
          gesture: handSway * 0.75,
          breath,
          armPose: 'reach',
          breeze,
          blink,
          smile: true,
        });
        drawWomanColored(ctx, centerX + 18 * figScale, standingY - bounce * 0.3, figScale, {
          facing: -1,
          headTilt: -0.06 - Math.sin(t * 0.75) * 0.05 - grooveTilt,
          bodyLean: -Math.sin(t * 0.9) * 0.025,
          gesture: handSway * 0.75,
          breath: 1 - breath,
          armPose: 'reach',
          breeze,
          blink,
          smile: true,
        });
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(drawFrame);
    }

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [getAnalyser]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-white/15 bg-[#0D1020] shadow-xl">
      <canvas
        ref={canvasRef}
        className="w-full h-[290px] sm:h-[330px] block"
        aria-label={`Escena animada de pareja: ${sceneLabel}`}
      />

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090B14]/88 via-[#090B14]/35 to-transparent px-4 pt-5 pb-3 pointer-events-none">
        <p className="text-[11px] font-medium text-[#FBBF24]">{sceneLabel}</p>
        <p className="text-xs text-[#F1F5F9] mt-0.5 truncate">{activeLyricText}</p>
      </div>
    </div>
  );
}
