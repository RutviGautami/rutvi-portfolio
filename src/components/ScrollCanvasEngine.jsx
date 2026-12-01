import React, { useEffect, useRef } from 'react';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

export default function ScrollCanvasEngine({ scrollProgressRef, mouseRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });

    const archImg = new Image();
    archImg.src = './assets/forest-arch.jpg';

    const flowerImg = new Image();
    flowerImg.src = './assets/hero-flower.jpg';

    // Computed 3D starfield
    const stars = Array.from({ length: 240 }, () => ({
      x: (Math.random() - 0.5) * 2.2,
      y: (Math.random() - 0.5) * 2.2,
      z: Math.random(),
      size: Math.random() * 1.6 + 0.4,
      twinkleOffset: Math.random() * Math.PI * 2,
      cyan: Math.random() > 0.65,
    }));

    // Floating stone arch fragments for Scene 1->2 break-apart (00:02)
    const fragments = Array.from({ length: 24 }, (_, i) => {
      const ang = (i / 24) * Math.PI * 2 + Math.random() * 0.3;
      return {
        ang,
        dist: 0.08 + Math.random() * 0.16,
        speed: 0.45 + Math.random() * 0.7,
        w: 14 + Math.random() * 26,
        h: 10 + Math.random() * 20,
        rot: Math.random() * Math.PI,
      };
    });

    // Golden sun glints on ocean waves (Scene 3)
    const sunGlints = Array.from({ length: 34 }, () => ({
      u: 0.15 + Math.random() * 0.72,
      row: Math.floor(Math.random() * 14),
      phase: Math.random() * Math.PI * 2,
      r: 1.4 + Math.random() * 2.6,
    }));

    // Floating golden dust motes & light particles for Scene 6 sunbeam finale
    const sunMotes = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: -0.00025 - Math.random() * 0.00035,
      vy: 0.00012 + Math.random() * 0.00028,
      r: 1.0 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
    }));

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    let animId;
    let smoothProgress = scrollProgressRef.current;
    let smoothMx = 0;
    let smoothMy = 0;
    let smoothGateHover = 0;

    const render = (timeMs) => {
      const t = timeMs * 0.001;
      smoothProgress += (scrollProgressRef.current - smoothProgress) * 0.065;
      smoothMx += (mouseRef.current.x - smoothMx) * 0.075;
      smoothMy += (mouseRef.current.y - smoothMy) * 0.075;

      const p = smoothProgress;

      ctx.save();
      ctx.scale(dpr, dpr);

      // Void-black backdrop
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // =========================================================
      // SCENE 1 (0.00 -> 0.22): Stone Gate + Hover Blue Blossoms + Break-Apart
      // =========================================================
      const s1Alpha = 1 - smoothstep(0.14, 0.24, p);
      if (s1Alpha > 0.01 && archImg.complete && archImg.naturalWidth > 0) {
        const breakProgress = smoothstep(0.06, 0.21, p);
        const zoom = 1.0 + breakProgress * 0.85;
        const imgAspect = archImg.naturalWidth / archImg.naturalHeight;
        const viewAspect = width / height;
        let drawW = width;
        let drawH = height;
        if (viewAspect > imgAspect) {
          drawW = width * zoom;
          drawH = (width / imgAspect) * zoom;
        } else {
          drawH = height * zoom;
          drawW = height * imgAspect * zoom;
        }
        const offsetX = (width - drawW) * 0.5 - smoothMx * 16;
        const offsetY = (height - drawH) * 0.5 - smoothMy * 12;

        // Cursor position in normalized image coordinates (0..1) so it stays exact at any zoom/aspect
        const normX = (smoothMx + 1) * 0.5;
        const normY = (smoothMy + 1) * 0.5;
        const curPx = normX * width;
        const curPy = normY * height;
        const ix = (curPx - offsetX) / drawW;
        const iy = (curPy - offsetY) / drawH;

        // Exact Inverted-U stone wall + ~1cm (~38px) surrounding margin in forest-arch.jpg coordinates
        const padX = 38 / Math.max(1, drawW);
        const padY = 38 / Math.max(1, drawH);

        const onLeftPillar = ix >= 0.325 - padX && ix <= 0.415 + padX && iy >= 0.42 && iy <= 0.85 + padY;
        const onRightPillar = ix >= 0.58 - padX && ix <= 0.67 + padX && iy >= 0.42 && iy <= 0.85 + padY;
        const archDx = (ix - 0.495) / (0.165 + padX);
        const archDy = (iy - 0.43) / (0.295 + padY);
        const archOuter = Math.hypot(archDx, archDy) <= 1.0;
        const archInner = Math.hypot((ix - 0.498) / Math.max(0.02, 0.088 - padX * 0.7), (iy - 0.43) / Math.max(0.02, 0.145 - padY * 0.7)) <= 1.0;
        const onTopArch = iy < 0.44 && iy >= 0.13 - padY && archOuter && !archInner;

        const onGateWall = onLeftPillar || onRightPillar || onTopArch ? 1 : 0;
        smoothGateHover += (onGateWall - smoothGateHover) * 0.16;

        ctx.save();
        ctx.globalAlpha = s1Alpha * (1 - breakProgress * 0.55);
        ctx.drawImage(archImg, offsetX, offsetY, drawW, drawH);

        // Local glow clipped to the Inverted-U stone walls + ~1cm outer/moss border
        if (smoothGateHover > 0.015) {
          const glowR = Math.max(58, Math.min(width, height) * 0.09);
          const X = (u) => offsetX + u * drawW;
          const Y = (v) => offsetY + v * drawH;

          ctx.save();
          // Clip 1: Inverted-U stone arch wall expanded by ~1cm (38px)
          ctx.beginPath();
          // Outer U (+1cm margin)
          ctx.moveTo(X(0.325) - 38, Y(0.85) + 38);
          ctx.lineTo(X(0.325) - 38, Y(0.43));
          ctx.ellipse(X(0.495), Y(0.43), drawW * 0.168 + 38, drawH * 0.295 + 38, 0, Math.PI, 0, false);
          ctx.lineTo(X(0.67) + 38, Y(0.85) + 38);
          ctx.closePath();
          // Inner opening U (shrunk slightly so ~1cm inner rim glows too, center stays dark)
          ctx.moveTo(X(0.412) + 22, Y(0.85) + 38);
          ctx.lineTo(X(0.412) + 22, Y(0.43));
          ctx.ellipse(X(0.498), Y(0.43), Math.max(10, drawW * 0.088 - 22), Math.max(10, drawH * 0.145 - 22), 0, Math.PI, 0, false);
          ctx.lineTo(X(0.582) - 22, Y(0.85) + 38);
          ctx.closePath();
          ctx.clip('evenodd');

          // Clip 2: Small local area around cursor
          ctx.beginPath();
          ctx.arc(curPx, curPy, glowR, 0, Math.PI * 2);
          ctx.clip();

          // Brighten stone texture directly under cursor
          ctx.globalAlpha = s1Alpha * (1 - breakProgress * 0.55) * smoothGateHover * 0.95;
          ctx.filter = 'brightness(2.6) contrast(1.25)';
          ctx.drawImage(archImg, offsetX, offsetY, drawW, drawH);
          ctx.filter = 'none';

          // Luminous cyan-emerald stone glow
          ctx.globalCompositeOperation = 'screen';
          const wallGlow = ctx.createRadialGradient(curPx, curPy, 2, curPx, curPy, glowR);
          wallGlow.addColorStop(0, `rgba(180, 255, 240, ${0.65 * smoothGateHover * s1Alpha})`);
          wallGlow.addColorStop(0.45, `rgba(0, 212, 255, ${0.38 * smoothGateHover * s1Alpha})`);
          wallGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = wallGlow;
          ctx.fillRect(curPx - glowR, curPy - glowR, glowR * 2, glowR * 2);
          ctx.restore();
        }

        // Stone fragments breaking outward into space (00:02)
        if (breakProgress > 0.03) {
          ctx.globalCompositeOperation = 'source-over';
          fragments.forEach((f) => {
            const d = (f.dist + breakProgress * f.speed) * Math.min(width, height);
            const fx = width * 0.5 + Math.cos(f.ang) * d;
            const fy = height * 0.5 + Math.sin(f.ang) * d;
            const scale = 1 + breakProgress * 1.4;
            ctx.save();
            ctx.translate(fx, fy);
            ctx.rotate(f.rot + breakProgress * 1.6);
            ctx.globalAlpha = s1Alpha * (1 - breakProgress * 0.7);
            ctx.fillStyle = '#1b1d18';
            ctx.strokeStyle = 'rgba(0, 212, 255, 0.25)';
            ctx.lineWidth = 1;
            ctx.fillRect(-f.w * 0.5 * scale, -f.h * 0.5 * scale, f.w * scale, f.h * scale);
            ctx.strokeRect(-f.w * 0.5 * scale, -f.h * 0.5 * scale, f.w * scale, f.h * scale);
            ctx.restore();
          });
        }
        ctx.restore();
      }

      // =========================================================
      // SCENE 2 (0.14 -> 0.36): Black Hole with Bright White & Yellow Flame Accretion
      // =========================================================
      const s2In = smoothstep(0.12, 0.21, p);
      const s2Out = 1 - smoothstep(0.28, 0.37, p);
      const s2Alpha = s2In * s2Out;
      if (s2Alpha > 0.01) {
        const cx = width * 0.5 - smoothMx * 20;
        const cy = height * 0.5 - smoothMy * 15;
        const zoomScale = 0.65 + smoothstep(0.12, 0.36, p) * 1.15;
        const outerR = Math.min(width, height) * 0.38 * zoomScale;
        const holeR = outerR * 0.42;
        const flameFlicker = 0.92 + 0.08 * Math.sin(t * 7.5);

        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        // Bright white & golden-yellow flame accretion halo around the black hole
        const auraGrad = ctx.createRadialGradient(cx, cy, holeR * 0.86, cx, cy, outerR * 1.32);
        auraGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        auraGrad.addColorStop(0.08, `rgba(255, 255, 255, ${0.98 * flameFlicker * s2Alpha})`);
        auraGrad.addColorStop(0.20, `rgba(255, 238, 150, ${0.88 * flameFlicker * s2Alpha})`);
        auraGrad.addColorStop(0.38, `rgba(255, 175, 45, ${0.58 * s2Alpha})`);
        auraGrad.addColorStop(0.62, `rgba(255, 105, 15, ${0.24 * s2Alpha})`);
        auraGrad.addColorStop(0.82, `rgba(0, 120, 255, ${0.12 * s2Alpha})`);
        auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, outerR * 1.32, 0, Math.PI * 2);
        ctx.fill();

        // Orbiting smooth white-yellow flame wisps around the event horizon (no hard stroke lines)
        for (let i = 0; i < 7; i++) {
          const ang = t * (0.75 + i * 0.14) + (i * Math.PI * 2) / 7;
          const dist = holeR * (1.14 + (i % 2) * 0.16);
          const nx = cx + Math.cos(ang) * dist;
          const ny = cy + Math.sin(ang) * dist;
          const cloudR = outerR * (0.34 + (i % 3) * 0.06);
          const cloudGrad = ctx.createRadialGradient(nx, ny, 2, nx, ny, cloudR);
          cloudGrad.addColorStop(0, `rgba(255, 252, 225, ${0.42 * flameFlicker * s2Alpha})`);
          cloudGrad.addColorStop(0.35, `rgba(255, 210, 80, ${0.28 * s2Alpha})`);
          cloudGrad.addColorStop(0.7, `rgba(255, 120, 20, ${0.10 * s2Alpha})`);
          cloudGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = cloudGrad;
          ctx.beginPath();
          ctx.arc(nx, ny, cloudR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Pure pitch-black Event Horizon center
        ctx.globalCompositeOperation = 'source-over';
        const horizonGrad = ctx.createRadialGradient(cx, cy, holeR * 0.72, cx, cy, holeR * 1.10);
        horizonGrad.addColorStop(0, '#000000');
        horizonGrad.addColorStop(0.80, '#000000');
        horizonGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = horizonGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, holeR * 1.10, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // =========================================================
      // SCENE 3 (0.31 -> 0.51): Bottom Ocean/Ridge Waves + Golden Sun (00:04-00:05)
      // =========================================================
      const s3In = smoothstep(0.30, 0.38, p);
      const s3Out = 1 - smoothstep(0.45, 0.53, p);
      const s3Alpha = s3In * s3Out;
      if (s3Alpha > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        // Warm golden sun hitting the bottom ocean/mountain ridges from top-center-right
        const sunX = width * 0.62 - smoothMx * 20;
        const sunY = height * 0.44 - smoothMy * 12;
        const sunGrad = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, Math.max(width, height) * 0.46);
        sunGrad.addColorStop(0, `rgba(255, 232, 175, ${0.42 * s3Alpha})`);
        sunGrad.addColorStop(0.28, `rgba(255, 190, 95, ${0.16 * s3Alpha})`);
        sunGrad.addColorStop(0.65, `rgba(0, 140, 255, ${0.08 * s3Alpha})`);
        sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, width, height);

        // Dark blue glowing ocean/ridge lines anchored in bottom 36% (like 00:04-00:05)
        const rows = 18;
        const cols = 48;
        const topY = height * 0.68 - smoothMy * 14;
        const fly = (p - 0.30) * 14 + t * 0.7;

        for (let r = 0; r < rows; r++) {
          const depth = r / (rows - 1);
          const yBase = topY + Math.pow(depth, 1.35) * (height * 0.32);

          ctx.beginPath();
          for (let c = 0; c <= cols; c++) {
            const u = c / cols;
            const px = u * width;
            const wave =
              Math.sin(u * 7.5 + fly + r * 0.55) * (10 + depth * 18) +
              Math.cos(u * 13.0 - fly * 0.7 + r * 0.8) * (5 + depth * 8);
            const py = yBase - wave;
            if (c === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }

          const lineGrad = ctx.createLinearGradient(0, yBase - 20, width, yBase + 20);
          lineGrad.addColorStop(0, `rgba(0, 102, 255, ${(0.25 + depth * 0.45) * s3Alpha})`);
          lineGrad.addColorStop(0.58, `rgba(0, 212, 255, ${(0.45 + depth * 0.45) * s3Alpha})`);
          lineGrad.addColorStop(0.75, `rgba(255, 224, 150, ${(0.40 + depth * 0.35) * s3Alpha})`);
          lineGrad.addColorStop(1, `rgba(0, 120, 255, ${(0.25 + depth * 0.4) * s3Alpha})`);
          ctx.strokeStyle = lineGrad;
          ctx.lineWidth = 0.9 + depth * 1.1;
          ctx.stroke();
        }

        // Golden sunlit sparkle glints on the wave crests
        sunGlints.forEach((g) => {
          const depth = g.row / 17;
          const yBase = topY + Math.pow(depth, 1.35) * (height * 0.32);
          const gx = g.u * width;
          const gy =
            yBase -
            (Math.sin(g.u * 7.5 + fly + g.row * 0.55) * (10 + depth * 18) +
              Math.cos(g.u * 13.0 - fly * 0.7 + g.row * 0.8) * (5 + depth * 8));
          const flicker = 0.4 + 0.6 * Math.sin(t * 3.5 + g.phase);
          ctx.beginPath();
          ctx.arc(gx, gy, g.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 215, 130, ${flicker * 0.85 * s3Alpha})`;
          ctx.fill();
        });
        ctx.restore();
      }

      // =========================================================
      // SCENE 4 (0.47 -> 0.67): Translucent Cyan Ribbons -> White Sweep (00:06-00:07)
      // =========================================================
      const s4In = smoothstep(0.46, 0.54, p);
      const s4Out = 1 - smoothstep(0.61, 0.69, p);
      const s4Alpha = s4In * s4Out;
      if (s4Alpha > 0.01) {
        const whiteShift = smoothstep(0.56, 0.65, p);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        const ribbonCount = 9;
        for (let w = 0; w < ribbonCount; w++) {
          ctx.beginPath();
          const steps = 100;
          for (let i = 0; i <= steps; i++) {
            const u = i / steps;
            const x = u * width;
            const waveY =
              height * (0.58 - u * 0.16 + w * 0.015) +
              Math.sin(u * 4.6 + t * 1.4 + w * 0.28) * (height * 0.14) -
              smoothMy * 20;
            if (i === 0) ctx.moveTo(x, waveY);
            else ctx.lineTo(x, waveY);
          }

          const r = Math.round(0 + whiteShift * 255);
          const g = Math.round(180 + whiteShift * 75);
          const b = 255;
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(0.55 - w * 0.04) * s4Alpha})`;
          ctx.lineWidth = (2.6 - w * 0.2) + whiteShift * 3;
          ctx.stroke();
        }
        ctx.restore();
      }

      // =========================================================
      // SCENE 5 (0.63 -> 0.87): Pure White Outside Box + Vivid Blue Inside Box (00:08-00:09)
      // =========================================================
      const s5In = smoothstep(0.62, 0.70, p);
      const s5Out = 1 - smoothstep(0.82, 0.90, p);
      const s5Alpha = s5In * s5Out;
      if (s5Alpha > 0.01) {
        // Computed starfield
        ctx.save();
        stars.forEach((st) => {
          const sx = width * 0.5 + (st.x - smoothMx * 0.05 * (1 - st.z)) * width * 0.55;
          const sy = height * 0.5 + (st.y - smoothMy * 0.05 * (1 - st.z)) * height * 0.55;
          const twinkle = 0.35 + 0.65 * Math.sin(t * 1.8 + st.twinkleOffset);
          ctx.beginPath();
          ctx.arc(sx, sy, st.size, 0, Math.PI * 2);
          ctx.fillStyle = st.cyan
            ? `rgba(0, 212, 255, ${twinkle * 0.7 * s5Alpha})`
            : `rgba(255, 255, 255, ${twinkle * 0.6 * s5Alpha})`;
          ctx.fill();
        });
        ctx.restore();

        if (flowerImg.complete && flowerImg.naturalWidth > 0) {
          const breathe = 1 + Math.sin(t * 1.15) * 0.02;
          const targetH = Math.min(height * 0.90, width * 0.64) * breathe;
          const aspect = flowerImg.naturalWidth / flowerImg.naturalHeight;
          const targetW = targetH * aspect;

          // Flower moves freely with cursor
          const cursorMoveX = smoothMx * 110;
          const cursorMoveY = smoothMy * 85;
          const cursorRot = smoothMx * 0.12 + smoothMy * 0.05;

          const baseCenterX = width > 768 ? width * 0.67 : width * 0.5;
          const baseCenterY = height * 0.5;
          const flowerCenterX = baseCenterX + cursorMoveX;
          const flowerCenterY = baseCenterY + cursorMoveY;

          // HUD Focus Box (like 00:09)
          const boxW = Math.min(270, width * 0.32);
          const boxH = boxW;
          const boxX = baseCenterX - boxW * 0.5;
          const boxY = baseCenterY - boxH * 0.5;

          const drawTransformedFlower = (filterStr, alphaMult) => {
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.globalAlpha = s5Alpha * alphaMult;
            ctx.filter = filterStr;
            ctx.translate(flowerCenterX, flowerCenterY);
            ctx.rotate(cursorRot);
            ctx.drawImage(flowerImg, -targetW * 0.5, -targetH * 0.5, targetW, targetH);
            ctx.restore();
          };

          // 1) OUTSIDE BOX: Pure bright glowing WHITE silhouette (like 00:08-00:09)
          drawTransformedFlower('grayscale(1) brightness(3.4) contrast(1.4)', 1.0);

          // Soft white outer bloom aura
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const whiteBloom = ctx.createRadialGradient(
            flowerCenterX,
            flowerCenterY,
            10,
            flowerCenterX,
            flowerCenterY,
            targetH * 0.5
          );
          whiteBloom.addColorStop(0, `rgba(255, 255, 255, ${0.35 * s5Alpha})`);
          whiteBloom.addColorStop(0.45, `rgba(225, 245, 255, ${0.14 * s5Alpha})`);
          whiteBloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = whiteBloom;
          ctx.beginPath();
          ctx.arc(flowerCenterX, flowerCenterY, targetH * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // 2) INSIDE BOX: Vivid electric-blue & cyan colored flower
          ctx.save();
          ctx.beginPath();
          ctx.rect(boxX, boxY, boxW, boxH);
          ctx.clip();

          ctx.fillStyle = '#00040d';
          ctx.fillRect(boxX, boxY, boxW, boxH);

          drawTransformedFlower('saturate(2.3) contrast(1.3) brightness(1.1)', 1.0);

          // Rich electric cyan/cobalt color pass inside box
          ctx.globalCompositeOperation = 'color';
          const innerColor = ctx.createRadialGradient(
            flowerCenterX,
            flowerCenterY,
            10,
            flowerCenterX,
            flowerCenterY,
            boxW * 0.85
          );
          innerColor.addColorStop(0, `rgba(0, 225, 255, ${0.95 * s5Alpha})`);
          innerColor.addColorStop(0.6, `rgba(0, 102, 255, ${0.85 * s5Alpha})`);
          innerColor.addColorStop(1, `rgba(56, 189, 248, ${0.65 * s5Alpha})`);
          ctx.fillStyle = innerColor;
          ctx.fillRect(boxX, boxY, boxW, boxH);
          ctx.restore();

          // 3) Crisp 1px white HUD Bounding Box + Cyan Corner Ticks
          ctx.save();
          ctx.globalAlpha = s5Alpha;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.lineWidth = 1;
          ctx.strokeRect(boxX, boxY, boxW, boxH);

          const tick = 16;
          ctx.strokeStyle = '#00D4FF';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(boxX, boxY + tick);
          ctx.lineTo(boxX, boxY);
          ctx.lineTo(boxX + tick, boxY);
          ctx.moveTo(boxX + boxW - tick, boxY);
          ctx.lineTo(boxX + boxW, boxY);
          ctx.lineTo(boxX + boxW, boxY + tick);
          ctx.moveTo(boxX, boxY + boxH - tick);
          ctx.lineTo(boxX, boxY + boxH);
          ctx.lineTo(boxX + tick, boxY + boxH);
          ctx.moveTo(boxX + boxW - tick, boxY + boxH);
          ctx.lineTo(boxX + boxW, boxY + boxH);
          ctx.lineTo(boxX + boxW, boxY + boxH - tick);
          ctx.stroke();
          ctx.restore();
        }
      }

      // =========================================================
      // SCENE 6 (0.85 -> 1.00): Soft Volumetric Golden Light Finale (00:10-00:11)
      // =========================================================
      const s6Alpha = smoothstep(0.84, 0.94, p);
      if (s6Alpha > 0.01) {
        const beamPulse = 0.90 + 0.10 * Math.sin(t * 0.85);
        const driftX = Math.sin(t * 0.45) * 18 - smoothMx * 26;
        const driftY = Math.cos(t * 0.38) * 12 - smoothMy * 16;

        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        // Soft, ultra-feathered diagonal volumetric light shaft (zero hard polygon edges)
        ctx.save();
        ctx.translate(width * 0.62 + driftX, height * 0.44 + driftY);
        ctx.rotate(-0.46);
        const shaftW = Math.max(width, height) * 1.15;
        const shaftH = Math.min(width, height) * 0.34;
        ctx.scale(1, shaftH / shaftW);

        const shaftGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, shaftW * 0.52);
        shaftGrad.addColorStop(0, `rgba(255, 246, 226, ${0.78 * beamPulse * s6Alpha})`);
        shaftGrad.addColorStop(0.28, `rgba(255, 198, 128, ${0.42 * beamPulse * s6Alpha})`);
        shaftGrad.addColorStop(0.62, `rgba(190, 105, 42, ${0.14 * beamPulse * s6Alpha})`);
        shaftGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shaftGrad;
        ctx.beginPath();
        ctx.arc(0, 0, shaftW * 0.52, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Secondary warm sun source glow at top-right edge
        const sunOrigin = ctx.createRadialGradient(
          width * 0.92,
          height * 0.16,
          10,
          width * 0.92,
          height * 0.16,
          Math.max(width, height) * 0.52
        );
        sunOrigin.addColorStop(0, `rgba(255, 250, 235, ${0.72 * beamPulse * s6Alpha})`);
        sunOrigin.addColorStop(0.35, `rgba(255, 185, 105, ${0.28 * beamPulse * s6Alpha})`);
        sunOrigin.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sunOrigin;
        ctx.fillRect(0, 0, width, height);

        // Animated floating golden dust motes drifting smoothly through the light
        sunMotes.forEach((m) => {
          m.x += m.vx;
          m.y += m.vy + Math.sin(t * 1.2 + m.phase) * 0.00012;
          if (m.x < 0) m.x = 1;
          if (m.y > 1) m.y = 0;
          const mx = m.x * width;
          const my = m.y * height;
          const shimmer = 0.30 + 0.70 * Math.sin(t * 2.2 + m.phase);
          ctx.beginPath();
          ctx.arc(mx, my, m.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 228, 175, ${shimmer * 0.65 * s6Alpha})`;
          ctx.fill();
        });

        ctx.restore();
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [scrollProgressRef, mouseRef]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none select-none"
      aria-hidden="true"
    />
  );
}
