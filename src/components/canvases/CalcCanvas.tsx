import React, { useState, useEffect, useMemo } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { MathExpr } from '../RichText';
import { analyzeQuadratic, IneqSign } from '../../utils/quadratic';

interface CalcCanvasProps {
  lang: 'vi' | 'en';
}

const SEQ_STEPS = [
  { key: 'MODE', vi: 'Mở menu Mode', en: 'Open Mode menu', screen: '1:COMP  2:STAT  3:TABLE ...' },
  { key: 'DOWN', vi: 'Di chuyển xuống trang 2', en: 'Scroll down to page 2', screen: '1:INEQ  2:VERIF' },
  { key: '1', vi: 'Chọn 1: INEQ (Bất phương trình)', en: 'Select 1: INEQ', screen: '1:aX²+bX+c  2:aX³+...' },
  { key: '1', vi: 'Chọn 1: Bậc hai', en: 'Select 1: Degree 2', screen: '1:>0  2:<0  3:≥0  4:≤0' },
  { key: '4', vi: 'Chọn dạng 4: aX²+bX+c ≤ 0', en: 'Select form 4: aX²+bX+c ≤ 0', screen: 'a = [ 0 ]   b = 0   c = 0' },
  { key: '2', vi: 'Nhập a = 2', en: 'Enter a = 2', screen: 'a = 2_  b = 0   c = 0' },
  { key: '=', vi: 'Xác nhận a = 2', en: 'Confirm a = 2', screen: 'a = 2   b = [ 0 ]  c = 0' },
  { key: '-3', vi: 'Nhập b = −3', en: 'Enter b = −3', screen: 'a = 2   b = -3_  c = 0' },
  { key: '=', vi: 'Xác nhận b = −3', en: 'Confirm b = −3', screen: 'a = 2   b = -3   c = [ 0 ]' },
  { key: '-6', vi: 'Nhập c = −6', en: 'Enter c = −6', screen: 'a = 2   b = -3   c = -6_' },
  { key: '=', vi: 'Xác nhận c = −6', en: 'Confirm c = −6', screen: 'a = 2   b = -3   c = -6' },
  { key: '=', vi: 'Bấm = để xem kết quả', en: 'Press = for result', screen: '(3 − √57)/4 ≤ X ≤ (3 + √57)/4' },
];

