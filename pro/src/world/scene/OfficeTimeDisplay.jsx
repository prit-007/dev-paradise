import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { ACCENT_COLORS } from '../data/palette';
import { toIst } from '../data/timeOfDay';
import { useSceneState } from '../ui/sceneStore';

const MONTHS = [
  'JANUARY',
  'FEBRUARY',
  'MARCH',
  'APRIL',
  'MAY',
  'JUNE',
  'JULY',
  'AUGUST',
  'SEPTEMBER',
  'OCTOBER',
  'NOVEMBER',
  'DECEMBER',
];

const WEEKDAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const drawCalendarBoard = (ctx, ist) => {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, w, 46);

  ctx.fillStyle = ACCENT_COLORS.teal;
  ctx.fillRect(0, 42, w, 4);

  const month = MONTHS[ist.getMonth()];
  const year = ist.getFullYear();
  const weekday = WEEKDAYS[ist.getDay()];
  const dateNum = ist.getDate();
  const hh = String(ist.getHours()).padStart(2, '0');
  const mm = String(ist.getMinutes()).padStart(2, '0');
  const ss = String(ist.getSeconds()).padStart(2, '0');

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${month} ${year}`, 14, 24);

  ctx.fillStyle = '#3fb8ad';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`${hh}:${mm}:${ss} IST`, w - 14, 24);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${weekday} · ${dateNum} ${month.slice(0, 3)}`, 14, 68);

  const cellW = (w - 28) / 7;
  const startY = 90;

  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  DAY_LETTERS.forEach((letter, i) => {
    ctx.fillStyle = i === 0 || i === 6 ? '#64748b' : '#334155';
    ctx.fillText(letter, 14 + cellW * (i + 0.5), startY);
  });

  const firstDay = new Date(year, ist.getMonth(), 1).getDay();
  const daysInMonth = new Date(year, ist.getMonth() + 1, 0).getDate();

  ctx.font = '11px sans-serif';
  for (let d = 1; d <= daysInMonth; d += 1) {
    const slot = firstDay + (d - 1);
    const col = slot % 7;
    const row = Math.floor(slot / 7);
    const cx = 14 + cellW * (col + 0.5);
    const cy = startY + 18 + row * 17;

    if (d === dateNum) {
      ctx.fillStyle = ACCENT_COLORS.teal;
      ctx.fillRect(cx - 11, cy - 11, 22, 15);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px sans-serif';
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.font = '11px sans-serif';
    }
    ctx.fillText(String(d), cx, cy);
  }
};

export default function OfficeTimeDisplay() {
  const { fastCycle, paused } = useSceneState();
  const hourRef = useRef(null);
  const minuteRef = useRef(null);
  const secondRef = useRef(null);
  const simOffsetMsRef = useRef(0);
  const lastDrawnSecondRef = useRef(-1);

  const { canvas, texture } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 200;
    const ctx = c.getContext('2d');
    if (ctx) {
      drawCalendarBoard(ctx, toIst(new Date()));
    }
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    return { canvas: c, texture: tex };
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((_, delta) => {
    if (!paused && fastCycle) {
      simOffsetMsRef.current += Math.min(delta, 0.1) * 1800 * 1000;
    }

    const ist = toIst(new Date(Date.now() + simOffsetMsRef.current));
    const sec = ist.getSeconds() + ist.getMilliseconds() / 1000;
    const min = ist.getMinutes() + sec / 60;
    const hr = (ist.getHours() % 12) + min / 60;

    if (hourRef.current) {
      hourRef.current.rotation.z = -(hr / 12) * Math.PI * 2;
    }
    if (minuteRef.current) {
      minuteRef.current.rotation.z = -(min / 60) * Math.PI * 2;
    }
    if (secondRef.current) {
      secondRef.current.rotation.z = -(Math.floor(sec) / 60) * Math.PI * 2;
    }

    const wholeSecond = Math.floor(ist.getTime() / 1000);
    if (wholeSecond !== lastDrawnSecondRef.current) {
      lastDrawnSecondRef.current = wholeSecond;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        drawCalendarBoard(ctx, ist);
        texture.needsUpdate = true;
      }
    }
  });

  const clockFaceTexture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, 128, 128);
      ctx.save();
      ctx.translate(64, 64);
      for (let i = 0; i < 12; i += 1) {
        const angle = (i / 12) * Math.PI * 2;
        ctx.save();
        ctx.rotate(angle);
        ctx.fillStyle = '#39424e';
        const isQuarter = i % 3 === 0;
        ctx.fillRect(isQuarter ? -2.5 : -1.5, -56, isQuarter ? 5 : 3, isQuarter ? 12 : 7);
        ctx.restore();
      }
      ctx.restore();
    }
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => () => clockFaceTexture.dispose(), [clockFaceTexture]);

  return (
    <group name="office_time_display">
      {/* Ticking Wall Clock on North Wall */}
      <group position={[-2.2, 2.08, -7.75]} name="office_wall_clock">
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow name="clock_bezel">
          <cylinderGeometry args={[0.45, 0.45, 0.06, 24]} />
          <meshStandardMaterial color="#39424e" roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.032]} name="clock_face">
          <circleGeometry args={[0.4, 24]} />
          <meshStandardMaterial map={clockFaceTexture} roughness={0.6} />
        </mesh>
        <group ref={hourRef} position={[0, 0, 0.042]} name="clock_hour_hand">
          <mesh position={[0, 0.11, 0]}>
            <boxGeometry args={[0.028, 0.22, 0.01]} />
            <meshStandardMaterial color="#39424e" roughness={0.4} />
          </mesh>
        </group>
        <group ref={minuteRef} position={[0, 0, 0.048]} name="clock_minute_hand">
          <mesh position={[0, 0.15, 0]}>
            <boxGeometry args={[0.02, 0.3, 0.01]} />
            <meshStandardMaterial color="#39424e" roughness={0.4} />
          </mesh>
        </group>
        <group ref={secondRef} position={[0, 0, 0.054]} name="clock_second_hand">
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[0.01, 0.34, 0.008]} />
            <meshStandardMaterial
              color={ACCENT_COLORS.teal}
              emissive={ACCENT_COLORS.teal}
              emissiveIntensity={0.6}
            />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.058]} rotation={[Math.PI / 2, 0, 0]} name="clock_pin">
          <cylinderGeometry args={[0.026, 0.026, 0.014, 10]} />
          <meshStandardMaterial color={ACCENT_COLORS.amber} roughness={0.35} />
        </mesh>
      </group>

      {/* Live Wall Calendar & Day/Date Board on North Wall */}
      <group position={[2.2, 2.08, -7.75]} name="office_wall_calendar">
        <mesh castShadow name="calendar_frame">
          <boxGeometry args={[1.28, 1.0, 0.05]} />
          <meshStandardMaterial color="#39424e" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.028]} name="calendar_face">
          <planeGeometry args={[1.18, 0.92]} />
          <meshStandardMaterial map={texture} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}
