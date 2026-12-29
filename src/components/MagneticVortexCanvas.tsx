"use client";

import React, { useEffect, useRef } from "react";
import { WORLD_LAND } from "@/data/worldLand";

interface DustParticle {
  x: number;
  y: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  orbit: number;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const DEG = Math.PI / 180;

function toVec3(lat: number, lon: number): Vec3 {
  const phi = lat * DEG;
  const lam = lon * DEG;
  return {
    x: Math.cos(phi) * Math.sin(lam),
    y: -Math.sin(phi),
    z: Math.cos(phi) * Math.cos(lam),
  };
}

function pointInPoly(lat: number, lon: number, poly: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const yi = poly[i][0];
    const xi = poly[i][1];
    const yj = poly[j][0];
    const xj = poly[j][1];
    const intersect =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

// Precompute 3D continent outline rings once
const LAND_RINGS_3D: Vec3[][] = WORLD_LAND.map((ring) =>
  ring.map(([lat, lon]) => toVec3(lat, lon))
);

// Precompute dense dot-matrix texture inside real continents (skipping extreme south pole noise)
function buildLandDots(): Vec3[] {
  const dots: Vec3[] = [];
  for (let lat = -70; lat <= 78; lat += 3.6) {
    const cosLat = Math.max(0.24, Math.cos(lat * DEG));
    const lonStep = 3.6 / cosLat;
    for (let lon = -180; lon < 180; lon += lonStep) {
      let hit = false;
      for (let i = 0; i < WORLD_LAND.length; i++) {
        if (pointInPoly(lat, lon, WORLD_LAND[i])) {
          hit = true;
          break;
        }
      }
      if (hit) dots.push(toVec3(lat, lon));
    }
  }
  return dots;
}

const LAND_DOTS_3D: Vec3[] = buildLandDots();

export function MagneticVortexCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let rafId = 0;
    let particles: DustParticle[] = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let yaw = -0.18; // Start with Europe / Africa / Middle East facing forward
    let yawVel = 0; // Inertial cursor-driven spin velocity
    let tiltOffsetX = 0;
    let tiltOffsetY = 0;
    let globeShiftX = 0;
    let globeShiftY = 0;
    let globeScale = 1;
    let globeScaleVel = 0;
    let proximity = 0; // Smooth 0..1 cursor closeness to globe
    let dragging = false;
    let lastDragX = 0;
    let lastDragY = 0;
    const pulses: Array<{ x: number; y: number; r: number; maxR: number }> = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = w * 0.5;
      const cy = h * 0.48;
      const count = Math.min(780, Math.floor((w * h) / 2100));
      const maxR = Math.max(w, h) * 0.62;

      particles = Array.from({ length: count }, () => {
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * maxR;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        return {
          x,
          y,
          ox: x,
          oy: y,
          vx: 0,
          vy: 0,
          size: Math.random() * 1.35 + 0.25,
          phase: Math.random() * Math.PI * 2,
          orbit: Math.random() * 0.8 + 0.2,
        };
      });

      if (prefersReduced) {
        drawFrame(true);
      }
    };

    const project = (
      p: Vec3,
      cosY: number,
      sinY: number,
      cosT: number,
      sinT: number,
      cosZ: number,
      sinZ: number
    ): Vec3 => {
      const x1 = p.x * cosY + p.z * sinY;
      const z1 = -p.x * sinY + p.z * cosY;
      const y2 = p.y * cosT - z1 * sinT;
      const z2 = p.y * sinT + z1 * cosT;
      return {
        x: x1 * cosZ - y2 * sinZ,
        y: x1 * sinZ + y2 * cosZ,
        z: z2,
      };
    };

