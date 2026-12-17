import React, { useState, useRef, useMemo } from 'react';
import { RotateCcw } from 'lucide-react';
import { MathExpr } from '../RichText';
import { analyzeQuadratic, fmtNum, fmtPlainNum } from '../../utils/quadratic';

interface SignCanvasProps {
  lang: 'vi' | 'en';
}

const PRESETS = [
  { labelVi: 'HĐ2', labelEn: 'Act. 2', a: 1, b: -4, c: 3 },
  { labelVi: 'HĐ3', labelEn: 'Act. 3', a: -2, b: 1, c: 3 },
  { labelVi: 'Ví dụ 1a', labelEn: 'Ex. 1a', a: 1, b: 1, c: 1 },
  { labelVi: 'Ví dụ 1b', labelEn: 'Ex. 1b', a: -1.5, b: 9, c: -13.5 },
  { labelVi: 'Ví dụ 1c', labelEn: 'Ex. 1c', a: 2, b: 6, c: -8 },
];

export const SignCanvas: React.FC<SignCanvasProps> = ({ lang }) => {
  const [a, setA] = useState<number>(1);
  const [b, setB] = useState<number>(-4);
  const [c, setC] = useState<number>(3);
  const [x0, setX0] = useState<number>(2);
  const [draggingX0, setDraggingX0] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const safeA = Math.abs(a) < 0.05 ? 0.5 : a;
  const analysis = useMemo(() => analyzeQuadratic(safeA, b, c, lang), [safeA, b, c, lang]);

  // Compute responsive viewport around vertex and roots
  const { xMin, xMax, yMin, yMax } = useMemo(() => {
    const xs = [analysis.vertexX, ...analysis.roots, x0, 0];
    const minX = Math.min(...xs) - 2.5;
    const maxX = Math.max(...xs) + 2.5;
    const spanX = Math.max(8, maxX - minX);
    const cx = (minX + maxX) / 2;
    const xvMin = Math.floor(cx - spanX / 2);
    const xvMax = Math.ceil(cx + spanX / 2);

    const ys = [analysis.vertexY, 0, safeA * x0 * x0 + b * x0 + c];
    const minY = Math.min(...ys) - 3;
    const maxY = Math.max(...ys) + 3;
    const spanY = Math.max(10, Math.min(40, maxY - minY));
    const cy = (minY + maxY) / 2;
    return {
      xMin: xvMin,
      xMax: xvMax,
      yMin: cy - spanY / 2,
      yMax: cy + spanY / 2,
    };
  }, [analysis, x0, safeA, b, c]);

  const W = 520;
  const H = 320;
  const padL = 36;
  const padR = 20;
  const padT = 20;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toSvgX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * plotH;
  const fromSvgX = (sx: number) => xMin + ((sx - padL) / plotW) * (xMax - xMin);

  const handlePointer = (clientX: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = W / rect.width;
    const sx = (clientX - rect.left) * scaleX;
    const rawX = fromSvgX(sx);
    const clamped = Math.max(xMin + 0.2, Math.min(xMax - 0.2, Math.round(rawX * 10) / 10));
    setX0(clamped);
  };

  // Build parabola path
  const parabolaPath = useMemo(() => {
    const pts: string[] = [];
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + (i / steps) * (xMax - xMin);
      const y = safeA * x * x + b * x + c;
      const sx = toSvgX(x);
      const sy = Math.max(-50, Math.min(H + 50, toSvgY(y)));
      pts.push(`${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [xMin, xMax, yMin, yMax, safeA, b, c]);

  // Colored Ox segments
  const oxSegments = useMemo(() => {
    const yAxis = toSvgY(0);
    const segs: Array<{ x1: number; x2: number; positive: boolean }> = [];
    if (analysis.deltaSign <= 0) {
      segs.push({ x1: xMin, x2: xMax, positive: safeA > 0 });
    } else {
      const [r1, r2] = analysis.roots;
      segs.push({ x1: xMin, x2: Math.min(xMax, r1), positive: safeA > 0 });
      segs.push({ x1: Math.max(xMin, r1), x2: Math.min(xMax, r2), positive: safeA < 0 });
      segs.push({ x1: Math.max(xMin, r2), x2: xMax, positive: safeA > 0 });
    }
    return { yAxis, segs: segs.filter((s) => s.x2 > s.x1) };
  }, [analysis, xMin, xMax, yMin, yMax, safeA]);

  const fx0 = safeA * x0 * x0 + b * x0 + c;
  const fx0SignText =
    Math.abs(fx0) < 1e-6
      ? lang === 'vi'
        ? 'f(x₀) = 0 (tại nghiệm)'
        : 'f(x₀) = 0 (at a root)'
      : (fx0 > 0) === (safeA > 0)
      ? lang === 'vi'
        ? 'f(x₀) cùng dấu với a'
        : 'f(x₀) has the same sign as a'
      : lang === 'vi'
      ? 'f(x₀) trái dấu với a'
      : 'f(x₀) has the opposite sign to a';

  // Grid ticks
  const xTicks: number[] = [];
  const xStep = xMax - xMin > 16 ? 2 : 1;
  for (let t = Math.ceil(xMin); t <= Math.floor(xMax); t++) {
    if (t % xStep === 0) xTicks.push(t);
  }
  const yTicks: number[] = [];
  const yStep = yMax - yMin > 20 ? 5 : yMax - yMin > 12 ? 2 : 1;
  for (let t = Math.ceil(yMin); t <= Math.floor(yMax); t++) {
    if (t % yStep === 0) yTicks.push(t);
  }

  const conclusionText = (() => {
    if (analysis.deltaSign < 0) {
      return lang === 'vi'
        ? `Δ < 0: f(x) luôn cùng dấu với a (${safeA > 0 ? '+' : '−'}) với mọi x ∈ ℝ.`
        : `Δ < 0: f(x) always has the same sign as a (${safeA > 0 ? '+' : '−'}) for all x ∈ ℝ.`;
    }
    if (analysis.deltaSign === 0) {
      return lang === 'vi'
        ? `Δ = 0: f(x) cùng dấu với a (${safeA > 0 ? '+' : '−'}) với mọi x ≠ x₀, và f(x₀) = 0.`
        : `Δ = 0: f(x) has the same sign as a (${safeA > 0 ? '+' : '−'}) for all x ≠ x₀, and f(x₀) = 0.`;
    }
    return lang === 'vi'
      ? `Δ > 0 (“Trong trái, ngoài cùng”): trong (x₁; x₂) trái dấu a; ngoài [x₁; x₂] cùng dấu a.`
      : `Δ > 0 (“Inside opposite, outside same”): opposite to a on (x₁; x₂); same as a outside.`;
  })();

  const reset = () => {
    setA(1);
    setB(-4);
    setC(3);
    setX0(2);
  };

  return (
    <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.labelVi}
              type="button"
              onClick={() => {
                setA(p.a);
                setB(p.b);
                setC(p.c);
                setX0(Math.round((-p.b / (2 * p.a)) * 10) / 10);
              }}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950/50 text-slate-700 dark:text-slate-200 transition-colors min-h-[36px]"
            >
              {lang === 'vi' ? p.labelVi : p.labelEn}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 min-h-[36px]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Đặt lại' : 'Reset'}
        </button>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-2.5">
          <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
            <span>a (≠ 0)</span>
            <span className="tabular-nums font-semibold text-slate-900 dark:text-white">{fmtPlainNum(safeA, lang, 1)}</span>
          </div>
          <input
            type="range"
            min={-5}
            max={5}
            step={0.5}
            value={safeA}
            aria-label="Coefficient a"
            onChange={(e) => {
              const v = Number(e.target.value);
              setA(v === 0 ? (safeA > 0 ? -0.5 : 0.5) : v);
            }}
            className="w-full accent-sky-600"
          />
        </div>
        <div className="rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-2.5">
          <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
            <span>b</span>
            <span className="tabular-nums font-semibold text-slate-900 dark:text-white">{fmtPlainNum(b, lang, 1)}</span>
          </div>
          <input
            type="range"
            min={-10}
            max={10}
            step={0.5}
            value={b}
            aria-label="Coefficient b"
            onChange={(e) => setB(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
        <div className="rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-2.5">
          <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
            <span>c</span>
            <span className="tabular-nums font-semibold text-slate-900 dark:text-white">{fmtPlainNum(c, lang, 1)}</span>
          </div>
          <input
            type="range"
            min={-15}
            max={15}
            step={0.5}
            value={c}
            aria-label="Coefficient c"
            onChange={(e) => setC(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* SVG Plot */}
        <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2">
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1 text-xs">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                <span className="inline-block w-3 h-1.5 rounded bg-emerald-600" />
                {lang === 'vi' ? 'f(x) > 0 ở đây' : 'f(x) > 0 here'}
              </span>
              <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-400 font-medium">
                <span className="inline-block w-3 h-1.5 rounded bg-red-600" />
                {lang === 'vi' ? 'f(x) < 0 ở đây' : 'f(x) < 0 here'}
              </span>
            </div>
            <span className="text-slate-500 dark:text-slate-400">
              {lang === 'vi' ? 'Kéo điểm x₀ trên trục Ox' : 'Drag x₀ on the Ox axis'}
            </span>
          </div>

          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto select-none touch-none"
            onPointerMove={(e) => {
              if (draggingX0) handlePointer(e.clientX);
            }}
            onPointerUp={() => setDraggingX0(false)}
            onPointerLeave={() => setDraggingX0(false)}
          >
            {/* Grid lines */}
            {xTicks.map((t) => (
              <line
                key={`gx-${t}`}
                x1={toSvgX(t)}
                y1={padT}
                x2={toSvgX(t)}
                y2={H - padB}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeWidth={1}
              />
            ))}
            {yTicks.map((t) => (
              <line
                key={`gy-${t}`}
                x1={padL}
                y1={toSvgY(t)}
                x2={W - padR}
                y2={toSvgY(t)}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeWidth={1}
              />
            ))}

            {/* Y-axis */}
            {xMin <= 0 && xMax >= 0 && (
              <line
                x1={toSvgX(0)}
                y1={padT}
                x2={toSvgX(0)}
                y2={H - padB}
                stroke="currentColor"
                className="text-slate-400 dark:text-slate-500"
                strokeWidth={1.5}
              />
            )}

            {/* Colored Ox axis */}
            {oxSegments.yAxis >= padT && oxSegments.yAxis <= H - padB && (
              <>
                {oxSegments.segs.map((seg, idx) => (
                  <line
                    key={`ox-${idx}`}
                    x1={toSvgX(seg.x1)}
                    y1={oxSegments.yAxis}
                    x2={toSvgX(seg.x2)}
                    y2={oxSegments.yAxis}
                    stroke={seg.positive ? '#059669' : '#DC2626'}
                    strokeWidth={4}
                  />
                ))}
              </>
            )}

            {/* Tick labels */}
            {xTicks.map((t) => (
              <text
                key={`tx-${t}`}
                x={toSvgX(t)}
                y={Math.min(H - 8, Math.max(padT + 14, oxSegments.yAxis + 16))}
                textAnchor="middle"
                className="fill-slate-500 dark:fill-slate-400 text-[10px]"
              >
                {t}
              </text>
            ))}
            {yTicks
              .filter((t) => t !== 0)
              .map((t) => (
                <text
                  key={`ty-${t}`}
                  x={Math.max(14, Math.min(W - padR - 10, toSvgX(0) - 8))}
                  y={toSvgY(t) + 3}
                  textAnchor="end"
                  className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                >
                  {t}
                </text>
              ))}

            {/* Parabola */}
            <path d={parabolaPath} fill="none" stroke="#0284C7" strokeWidth={2.5} />

            {/* Roots (black dots) */}
            {analysis.roots.map((rVal, idx) => {
              const rx = toSvgX(rVal);
              const ry = toSvgY(0);
              return (
                <g key={`root-${idx}`}>
                  <circle cx={rx} cy={ry} r={5} fill="#0F172A" stroke="#FFFFFF" strokeWidth={1.5} />
                  <text
                    x={rx}
                    y={ry - 10}
                    textAnchor="middle"
                    className="fill-slate-900 dark:fill-slate-100 text-[11px] font-semibold"
                  >
                    {fmtPlainNum(rVal, lang, 2)}
                  </text>
                </g>
              );
            })}

            {/* Vertex */}
            {analysis.vertexY >= yMin && analysis.vertexY <= yMax && (
              <circle
                cx={toSvgX(analysis.vertexX)}
                cy={toSvgY(analysis.vertexY)}
                r={4}
                fill="#0284C7"
              />
            )}

            {/* Draggable x0 marker */}
            {(() => {
              const sx0 = toSvgX(x0);
              const sy0 = toSvgY(0);
              const syVal = Math.max(padT, Math.min(H - padB, toSvgY(fx0)));
              const pointColor = Math.abs(fx0) < 1e-6 ? '#0F172A' : fx0 > 0 ? '#059669' : '#DC2626';
              return (
                <g>
                  <line
                    x1={sx0}
                    y1={sy0}
                    x2={sx0}
                    y2={syVal}
                    stroke={pointColor}
                    strokeDasharray="4 3"
                    strokeWidth={1.5}
                  />
                  <circle cx={sx0} cy={syVal} r={4.5} fill={pointColor} />
                  <circle
                    cx={sx0}
                    cy={sy0}
                    r={10}
                    fill="transparent"
                    className="cursor-ew-resize"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDraggingX0(true);
                      handlePointer(e.clientX);
                    }}
                  />
                  <circle
                    cx={sx0}
                    cy={sy0}
                    r={6}
                    fill="#F59E0B"
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    className="pointer-events-none"
                  />
                  <text
                    x={sx0}
                    y={sy0 + 24}
                    textAnchor="middle"
                    className="fill-amber-700 dark:fill-amber-400 text-[11px] font-semibold pointer-events-none"
                  >
                    x₀={fmtPlainNum(x0, lang, 1)}
                  </text>
                </g>
              );
            })()}
          </svg>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-md bg-slate-100 dark:bg-slate-900 px-3 py-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-amber-700 dark:text-amber-400">
                x₀ = {fmtPlainNum(x0, lang, 1)}
              </span>
              <span>→</span>
              <span className="font-semibold tabular-nums">
                f(x₀) = {fmtPlainNum(fx0, lang, 2)}
              </span>
            </div>
            <span
              className={`font-medium ${
                Math.abs(fx0) < 1e-6
                  ? 'text-slate-700 dark:text-slate-300'
                  : (fx0 > 0) === (safeA > 0)
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-red-700 dark:text-red-400'
              }`}
            >
              {fx0SignText}
            </span>
          </div>
        </div>

        {/* Parameters & Auto Sign Table */}
        <div className="lg:col-span-5 space-y-3">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 p-3 space-y-2 text-sm">
            <div className="leading-[1.7]">
              <MathExpr tex={`f(x) = ${analysis.fxTex}`} />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-100 dark:border-slate-700">
              <div>
                <span className="text-slate-500 dark:text-slate-400">{lang === 'vi' ? 'Hệ số a: ' : 'Coeff. a: '}</span>
                <MathExpr tex={`a = ${fmtNum(safeA, lang, 1)} ${safeA > 0 ? '> 0' : '< 0'}`} />
              </div>
              <div>
                <MathExpr tex={`\\Delta = ${analysis.deltaTex}`} />
                {analysis.isEvenB && analysis.deltaPrimeTex && (
                  <span className="ml-2">
                    (<MathExpr tex={`\\Delta' = ${analysis.deltaPrimeTex}`} />)
                  </span>
                )}
              </div>
              <div className="col-span-2">
                <span className="text-slate-500 dark:text-slate-400">{lang === 'vi' ? 'Nghiệm: ' : 'Roots: '}</span>
                {analysis.roots.length === 0 ? (
                  <span>{lang === 'vi' ? 'Vô nghiệm' : 'No real roots'}</span>
                ) : analysis.roots.length === 1 ? (
                  <MathExpr tex={`x_0 = ${analysis.rootTexs[0]}`} />
                ) : (
                  <MathExpr tex={`x_1 = ${analysis.rootTexs[0]},\\ x_2 = ${analysis.rootTexs[1]}`} />
                )}
              </div>
            </div>
            <div className="rounded-md bg-sky-50 dark:bg-sky-950/40 px-2.5 py-1.5 text-xs text-sky-900 dark:text-sky-200 leading-[1.6]">
              {conclusionText}
            </div>
          </div>

          {/* Auto-generated Sign Table */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 p-3">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
              {lang === 'vi' ? 'Bảng xét dấu tự động' : 'Auto-generated sign table'}
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-900">
                    <th className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 whitespace-nowrap">
                      <MathExpr tex="x" />
                    </th>
                    {analysis.signIntervals.map((col, idx) => (
                      <th
                        key={`st-x-${idx}`}
                        className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 whitespace-nowrap"
                      >
                        <MathExpr tex={col.labelTex} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 text-center font-medium whitespace-nowrap">
                      <MathExpr tex="f(x)" />
                    </td>
                    {analysis.signIntervals.map((col, idx) => (
                      <td
                        key={`st-s-${idx}`}
                        className={`px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 text-center font-bold whitespace-nowrap ${
                          col.sign === '+'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : col.sign === '-'
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <MathExpr tex={col.sign} />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {lang === 'vi'
          ? 'Thay đổi a, b, c hoặc kéo điểm x₀ dọc trục Ox để thấy phần đồ thị phía trên Ox (xanh, f(x) > 0) và phía dưới Ox (đỏ, f(x) < 0).'
          : 'Adjust a, b, c or drag x₀ along the Ox axis to see where the graph is above Ox (green, f(x) > 0) and below Ox (red, f(x) < 0).'}
      </p>
    </div>
  );
};
