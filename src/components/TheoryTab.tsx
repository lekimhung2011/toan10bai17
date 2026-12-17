import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Lightbulb, AlertTriangle, BookOpen } from 'lucide-react';
import { LESSON_META, FORMULA_SHEET, THEORY_SECTIONS, UI_STRINGS } from '../data/lessonData';
import { RichText, MathExpr } from './RichText';
import { SignCanvas } from './canvases/SignCanvas';
import { IneqCanvas } from './canvases/IneqCanvas';
import { ApplyCanvas } from './canvases/ApplyCanvas';
import { CalcCanvas } from './canvases/CalcCanvas';
import { ListenBar } from './ListenBar';

interface TheoryTabProps {
  lang: 'vi' | 'en';
}

export const TheoryTab: React.FC<TheoryTabProps> = ({ lang }) => {
  const [introOpen, setIntroOpen] = useState(true);
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<number, boolean>>({ 0: true });
  const [activeSegMap, setActiveSegMap] = useState<Record<string, number>>({});

  return (
    <div className="space-y-6">
      {/* Collapsible Chapter Intro, Terms & Skills */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <button
          type="button"
          onClick={() => setIntroOpen((o) => !o)}
          className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
        >
          <div className="space-y-0.5">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {LESSON_META.chapter[lang]} · {LESSON_META.book[lang]}
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'vi' ? 'Tổng quan bài học & Mục tiêu' : 'Lesson Overview & Learning Objectives'}
            </h2>
          </div>
          {introOpen ? <ChevronUp className="w-5 h-5 shrink-0 text-slate-500" /> : <ChevronDown className="w-5 h-5 shrink-0 text-slate-500" />}
        </button>

        {introOpen && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
            <div>
              <div className="font-semibold text-slate-800 dark:text-slate-200 mb-2">
                {lang === 'vi' ? 'Thuật ngữ chính' : 'Key terms'}
              </div>
              <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300">
                {LESSON_META.terms.map((term, i) => (
                  <li key={i}>{term[lang]}</li>
                ))}
              </ul>

              <div className="font-semibold text-slate-800 dark:text-slate-200 mt-4 mb-2">
                {lang === 'vi' ? 'Tình huống mở đầu' : 'Opening question'}
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-slate-700 dark:text-slate-200">
                <RichText text={LESSON_META.openingQuestion[lang]} />
              </div>
            </div>

            <div>
              <div className="font-semibold text-slate-800 dark:text-slate-200 mb-2">
                {lang === 'vi' ? 'Kiến thức – Kĩ năng' : 'Knowledge & Skills'}
              </div>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-700 dark:text-slate-300 leading-[1.6]">
                {LESSON_META.skills.map((skill, i) => (
                  <li key={i}>{skill[lang]}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* Collapsible Compact Key Formulas */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <button
          type="button"
          onClick={() => setFormulaOpen((o) => !o)}
          className="w-full flex items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
              {UI_STRINGS.formulaSheet[lang]}
            </span>
          </div>
          {formulaOpen ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
        </button>

        {formulaOpen && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            {FORMULA_SHEET.map((grp, gIdx) => {
              const isOpen = Boolean(openGroups[gIdx]);
              return (
                <div key={gIdx} className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenGroups((prev) => ({ ...prev, [gIdx]: !prev[gIdx] }))}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs sm:text-sm font-semibold bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100"
                  >
                    <RichText text={grp.group[lang]} />
                    {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                  </button>
                  {isOpen && (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                      {grp.rows.map((row, rIdx) => {
                        const texStr = row.tex[lang];
                        const isBlock = texStr.includes('\\begin{cases}') || texStr.length > 55;
                        return (
                          <div key={rIdx} className="p-3 text-xs sm:text-sm space-y-1">
                            <div className="font-semibold text-slate-700 dark:text-slate-200">
                              <RichText text={row.name[lang]} />
                            </div>
                            <MathExpr tex={texStr} display={isBlock} />
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              <RichText text={row.note[lang]} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4 Theory Sections */}
      {THEORY_SECTIONS.map((sec) => {
        const allTheoryText = sec.theory.map((t) => t[lang]).join('\n');
        const activeSeg = activeSegMap[sec.id] ?? -1;
        // Map lines across theory blocks for highlighting
        let runningLineIdx = 0;

        return (
          <article
            key={sec.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4"
          >
            {/* 1. Title + Page Tag + English Listen */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white text-balance">
                  {sec.title[lang]}
                </h3>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  {UI_STRINGS.page[lang]} {sec.pages}
                </span>
              </div>
              {lang === 'en' && (
                <ListenBar
                  text={allTheoryText}
                  label={UI_STRINGS.listen[lang]}
                  stopLabel={UI_STRINGS.stop[lang]}
                  onActiveSegmentChange={(idx) =>
                    setActiveSegMap((prev) => ({ ...prev, [sec.id]: idx }))
                  }
                />
              )}
            </div>

            {/* 2. Quick Idea (simple) */}
            <div className="rounded-xl border border-sky-200 dark:border-sky-800/70 bg-sky-50/70 dark:bg-sky-950/30 p-4 space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-sky-800 dark:text-sky-300">
                <Lightbulb className="w-4 h-4" />
                <span>{UI_STRINGS.simple[lang]}</span>
              </div>
              <div className="text-sm text-sky-950 dark:text-sky-100">
                <RichText text={sec.simple[lang]} />
              </div>
            </div>

            {/* 3. Theory items */}
            <div className="space-y-3 text-sm sm:text-base text-slate-800 dark:text-slate-200">
              {sec.theory.map((item, idx) => {
                const lineCount = item[lang].split('\n').filter((l) => l.trim()).length;
                const startIdx = runningLineIdx;
                runningLineIdx += lineCount;
                const isHighlighted = activeSeg >= startIdx && activeSeg < startIdx + lineCount;

                return (
                  <div
                    key={idx}
                    className={`rounded-lg p-3 transition-colors ${
                      isHighlighted
                        ? 'bg-sky-50 dark:bg-sky-950/40 ring-1 ring-sky-300 dark:ring-sky-700'
                        : 'bg-slate-50/60 dark:bg-slate-800/40'
                    }`}
                  >
                    <RichText text={item[lang]} />
                  </div>
                );
              })}
            </div>

            {/* 4. Pitfall (Mẹo tránh bẫy) */}
            <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                <AlertTriangle className="w-4 h-4" />
                <span>{UI_STRINGS.pitfall[lang]}</span>
              </div>
              <div className="text-sm text-amber-950 dark:text-amber-100">
                <RichText text={sec.pitfall[lang]} />
              </div>
            </div>

            {/* 5. Interactive Canvas */}
            {sec.canvas === 'sign' && <SignCanvas lang={lang} />}
            {sec.canvas === 'ineq' && <IneqCanvas lang={lang} />}
            {sec.canvas === 'apply' && <ApplyCanvas lang={lang} />}
            {sec.canvas === 'calc' && <CalcCanvas lang={lang} />}
          </article>
        );
      })}
    </div>
  );
};
