import React, { useState, useMemo } from 'react';
import { ChevronRight, RotateCcw } from 'lucide-react';
import { MathExpr } from '../RichText';
import { analyzeQuadratic, fmtPlainNum, IneqSign } from '../../utils/quadratic';

interface IneqCanvasProps {
  lang: 'vi' | 'en';
}

const INEQ_PRESETS: Array<{ labelVi: string; labelEn: string; a: string; b: string; c: string; sign: IneqSign }> = [
  { labelVi: 'Ví dụ 2a', labelEn: 'Ex. 2a', a: '3', b: '1', c: '5', sign: '<=' },
  { labelVi: 'Ví dụ 2b', labelEn: 'Ex. 2b', a: '-3', b: '2*sqrt(3)', c: '-1', sign: '>=' },
  { labelVi: 'Ví dụ 2c', labelEn: 'Ex. 2c', a: '-1', b: '2', c: '1', sign: '>' },
  { labelVi: 'Ví dụ 3', labelEn: 'Ex. 3', a: '2', b: '-20', c: '48', sign: '<=' },
  { labelVi: 'LT 3a', labelEn: 'Pr. 3a', a: '-5', b: '1', c: '-1', sign: '<=' },
  { labelVi: 'LT 3b', labelEn: 'Pr. 3b', a: '1', b: '-8', c: '16', sign: '<=' },
  { labelVi: 'LT 3c', labelEn: 'Pr. 3c', a: '1', b: '-1', c: '-6', sign: '>' },
  { labelVi: '6.16a', labelEn: '6.16a', a: '1', b: '0', c: '-1', sign: '>=' },
  { labelVi: '6.16b', labelEn: '6.16b', a: '1', b: '-2', c: '-1', sign: '<' },
  { labelVi: '6.16c', labelEn: '6.16c', a: '-3', b: '12', c: '1', sign: '<=' },
  { labelVi: '6.16d', labelEn: '6.16d', a: '5', b: '1', c: '1', sign: '>=' },
];

const SIGN_OPS: Array<{ op: IneqSign; tex: string; label: string }> = [
  { op: '>', tex: '>', label: '>' },
  { op: '>=', tex: '\\ge', label: '≥' },
  { op: '<', tex: '<', label: '<' },
  { op: '<=', tex: '\\le', label: '≤' },
];

