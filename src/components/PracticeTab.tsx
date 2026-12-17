import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { QUIZ, UI_STRINGS, Lv } from '../data/lessonData';
import { RichText } from './RichText';
import { fmtPlainNum } from '../utils/quadratic';
import { ListenBar } from './ListenBar';

interface PracticeTabProps {
  lang: 'vi' | 'en';
}

function lvLabel(lv: Lv, lang: 'vi' | 'en'): string {
  if (lv === 'nb') return UI_STRINGS.lv_nb[lang];
  if (lv === 'th') return UI_STRINGS.lv_th[lang];
  return UI_STRINGS.lv_vd[lang];
}

function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, '')
    .replace(/,/g, '.')
    .replace(/−/g, '-');
}

function parseNumericAnswer(norm: string): number | null {
  if (!norm) return null;
  if (norm.includes('/')) {
    const parts = norm.split('/');
    if (parts.length !== 2) return null;
    const num = Number(parts[0]);
    const den = Number(parts[1]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    return num / den;
  }
  const n = Number(norm);
  return Number.isFinite(n) ? n : null;
}

function isShortAnswerCorrect(userRaw: string, expected: string, accepted: string[]): boolean {
  const norm = normalizeAnswer(userRaw);
  if (!norm) return false;
  if (accepted.some((a) => normalizeAnswer(a).toLowerCase() === norm.toLowerCase())) {
    return true;
  }
  const uNum = parseNumericAnswer(norm);
  const eNum = parseNumericAnswer(normalizeAnswer(expected));
  if (uNum !== null && eNum !== null) {
    return Math.abs(uNum - eNum) <= 0.01;
  }
  return false;
}

function scoreTrueFalseBlock(correctCount: number): number {
  if (correctCount === 1) return 0.1;
  if (correctCount === 2) return 0.25;
  if (correctCount === 3) return 0.5;
  if (correctCount === 4) return 1.0;
  return 0;
}

export const PracticeTab: React.FC<PracticeTabProps> = ({ lang }) => {
  // Part I state
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [mcqSubmitted, setMcqSubmitted] = useState(false);
  const [instantMode, setInstantMode] = useState(false);

  // Part II state
  const [tfAnswers, setTfAnswers] = useState<Record<string, Record<number, boolean>>>({});
  const [tfSubmitted, setTfSubmitted] = useState(false);

  // Part III state
  const [saInputs, setSaInputs] = useState<Record<string, string>>({});
  const [saChecked, setSaChecked] = useState<Record<string, boolean>>({});

  // Scoring calculations
  const part1Score = QUIZ.multipleChoice.reduce((sum, q) => {
    const isRevealed = mcqSubmitted || (instantMode && mcqAnswers[q.id] !== undefined);
    if (isRevealed && mcqAnswers[q.id] === q.correctIndex) return sum + 0.25;
    return sum;
  }, 0);
  const part1Max = QUIZ.multipleChoice.length * 0.25; // 1.5

  const part2Scores = QUIZ.trueFalse.map((q) => {
    if (!tfSubmitted) return { correctCount: 0, pts: 0 };
    const userMap = tfAnswers[q.id] || {};
    let c = 0;
    q.statements.forEach((st, idx) => {
      if (userMap[idx] === st.isTrue) c++;
    });
    return { correctCount: c, pts: scoreTrueFalseBlock(c) };
  });
  const part2Score = part2Scores.reduce((s, x) => s + x.pts, 0);
  const part2Max = QUIZ.trueFalse.length * 1.0; // 2.0

  const part3Score = QUIZ.shortAnswer.reduce((sum, q) => {
    if (saChecked[q.id] && isShortAnswerCorrect(saInputs[q.id] || '', q.answer, q.acceptedAnswers)) {
      return sum + 0.5;
    }
    return sum;
  }, 0);
  const part3Max = QUIZ.shortAnswer.length * 0.5; // 2.0

  const totalEarned = part1Score + part2Score + part3Score;
  const totalMax = part1Max + part2Max + part3Max; // 5.5
  const scale10 = (totalEarned / totalMax) * 10;

  const resetAll = () => {
    setMcqAnswers({});
    setMcqSubmitted(false);
    setTfAnswers({});
    setTfSubmitted(false);
    setSaInputs({});
    setSaChecked({});
  };

  return (
    <div className="space-y-8">
      {/* PART I: MULTIPLE CHOICE */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {UI_STRINGS.part1[lang]}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'vi' ? '6 câu (0,25 điểm/câu)' : '6 questions (0.25 pts each)'}
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={instantMode}
              onChange={(e) => setInstantMode(e.target.checked)}
              className="rounded accent-sky-600 w-4 h-4"
            />
            <span>{lang === 'vi' ? 'Báo đáp án ngay khi chọn' : 'Instant feedback'}</span>
          </label>
        </div>

        <div className="space-y-5">
          {QUIZ.multipleChoice.map((q, qIdx) => {
            const chosen = mcqAnswers[q.id];
            const revealed = mcqSubmitted || (instantMode && chosen !== undefined);
            const letters = ['A', 'B', 'C', 'D'];

            return (
              <div
                key={q.id}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {lang === 'vi' ? `Câu ${qIdx + 1}` : `Question ${qIdx + 1}`} · {lvLabel(q.lv, lang)}
                  </div>
                  {lang === 'en' && (
                    <ListenBar
                      text={q.question.en}
                      label={UI_STRINGS.listen.en}
                      stopLabel={UI_STRINGS.stop.en}
                    />
                  )}
                </div>

                <div className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                  <RichText text={q.question[lang]} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = chosen === oIdx;
                    const isCorrect = oIdx === q.correctIndex;
                    let cls =
                      'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 hover:bg-sky-50 dark:hover:bg-sky-950/30';
                    if (revealed) {
                      if (isCorrect) {
                        cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                      } else if (isSelected) {
                        cls = 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                      }
                    } else if (isSelected) {
                      cls = 'border-sky-600 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-100';
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={mcqSubmitted}
                        onClick={() => setMcqAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                        className={`flex items-center gap-2.5 text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors min-h-[44px] ${cls}`}
                      >
                        <span className="font-bold shrink-0">{letters[oIdx]}.</span>
                        <div className="flex-1 min-w-0">
                          <RichText text={opt[lang]} />
                        </div>
                        {revealed && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        {revealed && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {revealed && (
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs sm:text-sm space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`font-bold ${chosen === q.correctIndex ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        {chosen === q.correctIndex ? `✓ ${UI_STRINGS.correct[lang]}` : `✗ ${UI_STRINGS.wrong[lang]}`}
                      </span>
                      {lang === 'en' && (
                        <ListenBar
                          text={q.explanation.en}
                          label={UI_STRINGS.listenSolution.en}
                          stopLabel={UI_STRINGS.stop.en}
                        />
                      )}
                    </div>
                    <RichText text={q.explanation[lang]} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!mcqSubmitted ? (
            <button
              type="button"
              onClick={() => setMcqSubmitted(true)}
              className="px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold min-h-[44px]"
            >
              {UI_STRINGS.submit[lang]} ({UI_STRINGS.part1[lang]})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMcqAnswers({});
                setMcqSubmitted(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              {UI_STRINGS.retry[lang]}
            </button>
          )}
        </div>
      </section>

      {/* PART II: TRUE / FALSE */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {UI_STRINGS.part2[lang]}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? 'Mỗi câu 4 ý (a, b, c, d). Đúng 1 ý: 0,1đ · 2 ý: 0,25đ · 3 ý: 0,5đ · 4 ý: 1đ.'
              : '4 statements per question. 1 right: 0.1 pts · 2: 0.25 · 3: 0.5 · 4: 1.0 pt.'}
          </p>
        </div>

        <div className="space-y-5">
          {QUIZ.trueFalse.map((q, qIdx) => {
            const userMap = tfAnswers[q.id] || {};
            const scoreInfo = part2Scores[qIdx];
            const stmtLabels = ['a', 'b', 'c', 'd'];

            return (
              <div key={q.id} className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {lang === 'vi' ? `Câu ${qIdx + 1}` : `Question ${qIdx + 1}`} · {lvLabel(q.lv, lang)}
                  </div>
                  {lang === 'en' && (
                    <ListenBar text={q.stem.en} label={UI_STRINGS.listen.en} stopLabel={UI_STRINGS.stop.en} />
                  )}
                </div>

                <div className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                  <RichText text={q.stem[lang]} />
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                  {q.statements.map((st, sIdx) => {
                    const picked = userMap[sIdx];
                    const isRight = picked === st.isTrue;

                    return (
                      <div key={sIdx} className="p-3 bg-slate-50/40 dark:bg-slate-800/30 space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start gap-2 text-sm flex-1 min-w-0">
                            <span className="font-bold text-slate-700 dark:text-slate-300 shrink-0 mt-0.5">
                              {stmtLabels[sIdx]})
                            </span>
                            <div className="flex-1 min-w-0">
                              <RichText text={st.text[lang]} />
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {[true, false].map((val) => {
                              const active = picked === val;
                              return (
                                <button
                                  key={String(val)}
                                  type="button"
                                  disabled={tfSubmitted}
                                  onClick={() =>
                                    setTfAnswers((prev) => ({
                                      ...prev,
                                      [q.id]: { ...(prev[q.id] || {}), [sIdx]: val },
                                    }))
                                  }
                                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors min-h-[40px] ${
                                    active
                                      ? 'bg-sky-600 text-white border-sky-600'
                                      : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                                  }`}
                                >
                                  {val ? UI_STRINGS.true_[lang] : UI_STRINGS.false_[lang]}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {tfSubmitted && (
                          <div
                            className={`rounded-md p-2.5 text-xs space-y-1 ${
                              isRight
                                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                                : 'bg-red-50 dark:bg-red-950/30 text-red-900 dark:text-red-200'
                            }`}
                          >
                            <div className="font-bold">
                              {isRight ? `✓ ${UI_STRINGS.correct[lang]}` : `✗ ${UI_STRINGS.wrong[lang]}`} (
                              {lang === 'vi' ? 'Đáp án: ' : 'Answer: '}
                              {st.isTrue ? UI_STRINGS.true_[lang] : UI_STRINGS.false_[lang]})
                            </div>
                            <RichText text={st.explanation[lang]} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {tfSubmitted && (
                  <div className="rounded-lg bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 px-3 py-2 text-xs font-bold text-sky-900 dark:text-sky-200 tabular-nums">
                    {lang === 'vi'
                      ? `Bạn đúng ${scoreInfo.correctCount}/4 ý → ${fmtPlainNum(scoreInfo.pts, lang, 2)} điểm`
                      : `You got ${scoreInfo.correctCount}/4 statements → ${fmtPlainNum(scoreInfo.pts, lang, 2)} pts`}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!tfSubmitted ? (
            <button
              type="button"
              onClick={() => setTfSubmitted(true)}
              className="px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold min-h-[44px]"
            >
              {UI_STRINGS.submit[lang]} ({UI_STRINGS.part2[lang]})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setTfAnswers({});
                setTfSubmitted(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              {UI_STRINGS.retry[lang]}
            </button>
          )}
        </div>
      </section>

      {/* PART III: SHORT ANSWER */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {UI_STRINGS.part3[lang]}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? '4 câu (0,5 điểm/câu). Hỗ trợ số nguyên, thập phân (dấu phẩy hoặc chấm), phân số a/b.'
              : '4 questions (0.5 pts each). Supports integers, decimals, and fractions a/b.'}
          </p>
        </div>

        <div className="space-y-4">
          {QUIZ.shortAnswer.map((q, qIdx) => {
            const val = saInputs[q.id] || '';
            const checked = Boolean(saChecked[q.id]);
            const ok = checked && isShortAnswerCorrect(val, q.answer, q.acceptedAnswers);

            return (
              <div key={q.id} className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {lang === 'vi' ? `Câu ${qIdx + 1}` : `Question ${qIdx + 1}`} · {lvLabel(q.lv, lang)}
                  </div>
                  {lang === 'en' && (
                    <ListenBar text={q.question.en} label={UI_STRINGS.listen.en} stopLabel={UI_STRINGS.stop.en} />
                  )}
                </div>

                <div className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                  <RichText text={q.question[lang]} />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="text"
                    value={val}
                    disabled={checked}
                    placeholder={UI_STRINGS.yourAnswer[lang]}
                    onChange={(e) => setSaInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !checked) {
                        setSaChecked((prev) => ({ ...prev, [q.id]: true }));
                      }
                    }}
                    className="w-44 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-sky-500 min-h-[44px]"
                  />

                  {!checked ? (
                    <button
                      type="button"
                      onClick={() => setSaChecked((prev) => ({ ...prev, [q.id]: true }))}
                      className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold min-h-[44px]"
                    >
                      {lang === 'vi' ? 'Kiểm tra' : 'Check'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSaChecked((prev) => ({ ...prev, [q.id]: false }));
                        setSaInputs((prev) => ({ ...prev, [q.id]: '' }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold min-h-[44px]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {UI_STRINGS.retry[lang]}
                    </button>
                  )}
                </div>

                {checked && (
                  <div
                    className={`rounded-lg border p-3.5 text-xs sm:text-sm space-y-2 ${
                      ok
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-200'
                        : 'bg-red-50 border-red-200 text-red-950 dark:bg-red-950/30 dark:border-red-800 dark:text-red-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold">
                        {ok ? `✓ ${UI_STRINGS.correct[lang]}` : `✗ ${UI_STRINGS.wrong[lang]} — ${lang === 'vi' ? 'Đáp số đúng:' : 'Correct answer:'} ${q.answer}`}
                      </span>
                      {lang === 'en' && (
                        <ListenBar
                          text={q.explanation.en}
                          label={UI_STRINGS.listenSolution.en}
                          stopLabel={UI_STRINGS.stop.en}
                        />
                      )}
                    </div>
                    <RichText text={q.explanation[lang]} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* TOTAL SUMMARY */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'vi' ? 'Tổng kết điểm luyện tập' : 'Practice Score Summary'}
            </h3>
            <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 tabular-nums">
              <span>{lang === 'vi' ? 'Phần I:' : 'Part I:'} <strong>{fmtPlainNum(part1Score, lang, 2)}/{fmtPlainNum(part1Max, lang, 2)}</strong></span>
              <span>{lang === 'vi' ? 'Phần II:' : 'Part II:'} <strong>{fmtPlainNum(part2Score, lang, 2)}/{fmtPlainNum(part2Max, lang, 2)}</strong></span>
              <span>{lang === 'vi' ? 'Phần III:' : 'Part III:'} <strong>{fmtPlainNum(part3Score, lang, 2)}/{fmtPlainNum(part3Max, lang, 2)}</strong></span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'vi' ? 'Quy về thang 10' : 'Scale of 10'}
              </div>
              <div className="text-2xl font-bold text-sky-600 dark:text-sky-400 tabular-nums">
                {fmtPlainNum(scale10, lang, 2)} / 10
              </div>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              {lang === 'vi' ? 'Làm lại toàn bộ' : 'Reset all'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
