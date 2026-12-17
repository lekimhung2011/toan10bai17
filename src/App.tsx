import React, { useState, useEffect } from 'react';
import { BookOpen, Languages, Sun, Moon, BookMarked } from 'lucide-react';
import { LESSON_META, UI_STRINGS, SgkItem } from './data/lessonData';
import { TheoryTab } from './components/TheoryTab';
import { SignLabTab } from './components/SignLabTab';
import { TextbookTab } from './components/TextbookTab';
import { PracticeTab } from './components/PracticeTab';
import { TutorTab } from './components/TutorTab';
import { FormulaDrawer } from './components/FormulaDrawer';
import { GlossaryModal } from './components/GlossaryModal';

type TabId = 'tab1' | 'tab2' | 'tab3' | 'tab4' | 'tab5';

export default function App() {
  const [lang, setLang] = useState<'vi' | 'en'>(() => {
    try {
      return localStorage.getItem('toan10_bai17_lang') === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });

  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('toan10_bai17_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [fontStep, setFontStep] = useState<number>(() => {
    try {
      const val = Number(localStorage.getItem('toan10_bai17_font'));
      return Number.isFinite(val) && val >= -1 && val <= 2 ? val : 0;
    } catch {
      return 0;
    }
  });

  const [activeTab, setActiveTab] = useState<TabId>('tab1');
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [pendingProblem, setPendingProblem] = useState<SgkItem | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('toan10_bai17_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem('toan10_bai17_theme', dark ? 'dark' : 'light');
    } catch {
      // ignore
    }
    if (dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [dark]);

  useEffect(() => {
    try {
      localStorage.setItem('toan10_bai17_font', String(fontStep));
    } catch {
      // ignore
    }
    const basePx = 16 + fontStep * 2;
    document.documentElement.style.fontSize = `${basePx}px`;
  }, [fontStep]);

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: 'tab1', label: UI_STRINGS.tab1[lang] },
    { id: 'tab2', label: UI_STRINGS.tab2[lang] },
    { id: 'tab3', label: UI_STRINGS.tab3[lang] },
    { id: 'tab4', label: UI_STRINGS.tab4[lang] },
    { id: 'tab5', label: UI_STRINGS.tab5[lang] },
  ];

  const handleAskTutor = (item: SgkItem) => {
    setPendingProblem(item);
    setActiveTab('tab5');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate min-w-0">
            {LESSON_META.title[lang]}
          </h1>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* VI | EN Toggle */}
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'vi' ? 'en' : 'vi'))}
              aria-label="Switch language"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950/50 text-xs font-bold whitespace-nowrap shrink-0 min-h-[38px]"
            >
              <Languages className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span className={lang === 'vi' ? 'text-sky-600 dark:text-sky-400' : 'text-slate-400'}>VI</span>
              <span className="text-slate-300 dark:text-slate-600">|</span>
              <span className={lang === 'en' ? 'text-sky-600 dark:text-sky-400' : 'text-slate-400'}>EN</span>
            </button>

            {/* Formula Drawer Button */}
            <button
              type="button"
              onClick={() => setFormulaOpen(true)}
              aria-label={UI_STRINGS.formulaSheet[lang]}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 min-h-[38px]"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{UI_STRINGS.formulaSheet[lang]}</span>
              <span className="md:hidden">{lang === 'vi' ? 'Công thức' : 'Formulas'}</span>
            </button>

            {/* Glossary Button (English mode only) */}
            {lang === 'en' && (
              <button
                type="button"
                onClick={() => setGlossaryOpen(true)}
                aria-label={UI_STRINGS.glossary.en}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 text-xs font-semibold whitespace-nowrap shrink-0 min-h-[38px]"
              >
                <BookMarked className="w-3.5 h-3.5" />
                <span>Glossary</span>
              </button>
            )}

            {/* Font size A- / A+ */}
            <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setFontStep((s) => Math.max(-1, s - 1))}
                aria-label="Decrease font size"
                className="px-1.5 sm:px-2 py-1.5 text-[11px] sm:text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 rounded-l-lg min-h-[38px]"
              >
                A−
              </button>
              <button
                type="button"
                onClick={() => setFontStep((s) => Math.min(2, s + 1))}
                aria-label="Increase font size"
                className="px-1.5 sm:px-2 py-1.5 text-[11px] sm:text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 rounded-r-lg min-h-[38px]"
              >
                A+
              </button>
            </div>

            {/* Light/Dark Toggle */}
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 min-h-[38px] min-w-[38px] flex items-center justify-center"
            >
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>
        </div>

        {/* 5 Main Tabs Navigation */}
        <nav className="max-w-6xl mx-auto px-3 sm:px-6 flex items-center gap-1 overflow-x-auto border-t border-slate-100 dark:border-slate-800/80">
          {tabs.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors min-h-[42px] ${
                  active
                    ? 'border-sky-600 text-sky-600 dark:text-sky-400 dark:border-sky-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-7">
        {activeTab === 'tab1' && <TheoryTab lang={lang} />}
        {activeTab === 'tab2' && <SignLabTab lang={lang} />}
        {activeTab === 'tab3' && <TextbookTab lang={lang} onAskTutor={handleAskTutor} />}
        {activeTab === 'tab4' && <PracticeTab lang={lang} />}
        {activeTab === 'tab5' && (
          <TutorTab
            lang={lang}
            pendingProblem={pendingProblem}
            onClearPendingProblem={() => setPendingProblem(null)}
          />
        )}
      </main>

      {/* Drawers & Modals */}
      <FormulaDrawer open={formulaOpen} onClose={() => setFormulaOpen(false)} lang={lang} />
      <GlossaryModal open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </div>
  );
}