export const IneqCanvas: React.FC<IneqCanvasProps> = ({ lang }) => {
  const [aStr, setAStr] = useState('2');
  const [bStr, setBStr] = useState('-20');
  const [cStr, setCStr] = useState('48');
  const [sign, setSign] = useState<IneqSign>('<=');
  const [step, setStep] = useState<number>(4);

  const analysis = useMemo(() => {
    const res = analyzeQuadratic(aStr, bStr, cStr, lang);
    if (!Number.isFinite(res.a) || Math.abs(res.a) < 1e-9 || !Number.isFinite(res.b) || !Number.isFinite(res.c)) {
      return null;
    }
    return res;
  }, [aStr, bStr, cStr, lang]);

  const signTex = SIGN_OPS.find((s) => s.op === sign)?.tex || '>';
  const sol = analysis?.solutionSets[sign];

  // Viewport for parabola + number line
  const W = 500;
  const H = 250;
  const padL = 32;
  const padR = 20;
  const padT = 18;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const { xMin, xMax, yMin, yMax } = useMemo(() => {
    if (!analysis) return { xMin: -5, xMax: 5, yMin: -5, yMax: 5 };
    const xs = [analysis.vertexX, ...analysis.roots];
    const minX = Math.min(...xs) - 2.5;
    const maxX = Math.max(...xs) + 2.5;
    const spanX = Math.max(6, maxX - minX);
    const cx = (minX + maxX) / 2;
    const ys = [analysis.vertexY, 0];
    const minY = Math.min(...ys) - 3;
    const maxY = Math.max(...ys) + 3;
    const spanY = Math.max(8, Math.min(35, maxY - minY));
    const cy = (minY + maxY) / 2;
    return {
      xMin: cx - spanX / 2,
      xMax: cx + spanX / 2,
      yMin: cy - spanY / 2,
      yMax: cy + spanY / 2,
    };
  }, [analysis]);

  const toSvgX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

  const parabolaPath = useMemo(() => {
    if (!analysis) return '';
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = xMin + (i / 100) * (xMax - xMin);
      const y = analysis.a * x * x + analysis.b * x + analysis.c;
      const sx = toSvgX(x);
      const sy = Math.max(-40, Math.min(H, toSvgY(y)));
      pts.push(`${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [analysis, xMin, xMax, yMin, yMax]);

  const reset = () => {
    setAStr('2');
    setBStr('-20');
    setCStr('48');
    setSign('<=');
    setStep(4);
  };

  return (
    <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
      {/* Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {INEQ_PRESETS.map((p) => (
            <button
              key={p.labelVi}
              type="button"
              onClick={() => {
                setAStr(p.a);
                setBStr(p.b);
                setCStr(p.c);
                setSign(p.sign);
                setStep(4);
              }}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950/50 text-slate-700 dark:text-slate-200 min-h-[34px]"
            >
              {lang === 'vi' ? p.labelVi : p.labelEn}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 min-h-[34px]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Đặt lại' : 'Reset'}
        </button>
      </div>

      {/* Inputs + 4 signs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 items-end">
        <label className="block text-xs">
          <span className="font-medium text-slate-600 dark:text-slate-300">a (≠ 0)</span>
          <input
            type="text"
            value={aStr}
            onChange={(e) => setAStr(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </label>
        <label className="block text-xs">
          <span className="font-medium text-slate-600 dark:text-slate-300">b (vd: 2*sqrt(3))</span>
          <input
            type="text"
            value={bStr}
            onChange={(e) => setBStr(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </label>
        <label className="block text-xs">
          <span className="font-medium text-slate-600 dark:text-slate-300">c</span>
          <input
            type="text"
            value={cStr}
            onChange={(e) => setCStr(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </label>
        <div className="flex gap-1">
          {SIGN_OPS.map((op) => (
            <button
              key={op.op}
              type="button"
              onClick={() => setSign(op.op)}
              className={`flex-1 py-1.5 rounded-lg text-sm font-bold border transition-colors min-h-[36px] ${
                sign === op.op
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {op.label}
            </button>
          ))}
        </div>
      </div>

      {!analysis ? (
        <div className="rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-800 p-3 text-sm text-red-700 dark:text-red-300">
          {lang === 'vi' ? 'Vui lòng nhập hệ số hợp lệ với a ≠ 0.' : 'Please enter valid coefficients with a ≠ 0.'}
        </div>
      ) : (
        <>
          {/* Inequality display & Step controller */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2.5">
            <div className="text-base font-medium">
              <MathExpr tex={`${analysis.fxTex} ${signTex} 0`} />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStep((s) => (s >= 4 ? 1 : s + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-700 text-white min-h-[36px]"
              >
                {step >= 4
                  ? lang === 'vi'
                    ? 'Xem lại từ bước 1'
                    : 'Restart steps'
                  : lang === 'vi'
                  ? `Giải từng bước (${step}/4)`
                  : `Step-by-step (${step}/4)`}
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              {step < 4 && (
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 min-h-[36px]"
                >
                  {lang === 'vi' ? 'Hiện hết' : 'Show all'}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Steps 1-4 */}
            <div className="lg:col-span-6 space-y-2.5 text-sm">
              {step >= 1 && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 p-3">
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-400 mb-1">
                    {lang === 'vi' ? 'Bước 1. Tính biệt thức' : 'Step 1. Compute discriminant'}
                  </div>
                  <div className="leading-[1.7]">
                    {analysis.isEvenB && analysis.deltaPrimeTex ? (
                      <MathExpr
                        tex={`b' = ${analysis.bPrimeTex},\\quad \\Delta' = ${analysis.deltaPrimeTex} ${
                          analysis.deltaSign > 0 ? '> 0' : analysis.deltaSign < 0 ? '< 0' : '= 0'
                        }`}
                      />
                    ) : (
                      <MathExpr
                        tex={`\\Delta = ${analysis.deltaTex} ${
                          analysis.deltaSign > 0 ? '> 0' : analysis.deltaSign < 0 ? '< 0' : '= 0'
                        }`}
                      />
                    )}
                  </div>
                </div>
              )}

              {step >= 2 && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 p-3">
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-400 mb-1">
                    {lang === 'vi' ? 'Bước 2. Tìm nghiệm của tam thức' : 'Step 2. Find roots'}
                  </div>
                  <div className="leading-[1.7]">
                    {analysis.roots.length === 0 ? (
                      <span>{lang === 'vi' ? 'Tam thức vô nghiệm.' : 'The trinomial has no real roots.'}</span>
                    ) : analysis.roots.length === 1 ? (
                      <span>
                        {lang === 'vi' ? 'Nghiệm kép: ' : 'Double root: '}
                        <MathExpr tex={`x_0 = ${analysis.rootTexs[0]}`} />{' '}
                        <span className="text-xs text-slate-500">
                          (≈ {fmtPlainNum(analysis.roots[0], lang, 2)})
                        </span>
                      </span>
                    ) : (
                      <span>
                        <MathExpr tex={`x_1 = ${analysis.rootTexs[0]},\\quad x_2 = ${analysis.rootTexs[1]}`} />{' '}
                        <span className="text-xs text-slate-500">
                          (≈ {fmtPlainNum(analysis.roots[0], lang, 2)}; {fmtPlainNum(analysis.roots[1], lang, 2)})
                        </span>
                      </span>
                    )}
                  </div>
                </div>
              )}

              {step >= 3 && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 p-3">
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-400 mb-1.5">
                    {lang === 'vi' ? 'Bước 3. Bảng xét dấu' : 'Step 3. Sign table'}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-slate-900">
                          <th className="px-2 py-1 border border-slate-200 dark:border-slate-700">
                            <MathExpr tex="x" />
                          </th>
                          {analysis.signIntervals.map((col, idx) => (
                            <th key={idx} className="px-2 py-1 border border-slate-200 dark:border-slate-700 whitespace-nowrap">
                              <MathExpr tex={col.labelTex} />
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="px-2 py-1 border border-slate-200 dark:border-slate-700 text-center">
                            <MathExpr tex="f(x)" />
                          </td>
                          {analysis.signIntervals.map((col, idx) => (
                            <td
                              key={idx}
                              className={`px-2 py-1 border border-slate-200 dark:border-slate-700 text-center font-bold ${
                                col.sign === '+'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : col.sign === '-'
                                  ? 'text-red-600 dark:text-red-400'
                                  : ''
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
              )}

              {step >= 4 && sol && (
                <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-3">
                  <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 mb-1">
                    {lang === 'vi' ? 'Bước 4. Kết luận tập nghiệm' : 'Step 4. Solution set'}
                  </div>
                  <div className="text-base font-medium leading-[1.7]">
                    <MathExpr tex={`S = ${sol.tex}`} />
                  </div>
                </div>
              )}
            </div>

            {/* SVG Parabola + Number Line */}
            <div className="lg:col-span-6 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
                {/* Ox */}
                <line
                  x1={padL}
                  y1={toSvgY(0)}
                  x2={W - padR}
                  y2={toSvgY(0)}
                  stroke="currentColor"
                  className="text-slate-300 dark:text-slate-700"
                  strokeWidth={1.5}
                />
                {/* Oy */}
                {xMin <= 0 && xMax >= 0 && (
                  <line
                    x1={toSvgX(0)}
                    y1={padT}
                    x2={toSvgX(0)}
                    y2={H - padB}
                    stroke="currentColor"
                    className="text-slate-300 dark:text-slate-700"
                    strokeWidth={1.2}
                  />
                )}

                {/* Parabola */}
                <path d={parabolaPath} fill="none" stroke="#0284C7" strokeWidth={2.5} />

                {/* Shaded solution set on Ox and bottom number line */}
                {step >= 4 && sol && (
                  <>
                    {/* Number line at bottom */}
                    <line
                      x1={padL}
                      y1={H - 18}
                      x2={W - padR}
                      y2={H - 18}
                      stroke="currentColor"
                      className="text-slate-300 dark:text-slate-700"
                      strokeWidth={2}
                    />
                    {sol.intervals.map((iv, idx) => {
                      const startX = iv.from === null ? xMin : Math.max(xMin, iv.from);
                      const endX = iv.to === null ? xMax : Math.min(xMax, iv.to);
                      if (endX <= startX) return null;
                      return (
                        <g key={`iv-${idx}`}>
                          <line
                            x1={toSvgX(startX)}
                            y1={toSvgY(0)}
                            x2={toSvgX(endX)}
                            y2={toSvgY(0)}
                            stroke="#059669"
                            strokeWidth={4.5}
                          />
                          <line
                            x1={toSvgX(startX)}
                            y1={H - 18}
                            x2={toSvgX(endX)}
                            y2={H - 18}
                            stroke="#059669"
                            strokeWidth={5}
                          />
                          {iv.from !== null && (
                            <circle
                              cx={toSvgX(iv.from)}
                              cy={H - 18}
                              r={4.5}
                              fill={iv.incFrom ? '#059669' : '#FFFFFF'}
                              stroke="#059669"
                              strokeWidth={2}
                            />
                          )}
                          {iv.to !== null && (
                            <circle
                              cx={toSvgX(iv.to)}
                              cy={H - 18}
                              r={4.5}
                              fill={iv.incTo ? '#059669' : '#FFFFFF'}
                              stroke="#059669"
                              strokeWidth={2}
                            />
                          )}
                        </g>
                      );
                    })}
                    {sol.singlePoint !== undefined && (
                      <g>
                        <circle cx={toSvgX(sol.singlePoint)} cy={toSvgY(0)} r={5} fill="#059669" />
                        <circle cx={toSvgX(sol.singlePoint)} cy={H - 18} r={5} fill="#059669" />
                      </g>
                    )}
                  </>
                )}

                {/* Roots */}
                {analysis.roots.map((rVal, idx) => (
                  <g key={`r-${idx}`}>
                    <circle cx={toSvgX(rVal)} cy={toSvgY(0)} r={4} fill="#0F172A" stroke="#FFF" strokeWidth={1.5} />
                    <text
                      x={toSvgX(rVal)}
                      y={H - 4}
                      textAnchor="middle"
                      className="fill-slate-700 dark:fill-slate-300 text-[10px] font-semibold"
                    >
                      {fmtPlainNum(rVal, lang, 2)}
                    </text>
                  </g>
                ))}
              </svg>
              <div className="px-2 pb-1 text-[11px] text-slate-500 dark:text-slate-400 text-center">
                {lang === 'vi'
                  ? 'Đoạn màu xanh lá biểu diễn tập nghiệm trên parabol và trục số (chấm đặc: lấy đầu mút; chấm rỗng: không lấy).'
                  : 'Green segments show the solution set on the axis and number line (solid dot: included; open dot: excluded).'}
              </div>
            </div>
          </div>
        </>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {lang === 'vi'
          ? 'Nhập hệ số a, b, c (hỗ trợ căn như 2*sqrt(3)) và chọn dấu bất phương trình để xem đủ 4 bước giải và tập nghiệm.'
          : 'Enter a, b, c (supports expressions like 2*sqrt(3)) and pick an inequality sign to see all 4 solution steps.'}
      </p>
    </div>
  );
};
