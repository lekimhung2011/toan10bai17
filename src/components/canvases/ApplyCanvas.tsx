import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import { MathExpr } from '../RichText';
import { fmtPlainNum } from '../../utils/quadratic';

interface ApplyCanvasProps {
  lang: 'vi' | 'en';
}

type SubTab = 'fence' | 'ball' | 'param' | 'circles';

export const ApplyCanvas: React.FC<ApplyCanvasProps> = ({ lang }) => {
  const [sub, setSub] = useState<SubTab>('fence');

  // (a) Fence state
  const [kArea, setKArea] = useState(48);
  const [fenceX, setFenceX] = useState(5);

  // (b) Ball state
  const [ballMode, setBallMode] = useState<'up' | 'down'>('up');
  const [ballLevel, setBallLevel] = useState(5);
  const [ballTime, setBallTime] = useState(0);
  const [ballPlaying, setBallPlaying] = useState(false);
  const animRef = useRef<number | null>(null);

  // (c) Parameter m state
  const [paramM, setParamM] = useState(3);

  // (d) Two circles state
  const [circleX, setCircleX] = useState(0.7);

  useEffect(() => {
    if (!ballPlaying) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }
    const maxT = ballMode === 'up' ? 4.13 : 6.32;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setBallTime((prev) => {
        const next = prev + dt;
        if (next >= maxT) {
          setBallPlaying(false);
          return maxT;
        }
        return next;
      });
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [ballPlaying, ballMode]);

  const resetCurrent = () => {
    if (sub === 'fence') {
      setKArea(48);
      setFenceX(5);
    } else if (sub === 'ball') {
      setBallPlaying(false);
      setBallTime(0);
      setBallLevel(5);
    } else if (sub === 'param') {
      setParamM(3);
    } else {
      setCircleX(0.7);
    }
  };

  const tabs: Array<{ id: SubTab; vi: string; en: string }> = [
    { id: 'fence', vi: 'Rào vườn', en: 'Fencing' },
    { id: 'ball', vi: 'Quả bóng', en: 'Ball flight' },
    { id: 'param', vi: 'Tham số m', en: 'Parameter m' },
    { id: 'circles', vi: 'Hai hình tròn', en: 'Two circles' },
  ];

  return (
    <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSub(t.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors min-h-[36px] ${
                sub === t.id
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-sky-950/50'
              }`}
            >
              {lang === 'vi' ? t.vi : t.en}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={resetCurrent}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 min-h-[36px]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Đặt lại' : 'Reset'}
        </button>
      </div>

      {/* (a) FENCING */}
      {sub === 'fence' && (() => {
        const disc = 100 - 2 * kArea;
        const hasSol = disc >= 0;
        const r1 = hasSol ? 5 - Math.sqrt(disc / 4) : NaN;
        const r2 = hasSol ? 5 + Math.sqrt(disc / 4) : NaN;
        const sx = -2 * fenceX * fenceX + 20 * fenceX;
        const W = 480;
        const H = 240;
        const toX = (x: number) => 36 + (x / 10) * (W - 56);
        const toY = (y: number) => 205 - (y / 60) * 180;
        const path = Array.from({ length: 81 }, (_, i) => {
          const x = (i / 80) * 10;
          const y = -2 * x * x + 20 * x;
          return `${i === 0 ? 'M' : 'L'}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`;
        }).join(' ');

        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
                <line x1={36} y1={205} x2={W - 20} y2={205} stroke="currentColor" className="text-slate-400" strokeWidth={1.5} />
                <line x1={36} y1={20} x2={36} y2={205} stroke="currentColor" className="text-slate-400" strokeWidth={1.5} />
                <path d={path} fill="none" stroke="#0284C7" strokeWidth={2.5} />
                <line x1={36} y1={toY(kArea)} x2={W - 20} y2={toY(kArea)} stroke="#D97706" strokeDasharray="5 4" strokeWidth={2} />
                <text x={W - 24} y={toY(kArea) - 5} textAnchor="end" className="fill-amber-600 text-[11px] font-semibold">
                  y = {kArea}
                </text>
                {hasSol && (
                  <>
                    <line x1={toX(r1)} y1={205} x2={toX(r2)} y2={205} stroke="#059669" strokeWidth={5} />
                    <circle cx={toX(r1)} cy={toY(kArea)} r={4} fill="#059669" />
                    <circle cx={toX(r2)} cy={toY(kArea)} r={4} fill="#059669" />
                    <text x={toX(r1)} y={222} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-semibold">
                      {fmtPlainNum(r1, lang, 2)}
                    </text>
                    <text x={toX(r2)} y={222} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-semibold">
                      {fmtPlainNum(r2, lang, 2)}
                    </text>
                  </>
                )}
                <circle cx={toX(fenceX)} cy={toY(sx)} r={5} fill={sx >= kArea ? '#059669' : '#DC2626'} />
                <line x1={toX(fenceX)} y1={205} x2={toX(fenceX)} y2={toY(sx)} stroke="#64748B" strokeDasharray="3 3" />
              </svg>
            </div>
            <div className="lg:col-span-5 space-y-3 text-sm">
              <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-2.5">
                <div>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span>{lang === 'vi' ? 'Ngưỡng diện tích k (m²)' : 'Area threshold k (m²)'}</span>
                    <span className="tabular-nums font-bold">{kArea} m²</span>
                  </div>
                  <input type="range" min={0} max={60} step={1} value={kArea} onChange={(e) => setKArea(Number(e.target.value))} className="w-full accent-amber-600" />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span>{lang === 'vi' ? 'Khoảng cách x ∈ (0; 10)' : 'Distance x ∈ (0; 10)'}</span>
                    <span className="tabular-nums font-bold">{fmtPlainNum(fenceX, lang, 1)} m → S = {fmtPlainNum(sx, lang, 1)} m²</span>
                  </div>
                  <input type="range" min={0.5} max={9.5} step={0.5} value={fenceX} onChange={(e) => setFenceX(Number(e.target.value))} className="w-full accent-sky-600" />
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-1.5 text-xs leading-[1.7]">
                <MathExpr tex={`-2x^2 + 20x \\ge ${kArea} \\iff 2x^2 - 20x + ${kArea} \\le 0`} />
                <div>
                  {lang === 'vi' ? 'Tập nghiệm: ' : 'Solution set: '}
                  {hasSol ? (
                    <MathExpr tex={`[${fmtPlainNum(r1, lang, 2).replace(',', '{,}')};\\ ${fmtPlainNum(r2, lang, 2).replace(',', '{,}')}]`} />
                  ) : (
                    <MathExpr tex="\\varnothing" />
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* (b) BALL */}
      {sub === 'ball' && (() => {
        const isUp = ballMode === 'up';
        const yFunc = (t: number) => (isUp ? -4.9 * t * t + 20 * t + 1 : 320 - 20 * t - 4.9 * t * t);
        const maxT = isUp ? 4.2 : 6.4;
        const maxH = isUp ? 24 : 340;
        const targetL = isUp ? ballLevel : 100;

        // Roots for h(t) = L
        let t1 = NaN;
        let t2 = NaN;
        if (isUp) {
          // 4.9 t^2 - 20 t + (L - 1) = 0
          const dp = 100 - 4.9 * (targetL - 1);
          if (dp >= 0) {
            t1 = Math.max(0, (10 - Math.sqrt(dp)) / 4.9);
            t2 = (10 + Math.sqrt(dp)) / 4.9;
          }
        } else {
          // 4.9 t^2 + 20 t - 220 = 0
          const dp = 100 + 4.9 * 220;
          t1 = (-10 + Math.sqrt(dp)) / 4.9; // ~ 4.96
        }

        const W = 480;
        const H = 240;
        const toX = (t: number) => 42 + (t / maxT) * (W - 64);
        const toY = (h: number) => 205 - (Math.max(0, h) / maxH) * 180;
        const path = Array.from({ length: 81 }, (_, i) => {
          const t = (i / 80) * maxT;
          const h = yFunc(t);
          if (h < 0) return '';
          return `${i === 0 ? 'M' : 'L'}${toX(t).toFixed(1)},${toY(h).toFixed(1)}`;
        }).filter(Boolean).join(' ');

        const curH = Math.max(0, yFunc(ballTime));

        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => { setBallMode('up'); setBallPlaying(false); setBallTime(0); }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                  isUp ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {lang === 'vi' ? 'Ném lên (Vận dụng)' : 'Thrown up (App.)'}
              </button>
              <button
                type="button"
                onClick={() => { setBallMode('down'); setBallPlaying(false); setBallTime(0); }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                  !isUp ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {lang === 'vi' ? 'Ném xuống 320 m (Bài 6.18)' : 'Thrown down 320 m (Ex. 6.18)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!ballPlaying && ballTime >= maxT - 0.1) setBallTime(0);
                  setBallPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white min-h-[34px]"
              >
                {ballPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {ballPlaying ? (lang === 'vi' ? 'Tạm dừng' : 'Pause') : (lang === 'vi' ? 'Phát hoạt hình bay' : 'Play flight')}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2">
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
                  <line x1={42} y1={205} x2={W - 20} y2={205} stroke="currentColor" className="text-slate-400" strokeWidth={1.5} />
                  <line x1={42} y1={20} x2={42} y2={205} stroke="currentColor" className="text-slate-400" strokeWidth={1.5} />
                  <path d={path} fill="none" stroke="#0284C7" strokeWidth={2.5} />
                  <line x1={42} y1={toY(targetL)} x2={W - 20} y2={toY(targetL)} stroke="#D97706" strokeDasharray="5 4" strokeWidth={2} />
                  <text x={W - 24} y={toY(targetL) - 5} textAnchor="end" className="fill-amber-600 text-[11px] font-semibold">
                    {targetL} m
                  </text>

                  {isUp && !Number.isNaN(t1) && !Number.isNaN(t2) && (
                    <>
                      <line x1={toX(t1)} y1={205} x2={toX(t2)} y2={205} stroke="#059669" strokeWidth={5} />
                      <circle cx={toX(t1)} cy={toY(targetL)} r={4} fill="#059669" />
                      <circle cx={toX(t2)} cy={toY(targetL)} r={4} fill="#059669" />
                      <text x={toX(t1)} y={222} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-semibold">
                        t₁≈{fmtPlainNum(t1, lang, 2)}s
                      </text>
                      <text x={toX(t2)} y={222} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-semibold">
                        t₂≈{fmtPlainNum(t2, lang, 2)}s
                      </text>
                    </>
                  )}
                  {!isUp && !Number.isNaN(t1) && (
                    <>
                      <line x1={toX(t1)} y1={205} x2={toX(maxT)} y2={205} stroke="#059669" strokeWidth={5} />
                      <circle cx={toX(t1)} cy={toY(100)} r={4} fill="#059669" />
                      <text x={toX(t1)} y={222} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-semibold">
                        t≈{fmtPlainNum(t1, lang, 2)}s
                      </text>
                    </>
                  )}

                  {/* Animated ball */}
                  <circle cx={toX(ballTime)} cy={toY(curH)} r={6} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2} />
                </svg>
              </div>
              <div className="lg:col-span-5 space-y-2.5 text-xs">
                {isUp && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3">
                    <div className="flex justify-between font-medium mb-1">
                      <span>{lang === 'vi' ? 'Mức cao L (m)' : 'Height level L (m)'}</span>
                      <span className="font-bold">{ballLevel} m</span>
                    </div>
                    <input type="range" min={1} max={21} step={1} value={ballLevel} onChange={(e) => setBallLevel(Number(e.target.value))} className="w-full accent-amber-600" />
                  </div>
                )}
                <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-1.5 leading-[1.7]">
                  <div>
                    {isUp ? (
                      <MathExpr tex={lang === 'vi' ? 'h(t) = -4{,}9t^2 + 20t + 1' : 'h(t) = -4.9t^2 + 20t + 1'} />
                    ) : (
                      <MathExpr tex={lang === 'vi' ? 'y(t) = 320 - 20t - 4{,}9t^2' : 'y(t) = 320 - 20t - 4.9t^2'} />
                    )}
                  </div>
                  <div className="tabular-nums font-semibold">
                    t = {fmtPlainNum(ballTime, lang, 2)} s → {isUp ? 'h' : 'y'} = {fmtPlainNum(curH, lang, 1)} m
                  </div>
                  {isUp && !Number.isNaN(t1) && (
                    <div className="text-emerald-700 dark:text-emerald-400">
                      {lang === 'vi'
                        ? `Trên ${targetL} m khi t ∈ (${fmtPlainNum(t1, lang, 2)}; ${fmtPlainNum(t2, lang, 2)}) s`
                        : `Above ${targetL} m when t ∈ (${fmtPlainNum(t1, lang, 2)}; ${fmtPlainNum(t2, lang, 2)}) s`}
                    </div>
                  )}
                  {!isUp && (
                    <div className="text-emerald-700 dark:text-emerald-400">
                      {lang === 'vi'
                        ? `Cách mặt đất ≤ 100 m khi t ≥ ${fmtPlainNum(t1, lang, 2)} s`
                        : `At most 100 m above ground when t ≥ ${fmtPlainNum(t1, lang, 2)} s`}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* (c) PARAMETER m */}
      {sub === 'param' && (() => {
        const deltaM = paramM * paramM - 6 * paramM - 11;
        const alwaysPos = deltaM < 0;
        const W = 480;
        const H = 240;
        const toX = (x: number) => 240 + (x / 8) * 200;
        const toY = (y: number) => 170 - (y / 25) * 140;
        const path = Array.from({ length: 81 }, (_, i) => {
          const x = -8 + (i / 80) * 16;
          const y = x * x + (paramM + 1) * x + 2 * paramM + 3;
          const sy = Math.max(-20, Math.min(H + 20, toY(y)));
          return `${i === 0 ? 'M' : 'L'}${toX(x).toFixed(1)},${sy.toFixed(1)}`;
        }).join(' ');

        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
                <line x1={30} y1={170} x2={W - 20} y2={170} stroke="currentColor" className="text-slate-400" strokeWidth={1.5} />
                <line x1={240} y1={15} x2={240} y2={H - 15} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.2} />
                <path d={path} fill="none" stroke={alwaysPos ? '#059669' : '#DC2626'} strokeWidth={2.5} />
              </svg>
            </div>
            <div className="lg:col-span-5 space-y-3 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-2">
                <div className="flex justify-between font-medium">
                  <span>{lang === 'vi' ? 'Tham số m' : 'Parameter m'}</span>
                  <span className="font-bold tabular-nums">m = {fmtPlainNum(paramM, lang, 1)}</span>
                </div>
                <input type="range" min={-5} max={10} step={0.1} value={paramM} onChange={(e) => setParamM(Number(e.target.value))} className="w-full accent-sky-600" />
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-1.5 leading-[1.7]">
                <MathExpr tex={`f(x) = x^2 + (m+1)x + 2m + 3`} />
                <div>
                  <MathExpr tex={`\\Delta(m) = m^2 - 6m - 11 = ${fmtPlainNum(deltaM, lang, 2).replace(',', '{,}')}`} />
                </div>
              </div>
              <div className={`flex items-center gap-2 rounded-lg border p-3 font-medium ${
                alwaysPos
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300'
                  : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/30 dark:border-red-800 dark:text-red-300'
              }`}>
                {alwaysPos ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                <span>
                  {alwaysPos
                    ? (lang === 'vi' ? 'Δ < 0: luôn dương với mọi x ∈ ℝ (3 − 2√5 < m < 3 + 2√5)' : 'Δ < 0: always positive for all x ∈ ℝ (3 − 2√5 < m < 3 + 2√5)')
                    : (lang === 'vi' ? 'Δ ≥ 0: không luôn dương với mọi x' : 'Δ ≥ 0: not positive for all x')}
                </span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* (d) TWO CIRCLES */}
      {sub === 'circles' && (() => {
        const sVal = (Math.PI / 2) * (4 * circleX - circleX * circleX);
        const tVal = (Math.PI / 2) * (circleX * circleX - 4 * circleX + 8);
        const halfT = tVal / 2;
        const ok = sVal <= halfT + 1e-9;

        const cx = 140;
        const cy = 120;
        const scale = 50; // AB = 4 -> 200px, R = 100px
        const rBig = 2 * scale;
        const ax = cx - rBig;
        const mx = ax + circleX * scale;
        const r1 = (circleX / 2) * scale;
        const r2 = ((4 - circleX) / 2) * scale;
        const c1x = ax + r1;
        const c2x = mx + r2;

        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-6 flex justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2">
              <svg viewBox="0 0 280 240" className="w-full max-w-[280px] h-auto">
                {/* Large circle shaded S(x) */}
                <circle cx={cx} cy={cy} r={rBig} fill={ok ? '#10B981' : '#F59E0B'} fillOpacity={0.28} stroke="#0284C7" strokeWidth={2} />
                {/* Cut out two small circles */}
                <circle cx={c1x} cy={cy} r={r1} fill="#FFFFFF" className="dark:fill-slate-950" stroke="#0F172A" strokeWidth={1.5} />
                <circle cx={c2x} cy={cy} r={r2} fill="#FFFFFF" className="dark:fill-slate-950" stroke="#0F172A" strokeWidth={1.5} />
                <line x1={ax} y1={cy} x2={ax + 4 * scale} y2={cy} stroke="#64748B" strokeDasharray="3 3" />
                <circle cx={ax} cy={cy} r={3.5} fill="#0F172A" />
                <circle cx={mx} cy={cy} r={4} fill="#DC2626" />
                <circle cx={ax + 4 * scale} cy={cy} r={3.5} fill="#0F172A" />
                <text x={ax - 6} y={cy + 15} className="fill-slate-700 dark:fill-slate-300 text-[11px] font-bold">A</text>
                <text x={mx} y={cy + 15} textAnchor="middle" className="fill-red-600 text-[11px] font-bold">M</text>
                <text x={ax + 4 * scale + 6} y={cy + 15} className="fill-slate-700 dark:fill-slate-300 text-[11px] font-bold">B</text>
              </svg>
            </div>
            <div className="lg:col-span-6 space-y-3 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3">
                <div className="flex justify-between font-medium mb-1">
                  <span>{lang === 'vi' ? 'Đoạn AM = x ∈ (0; 4)' : 'Segment AM = x ∈ (0; 4)'}</span>
                  <span className="font-bold tabular-nums">x = {fmtPlainNum(circleX, lang, 2)}</span>
                </div>
                <input type="range" min={0.1} max={3.9} step={0.05} value={circleX} onChange={(e) => setCircleX(Number(e.target.value))} className="w-full accent-sky-600" />
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-1.5 tabular-nums">
                <div>S(x) ≈ <strong>{fmtPlainNum(sVal, lang, 2)}</strong></div>
                <div>½ T(x) ≈ <strong>{fmtPlainNum(halfT, lang, 2)}</strong></div>
                <div className="text-[11px] text-slate-500">
                  <MathExpr tex="0 < x \le 2 - \dfrac{2\sqrt{3}}{3} \text{ hay } 2 + \dfrac{2\sqrt{3}}{3} \le x < 4" />
                </div>
              </div>
              <div className={`flex items-center gap-2 rounded-lg border p-3 font-medium ${
                ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300'
                  : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-300'
              }`}>
                {ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                <span>
                  {ok
                    ? (lang === 'vi' ? 'Thoả mãn S(x) ≤ ½ T(x)!' : 'Satisfies S(x) ≤ ½ T(x)!')
                    : (lang === 'vi' ? 'Chưa thoả mãn: S(x) > ½ T(x)' : 'Not satisfied: S(x) > ½ T(x)')}
                </span>
              </div>
            </div>
          </div>
        );
      })()}

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {lang === 'vi'
          ? 'Kéo các thanh trượt để quan sát mối liên hệ giữa bất phương trình bậc hai và các bài toán thực tiễn, tham số, hình học.'
          : 'Drag the sliders to explore how quadratic inequalities model real-life, parameter, and geometry problems.'}
      </p>
    </div>
  );
};
