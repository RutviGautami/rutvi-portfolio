import React, { useEffect, useRef } from 'react';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

export default function ScrollCanvasEngine({ scrollProgressRef, mouseRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });

    const archImg = new Image();
    archImg.src = './assets/forest-arch.jpg';

    const venusImg = new Image();
    venusImg.src = './assets/venus.jpg';

    const flowerImg = new Image();
    flowerImg.src = './assets/hero-flower.jpg';

    // 3D Starfield with depth Z
    const stars = Array.from({ length: 260 }, () => ({
      x: (Math.random() - 0.5) * 2.4,
      y: (Math.random() - 0.5) * 2.4,
      z: Math.random(),
      size: Math.random() * 1.7 + 0.4,
      twinkleOffset: Math.random() * Math.PI * 2,
      cyan: Math.random() > 0.62,
    }));

    // Foreground & midground Depth-of-Field (DOF) bokeh particles
    const bokehMotes = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.3 + Math.random() * 0.7, // depth factor for parallax & blur size
      vx: (Math.random() - 0.5) * 0.00025,
      vy: -0.00015 - Math.random() * 0.0003,
      r: 4 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
    }));

    // 3D Textured Stone Gate Chunks mapped to the actual Inverted-U stone walls (left pillar, top arch, right pillar)
    const wallChunks = Array.from({ length: 28 }, (_, i) => {
      // Distribute chunks along left pillar (0..9), top arch (10..18), right pillar (19..27)
      let u, v;
      if (i < 10) {
        u = 0.33 + Math.random() * 0.08;
        v = 0.43 + (i / 10) * 0.40;
      } else if (i < 19) {
        const ang = Math.PI + ((i - 10) / 8) * Math.PI;
        u = 0.495 + Math.cos(ang) * 0.13;
        v = 0.43 + Math.sin(ang) * 0.22;
      } else {
        u = 0.58 + Math.random() * 0.08;
        v = 0.43 + ((i - 19) / 9) * 0.40;
      }
      const outAng = Math.atan2(v - 0.52, u - 0.495) + (Math.random() - 0.5) * 0.45;
      return {
        u,
        v,
        uw: 0.045 + Math.random() * 0.035,
        vh: 0.065 + Math.random() * 0.055,
        outAng,
        speed: 0.35 + Math.random() * 0.65,
        rotSpeed: (Math.random() - 0.5) * 3.2,
      };
    });

    // Golden sun glints on 3D ocean waves (Scene 3)
    const sunGlints = Array.from({ length: 42 }, () => ({
      u: 0.12 + Math.random() * 0.76,
      row: Math.floor(Math.random() * 16),
      phase: Math.random() * Math.PI * 2,
      r: 1.4 + Math.random() * 2.8,
    }));

    // Floating golden dust motes for Scene 6 sunbeam finale
    const sunMotes = Array.from({ length: 52 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: -0.00025 - Math.random() * 0.00035,
      vy: 0.00012 + Math.random() * 0.00028,
      r: 1.0 + Math.random() * 2.6,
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
      // SCENE 2 (0.09 -> 0.36): Planet Venus Emerging Behind Shattering Gate
      // =========================================================
      const s2In = smoothstep(0.09, 0.21, p);
      const s2Out = 1 - smoothstep(0.31, 0.39, p);
      const s2Alpha = s2In * s2Out;
      if (s2Alpha > 0.01) {
        const venusToSun = smoothstep(0.26, 0.35, p);
        const sunTargetX = width * 0.62 - smoothMx * 22;
        const sunTargetY = height * 0.49 - smoothMy * 14;
        const baseCx = width * 0.5 - smoothMx * 22;
        const baseCy = height * 0.5 - smoothMy * 16;
        const cx = baseCx + (sunTargetX - baseCx) * venusToSun;
        const cy = baseCy + (sunTargetY - baseCy) * venusToSun;

        const baseZoom = 0.42 + smoothstep(0.09, 0.28, p) * 0.78;
        const targetSunZoom = (Math.min(width, height) * 0.055) / Math.max(1, Math.min(width, height) * 0.34);
        const zoomScale = baseZoom + (targetSunZoom - baseZoom) * venusToSun;
        const planetR = Math.min(width, height) * 0.34 * zoomScale;
        const flameFlicker = 0.94 + 0.06 * Math.sin(t * 2.4);

        ctx.save();

        // 1) Luminous Golden-White Atmospheric Corona behind Venus
        ctx.globalCompositeOperation = 'screen';
        const coronaGrad = ctx.createRadialGradient(cx, cy, planetR * 0.55, cx, cy, planetR * 1.48);
        coronaGrad.addColorStop(0, `rgba(255, 244, 200, ${0.42 * flameFlicker * s2Alpha})`);
        coronaGrad.addColorStop(0.35, `rgba(255, 195, 85, ${0.32 * s2Alpha})`);
        coronaGrad.addColorStop(0.70, `rgba(255, 125, 30, ${0.12 * s2Alpha})`);
        coronaGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = coronaGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, planetR * 1.48, 0, Math.PI * 2);
        ctx.fill();

        // 2) Render 3D CG Planet Venus with gentle slow rotation & mouse tilt
        if (venusImg.complete && venusImg.naturalWidth > 0) {
          const vSize = planetR * 2.25;
          const vAspect = venusImg.naturalWidth / venusImg.naturalHeight;
          const drawW = vAspect >= 1 ? vSize * vAspect : vSize;
          const drawH = vAspect >= 1 ? vSize : vSize / vAspect;

          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = s2Alpha;
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.035 + smoothMx * 0.06);
          ctx.drawImage(venusImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
          ctx.restore();
        }

        // 3) Soft golden-white sunlit crescent rim shimmer
        ctx.globalCompositeOperation = 'screen';
        const rimGrad = ctx.createRadialGradient(
          cx - planetR * 0.25,
          cy - planetR * 0.20,
          planetR * 0.2,
          cx,
          cy,
          planetR * 1.05
        );
        rimGrad.addColorStop(0, `rgba(255, 250, 225, ${0.14 * flameFlicker * s2Alpha})`);
        rimGrad.addColorStop(0.65, `rgba(255, 200, 90, ${0.10 * s2Alpha})`);
        rimGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rimGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, planetR * 1.05, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // =========================================================
      // SCENE 1 (0.00 -> 0.23): Stone Gate + Wall Hover + Gate Destruction Reveal
      // =========================================================
      const s1Alpha = 1 - smoothstep(0.14, 0.24, p);
      if (s1Alpha > 0.01 && archImg.complete && archImg.naturalWidth > 0) {
        const breakProgress = smoothstep(0.06, 0.23, p);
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
        const offsetX = (width - drawW) * 0.5 - smoothMx * 20;
        const offsetY = (height - drawH) * 0.5 - smoothMy * 14;

        const normX = (smoothMx + 1) * 0.5;
        const normY = (smoothMy + 1) * 0.5;
        const curPx = normX * width;
        const curPy = normY * height;
        const ix = (curPx - offsetX) / drawW;
        const iy = (curPy - offsetY) / drawH;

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
        // Cut an expanding shattered hole through the center of the gate as walls break apart so Venus shines through!
        if (breakProgress > 0.02) {
          const holeR = Math.max(width, height) * breakProgress * 0.92;
          ctx.beginPath();
          ctx.rect(0, 0, width, height);
          ctx.arc(width * 0.5, height * 0.5, holeR, 0, Math.PI * 2);
          ctx.clip('evenodd');
        }

        ctx.globalAlpha = s1Alpha * (1 - breakProgress * 0.55);
        ctx.drawImage(archImg, offsetX, offsetY, drawW, drawH);

        // Wall-only local illumination (+1cm margin)
        if (smoothGateHover > 0.015 && breakProgress < 0.4) {
          const glowR = Math.max(58, Math.min(width, height) * 0.09);
          const X = (u) => offsetX + u * drawW;
          const Y = (v) => offsetY + v * drawH;

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(X(0.325) - 38, Y(0.85) + 38);
          ctx.lineTo(X(0.325) - 38, Y(0.43));
          ctx.ellipse(X(0.495), Y(0.43), drawW * 0.168 + 38, drawH * 0.295 + 38, 0, Math.PI, 0, false);
          ctx.lineTo(X(0.67) + 38, Y(0.85) + 38);
          ctx.closePath();
          ctx.moveTo(X(0.412) + 22, Y(0.85) + 38);
          ctx.lineTo(X(0.412) + 22, Y(0.43));
          ctx.ellipse(X(0.498), Y(0.43), Math.max(10, drawW * 0.088 - 22), Math.max(10, drawH * 0.145 - 22), 0, Math.PI, 0, false);
          ctx.lineTo(X(0.582) - 22, Y(0.85) + 38);
          ctx.closePath();
          ctx.clip('evenodd');

          ctx.beginPath();
          ctx.arc(curPx, curPy, glowR, 0, Math.PI * 2);
          ctx.clip();

          ctx.globalAlpha = s1Alpha * (1 - breakProgress * 0.55) * smoothGateHover * 0.95;
          ctx.filter = 'brightness(2.6) contrast(1.25)';
          ctx.drawImage(archImg, offsetX, offsetY, drawW, drawH);
          ctx.filter = 'none';

          ctx.globalCompositeOperation = 'screen';
          const wallGlow = ctx.createRadialGradient(curPx, curPy, 2, curPx, curPy, glowR);
          wallGlow.addColorStop(0, `rgba(180, 255, 240, ${0.65 * smoothGateHover * s1Alpha})`);
          wallGlow.addColorStop(0.45, `rgba(0, 212, 255, ${0.38 * smoothGateHover * s1Alpha})`);
          wallGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = wallGlow;
          ctx.fillRect(curPx - glowR, curPy - glowR, glowR * 2, glowR * 2);
          ctx.restore();
        }

        // Volumetric 3D depth fog + animated god-ray shimmer
        ctx.globalCompositeOperation = 'screen';
        const rayPulse = 0.85 + 0.15 * Math.sin(t * 0.9);
        const rayGrad = ctx.createRadialGradient(
          width * 0.78 - smoothMx * 12,
          height * 0.08,
          10,
          width * 0.55,
          height * 0.48,
          Math.max(width, height) * 0.78
        );
        rayGrad.addColorStop(0, `rgba(200, 242, 255, ${0.18 * rayPulse * s1Alpha})`);
        rayGrad.addColorStop(0.42, `rgba(0, 212, 255, ${0.06 * rayPulse * s1Alpha})`);
        rayGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rayGrad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();

        // Real textured stone chunks breaking off the gate walls and flying outward in 3D
        if (breakProgress > 0.02) {
          ctx.save();
          wallChunks.forEach((c) => {
            const sx = c.u * archImg.naturalWidth;
            const sy = c.v * archImg.naturalHeight;
            const sw = c.uw * archImg.naturalWidth;
            const sh = c.vh * archImg.naturalHeight;

            const startX = offsetX + c.u * drawW;
            const startY = offsetY + c.v * drawH;
            const flyDist = breakProgress * c.speed * Math.min(width, height) * 0.85;
            const fx = startX + Math.cos(c.outAng) * flyDist;
            const fy = startY + Math.sin(c.outAng) * flyDist + breakProgress * breakProgress * 45;
            const dw = c.uw * drawW * (1 + breakProgress * 0.9);
            const dh = c.vh * drawH * (1 + breakProgress * 0.9);

            ctx.save();
            ctx.translate(fx, fy);
            ctx.rotate(breakProgress * c.rotSpeed);
            ctx.globalAlpha = s1Alpha * (1 - breakProgress * 0.65);
            ctx.drawImage(archImg, sx, sy, sw, sh, -dw * 0.5, -dh * 0.5, dw, dh);
            ctx.restore();
          });
          ctx.restore();
        }
      }

      // =========================================================
      // SCENE 3 (0.31 -> 0.51): Cinematic 3D Ocean Surface + Golden Sun Reflection
      // =========================================================
      const s3In = smoothstep(0.29, 0.36, p);
      const s3Out = 1 - smoothstep(0.47, 0.55, p);
      const s3Alpha = s3In * s3Out;
      if (s3Alpha > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        const horizonShift = (1 - s3In) * height * 0.14;
        const topY = height * 0.62 - smoothMy * 14 + horizonShift;
        const sunX = width * 0.62 - smoothMx * 22;
        const sunY = height * 0.49 - smoothMy * 14 - (1 - s3Out) * height * 0.06;

        // Atmospheric sky & sun halo
        const sunGrad = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, Math.max(width, height) * 0.52);
        sunGrad.addColorStop(0, `rgba(255, 242, 198, ${0.55 * s3Alpha})`);
        sunGrad.addColorStop(0.22, `rgba(255, 195, 100, ${0.24 * s3Alpha})`);
        sunGrad.addColorStop(0.58, `rgba(0, 145, 255, ${0.10 * s3Alpha})`);
        sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, width, height);

        // Crisp glowing sun disc + subtle horizontal anamorphic sun flare
        const sunR = Math.min(width, height) * 0.045;
        const discGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.15, sunX, sunY, sunR * 2.1);
        discGrad.addColorStop(0, `rgba(255, 252, 232, ${0.95 * s3Alpha})`);
        discGrad.addColorStop(0.45, `rgba(255, 220, 138, ${0.72 * s3Alpha})`);
        discGrad.addColorStop(0.75, `rgba(255, 175, 80, ${0.22 * s3Alpha})`);
        discGrad.addColorStop(1, 'rgba(255, 175, 80, 0)');
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR * 2.1, 0, Math.PI * 2);
        ctx.fillStyle = discGrad;
        ctx.fill();

        const flareW = width * 0.28;
        const flareGrad = ctx.createLinearGradient(sunX - flareW, sunY, sunX + flareW, sunY);
        flareGrad.addColorStop(0, 'rgba(255, 210, 130, 0)');
        flareGrad.addColorStop(0.5, `rgba(255, 238, 185, ${0.34 * s3Alpha})`);
        flareGrad.addColorStop(1, 'rgba(255, 210, 130, 0)');
        ctx.fillStyle = flareGrad;
        ctx.fillRect(sunX - flareW, sunY - 1.5, flareW * 2, 3);

        // Atmospheric horizon mist band + crisp horizon line
        const horizonGrad = ctx.createLinearGradient(0, topY - 48, 0, topY + 28);
        horizonGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        horizonGrad.addColorStop(0.55, `rgba(0, 195, 255, ${0.18 * s3Alpha})`);
        horizonGrad.addColorStop(0.75, `rgba(255, 215, 140, ${0.16 * s3Alpha})`);
        horizonGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = horizonGrad;
        ctx.fillRect(0, topY - 48, width, 76);

        const hLineGrad = ctx.createLinearGradient(0, topY, width, topY);
        hLineGrad.addColorStop(0, `rgba(0, 140, 255, ${0.15 * s3Alpha})`);
        hLineGrad.addColorStop(0.45, `rgba(0, 225, 255, ${0.42 * s3Alpha})`);
        hLineGrad.addColorStop(0.62, `rgba(255, 238, 185, ${0.65 * s3Alpha})`);
        hLineGrad.addColorStop(0.82, `rgba(0, 215, 255, ${0.38 * s3Alpha})`);
        hLineGrad.addColorStop(1, `rgba(0, 140, 255, ${0.15 * s3Alpha})`);
        ctx.beginPath();
        ctx.moveTo(0, topY);
        ctx.lineTo(width, topY);
        ctx.strokeStyle = hLineGrad;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Specular sun-path column reflecting across the 3D water
        const specGrad = ctx.createRadialGradient(sunX, height * 0.82, 10, sunX, height * 0.82, width * 0.26);
        specGrad.addColorStop(0, `rgba(255, 224, 150, ${0.26 * s3Alpha})`);
        specGrad.addColorStop(0.5, `rgba(0, 212, 255, ${0.12 * s3Alpha})`);
        specGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = specGrad;
        ctx.fillRect(0, topY, width, height - topY);

        const rows = 15;
        const cols = 64;
        const fly = (p - 0.30) * 14 + t * 0.7;
        const oceanToRibbon = smoothstep(0.45, 0.54, p);

        for (let r = 0; r < rows; r++) {
          const depth = r / (rows - 1);
          const yBase = topY + Math.pow(depth, 1.42) * (height - topY + 18);
          const rowPts = [];

          ctx.beginPath();
          for (let c = 0; c <= cols; c++) {
            const u = c / cols;
            const px = u * width;
            const wave =
              Math.sin(u * 7.2 + fly + r * 0.65) * (7 + depth * 22) +
              Math.cos(u * 13.5 - fly * 0.75 + r * 0.9) * (3.5 + depth * 9);
            const oceanY = yBase - wave;
            const ribbonTargetY =
              height * (0.58 - u * 0.18) +
              Math.sin(u * 4.2 + t * 1.35) * (height * 0.13) -
              smoothMy * 22;
            const py = oceanY + (ribbonTargetY - oceanY) * oceanToRibbon;
            rowPts.push({ px, py, wave, u });
            if (c === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }

          // Opaque/translucent deep-navy wave body (dissolves as swells merge into ribbon)
          if (oceanToRibbon < 0.98) {
            ctx.save();
            ctx.globalCompositeOperation = 'source-over';
            ctx.lineTo(width, height);
            ctx.lineTo(0, height);
            ctx.closePath();
            const bodyAlpha = 1 - oceanToRibbon;
            const bodyGrad = ctx.createLinearGradient(0, yBase - 24, 0, Math.min(height, yBase + 95));
            bodyGrad.addColorStop(0, `rgba(6, 26, 62, ${(0.72 + depth * 0.22) * bodyAlpha * s3Alpha})`);
            bodyGrad.addColorStop(0.45, `rgba(3, 12, 34, ${(0.86 + depth * 0.12) * bodyAlpha * s3Alpha})`);
            bodyGrad.addColorStop(1, `rgba(1, 5, 16, ${0.94 * bodyAlpha * s3Alpha})`);
            ctx.fillStyle = bodyGrad;
            ctx.fill();
            ctx.restore();
          }

          // Soft luminous outer rim glow + crisp cyan/gold wave rim
          ctx.beginPath();
          for (let c = 0; c < rowPts.length; c++) {
            if (c === 0) ctx.moveTo(rowPts[c].px, rowPts[c].py);
            else ctx.lineTo(rowPts[c].px, rowPts[c].py);
          }
          ctx.strokeStyle = `rgba(0, 195, 255, ${(0.12 + depth * 0.14) * s3Alpha})`;
          ctx.lineWidth = 3.5 + depth * 3.8;
          ctx.stroke();

          const lineGrad = ctx.createLinearGradient(0, yBase - 20, width, yBase + 20);
          lineGrad.addColorStop(0, `rgba(0, 115, 255, ${(0.25 + depth * 0.48) * s3Alpha})`);
          lineGrad.addColorStop(0.52, `rgba(0, 220, 255, ${(0.48 + depth * 0.45) * s3Alpha})`);
          lineGrad.addColorStop(0.62, `rgba(255, 235, 175, ${(0.62 + depth * 0.34) * s3Alpha})`);
          lineGrad.addColorStop(0.76, `rgba(0, 220, 255, ${(0.42 + depth * 0.42) * s3Alpha})`);
          lineGrad.addColorStop(1, `rgba(0, 115, 255, ${(0.25 + depth * 0.38) * s3Alpha})`);
          ctx.strokeStyle = lineGrad;
          ctx.lineWidth = 1.0 + depth * 1.45;
          ctx.stroke();

          // Bioluminescent wave crests & foam highlights on peaks
          const crestThresh = 6 + depth * 13;
          for (let c = 1; c < rowPts.length; c++) {
            const p0 = rowPts[c - 1];
            const p1 = rowPts[c];
            const peak = (p0.wave + p1.wave) * 0.5;
            if (peak > crestThresh) {
              const strength = Math.min(1, (peak - crestThresh) / (7 + depth * 12));
              const nearSun = Math.max(0, 1 - Math.abs(p1.px - sunX) / (width * 0.22));
              ctx.beginPath();
              ctx.moveTo(p0.px, p0.py);
              ctx.lineTo(p1.px, p1.py);
              ctx.strokeStyle =
                nearSun > 0.35
                  ? `rgba(255, 246, 206, ${strength * (0.48 + depth * 0.46) * s3Alpha})`
                  : `rgba(150, 248, 255, ${strength * (0.40 + depth * 0.52) * s3Alpha})`;
              ctx.lineWidth = 1.6 + depth * 2.0 * strength;
              ctx.stroke();
            }
          }
        }

        sunGlints.forEach((g) => {
          const depth = g.row / 15;
          const yBase = topY + Math.pow(depth, 1.42) * (height - topY + 18);
          const spread = (g.u - 0.62) * width * (0.35 + depth * 0.85);
          const gx = sunX + spread + Math.sin(t * 1.4 + g.phase) * (4 + depth * 10);
          const u = gx / width;
          const gy =
            yBase -
            (Math.sin(u * 7.2 + fly + g.row * 0.65) * (7 + depth * 22) +
              Math.cos(u * 13.5 - fly * 0.75 + g.row * 0.9) * (3.5 + depth * 9));
          const flicker = 0.35 + 0.65 * Math.sin(t * 3.2 + g.phase);
          const centerFalloff = Math.max(0, 1 - Math.abs(spread) / (width * 0.24));
          const alpha = flicker * (0.28 + 0.68 * centerFalloff) * s3Alpha;
          const streakW = (6 + g.r * 9) * (0.45 + depth * 1.35);
          const streakH = 1.0 + depth * 1.6;

          ctx.beginPath();
          ctx.ellipse(gx, gy, streakW * 1.6, streakH * 2.2, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 200, 110, ${alpha * 0.35})`;
          ctx.fill();

          ctx.beginPath();
          ctx.ellipse(gx, gy, streakW, streakH, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 242, 205, ${alpha * 0.92})`;
          ctx.fill();
        });

        // Subtle drifting bioluminescent sea-spray motes above the swells
        for (let m = 0; m < 18; m++) {
          const seed = m * 1.6180339;
          const mx = (((seed * 0.37 + t * 0.015) % 1) * width + width) % width;
          const rise = ((t * 0.08 + seed * 0.23) % 1);
          const my = topY + (1 - rise) * (height - topY) * 0.72 - 18;
          const mAlpha = Math.sin(rise * Math.PI) * 0.42 * s3Alpha;
          const nearSun = Math.abs(mx - sunX) < width * 0.18;
          ctx.beginPath();
          ctx.arc(mx, my, 1.1 + (m % 3) * 0.55, 0, Math.PI * 2);
          ctx.fillStyle = nearSun
            ? `rgba(255, 236, 175, ${mAlpha})`
            : `rgba(130, 242, 255, ${mAlpha})`;
          ctx.fill();
        }
        ctx.restore();
      }

      // =========================================================
      // SCENE 4 (0.47 -> 0.67): Filled 3D Twisting Silk Ribbon + Shedding Micro-Sparks
      // =========================================================
      const s4In = smoothstep(0.45, 0.52, p);
      const s4Out = 1 - smoothstep(0.65, 0.72, p);
      const s4Alpha = s4In * s4Out;
      if (s4Alpha > 0.01) {
        const whiteShift = smoothstep(0.54, 0.64, p);
        const morphToFlower = smoothstep(0.55, 0.66, p);
        const emergeFromOcean = 1 - s4In;
        const flowerTargetX = (width > 768 ? width * 0.67 : width * 0.5) + smoothMx * 110;
        const flowerTargetY = height * 0.5 + smoothMy * 85;
        const fAspect = flowerImg.complete && flowerImg.naturalWidth > 0 ? flowerImg.naturalWidth / flowerImg.naturalHeight : 16 / 9;
        const fTargetH = Math.min(height * 0.90, width * 0.64);
        const fTargetW = fTargetH * fAspect;

        // Exact normalized (nx, ny) contour of the left-half petals of hero-flower.jpg
        const flowerAnchors = [
          { nx: -0.02, ny: 0.48 },
          { nx: 0.125, ny: 0.415 },
          { nx: 0.065, ny: 0.22 },
          { nx: -0.055, ny: 0.265 },
          { nx: 0.095, ny: 0.11 },
          { nx: -0.012, ny: -0.14 },
          { nx: 0.23, ny: -0.375 },
        ];
        const sampleFlowerContour = (u) => {
          const scaled = u * (flowerAnchors.length - 1);
          const idx = Math.min(flowerAnchors.length - 2, Math.floor(scaled));
          const lt = scaled - idx;
          const p0 = flowerAnchors[Math.max(0, idx - 1)];
          const p1 = flowerAnchors[idx];
          const p2 = flowerAnchors[idx + 1];
          const p3 = flowerAnchors[Math.min(flowerAnchors.length - 1, idx + 2)];
          const lt2 = lt * lt;
          const lt3 = lt2 * lt;
          const cr = (a, b, c, d) =>
            0.5 * (2 * b + (-a + c) * lt + (2 * a - 5 * b + 4 * c - d) * lt2 + (-a + 3 * b - 3 * c + d) * lt3);
          return {
            x: flowerTargetX + cr(p0.nx, p1.nx, p2.nx, p3.nx) * fTargetW,
            y: flowerTargetY + cr(p0.ny, p1.ny, p2.ny, p3.ny) * fTargetH,
          };
        };

        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        const steps = 110;
        const topPts = [];
        const botPts = [];
        const contourPts = [];
        for (let i = 0; i <= steps; i++) {
          contourPts.push(sampleFlowerContour(i / steps));
        }
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const ribX = u * width;
          const ribY =
            height * (0.58 - u * 0.18 + emergeFromOcean * 0.06) +
            Math.sin(u * 4.2 + t * 1.35) * (height * 0.13) -
            smoothMy * 22;

          const targetPt = contourPts[i];
          const prevPt = contourPts[Math.max(0, i - 1)];
          const nextPt = contourPts[Math.min(steps, i + 1)];
          const tangAngle = Math.atan2(nextPt.y - prevPt.y, nextPt.x - prevPt.x);

          const x = ribX + (targetPt.x - ribX) * morphToFlower;
          const centerY = ribY + (targetPt.y - ribY) * morphToFlower;
          const twist = Math.sin(u * 5.5 - t * 1.8) * (24 + whiteShift * 18);
          const ribThick = 18 + Math.abs(twist) * 1.15;
          const flowerThick = 4.5 + Math.sin(u * Math.PI * 3) * 3.5 + (1 - u) * 3.0;
          const thickness = ribThick + (flowerThick - ribThick) * morphToFlower;

          // Smoothly orient cross-section normal to the exact petal contour
          const normAngle = -Math.PI * 0.5 + (tangAngle + Math.PI * 0.5 - (-Math.PI * 0.5)) * morphToFlower;
          const nx = Math.cos(normAngle) * thickness * 0.5;
          const ny = Math.sin(normAngle) * thickness * 0.5;
          topPts.push({ x: x + nx, y: centerY + ny });
          botPts.push({ x: x - nx, y: centerY - ny });
        }

        // Filled translucent volumetric silk ribbon
        ctx.beginPath();
        topPts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        for (let i = botPts.length - 1; i >= 0; i--) {
          ctx.lineTo(botPts[i].x, botPts[i].y);
        }
        ctx.closePath();

        const rCol = Math.round(0 + whiteShift * 255);
        const gCol = Math.round(195 + whiteShift * 60);
        const silkFill = ctx.createLinearGradient(0, height * 0.25, width, height * 0.75);
        silkFill.addColorStop(0, `rgba(0, 102, 255, ${0.18 * s4Alpha})`);
        silkFill.addColorStop(0.45, `rgba(${rCol}, ${gCol}, 255, ${0.42 * s4Alpha})`);
        silkFill.addColorStop(0.75, `rgba(220, 248, 255, ${(0.34 + whiteShift * 0.28) * s4Alpha})`);
        silkFill.addColorStop(1, `rgba(255, 255, 255, ${(0.22 + whiteShift * 0.35) * s4Alpha})`);
        ctx.fillStyle = silkFill;
        ctx.fill();

        // Bright specular silk edge highlights
        const drawRim = (pts, alpha, lw) => {
          ctx.beginPath();
          pts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
          ctx.strokeStyle = `rgba(${Math.round(140 + whiteShift * 115)}, 245, 255, ${alpha * s4Alpha})`;
          ctx.lineWidth = lw;
          ctx.stroke();
        };
        drawRim(topPts, 0.85, 2.2 + whiteShift * 1.4);
        drawRim(botPts, 0.58, 1.5 + whiteShift * 1.0);

        // Blooming bud halo at the flower center as the ribbon forms the half-flower silhouette
        if (morphToFlower > 0.12) {
          const budR = 36 + morphToFlower * 105;
          const budGrad = ctx.createRadialGradient(flowerTargetX, flowerTargetY, 2, flowerTargetX, flowerTargetY, budR);
          budGrad.addColorStop(0, `rgba(255, 255, 255, ${0.68 * morphToFlower * s4Alpha})`);
          budGrad.addColorStop(0.42, `rgba(120, 235, 255, ${0.34 * morphToFlower * s4Alpha})`);
          budGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = budGrad;
          ctx.beginPath();
          ctx.arc(flowerTargetX, flowerTargetY, budR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Glowing cyan and white micro-sparks shedding off the ribbon crest
        for (let s = 0; s < 26; s++) {
          const idx = Math.floor(((s / 26 + t * 0.08) % 1) * steps);
          const pt = topPts[idx] || topPts[0];
          const driftY = Math.sin(t * 2.5 + s) * 18 - (s % 4) * 6;
          const alpha = (0.38 + 0.62 * Math.sin(t * 3.8 + s * 1.7)) * s4Alpha;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y + driftY, 1.3 + (s % 3) * 0.7, 0, Math.PI * 2);
          ctx.fillStyle = s % 2 === 0 ? `rgba(210, 248, 255, ${alpha})` : `rgba(0, 212, 255, ${alpha})`;
          ctx.fill();
        }
        ctx.restore();
      }

      // =========================================================
      // SCENE 5 (0.63 -> 0.87): 3D Flower Hero (White Outside / Electric-Blue Inside Box)
      // =========================================================
      const s5In = smoothstep(0.61, 0.69, p);
      // Hold flower at full opacity until AFTER it aligns parallel to Scene 6's light line (p = 0.87)
      const s5Out = 1 - smoothstep(0.87, 0.94, p);
      const s5Alpha = s5In * s5Out;
      if (s5Alpha > 0.01) {
        ctx.save();
        stars.forEach((st) => {
          const sx = width * 0.5 + (st.x - smoothMx * 0.06 * (1 - st.z)) * width * 0.55;
          const sy = height * 0.5 + (st.y - smoothMy * 0.06 * (1 - st.z)) * height * 0.55;
          const twinkle = 0.35 + 0.65 * Math.sin(t * 1.8 + st.twinkleOffset);
          ctx.beginPath();
          ctx.arc(sx, sy, st.size, 0, Math.PI * 2);
          ctx.fillStyle = st.cyan
            ? `rgba(0, 212, 255, ${twinkle * 0.72 * s5Alpha})`
            : `rgba(255, 255, 255, ${twinkle * 0.62 * s5Alpha})`;
          ctx.fill();
        });
        ctx.restore();

        if (flowerImg.complete && flowerImg.naturalWidth > 0) {
          const breathe = 1 + Math.sin(t * 1.15) * 0.02;
          const flowerAlign = smoothstep(0.78, 0.86, p);
          const flowerToSun = smoothstep(0.86, 0.94, p);
          const bloomScale = 0.72 + 0.28 * s5In + flowerToSun * 0.28;
          const targetH = Math.min(height * 0.90, width * 0.64) * breathe * bloomScale;
          const aspect = flowerImg.naturalWidth / flowerImg.naturalHeight;
          const targetW = targetH * aspect;

          const cursorMoveX = smoothMx * 110;
          const cursorMoveY = smoothMy * 85;
          // Tilt flower down (-1.23 rad) so its stem/throat axis aligns parallel (-0.46 rad) to Scene 6's light beam
          const cursorRot = (smoothMx * 0.12 + smoothMy * 0.05) * (1 - flowerAlign) - 1.23 * flowerAlign;
          // 3D perspective foreshortening tilt
          const tiltScaleX = 1 - Math.abs(smoothMx) * 0.07;
          const tiltScaleY = 1 - Math.abs(smoothMy) * 0.05;

          const baseCenterX = width > 768 ? width * 0.67 : width * 0.5;
          const baseCenterY = height * 0.5;
          const flowerCenterX = baseCenterX + cursorMoveX;
          const flowerCenterY = baseCenterY + cursorMoveY;

          const startSize = Math.min(270, width * 0.32);
          const boxExpand = smoothstep(0.75, 0.87, p);
          const boxW = startSize + (width * 1.04 - startSize) * boxExpand;
          const boxH = startSize + (height * 1.04 - startSize) * boxExpand;
          const startX = baseCenterX - startSize * 0.5;
          const startY = baseCenterY - startSize * 0.5;
          const boxX = startX + (-width * 0.02 - startX) * boxExpand;
          const boxY = startY + (-height * 0.02 - startY) * boxExpand;

          const drawTransformedFlower = (filterStr, alphaMult) => {
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.globalAlpha = s5Alpha * alphaMult;
            ctx.filter = filterStr;
            ctx.translate(flowerCenterX, flowerCenterY);
            ctx.rotate(cursorRot);
            ctx.scale(tiltScaleX, tiltScaleY);
            ctx.drawImage(flowerImg, -targetW * 0.5, -targetH * 0.5, targetW, targetH);
            ctx.restore();
          };

          // Outside box: pure bright glowing white
          drawTransformedFlower('grayscale(1) brightness(3.4) contrast(1.4)', 1.0);

          const flowerToGold = smoothstep(0.78, 0.90, p);

          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const bloomR = targetH * (0.52 + flowerToGold * 0.55);
          const whiteBloom = ctx.createRadialGradient(
            flowerCenterX,
            flowerCenterY,
            10,
            flowerCenterX,
            flowerCenterY,
            bloomR
          );
          whiteBloom.addColorStop(
            0,
            `rgba(255, ${Math.round(255 - flowerToGold * 10)}, ${Math.round(255 - flowerToGold * 55)}, ${(0.38 + flowerToGold * 0.44) * s5Alpha})`
          );
          whiteBloom.addColorStop(
            0.45,
            `rgba(${Math.round(225 + flowerToGold * 30)}, ${Math.round(245 - flowerToGold * 48)}, ${Math.round(255 - flowerToGold * 130)}, ${(0.15 + flowerToGold * 0.28) * s5Alpha})`
          );
          whiteBloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = whiteBloom;
          ctx.beginPath();
          ctx.arc(flowerCenterX, flowerCenterY, bloomR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Inside box: vivid electric-blue & cyan shifting slowly into warm golden amber
          ctx.save();
          ctx.beginPath();
          ctx.rect(boxX, boxY, boxW, boxH);
          ctx.clip();

          ctx.fillStyle = '#00040d';
          ctx.fillRect(boxX, boxY, boxW, boxH);

          drawTransformedFlower('saturate(2.3) contrast(1.3) brightness(1.1)', 1.0);

          ctx.globalCompositeOperation = 'color';
          const innerColor = ctx.createRadialGradient(
            flowerCenterX,
            flowerCenterY,
            10,
            flowerCenterX,
            flowerCenterY,
            boxW * 0.85
          );
          innerColor.addColorStop(
            0,
            `rgba(${Math.round(0 + flowerToGold * 255)}, ${Math.round(225 + flowerToGold * 15)}, ${Math.round(255 - flowerToGold * 90)}, ${0.95 * s5Alpha})`
          );
          innerColor.addColorStop(
            0.6,
            `rgba(${Math.round(0 + flowerToGold * 255)}, ${Math.round(102 + flowerToGold * 78)}, ${Math.round(255 - flowerToGold * 185)}, ${0.85 * s5Alpha})`
          );
          innerColor.addColorStop(
            1,
            `rgba(${Math.round(56 + flowerToGold * 165)}, ${Math.round(189 - flowerToGold * 64)}, ${Math.round(248 - flowerToGold * 200)}, ${0.65 * s5Alpha})`
          );
          ctx.fillStyle = innerColor;
          ctx.fillRect(boxX, boxY, boxW, boxH);
          ctx.restore();

          // Soft fading box border glow (fades in smoothly after ribbon morph & fades out before sunbeam)
          const boxLineAlpha = s5Alpha * smoothstep(0.65, 0.72, p) * (1 - flowerToGold);
          if (boxLineAlpha > 0.01) {
            ctx.save();
            ctx.globalAlpha = boxLineAlpha;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
            ctx.lineWidth = 1;
            ctx.strokeRect(boxX, boxY, boxW, boxH);
            ctx.restore();
          }
        }
      }

      // =========================================================
      // SCENE 6 (0.85 -> 1.00): Cinematic Volumetric Golden Sunbeam Finale
      // =========================================================
      const s6Alpha = smoothstep(0.82, 0.91, p);
      if (s6Alpha > 0.01) {
        const beamPulse = 0.90 + 0.10 * Math.sin(t * 0.85);
        const beamFromFlower = 1 - smoothstep(0.82, 0.94, p);
        const driftX = Math.sin(t * 0.45) * 18 - smoothMx * 26;
        const driftY = Math.cos(t * 0.38) * 12 - smoothMy * 16;
        const flowerOriginX = (width > 768 ? width * 0.67 : width * 0.5) + smoothMx * 110;
        const flowerOriginY = height * 0.5 + smoothMy * 85;
        const originX = width * 0.92 + (flowerOriginX - width * 0.92) * beamFromFlower;
        const originY = height * 0.16 + (flowerOriginY - height * 0.16) * beamFromFlower;

        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        ctx.save();
        ctx.translate(
          width * 0.62 + (flowerOriginX - width * 0.62) * beamFromFlower + driftX,
          height * 0.44 + (flowerOriginY - height * 0.44) * beamFromFlower + driftY
        );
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

        const sunOrigin = ctx.createRadialGradient(
          originX,
          originY,
          10,
          originX,
          originY,
          Math.max(width, height) * 0.52
        );
        sunOrigin.addColorStop(0, `rgba(255, 250, 235, ${0.72 * beamPulse * s6Alpha})`);
        sunOrigin.addColorStop(0.35, `rgba(255, 185, 105, ${0.28 * beamPulse * s6Alpha})`);
        sunOrigin.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sunOrigin;
        ctx.fillRect(0, 0, width, height);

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

      // =========================================================
      // GLOBAL CINEMATIC 3D POST-PROCESSING: DOF Bokeh + Edge Vignette
      // =========================================================
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      bokehMotes.forEach((b) => {
        b.x += b.vx;
        b.y += b.vy;
        if (b.y < -0.05) b.y = 1.05;
        if (b.x < -0.05) b.x = 1.05;
        if (b.x > 1.05) b.x = -0.05;

        const bx = b.x * width - smoothMx * 35 * b.z;
        const by = b.y * height - smoothMy * 25 * b.z;
        const fade = 0.35 + 0.65 * Math.sin(t * 1.4 + b.phase);
        const bg = ctx.createRadialGradient(bx, by, 0, bx, by, b.r);
        const isWarm = p > 0.84 || (p > 0.14 && p < 0.34);
        bg.addColorStop(
          0,
          isWarm
            ? `rgba(255, 220, 150, ${0.055 * fade * b.z})`
            : `rgba(140, 225, 255, ${0.055 * fade * b.z})`
        );
        bg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(bx, by, b.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Soft cinematic edge vignette
      ctx.globalCompositeOperation = 'source-over';
      const vig = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.32,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78
      );
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(0, 0, 0, 0.52)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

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