export const CalcCanvas: React.FC<CalcCanvasProps> = ({ lang }) => {
  const [animIdx, setAnimIdx] = useState<number>(SEQ_STEPS.length - 1);
  const [playing, setPlaying] = useState(false);

  // User try-your-own state
  const [aStr, setAStr] = useState('2');
  const [bStr, setBStr] = useState('-3');
  const [cStr, setCStr] = useState('-6');
  const [sign, setSign] = useState<IneqSign>('<=');

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setAnimIdx((prev) => {
        if (prev >= SEQ_STEPS.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 750);
    return () => clearInterval(timer);
  }, [playing]);

  const activeStep = SEQ_STEPS[animIdx];

  const userAnalysis = useMemo(() => {
    const res = analyzeQuadratic(aStr, bStr, cStr, lang);
    if (!Number.isFinite(res.a) || Math.abs(res.a) < 1e-9 || !Number.isFinite(res.b) || !Number.isFinite(res.c)) {
      return null;
    }
    return res;
  }, [aStr, bStr, cStr, lang]);

  const calcDisplay = useMemo(() => {
    if (!userAnalysis) return 'Syntax ERROR';
    const sol = userAnalysis.solutionSets[sign];
    if (sol.isAllReals) return 'All Real Numbers';
    if (sol.isEmpty) return 'No Solution';
    if (sol.singlePoint !== undefined) return `X = ${userAnalysis.rootTexs[0]}`;
    return `S = ${sol.tex}`;
  }, [userAnalysis, sign]);

  const keypadButtons = [
    { id: 'MODE', label: 'MODE' },
    { id: 'DOWN', label: '↓' },
    { id: '=', label: '=' },
    { id: '1', label: '1' },
    { id: '2', label: '2' },
    { id: '4', label: '4' },
    { id: '-3', label: '−3' },
    { id: '-6', label: '−6' },
  ];

  return (
    <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Calculator mockup */}
        <div className="lg:col-span-5 rounded-xl bg-slate-800 dark:bg-slate-950 text-white p-4 border border-slate-700 space-y-3 max-w-sm w-full mx-auto">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>2x² − 3x − 6 ≤ 0</span>
            <span className="tabular-nums">{animIdx + 1}/{SEQ_STEPS.length}</span>
          </div>

          {/* LCD Screen */}
          <div className="rounded-lg bg-emerald-100 text-slate-900 px-3 py-3 font-mono text-xs sm:text-sm min-h-[60px] flex flex-col justify-center border-2 border-slate-600 overflow-x-auto">
            <div className="font-bold whitespace-nowrap">{activeStep.screen}</div>
          </div>

          <div className="text-xs text-amber-300 min-h-[20px]">
            {lang === 'vi' ? activeStep.vi : activeStep.en}
          </div>

          {/* Compact virtual keypad */}
          <div className="grid grid-cols-4 gap-2">
            {keypadButtons.map((btn) => {
              const isActive = activeStep.key === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    const found = SEQ_STEPS.findIndex((s) => s.key === btn.id);
                    if (found >= 0) setAnimIdx(found);
                  }}
                  className={`py-2 rounded-lg text-xs font-bold border transition-all min-h-[40px] ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 border-amber-300 scale-105'
                      : 'bg-slate-700 text-slate-100 border-slate-600 hover:bg-slate-600'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setAnimIdx(0);
                setPlaying(true);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white min-h-[40px]"
            >
              <Play className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Phát hoạt hình' : 'Play animation'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setAnimIdx(SEQ_STEPS.length - 1);
              }}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 min-h-[40px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Đặt lại' : 'Reset'}
            </button>
          </div>
        </div>

        {/* Try your own */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 p-4 space-y-3">
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'vi' ? 'Thử với bất phương trình của bạn' : 'Try with your own inequality'}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <label className="text-xs">
              <span className="text-slate-500">a</span>
              <input value={aStr} onChange={(e) => setAStr(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 px-2 py-1.5 text-sm font-mono" />
            </label>
            <label className="text-xs">
              <span className="text-slate-500">b</span>
              <input value={bStr} onChange={(e) => setBStr(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 px-2 py-1.5 text-sm font-mono" />
            </label>
            <label className="text-xs">
              <span className="text-slate-500">c</span>
              <input value={cStr} onChange={(e) => setCStr(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 px-2 py-1.5 text-sm font-mono" />
            </label>
            <div className="flex items-end gap-1">
              {(['>', '>=', '<', '<='] as IneqSign[]).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setSign(op)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold border min-h-[36px] ${
                    sign === op
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {op === '>=' ? '≥' : op === '<=' ? '≤' : op}
                </button>
              ))}
            </div>
          </div>

          {userAnalysis && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3 space-y-1">
                <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                  {lang === 'vi' ? 'Kết quả kiểu máy tính' : 'Calculator output'}
                </div>
                <div className="leading-[1.7]">
                  {calcDisplay === 'All Real Numbers' || calcDisplay === 'No Solution' ? (
                    <span className="font-mono font-semibold">{calcDisplay}</span>
                  ) : (
                    <MathExpr tex={calcDisplay} />
                  )}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 space-y-1">
                <div className="font-semibold text-slate-700 dark:text-slate-200">
                  {lang === 'vi' ? 'Giải tay đối chiếu' : 'Manual check'}
                </div>
                <div className="leading-[1.7]">
                  <MathExpr tex={`\\Delta = ${userAnalysis.deltaTex}`} />
                  {userAnalysis.roots.length === 2 && (
                    <div className="mt-1">
                      <MathExpr tex={`x_1 = ${userAnalysis.rootTexs[0]},\\ x_2 = ${userAnalysis.rootTexs[1]}`} />
                    </div>
                  )}
                  <div className="mt-1">
                    <MathExpr tex={`S = ${userAnalysis.solutionSets[sign].tex}`} />
                  </div>
                </div>
              </div>
            </div>
          )}

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? 'Lưu ý: Thứ tự phím có thể khác nhau giữa các dòng máy tính cầm tay (Casio fx-570VN PLUS, fx-580VN X...).'
              : 'Note: Key sequences may differ across handheld calculator models.'}
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {lang === 'vi'
          ? 'Bấm “Phát hoạt hình” để xem từng phím cần bấm khi giải 2x² − 3x − 6 ≤ 0, hoặc tự nhập hệ số để đối chiếu giải tay và máy tính.'
          : 'Click “Play animation” to watch the key sequence for 2x² − 3x − 6 ≤ 0, or enter coefficients to compare manual and calculator results.'}
      </p>
    </div>
  );
};
