import React, { useState, useMemo, useEffect } from 'react';
import { Lightbulb, Eye, LineChart, Bot, CheckSquare, Square, ChevronRight } from 'lucide-react';
import { SGK_ITEMS, UI_STRINGS, LESSON_META, SgkItem, Level, Plot } from '../data/lessonData';
import { RichText } from './RichText';
import { safeEval, isConstantExpr } from '../utils/mathEval';
import { fmtPlainNum } from '../utils/quadratic';
import { ListenBar } from './ListenBar';

interface TextbookTabProps {
  lang: 'vi' | 'en';
  onAskTutor: (item: SgkItem) => void;
}

const PROGRESS_KEY = 'toan10_bai17_sgk_understood';

const PlotViewer: React.FC<{ plot: Plot; lang: 'vi' | 'en' }> = ({ plot, lang }) => {
  const [xMin, xMax] = plot.xRange;
  const [yMin, yMax] = plot.yRange;
  const W = 460;
  const H = 250;
  const padL = 38;
  const padR = 18;
  const padT = 18;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

  // Detect parabola & horizontal line intersections
  const annotations = useMemo(() => {
    const pts: Array<{ x: number; y: number; label: string; color: string }> = [];
    const constCurve = plot.curves.find((c) => isConstantExpr(c.expr));
    const constVal = constCurve ? safeEval(constCurve.expr, 0) : null;

    for (const c of plot.curves) {
      if (isConstantExpr(c.expr)) continue;
      // Estimate vertex & intersections numerically on [c.from, c.to]
      const steps = 200;
      let bestY = -Infinity;
      let worstY = Infinity;
      let bestX = c.from;
      let worstX = c.from;
      for (let i = 0; i <= steps; i++) {
        const x = c.from + (i / steps) * (c.to - c.from);
        const y = safeEval(c.expr, x);
        if (y > bestY) { bestY = y; bestX = x; }
        if (y < worstY) { worstY = y; worstX = x; }
      }
      // Check if interior extremum (parabola vertex)
      const f0 = safeEval(c.expr, 0);
      const f1 = safeEval(c.expr, 1);
      const fm1 = safeEval(c.expr, -1);
      const aEst = (f1 + fm1 - 2 * f0) / 2;
      const bEst = (f1 - fm1) / 2;
      if (Math.abs(aEst) > 1e-6) {
        const vx = -bEst / (2 * aEst);
        const vy = safeEval(c.expr, vx);
        if (vx >= xMin && vx <= xMax && vy >= yMin && vy <= yMax) {
          pts.push({
            x: vx,
            y: vy,
            label: `I(${fmtPlainNum(vx, lang, 2)}; ${fmtPlainNum(vy, lang, 1)})`,
            color: '#0284C7',
          });
        }
        if (constVal !== null) {
          // Solve aEst*x^2 + bEst*x + (f0 - constVal) = 0
          const cDiff = f0 - constVal;
          const disc = bEst * bEst - 4 * aEst * cDiff;
          if (disc >= 0) {
            const r1 = (-bEst - Math.sqrt(disc)) / (2 * aEst);
            const r2 = (-bEst + Math.sqrt(disc)) / (2 * aEst);
            for (const r of [r1, r2]) {
              if (r >= c.from - 0.05 && r <= c.to + 0.05) {
                pts.push({
                  x: r,
                  y: constVal,
                  label: `(${fmtPlainNum(r, lang, 2)}; ${fmtPlainNum(constVal, lang, 0)})`,
                  color: '#D97706',
                });
              }
            }
          }
        }
      } else {
        void bestX;
        void worstX;
      }
    }
    return pts;
  }, [plot, xMin, xMax, yMin, yMax, lang]);

  return (
    <div className="mt-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 space-y-2">
      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
        <RichText text={plot.title[lang]} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-lg h-auto">
        {/* Axes */}
        {yMin <= 0 && yMax >= 0 && (
          <line x1={padL} y1={toY(0)} x2={W - padR} y2={toY(0)} stroke="currentColor" className="text-slate-400" strokeWidth={1.3} />
        )}
        {xMin <= 0 && xMax >= 0 && (
          <line x1={toX(0)} y1={padT} x2={toX(0)} y2={H - padB} stroke="currentColor" className="text-slate-400" strokeWidth={1.3} />
        )}

        {/* Curves */}
        {plot.curves.map((curve, idx) => {
          const isConst = isConstantExpr(curve.expr);
          const steps = 100;
          const pts: string[] = [];
          for (let i = 0; i <= steps; i++) {
            const x = curve.from + (i / steps) * (curve.to - curve.from);
            const y = safeEval(curve.expr, x);
            const sx = toX(x);
            const sy = Math.max(-20, Math.min(H + 20, toY(y)));
            pts.push(`${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`);
          }
          const yStart = safeEval(curve.expr, curve.from);
          const yEnd = safeEval(curve.expr, curve.to);
          return (
            <g key={idx}>
              <path
                d={pts.join(' ')}
                fill="none"
                stroke={isConst ? '#D97706' : idx === 0 ? '#0284C7' : '#059669'}
                strokeWidth={isConst ? 2 : 2.5}
                strokeDasharray={isConst ? '6 4' : undefined}
              />
              {curve.openFrom && (
                <circle cx={toX(curve.from)} cy={toY(yStart)} r={4} fill="#FFFFFF" stroke="#0284C7" strokeWidth={2} />
              )}
              {curve.openTo && (
                <circle cx={toX(curve.to)} cy={toY(yEnd)} r={4} fill="#FFFFFF" stroke="#0284C7" strokeWidth={2} />
              )}
            </g>
          );
        })}

        {/* Auto-marked vertex & intersections */}
        {annotations.map((pt, idx) => (
          <g key={`ann-${idx}`}>
            <circle cx={toX(pt.x)} cy={toY(pt.y)} r={4} fill={pt.color} stroke="#FFFFFF" strokeWidth={1.5} />
            <text
              x={toX(pt.x)}
              y={toY(pt.y) - 8}
              textAnchor="middle"
              className="fill-slate-800 dark:fill-slate-200 text-[10px] font-semibold"
            >
              {pt.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

export const TextbookTab: React.FC<TextbookTabProps> = ({ lang, onAskTutor }) => {
  const [pageFilter, setPageFilter] = useState<string>('all');
  const [kindFilter, setKindFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');

  const [hintCounts, setHintCounts] = useState<Record<string, number>>({});
  const [showSolution, setShowSolution] = useState<Record<string, boolean>>({});
  const [showPlot, setShowPlot] = useState<Record<string, boolean>>({});
  const [activeLineMap, setActiveLineMap] = useState<Record<string, number>>({});

  const [understood, setUnderstood] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(understood));
    } catch {
      // ignore storage quota
    }
  }, [understood]);

  const isTeacherMode = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('teacher') === '1';
  }, []);

  const sortedItems = useMemo(() => {
    return [...SGK_ITEMS].sort((a, b) => a.page - b.page);
  }, []);

  const filteredItems = useMemo(() => {
    return sortedItems.filter((item) => {
      if (pageFilter !== 'all') {
        const p = Number(pageFilter);
        if (item.page !== p && item.pageEnd !== p) return false;
      }
      if (kindFilter !== 'all') {
        if (kindFilter === 'hd' && item.kind !== 'hd' && item.kind !== 'khoi-dong') return false;
        if (kindFilter !== 'hd' && item.kind !== kindFilter) return false;
      }
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      return true;
    });
  }, [sortedItems, pageFilter, kindFilter, levelFilter]);

  const understoodCount = sortedItems.filter((i) => understood[i.id]).length;

  const levelLabel = (lv: Level) => {
    if (lv === 'basic') return UI_STRINGS.level_basic[lang];
    if (lv === 'standard') return UI_STRINGS.level_standard[lang];
    return UI_STRINGS.level_advanced[lang];
  };

  const levelColor = (lv: Level) => {
    if (lv === 'basic') return 'text-emerald-700 dark:text-emerald-400';
    if (lv === 'standard') return 'text-sky-700 dark:text-sky-400';
    return 'text-amber-700 dark:text-amber-400';
  };

  const pageLabel = (item: SgkItem) => {
    const pText = item.pageEnd ? `${item.page}–${item.pageEnd}` : `${item.page}`;
    return `${UI_STRINGS.page[lang]} ${pText}`;
  };

  return (
    <div className="space-y-5">
      {/* Progress & Filter Header */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'vi' ? 'Sách giáo khoa tương tác (18 mục)' : 'Interactive Textbook (18 items)'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {LESSON_META.book[lang]}
            </p>
          </div>
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
            {lang === 'vi' ? 'Đã hiểu:' : 'Mastered:'} {understoodCount}/{sortedItems.length}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${(understoodCount / sortedItems.length) * 100}%` }}
          />
        </div>

        {/* Filters */}
        <div className="space-y-2.5">
          {/* Page filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-xs font-medium text-slate-500 shrink-0 mr-1">
              {UI_STRINGS.page[lang]}:
            </span>
            {['all', '19', '20', '21', '22', '23', '24'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPageFilter(p)}
                className={`px-3 py-1 text-xs font-medium rounded-lg border shrink-0 whitespace-nowrap min-h-[34px] ${
                  pageFilter === p
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {p === 'all' ? (lang === 'vi' ? 'Tất cả' : 'All') : p}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            {/* Kind filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {[
                { id: 'all', vi: 'Tất cả loại', en: 'All types' },
                { id: 'hd', vi: 'HĐ', en: 'Activities' },
                { id: 'vd', vi: 'Ví dụ', en: 'Examples' },
                { id: 'lt', vi: 'Luyện tập', en: 'Practice' },
                { id: 'vdung', vi: 'Vận dụng', en: 'Application' },
                { id: 'bt', vi: 'Bài tập', en: 'Exercises' },
              ].map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setKindFilter(k.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg border shrink-0 whitespace-nowrap min-h-[34px] ${
                    kindFilter === k.id
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {lang === 'vi' ? k.vi : k.en}
                </button>
              ))}
            </div>

            {/* Level filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {[
                { id: 'all', vi: 'Mọi mức độ', en: 'All levels' },
                { id: 'basic', vi: UI_STRINGS.level_basic.vi, en: UI_STRINGS.level_basic.en },
                { id: 'standard', vi: UI_STRINGS.level_standard.vi, en: UI_STRINGS.level_standard.en },
                { id: 'advanced', vi: UI_STRINGS.level_advanced.vi, en: UI_STRINGS.level_advanced.en },
              ].map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => setLevelFilter(lv.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg border shrink-0 whitespace-nowrap min-h-[34px] ${
                    levelFilter === lv.id
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {lang === 'vi' ? lv.vi : lv.en}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Item Cards */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
          {lang === 'vi' ? 'Không có bài nào khớp bộ lọc.' : 'No items match the selected filters.'}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const hintLines = item.hint[lang].split('\n').filter((l) => l.trim().length > 0);
            const shownHints = hintCounts[item.id] || 0;
            const hasMoreHints = shownHints < hintLines.length;
            const solLines = item.solution[lang].split('\n').filter((l) => l.trim().length > 0);
            const solOpen = Boolean(showSolution[item.id]);
            const plotOpen = Boolean(showPlot[item.id]);
            const isDone = Boolean(understood[item.id]);

            // Group markdown table lines inside solution cleanly
            const activeLine = activeLineMap[item.id] ?? -1;

            return (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
              >
                {/* Header row */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium tabular-nums">{pageLabel(item)}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold ${levelColor(item.level)}`}>{levelLabel(item.level)}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {item.name[lang]}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setUnderstood((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors min-h-[38px] ${
                      isDone
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {isDone ? <CheckSquare className="w-4 h-4 text-emerald-600" /> : <Square className="w-4 h-4" />}
                    <span>{lang === 'vi' ? 'Tôi đã hiểu bài này' : 'I understood this'}</span>
                  </button>
                </div>

                {/* Problem text */}
                <div className="text-sm sm:text-base text-slate-800 dark:text-slate-100">
                  <RichText text={item.problem[lang]} />
                </div>

                {lang === 'en' && (
                  <div>
                    <ListenBar
                      text={item.problem.en}
                      label={UI_STRINGS.listenProblem.en}
                      stopLabel={UI_STRINGS.stop.en}
                    />
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={!hasMoreHints}
                    onClick={() =>
                      setHintCounts((prev) => ({ ...prev, [item.id]: Math.min(hintLines.length, shownHints + 1) }))
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors min-h-[42px] ${
                      !hasMoreHints
                        ? 'opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                        : 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40'
                    }`}
                  >
                    <Lightbulb className="w-4 h-4" />
                    <span>
                      {shownHints === 0
                        ? UI_STRINGS.hint[lang]
                        : hasMoreHints
                        ? `${UI_STRINGS.nextHint[lang]} (${shownHints}/${hintLines.length})`
                        : `${UI_STRINGS.hint[lang]} (${shownHints}/${hintLines.length})`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowSolution((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-sky-600 hover:bg-sky-700 text-white transition-colors min-h-[42px]"
                  >
                    <Eye className="w-4 h-4" />
                    <span>
                      {solOpen
                        ? lang === 'vi'
                          ? 'Ẩn lời giải'
                          : 'Hide solution'
                        : UI_STRINGS.solution[lang]}
                    </span>
                  </button>

                  {item.plots && item.plots.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowPlot((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 min-h-[42px]"
                    >
                      <LineChart className="w-4 h-4" />
                      <span>{lang === 'vi' ? 'Xem đồ thị' : 'View graph'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onAskTutor(item)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950/40 text-sky-700 dark:text-sky-300 min-h-[42px]"
                  >
                    <Bot className="w-4 h-4" />
                    <span>{lang === 'vi' ? 'Hỏi gia sư về bài này' : 'Ask tutor about this'}</span>
                  </button>
                </div>

                {/* Hints shown */}
                {shownHints > 0 && (
                  <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/20 p-3.5 space-y-2 text-sm">
                    {hintLines.slice(0, shownHints).map((line, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <ChevronRight className="w-4 h-4 text-amber-600 shrink-0 mt-1" />
                        <div className="flex-1 min-w-0">
                          <RichText text={line} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Full Solution */}
                {solOpen && (
                  <div className="rounded-lg border border-sky-200 dark:border-sky-800/70 bg-sky-50/50 dark:bg-sky-950/20 p-4 space-y-2.5 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-sky-800 dark:text-sky-300">
                        {UI_STRINGS.solution[lang]}
                      </span>
                      {lang === 'en' && (
                        <ListenBar
                          text={item.solution.en}
                          label={UI_STRINGS.listenSolution.en}
                          stopLabel={UI_STRINGS.stop.en}
                          onActiveSegmentChange={(idx) =>
                            setActiveLineMap((prev) => ({ ...prev, [item.id]: idx }))
                          }
                        />
                      )}
                    </div>

                    {/* Render full solution grouping table rows properly while soft-numbering steps */}
                    <div className="space-y-2">
                      {(() => {
                        const blocks: Array<{ text: string; stepNum: number }> = [];
                        let i = 0;
                        let stepCounter = 1;
                        while (i < solLines.length) {
                          if (solLines[i].trim().startsWith('|')) {
                            const tbl: string[] = [];
                            while (i < solLines.length && solLines[i].trim().startsWith('|')) {
                              tbl.push(solLines[i]);
                              i++;
                            }
                            blocks.push({ text: tbl.join('\n'), stepNum: stepCounter++ });
                          } else {
                            blocks.push({ text: solLines[i], stepNum: stepCounter++ });
                            i++;
                          }
                        }
                        return blocks.map((blk, bIdx) => (
                          <div
                            key={bIdx}
                            className={`flex items-start gap-2.5 rounded-md p-1.5 transition-colors ${
                              activeLine === bIdx ? 'bg-sky-100/80 dark:bg-sky-900/40' : ''
                            }`}
                          >
                            <span className="text-xs font-bold text-sky-600 dark:text-sky-400 tabular-nums mt-1 shrink-0">
                              {blk.stepNum}.
                            </span>
                            <div className="flex-1 min-w-0">
                              <RichText text={blk.text} />
                            </div>
                          </div>
                        ));
                      })()}
                    </div>
                  </div>
                )}

                {/* Plots */}
                {plotOpen && item.plots && (
                  <div className="space-y-3">
                    {item.plots.map((pl, idx) => (
                      <PlotViewer key={idx} plot={pl} lang={lang} />
                    ))}
                  </div>
                )}

                {/* Teacher note only if ?teacher=1 */}
                {isTeacherMode && item.teacherNote && (
                  <div className="rounded-lg border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/30 p-3 text-xs text-purple-900 dark:text-purple-200">
                    <strong>Teacher note:</strong> {item.teacherNote}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
