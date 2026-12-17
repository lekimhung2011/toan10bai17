import React, { useState } from 'react';
import { X, Printer, Copy, Check, Volume2 } from 'lucide-react';
import { FORMULA_SHEET, UI_STRINGS } from '../data/lessonData';
import { MathExpr, RichText } from './RichText';
import { speakText } from '../utils/speech';

interface FormulaDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: 'vi' | 'en';
}

export const FormulaDrawer: React.FC<FormulaDrawerProps> = ({ open, onClose, lang }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!open) return null;

  const copyTex = (tex: string, key: string) => {
    navigator.clipboard?.writeText(tex);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/40 no-print" onClick={onClose} />
      <aside
        id="formula-print-area"
        className="relative z-10 w-full max-w-xl bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {UI_STRINGS.formulaSheet[lang]}
          </h2>
          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[38px]"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? 'In / Lưu PDF' : 'Print / PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close formulas"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[38px] min-w-[38px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {FORMULA_SHEET.map((grp, gIdx) => (
            <div
              key={gIdx}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 overflow-hidden"
            >
              <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white">
                <RichText text={grp.group[lang]} />
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {grp.rows.map((row, rIdx) => {
                  const key = `${gIdx}-${rIdx}`;
                  const texStr = row.tex[lang];
                  const isBlock = texStr.includes('\\begin{cases}') || texStr.length > 48;

                  return (
                    <div key={key} className="p-4 bg-white dark:bg-slate-900 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                          <RichText text={row.name[lang]} />
                        </div>

                        <div className="flex items-center gap-1.5 no-print shrink-0">
                          {lang === 'en' && (
                            <button
                              type="button"
                              onClick={() => {
                                const plainName = row.name.en.replace(/\$/g, '').replace(/\\Delta/g, 'delta');
                                speakText(plainName, 1.0);
                              }}
                              aria-label={`Listen to ${row.name.en}`}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => copyTex(texStr, key)}
                            aria-label="Copy LaTeX"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            {copiedKey === key ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>{copiedKey === key ? (lang === 'vi' ? 'Đã chép' : 'Copied') : 'LaTeX'}</span>
                          </button>
                        </div>
                      </div>

                      <div className="text-sm">
                        <MathExpr tex={texStr} display={isBlock} />
                      </div>

                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        <RichText text={row.note[lang]} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
};