    const drawEarth = (cx: number, cy: number, radius: number, isStatic: boolean) => {
      if (!isStatic) {
        // Measure cursor proximity to globe center
        const pdx = pointer.x - cx;
        const pdy = pointer.y - cy;
        const pDist = Math.hypot(pdx, pdy);
        const magnetField = radius * 2.35;
        const targetProx = pointer.active ? Math.max(0, 1 - pDist / magnetField) : 0;
        proximity += (targetProx - proximity) * 0.08;

        // Magnetic gravitational pull toward cursor + smooth spring back to center
        const maxShift = Math.min(38, radius * 0.16);
        const pullStrength = Math.pow(targetProx, 1.15);
        const targetShiftX = pointer.active ? (pdx / Math.max(1, magnetField)) * maxShift * 1.9 * pullStrength : 0;
        const targetShiftY = pointer.active ? (pdy / Math.max(1, magnetField)) * maxShift * 1.9 * pullStrength : 0;
        globeShiftX += (targetShiftX - globeShiftX) * 0.065;
        globeShiftY += (targetShiftY - globeShiftY) * 0.065;

        // Magnetic axis tilt toward cursor
        const targetTiltX = pointer.active ? (pdx / Math.max(1, w)) * 0.55 : 0;
        const targetTiltY = pointer.active ? (pdy / Math.max(1, h)) * 0.55 : 0;
        tiltOffsetX += (targetTiltX - tiltOffsetX) * 0.055;
        tiltOffsetY += (targetTiltY - tiltOffsetY) * 0.055;

        // Subtle spring scale on proximity / click pulse
        const targetScale = 1 + proximity * 0.035;
        globeScaleVel += (targetScale - globeScale) * 0.12;
        globeScaleVel *= 0.78;
        globeScale += globeScaleVel;

        // Calm steady spin + inertial momentum from cursor drag/steering
        yaw += 0.0009 + yawVel;
        if (!dragging) {
          yawVel *= 0.94;
        }
      }

      const gx = cx + globeShiftX;
      const gy = cy + globeShiftY;
      const rScaled = radius * globeScale;

      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosT = Math.cos(0.24 + tiltOffsetY);
      const sinT = Math.sin(0.24 + tiltOffsetY);
      const cosZ = Math.cos(-0.2 + tiltOffsetX);
      const sinZ = Math.sin(-0.2 + tiltOffsetX);

      // Subtle clean outer atmospheric mist (intensifies softly as cursor enters magnetic field)
      const halo = ctx.createRadialGradient(gx, gy, rScaled * 0.96, gx, gy, rScaled * 1.28);
      halo.addColorStop(0, `rgba(197, 255, 101, ${(0.06 + proximity * 0.09).toFixed(3)})`);
      halo.addColorStop(0.55, `rgba(197, 255, 101, ${(0.015 + proximity * 0.03).toFixed(3)})`);
      halo.addColorStop(1, "rgba(197, 255, 101, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(gx, gy, rScaled * 1.28, 0, Math.PI * 2);
      ctx.fill();

      // Clip cleanly inside the sphere disk
      ctx.save();
      ctx.beginPath();
      ctx.arc(gx, gy, rScaled, 0, Math.PI * 2);
      ctx.clip();

      // Clean, glassy dark obsidian ocean
      const ocean = ctx.createRadialGradient(
        gx - rScaled * 0.22,
        gy - rScaled * 0.22,
        rScaled * 0.05,
        gx,
        gy,
        rScaled
      );
      ocean.addColorStop(0, "rgba(14, 17, 22, 0.42)");
      ocean.addColorStop(0.82, "rgba(8, 10, 14, 0.54)");
      ocean.addColorStop(1, "rgba(197, 255, 101, 0.045)");
      ctx.fillStyle = ocean;
      ctx.fillRect(gx - rScaled, gy - rScaled, rScaled * 2, rScaled * 2);

      // Cursor specular light inside the sphere ocean
      if (proximity > 0.02 && !isStatic) {
        const spec = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, rScaled * 0.85);
        spec.addColorStop(0, `rgba(197, 255, 101, ${(0.1 * proximity).toFixed(3)})`);
        spec.addColorStop(1, "rgba(197, 255, 101, 0)");
        ctx.fillStyle = spec;
        ctx.fillRect(gx - rScaled, gy - rScaled, rScaled * 2, rScaled * 2);
      }

      // Graticule: delicate latitude & longitude wireframe
      ctx.lineWidth = 0.55;
      const lats = [-60, -30, 0, 30, 60];
      for (let li = 0; li < lats.length; li++) {
        const lat = lats[li] * DEG;
        const cLat = Math.cos(lat);
        const sLat = Math.sin(lat);
        ctx.beginPath();
        let drawing = false;
        for (let a = -180; a <= 180; a += 6) {
          const lam = a * DEG;
          const p = project(
            { x: cLat * Math.sin(lam), y: -sLat, z: cLat * Math.cos(lam) },
            cosY,
            sinY,
            cosT,
            sinT,
            cosZ,
            sinZ
          );
          if (p.z > 0) {
            const sx = gx + p.x * rScaled;
            const sy = gy + p.y * rScaled;
            if (!drawing) {
              ctx.moveTo(sx, sy);
              drawing = true;
            } else {
              ctx.lineTo(sx, sy);
            }
          } else {
            drawing = false;
          }
        }
        ctx.strokeStyle =
          lats[li] === 0
            ? `rgba(197, 255, 101, ${(0.12 + proximity * 0.1).toFixed(3)})`
            : `rgba(197, 255, 101, ${(0.055 + proximity * 0.045).toFixed(3)})`;
        ctx.stroke();
      }

      for (let lonDeg = 0; lonDeg < 180; lonDeg += 30) {
        const lam = lonDeg * DEG;
        ctx.beginPath();
        let drawing = false;
        for (let a = 0; a <= 360; a += 6) {
          const phi = a * DEG;
          const p = project(
            { x: Math.cos(phi) * Math.sin(lam), y: -Math.sin(phi), z: Math.cos(phi) * Math.cos(lam) },
            cosY,
            sinY,
            cosT,
            sinT,
            cosZ,
            sinZ
          );
          if (p.z > 0) {
            const sx = gx + p.x * rScaled;
            const sy = gy + p.y * rScaled;
            if (!drawing) {
              ctx.moveTo(sx, sy);
              drawing = true;
            } else {
              ctx.lineTo(sx, sy);
            }
          } else {
            drawing = false;
          }
        }
        ctx.strokeStyle = `rgba(197, 255, 101, ${(0.05 + proximity * 0.04).toFixed(3)})`;
        ctx.stroke();
      }

      // Real Natural Earth continent fills & crisp coastlines
      for (let rIdx = 0; rIdx < LAND_RINGS_3D.length; rIdx++) {
        const ring = LAND_RINGS_3D[rIdx];
        let frontCount = 0;
        const proj: Vec3[] = new Array(ring.length);
        for (let i = 0; i < ring.length; i++) {
          const pp = project(ring[i], cosY, sinY, cosT, sinT, cosZ, sinZ);
          proj[i] = pp;
          if (pp.z > 0) frontCount++;
        }
        if (frontCount === 0) continue;

        if (frontCount / proj.length >= 0.12) {
          ctx.beginPath();
          for (let i = 0; i < proj.length; i++) {
            const pp = proj[i];
            let px = pp.x;
            let py = pp.y;
            if (pp.z < 0) {
              const len = Math.hypot(px, py) || 1;
              px /= len;
              py /= len;
            }
            const sx = gx + px * rScaled;
            const sy = gy + py * rScaled;
            if (i === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.closePath();
          ctx.fillStyle = `rgba(197, 255, 101, ${(0.05 + proximity * 0.035).toFixed(3)})`;
          ctx.fill();
        }

        ctx.beginPath();
        let drawing = false;
        for (let i = 0; i < proj.length; i++) {
          const pp = proj[i];
          if (pp.z > 0.01) {
            const sx = gx + pp.x * rScaled;
            const sy = gy + pp.y * rScaled;
            if (!drawing) {
              ctx.moveTo(sx, sy);
              drawing = true;
            } else {
              ctx.lineTo(sx, sy);
            }
          } else {
            drawing = false;
          }
        }
        ctx.strokeStyle = `rgba(197, 255, 101, ${(0.28 + proximity * 0.18).toFixed(3)})`;
        ctx.lineWidth = 0.8 + proximity * 0.2;
        ctx.stroke();
      }

      // Fine glowing dot-matrix inside landmasses (brightens & swells magnetically under cursor!)
      const dotMagR = 135;
      for (let i = 0; i < LAND_DOTS_3D.length; i++) {
        const pp = project(LAND_DOTS_3D[i], cosY, sinY, cosT, sinT, cosZ, sinZ);
        if (pp.z <= 0.04) continue;
        let sx = gx + pp.x * rScaled;
        let sy = gy + pp.y * rScaled;
        let boost = 0;
        if (pointer.active && !isStatic) {
          const mdx = pointer.x - sx;
          const mdy = pointer.y - sy;
          const md = Math.hypot(mdx, mdy);
          if (md < dotMagR) {
            boost = 1 - md / dotMagR;
            // Subtle magnetic tug pulling nearby land dots slightly toward cursor
            sx += (mdx / (md + 1)) * boost * 4.5;
            sy += (mdy / (md + 1)) * boost * 4.5;
          }
        }
        const alpha = Math.min(0.88, 0.08 + pp.z * 0.18 + boost * 0.55);
        const dotR = 0.55 + pp.z * 0.4 + boost * 1.05;
        ctx.fillStyle = `rgba(197, 255, 101, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, dotR, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // Razor-sharp sphere limb hairline
      ctx.beginPath();
      ctx.arc(gx, gy, rScaled, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(197, 255, 101, ${(0.24 + proximity * 0.18).toFixed(3)})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Luminous magnetic limb arc locking onto the side facing the cursor
      if (proximity > 0.04 && !isStatic) {
        const angleToCursor = Math.atan2(pointer.y - gy, pointer.x - gx);
        ctx.beginPath();
        ctx.arc(gx, gy, rScaled + 1.5, angleToCursor - 0.55, angleToCursor + 0.55);
        ctx.strokeStyle = `rgba(197, 255, 101, ${(proximity * 0.62).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Click shockwave pulse rings
      for (let i = pulses.length - 1; i >= 0; i--) {
        const wave = pulses[i];
        wave.r += 8;
        const prog = wave.r / wave.maxR;
        if (prog >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(197, 255, 101, ${(0.34 * (1 - prog)).toFixed(3)})`;
        ctx.lineWidth = 1.3 * (1 - prog * 0.5);
        ctx.stroke();
      }

      // Delicate counter-tilted orbital ring with moving glowing satellite beacon
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(-0.28 + tiltOffsetX * 0.45);
      const orbitRx = rScaled * 1.24;
      const orbitRy = rScaled * 0.34;
      ctx.beginPath();
      ctx.ellipse(0, 0, orbitRx, orbitRy, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(197, 255, 101, ${(0.12 + proximity * 0.1).toFixed(3)})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      const satA = yaw * 2.4;
      const satX = Math.cos(satA) * orbitRx;
      const satY = Math.sin(satA) * orbitRy;
      ctx.fillStyle = "rgba(197, 255, 101, 0.92)";
      ctx.shadowColor = "rgba(197, 255, 101, 0.85)";
      ctx.shadowBlur = 10 + proximity * 8;
      ctx.beginPath();
      ctx.arc(satX, satY, 2.2 + proximity * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawFrame = (isStatic = false) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.48;
      const time = performance.now() * 0.00025;
      const maxDist = Math.max(w, h) * 0.8;

      // Ambient shimmering magnetic dust vortex
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - cx;
        const dy = p.y - cy;
        const dist = Math.hypot(dx, dy) + 0.001;

        if (!isStatic) {
          const swirl = 0.0009 * p.orbit;
          p.vx += (-dy / dist) * swirl * dist + (p.ox - p.x) * 0.0008;
          p.vy += (dx / dist) * swirl * dist + (p.oy - p.y) * 0.0008;

          if (pointer.active) {
            const mx = p.x - pointer.x;
            const my = p.y - pointer.y;
            const md = Math.hypot(mx, my) + 0.001;
            if (md < 210) {
              const force = (1 - md / 210) * 0.65;
              const pull = md < 95 ? -force : force * 0.28;
              p.vx += (mx / md) * pull;
              p.vy += (my / md) * pull;
            }
          }

          p.vx *= 0.965;
          p.vy *= 0.965;
          p.x += p.vx;
          p.y += p.vy;
        }

        const shimmer = 0.2 + (Math.sin(time * 3 + p.phase) + 1) * 0.22;
        const alpha = Math.max(0.03, shimmer * (1 - Math.min(dist / maxDist, 0.8)));

        ctx.beginPath();
        ctx.fillStyle = `rgba(198, 255, 105, ${alpha.toFixed(3)})`;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rotating real-map 3D Earth globe right in the center
      const globeRadius = Math.max(125, Math.min(w * 0.36, h * 0.34, 280));
      drawEarth(cx, cy, globeRadius, isStatic);
    };

    const tick = () => {
      if (!document.hidden) {
        drawFrame(false);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        yaw += dx * 0.006;
        yawVel = dx * 0.00075;
        tiltOffsetY = Math.max(-0.55, Math.min(0.55, tiltOffsetY + dy * 0.003));
        lastDragX = e.clientX;
        lastDragY = e.clientY;
      } else if (pointer.active && !prefersReduced) {
        // Gentle magnetic spin push as cursor sweeps near the globe
        const dx = e.clientX - pointer.x;
        const cx = w * 0.5;
        const cy = h * 0.48;
        if (Math.hypot(e.clientX - cx, e.clientY - cy) < Math.min(w, h) * 0.45) {
          yawVel += dx * 0.000045;
          yawVel = Math.max(-0.022, Math.min(0.022, yawVel));
        }
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button, input")) return;
      dragging = true;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      if (!prefersReduced) {
        globeScaleVel += 0.018;
        pulses.push({ x: e.clientX, y: e.clientY, r: 10, maxR: Math.max(w, h) * 0.36 });
      }
    };
    const onPointerUp = () => {
      dragging = false;
    };
    const onPointerLeave = () => {
      pointer.active = false;
      dragging = false;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <canvas
      id="vortex"
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-95"
    />
  );
}
