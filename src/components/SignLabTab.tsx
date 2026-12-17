import React, { useState, useRef, useMemo } from 'react';
import { Copy, Check, RefreshCw, Award, Info, AlertTriangle } from 'lucide-react';
import { MathExpr } from './RichText';
import { analyzeQuadratic, fmtPlainNum } from '../utils/quadratic';

interface SignLabTabProps {
  lang: 'vi' | 'en';
}

type PatternId = '+-+' | '-+-' | 'only+' | 'only-' | '+0+' | '-0-';

interface GameQuestion {
  a: number;
  b: number;
  c: number;
  correctPattern: PatternId;
}

function generateGameQuestion(): GameQuestion {
  const cases: Array<{ a: number; b: number; c: number; pattern: PatternId }> = [
    { a: 1, b: -5, c: 6, pattern: '+-+' },
    { a: 2, b: 6, c: -8, pattern: '+-+' },
    { a: -1, b: 2, c: 3, pattern: '-+-' },
    { a: -2, b: 1, c: 3, pattern: '-+-' },
    { a: 1, b: 1, c: 1, pattern: 'only+' },
    { a: 2, b: -3, c: 5, pattern: 'only+' },
    { a: -1, b: 1, c: -1, pattern: 'only-' },
    { a: -3, b: 2, c: -4, pattern: 'only-' },
    { a: 1, b: -4, c: 4, pattern: '+0+' },
    { a: 1, b: 2, c: 1, pattern: '+0+' },
    { a: -1, b: 4, c: -4, pattern: '-0-' },
    { a: -2, b: 8, c: -8, pattern: '-0-' },
  ];
  const pick = cases[Math.floor(Math.random() * cases.length)];
  return { a: pick.a, b: pick.b, c: pick.c, correctPattern: pick.pattern };
}

const PARAM_TEMPLATES = [
  {
    id: 'ex-6-17',
    labelVi: 'x² + (m + 1)x + 2m + 3 (Bài 6.17)',
    labelEn: 'x² + (m + 1)x + 2m + 3 (Ex. 6.17)',
    fxTex: 'x^2 + (m + 1)x + 2m + 3',
    evalCoeffs: (m: number) => ({ a: 1, b: m + 1, c: 2 * m + 3 }),
    deltaTex: (m: number) => `m^2 - 6m - 11 = ${fmtPlainNum(m * m - 6 * m - 11, 'en', 2)}`,
    condVi: 'Luôn dương với mọi x ∈ ℝ khi 3 − 2√5 < m < 3 + 2√5 (≈ −1,47 < m < 7,47)',
    condEn: 'Positive for all x ∈ ℝ when 3 − 2√5 < m < 3 + 2√5 (≈ −1.47 < m < 7.47)',
    targetSign: 'pos' as const,
  },
  {
    id: 'sa-3',
    labelVi: 'x² − 6x + m (Luyện tập)',
    labelEn: 'x² − 6x + m (Practice)',
    fxTex: 'x^2 - 6x + m',
    evalCoeffs: (m: number) => ({ a: 1, b: -6, c: m }),
    deltaTex: (m: number) => `36 - 4m = ${fmtPlainNum(36 - 4 * m, 'en', 2)}`,
    condVi: 'Luôn dương với mọi x ∈ ℝ khi m > 9',
    condEn: 'Positive for all x ∈ ℝ when m > 9',
    targetSign: 'pos' as const,
  },
  {
    id: 'neg-m',
    labelVi: '−x² + 2mx − 4m + 3',
    labelEn: '−x² + 2mx − 4m + 3',
    fxTex: '-x^2 + 2mx - 4m + 3',
    evalCoeffs: (m: number) => ({ a: -1, b: 2 * m, c: -4 * m + 3 }),
    deltaTex: (m: number) => `4(m^2 - 4m + 3) = ${fmtPlainNum(4 * (m * m - 4 * m + 3), 'en', 2)}`,
    condVi: 'Luôn âm với mọi x ∈ ℝ khi 1 < m < 3',
    condEn: 'Negative for all x ∈ ℝ when 1 < m < 3',
    targetSign: 'neg' as const,
  },
];

export const SignLabTab: React.FC<SignLabTabProps> = ({ lang }) => {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-4);
  const [c, setC] = useState(3);
  const [xTest, setXTest] = useState('2');
  const [copied, setCopied] = useState(false);
  const [draggingVertex, setDraggingVertex] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Game state
  const [gameQ, setGameQ] = useState<GameQuestion>(() => generateGameQuestion());
  const [gameChoice, setGameChoice] = useState<PatternId | null>(null);
  const [streak, setStreak] = useState(0);

  // Param m state
  const [paramIdx, setParamIdx] = useState(0);
  const [paramM, setParamM] = useState(3);

  const safeA = Math.abs(a) < 0.05 ? 0.5 : a;
  const analysis = useMemo(() => analyzeQuadratic(safeA, b, c, lang), [safeA, b, c, lang]);

  // Viewport auto-fits vertex & roots
  const { xMin, xMax, yMin, yMax } = useMemo(() => {
    const xs = [analysis.vertexX, ...analysis.roots, 0];
    const minX = Math.min(...xs) - 3;
    const maxX = Math.max(...xs) + 3;
    const spanX = Math.max(10, maxX - minX);
    const cx = (minX + maxX) / 2;
    const ys = [analysis.vertexY, 0];
    const minY = Math.min(...ys) - 3;
    const maxY = Math.max(...ys) + 3;
    const spanY = Math.max(12, Math.min(44, maxY - minY));
    const cy = (minY + maxY) / 2;
    return { xMin: cx - spanX / 2, xMax: cx + spanX / 2, yMin: cy - spanY / 2, yMax: cy + spanY / 2 };
  }, [analysis]);

  const W = 540;
  const H = 330;
  const padL = 36;
  const padR = 20;
  const padT = 20;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toSvgX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * plotH;
  const fromSvgX = (sx: number) => xMin + ((sx - padL) / plotW) * (xMax - xMin);
  const fromSvgY = (sy: number) => yMax - ((sy - padT) / plotH) * (yMax - yMin);

  const handleVertexDrag = (clientX: number, clientY: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const sx = (clientX - rect.left) * (W / rect.width);
    const sy = (clientY - rect.top) * (H / rect.height);
    const vx = Math.max(-8, Math.min(8, Math.round(fromSvgX(sx) * 10) / 10));
    const vy = Math.max(-10, Math.min(10, Math.round(fromSvgY(sy) * 10) / 10));
    // Vertex I(vx, vy) with fixed safeA => b = -2*a*vx, c = a*vx^2 + vy
    const newB = Math.max(-10, Math.min(10, Math.round(-2 * safeA * vx * 10) / 10));
    const newC = Math.max(-10, Math.min(10, Math.round((safeA * vx * vx + vy) * 10) / 10));
    setB(newB);
    setC(newC);
  };

  const parabolaPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = xMin + (i / 120) * (xMax - xMin);
      const y = safeA * x * x + b * x + c;
      const sx = toSvgX(x);
      const sy = Math.max(-50, Math.min(H + 50, toSvgY(y)));
      pts.push(`${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [xMin, xMax, yMin, yMax, safeA, b, c]);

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

  const statusBanner = (() => {
    if (analysis.deltaSign < 0) {
      return {
        tone: safeA > 0 ? 'emerald' : 'red',
        text:
          safeA > 0
            ? lang === 'vi'
              ? 'Parabol nằm hoàn toàn phía trên Ox (f(x) > 0 ∀x)'
              : 'Parabola lies entirely above Ox (f(x) > 0 ∀x)'
            : lang === 'vi'
            ? 'Parabol nằm hoàn toàn phía dưới Ox (f(x) < 0 ∀x)'
            : 'Parabola lies entirely below Ox (f(x) < 0 ∀x)',
      };
    }
    if (analysis.deltaSign === 0) {
      return {
        tone: 'amber',
        text:
          lang === 'vi'
            ? `Parabol tiếp xúc trục Ox tại đỉnh x₀ = ${fmtPlainNum(analysis.roots[0], lang, 2)}`
            : `Parabola touches Ox at vertex x₀ = ${fmtPlainNum(analysis.roots[0], lang, 2)}`,
      };
    }
    return {
      tone: 'sky',
      text:
        lang === 'vi'
          ? `Parabol cắt trục Ox tại hai điểm phân biệt x₁ = ${fmtPlainNum(analysis.roots[0], lang, 2)}, x₂ = ${fmtPlainNum(analysis.roots[1], lang, 2)}`
          : `Parabola intersects Ox at two points x₁ = ${fmtPlainNum(analysis.roots[0], lang, 2)}, x₂ = ${fmtPlainNum(analysis.roots[1], lang, 2)}`,
    };
  })();

  const x0Num = Number(xTest.replace(',', '.'));
  const fx0Val = Number.isFinite(x0Num) ? safeA * x0Num * x0Num + b * x0Num + c : NaN;

  const copyLatex = () => {
    navigator.clipboard?.writeText(analysis.fxTex);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // Game logic
  const gameAnalysis = useMemo(() => analyzeQuadratic(gameQ.a, gameQ.b, gameQ.c, lang), [gameQ, lang]);
  const patternOptions: Array<{ id: PatternId; label: string }> = [
    { id: '+-+', label: '+  −  +' },
    { id: '-+-', label: '−  +  −' },
    { id: 'only+', label: lang === 'vi' ? 'Chỉ +' : 'Only +' },
    { id: 'only-', label: lang === 'vi' ? 'Chỉ −' : 'Only −' },
    { id: '+0+', label: '+  0  +' },
    { id: '-0-', label: '−  0  −' },
  ];

  // Param m explorer
  const activeParam = PARAM_TEMPLATES[paramIdx];
  const paramCoeffs = activeParam.evalCoeffs(paramM);
  const paramDelta = paramCoeffs.b * paramCoeffs.b - 4 * paramCoeffs.a * paramCoeffs.c;
  const paramSatisfied =
    activeParam.targetSign === 'pos'
      ? paramCoeffs.a > 0 && paramDelta < 0
      : paramCoeffs.a < 0 && paramDelta < 0;

  return (
    <div className="space-y-6">
      {/* Main Interactive Explorer */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'vi' ? 'Phòng thí nghiệm xét dấu tam thức bậc hai' : 'Quadratic Trinomial Sign Lab'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'vi'
                ? 'Kéo trực tiếp đỉnh I trên đồ thị để thay đổi b, c (giữ nguyên a) hoặc điều chỉnh các thanh trượt.'
                : 'Drag vertex I directly on the graph to adjust b, c (keeping a fixed) or use the sliders.'}
            </p>
          </div>
          <button
            type="button"
            onClick={copyLatex}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[40px]"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? (lang === 'vi' ? 'Đã chép LaTeX' : 'Copied LaTeX') : (lang === 'vi' ? 'Chép công thức' : 'Copy LaTeX')}
          </button>
        </div>

        {/* Status Card */}
        <div
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium ${
            statusBanner.tone === 'emerald'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300'
              : statusBanner.tone === 'red'
              ? 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/30 dark:border-red-800 dark:text-red-300'
              : statusBanner.tone === 'amber'
              ? 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-300'
              : 'bg-sky-50 border-sky-200 text-sky-800 dark:bg-sky-950/30 dark:border-sky-800 dark:text-sky-300'
          }`}
        >
          <Info className="w-4 h-4 shrink-0" />
          <span>{statusBanner.text}</span>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: 'a (≠ 0)', val: safeA, min: -10, max: 10, set: (v: number) => setA(Math.abs(v) < 0.05 ? 0.5 : v) },
            { label: 'b', val: b, min: -10, max: 10, set: setB },
            { label: 'c', val: c, min: -10, max: 10, set: setC },
          ].map((ctrl) => (
            <div key={ctrl.label} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="flex items-center justify-between text-xs font-medium mb-1">
                <span>{ctrl.label}</span>
                <input
                  type="number"
                  step={0.1}
                  min={ctrl.min}
                  max={ctrl.max}
                  value={ctrl.val}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (!Number.isNaN(v)) ctrl.set(v);
                  }}
                  className="w-16 text-right rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-1.5 py-0.5 text-xs font-mono tabular-nums"
                />
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={0.1}
                value={ctrl.val}
                onChange={(e) => ctrl.set(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* SVG Graph */}
          <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950 p-2">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              className="w-full h-auto select-none touch-none"
              onPointerMove={(e) => {
                if (draggingVertex) handleVertexDrag(e.clientX, e.clientY);
              }}
              onPointerUp={() => setDraggingVertex(false)}
              onPointerLeave={() => setDraggingVertex(false)}
            >
              {xMin <= 0 && xMax >= 0 && (
                <line x1={toSvgX(0)} y1={padT} x2={toSvgX(0)} y2={H - padB} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.5} />
              )}
              {oxSegments.yAxis >= padT && oxSegments.yAxis <= H - padB &&
                oxSegments.segs.map((seg, idx) => (
                  <line
                    key={idx}
                    x1={toSvgX(seg.x1)}
                    y1={oxSegments.yAxis}
                    x2={toSvgX(seg.x2)}
                    y2={oxSegments.yAxis}
                    stroke={seg.positive ? '#059669' : '#DC2626'}
                    strokeWidth={4}
                  />
                ))}
              <path d={parabolaPath} fill="none" stroke="#0284C7" strokeWidth={2.5} />

              {analysis.roots.map((rVal, idx) => (
                <g key={idx}>
                  <circle cx={toSvgX(rVal)} cy={toSvgY(0)} r={5} fill="#0F172A" stroke="#FFF" strokeWidth={1.5} />
                  <text x={toSvgX(rVal)} y={toSvgY(0) - 10} textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">
                    {fmtPlainNum(rVal, lang, 2)}
                  </text>
                </g>
              ))}

              {/* Draggable Vertex I */}
              <circle
                cx={toSvgX(analysis.vertexX)}
                cy={toSvgY(analysis.vertexY)}
                r={12}
                fill="transparent"
                className="cursor-move"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDraggingVertex(true);
                  handleVertexDrag(e.clientX, e.clientY);
                }}
              />
              <circle
                cx={toSvgX(analysis.vertexX)}
                cy={toSvgY(analysis.vertexY)}
                r={6}
                fill="#0284C7"
                stroke="#FFFFFF"
                strokeWidth={2}
                className="pointer-events-none"
              />
              <text
                x={toSvgX(analysis.vertexX) + 10}
                y={toSvgY(analysis.vertexY) - 6}
                className="fill-sky-700 dark:fill-sky-400 text-[11px] font-bold pointer-events-none"
              >
                I({fmtPlainNum(analysis.vertexX, lang, 1)}; {fmtPlainNum(analysis.vertexY, lang, 1)})
              </text>
            </svg>

            {/* Point check x0 */}
            <div className="mt-2 flex flex-wrap items-center gap-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs">
              <label className="flex items-center gap-2 font-medium">
                <span>{lang === 'vi' ? 'Kiểm tra điểm x₀ =' : 'Test point x₀ ='}</span>
                <input
                  type="text"
                  value={xTest}
                  onChange={(e) => setXTest(e.target.value)}
                  className="w-16 rounded border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-2 py-1 font-mono"
                />
              </label>
              {Number.isFinite(fx0Val) && (
                <div className="flex items-center gap-2">
                  <span className="tabular-nums font-semibold">f(x₀) = {fmtPlainNum(fx0Val, lang, 2)}</span>
                  <span className={`font-semibold ${Math.abs(fx0Val) < 1e-7 ? 'text-slate-600' : fx0Val > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    ({Math.abs(fx0Val) < 1e-7 ? '= 0' : (fx0Val > 0) === (safeA > 0) ? (lang === 'vi' ? 'cùng dấu a' : 'same sign as a') : (lang === 'vi' ? 'trái dấu a' : 'opposite to a')})
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right Analysis Panel */}
          <div className="lg:col-span-5 space-y-3 text-sm">
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 space-y-1.5 leading-[1.7]">
              <MathExpr tex={`f(x) = ${analysis.fxTex}`} />
              <div className="text-xs">
                <MathExpr tex={`\\Delta = ${analysis.deltaTex}`} />
                {analysis.isEvenB && analysis.deltaPrimeTex && (
                  <span className="ml-2"><MathExpr tex={`(\\Delta' = ${analysis.deltaPrimeTex})`} /></span>
                )}
              </div>
              <div className="text-xs">
                {analysis.roots.length === 0
                  ? (lang === 'vi' ? 'Vô nghiệm' : 'No real roots')
                  : analysis.roots.length === 1
                  ? <MathExpr tex={`x_0 = ${analysis.rootTexs[0]}`} />
                  : <MathExpr tex={`x_1 = ${analysis.rootTexs[0]},\\ x_2 = ${analysis.rootTexs[1]}`} />}
              </div>
            </div>

            {/* Sign Table */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
              <div className="text-xs font-semibold mb-1.5">{lang === 'vi' ? 'Bảng xét dấu' : 'Sign table'}</div>
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800">
                      <th className="px-2 py-1 border border-slate-200 dark:border-slate-700"><MathExpr tex="x" /></th>
                      {analysis.signIntervals.map((col, idx) => (
                        <th key={idx} className="px-2 py-1 border border-slate-200 dark:border-slate-700 whitespace-nowrap"><MathExpr tex={col.labelTex} /></th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-2 py-1 border border-slate-200 dark:border-slate-700 text-center"><MathExpr tex="f(x)" /></td>
                      {analysis.signIntervals.map((col, idx) => (
                        <td key={idx} className={`px-2 py-1 border border-slate-200 dark:border-slate-700 text-center font-bold ${col.sign === '+' ? 'text-emerald-600' : col.sign === '-' ? 'text-red-600' : ''}`}>
                          <MathExpr tex={col.sign} />
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4 Inequality solution sets */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 space-y-1.5 text-xs">
              <div className="font-semibold">{lang === 'vi' ? 'Tập nghiệm 4 bất phương trình' : 'Solution sets of the 4 inequalities'}</div>
              {(['>', '>=', '<', '<='] as const).map((op) => {
                const opTex = op === '>=' ? '\\ge' : op === '<=' ? '\\le' : op;
                return (
                  <div key={op} className="flex items-center justify-between gap-2 py-1 border-b last:border-b-0 border-slate-100 dark:border-slate-800 leading-[1.6]">
                    <MathExpr tex={`f(x) ${opTex} 0:`} />
                    <MathExpr tex={analysis.solutionSets[op].tex} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Two side-by-side tools: Sign Guessing Game + Parameter m Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sign Guessing Game */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === 'vi' ? 'Trò chơi đoán dấu' : 'Sign Pattern Challenge'}
            </h3>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
              <Award className="w-4 h-4" />
              {lang === 'vi' ? `Chuỗi đúng: ${streak}` : `Streak: ${streak}`}
            </span>
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 text-center">
            <MathExpr tex={`f(x) = ${gameAnalysis.fxTex}`} display={true} />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {patternOptions.map((opt) => {
              const selected = gameChoice === opt.id;
              const isCorrect = opt.id === gameQ.correctPattern;
              let cls = 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-sky-950/40';
              if (gameChoice) {
                if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300';
                else if (selected) cls = 'bg-red-50 border-red-500 text-red-800 dark:bg-red-950/40 dark:text-red-300';
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(gameChoice)}
                  onClick={() => {
                    setGameChoice(opt.id);
                    if (opt.id === gameQ.correctPattern) setStreak((s) => s + 1);
                    else setStreak(0);
                  }}
                  className={`py-2.5 px-2 rounded-lg border text-xs font-bold transition-colors min-h-[44px] ${cls}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {gameChoice && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3 text-xs space-y-1.5 leading-[1.7]">
              <div className={`font-bold ${gameChoice === gameQ.correctPattern ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                {gameChoice === gameQ.correctPattern
                  ? (lang === 'vi' ? '✓ Chính xác!' : '✓ Correct!')
                  : (lang === 'vi' ? '✗ Chưa đúng' : '✗ Not quite')}
              </div>
              <div>
                <MathExpr tex={`a = ${gameQ.a},\\ \\Delta = ${gameAnalysis.deltaTex}`} />
              </div>
              <button
                type="button"
                onClick={() => {
                  setGameQ(generateGameQuestion());
                  setGameChoice(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-700 mt-1 min-h-[36px]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {lang === 'vi' ? 'Câu tiếp theo' : 'Next trinomial'}
              </button>
            </div>
          )}
        </div>

        {/* Parameter m Explorer */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {lang === 'vi' ? 'Tìm tham số m' : 'Parameter m Explorer'}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {PARAM_TEMPLATES.map((tpl, idx) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setParamIdx(idx)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border min-h-[36px] ${
                  paramIdx === idx
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {lang === 'vi' ? tpl.labelVi : tpl.labelEn}
              </button>
            ))}
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 space-y-2 text-xs">
            <div className="text-sm leading-[1.7]">
              <MathExpr tex={`f(x) = ${activeParam.fxTex}`} />
            </div>
            <div className="flex justify-between font-medium">
              <span>m</span>
              <span className="font-bold tabular-nums">{fmtPlainNum(paramM, lang, 1)}</span>
            </div>
            <input
              type="range"
              min={-5}
              max={12}
              step={0.1}
              value={paramM}
              onChange={(e) => setParamM(Number(e.target.value))}
              className="w-full accent-sky-600"
            />
            <div className="leading-[1.7]">
              <MathExpr tex={`\\Delta(m) = ${activeParam.deltaTex(paramM)}`} />
            </div>
          </div>

          <div
            className={`flex items-start gap-2 rounded-lg border p-3 text-xs font-medium ${
              paramSatisfied
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300'
                : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-300'
            }`}
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div>
                {paramSatisfied
                  ? activeParam.targetSign === 'pos'
                    ? (lang === 'vi' ? '✓ Thoả mãn: f(x) > 0 với mọi x ∈ ℝ' : '✓ Satisfied: f(x) > 0 for all x ∈ ℝ')
                    : (lang === 'vi' ? '✓ Thoả mãn: f(x) < 0 với mọi x ∈ ℝ' : '✓ Satisfied: f(x) < 0 for all x ∈ ℝ')
                  : (lang === 'vi' ? 'Chưa thoả mãn (Δ ≥ 0)' : 'Not satisfied (Δ ≥ 0)')}
              </div>
              <div className="text-[11px] opacity-90">
                {lang === 'vi' ? activeParam.condVi : activeParam.condEn}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
