import React, { useState, useMemo, useEffect, useRef } from 'react';
import { X, Search, Volume2, Square, Mic, ChevronDown, ChevronUp } from 'lucide-react';
import { GLOSSARY, FORMULA_READING, UI_STRINGS, GlossaryEntry } from '../data/lessonData';
import { MathExpr } from './RichText';
import {
  speakText,
  isSpeechRecognitionSupported,
  evaluatePronunciation,
  PronunciationResult,
} from '../utils/speech';

interface GlossaryModalProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_PHRASES = [
  { en: 'Find the discriminant.', vi: 'Tìm biệt thức delta.' },
  { en: 'Determine the sign of the trinomial.', vi: 'Xác định dấu của tam thức.' },
  { en: 'Solve the quadratic inequality.', vi: 'Giải bất phương trình bậc hai.' },
  { en: 'Write the solution set as an interval.', vi: 'Viết tập nghiệm dưới dạng khoảng.' },
  { en: 'Hence, the solution set is the closed interval from four to six.', vi: 'Suy ra, tập nghiệm là đoạn [4; 6].' },
];

const CATEGORIES: Array<{ id: 'all' | GlossaryEntry['cat']; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'core', label: 'Core' },
  { id: 'sign', label: 'Sign' },
  { id: 'ineq', label: 'Inequality' },
  { id: 'compare', label: 'Comparison' },
  { id: 'model', label: 'Modeling' },
];

function stripVietnameseDiacritics(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

interface SpeechCardActionsProps {
  id: string;
  targetText: string;
  playingId: string | null;
  setPlayingId: (id: string | null) => void;
  rate: number;
  recognitionSupported: boolean;
  listeningId: string | null;
  onStartRecognition: (id: string, target: string) => void;
  result?: PronunciationResult;
  micError?: string;
}

const SpeechCardActions: React.FC<SpeechCardActionsProps> = ({
  id,
  targetText,
  playingId,
  setPlayingId,
  rate,
  recognitionSupported,
  listeningId,
  onStartRecognition,
  result,
  micError,
}) => {
  const isPlaying = playingId === id;
  const isListening = listeningId === id;

  const handleListen = () => {
    if (isPlaying) {
      window.speechSynthesis?.cancel();
      setPlayingId(null);
      return;
    }
    setPlayingId(id);
    speakText(targetText, rate, () => setPlayingId(null));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="flex-1 space-y-1">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {UI_STRINGS.g_listen.en}
          </div>
          <button
            type="button"
            onClick={handleListen}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-semibold transition-colors min-h-[44px] ${
              isPlaying
                ? 'bg-red-50 border-red-300 text-red-700 dark:bg-red-950/40 dark:border-red-700 dark:text-red-300'
                : 'bg-sky-50 border-sky-200 text-sky-800 hover:bg-sky-100 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-200'
            }`}
          >
            {isPlaying ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-4 h-4" />}
            <span>{isPlaying ? 'Stop' : `🔊 ${UI_STRINGS.g_listen.en}`}</span>
          </button>
        </div>

        <div className="flex-1 space-y-1">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {UI_STRINGS.g_check.en}
          </div>
          {recognitionSupported ? (
            <button
              type="button"
              onClick={() => onStartRecognition(id, targetText)}
              disabled={isListening}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-semibold transition-colors min-h-[44px] ${
                isListening
                  ? 'bg-amber-100 border-amber-400 text-amber-900 dark:bg-amber-950/50 dark:border-amber-700 dark:text-amber-200'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200'
              }`}
            >
              <Mic className="w-4 h-4" />
              <span>{isListening ? 'Listening...' : `🎤 ${UI_STRINGS.g_check.en}`}</span>
            </button>
          ) : (
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-500">
              {UI_STRINGS.speechUnsupported.en}
            </div>
          )}
        </div>
      </div>

      {micError && (
        <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 px-3 py-2 text-xs text-red-700 dark:text-red-300">
          {micError}
        </div>
      )}

      {result && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-3 text-xs space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-sm tabular-nums">
              {result.score}% {result.score >= 80 && <span className="text-emerald-600 dark:text-emerald-400">· Great!</span>}
            </span>
            <button
              type="button"
              onClick={() => onStartRecognition(id, targetText)}
              className="text-sky-600 dark:text-sky-400 font-semibold hover:underline"
            >
              Try again
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {result.words.map((w, i) => (
              <span
                key={i}
                className={`font-semibold ${
                  w.matched ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400 underline'
                }`}
              >
                {w.word}
              </span>
            ))}
          </div>
          <div className="text-slate-500 dark:text-slate-400">
            Bạn đã nói / You said: “{result.transcript}”
          </div>
        </div>
      )}
    </div>
  );
};

export const GlossaryModal: React.FC<GlossaryModalProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'all' | GlossaryEntry['cat']>('all');
  const [rate, setRate] = useState<number>(1.0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [listeningId, setListeningId] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, PronunciationResult>>({});
  const [micErrors, setMicErrors] = useState<Record<string, string>>({});
  const [openExamples, setOpenExamples] = useState<Record<number, boolean>>({});
  const [ipaFontOk, setIpaFontOk] = useState<boolean>(true);

  const recRef = useRef<{ stop: () => void } | null>(null);
  const recognitionSupported = useMemo(() => isSpeechRecognitionSupported(), []);

  useEffect(() => {
    if (!open) return;
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts
        .load('16px "Noto Sans"', 'ˈfʌŋkʃən')
        .then(() => {
          const ok = document.fonts.check('16px "Noto Sans"', 'ˈfʌŋkʃən');
          setIpaFontOk(ok);
        })
        .catch(() => {
          setIpaFontOk(false);
        });
    }
  }, [open]);

  const filteredGlossary = useMemo(() => {
    const qNorm = stripVietnameseDiacritics(query.trim());
    return GLOSSARY.filter((entry) => {
      if (cat !== 'all' && entry.cat !== cat) return false;
      if (!qNorm) return true;
      return (
        stripVietnameseDiacritics(entry.term).includes(qNorm) ||
        stripVietnameseDiacritics(entry.vi).includes(qNorm)
      );
    });
  }, [query, cat]);

  const startRecognition = (id: string, target: string) => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: (e: { error: string }) => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: (e: { error: string }) => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };

    const RecClass = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecClass) return;

    try {
      recRef.current?.stop();
    } catch {
      // ignore
    }

    setMicErrors((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });

    const rec = new RecClass();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    recRef.current = rec;
    setListeningId(id);

    rec.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript || '';
      const evalRes = evaluatePronunciation(target, spoken);
      setResults((prev) => ({ ...prev, [id]: evalRes }));
      setListeningId(null);
    };

    rec.onerror = (event) => {
      setListeningId(null);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicErrors((prev) => ({
          ...prev,
          [id]: 'Microphone permission was denied. Please allow microphone access in your browser settings to check pronunciation.',
        }));
      } else {
        setMicErrors((prev) => ({
          ...prev,
          [id]: `Could not recognize speech (${event.error}). Please try again.`,
        }));
      }
    };

    rec.onend = () => {
      setListeningId((cur) => (cur === id ? null : cur));
    };

    try {
      rec.start();
    } catch {
      setListeningId(null);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/50 p-0 sm:p-4">
      <div className="w-full max-w-3xl bg-slate-50 dark:bg-slate-950 sm:rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-full overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {UI_STRINGS.glossary.en}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {GLOSSARY.length} terms · Vertical card layout · Speech speed:
              <button
                type="button"
                onClick={() => setRate((r) => (r === 1.0 ? 0.8 : 1.0))}
                className="ml-1.5 font-semibold text-sky-600 dark:text-sky-400 underline"
              >
                {rate === 0.8 ? '0.8× (Slow)' : '1.0× (Normal)'}
              </button>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              window.speechSynthesis?.cancel();
              onClose();
            }}
            aria-label="Close Glossary"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Category Filter */}
        <div className="px-4 sm:px-6 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search English or Vietnamese (accent-insensitive)..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(c.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border shrink-0 whitespace-nowrap min-h-[36px] ${
                  cat === c.id
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          {!ipaFontOk && (
            <div className="text-[11px] text-amber-700 dark:text-amber-400">
              Không tải được font phiên âm — hiển thị cách đọc bồi thay thế.
            </div>
          )}
        </div>

        {/* Scrollable Vertical Card Stack (ZERO TABLES, ZERO HORIZONTAL SCROLL) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Glossary Terms */}
          <section className="space-y-3">
            {filteredGlossary.map((entry, idx) => {
              const cardId = `gloss-${idx}`;
              const exOpen = Boolean(openExamples[idx]);
              return (
                <div
                  key={entry.term}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
                >
                  {/* 1. English term */}
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {UI_STRINGS.g_term.en}
                    </div>
                    <div className="text-lg font-bold text-slate-900 dark:text-white break-words">
                      {entry.term}
                    </div>
                  </div>

                  {/* 2. IPA */}
                  {ipaFontOk && (
                    <div>
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {UI_STRINGS.g_ipa.en}
                      </div>
                      <div lang="en" className="ipa text-sky-700 dark:text-sky-300 break-words">
                        {entry.ipa}
                      </div>
                    </div>
                  )}

                  {/* 3. Vietnamese phonetic read */}
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {UI_STRINGS.g_read.en}
                    </div>
                    <div className="text-sm italic text-slate-500 dark:text-slate-400 break-words">
                      {entry.viRead}
                    </div>
                  </div>

                  {/* 4. Vietnamese meaning */}
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {UI_STRINGS.g_vi.en}
                    </div>
                    <div className="text-sm font-medium text-slate-800 dark:text-slate-200 break-words">
                      {entry.vi}
                    </div>
                  </div>

                  {/* 5 & 6. Listen & Read to check */}
                  <SpeechCardActions
                    id={cardId}
                    targetText={entry.term}
                    playingId={playingId}
                    setPlayingId={setPlayingId}
                    rate={rate}
                    recognitionSupported={recognitionSupported}
                    listeningId={listeningId}
                    onStartRecognition={startRecognition}
                    result={results[cardId]}
                    micError={micErrors[cardId]}
                  />

                  {/* Example toggle */}
                  <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setOpenExamples((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 py-1"
                    >
                      <span>{UI_STRINGS.g_example.en}</span>
                      {exOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    {exOpen && (
                      <div className="mt-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3 space-y-2 text-xs">
                        <div className="font-semibold text-slate-800 dark:text-slate-100">{entry.example}</div>
                        <div className="text-slate-500 dark:text-slate-400">{entry.exampleVi}</div>
                        <button
                          type="button"
                          onClick={() => {
                            const exId = `ex-${idx}`;
                            if (playingId === exId) {
                              window.speechSynthesis?.cancel();
                              setPlayingId(null);
                            } else {
                              setPlayingId(exId);
                              speakText(entry.example, rate, () => setPlayingId(null));
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium min-h-[36px]"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-sky-600" />
                          <span>{playingId === `ex-${idx}` ? 'Stop' : 'Listen to example'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </section>

          {/* Reading formulas aloud */}
          <section className="space-y-3 pt-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Reading formulas aloud
            </h3>
            {FORMULA_READING.map((item, idx) => {
              const fid = `fr-${idx}`;
              return (
                <div
                  key={fid}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
                >
                  <div className="text-base">
                    <MathExpr tex={item.tex} />
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white break-words">
                    “{item.say}”
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {item.vi}
                  </div>
                  <SpeechCardActions
                    id={fid}
                    targetText={item.say}
                    playingId={playingId}
                    setPlayingId={setPlayingId}
                    rate={rate}
                    recognitionSupported={recognitionSupported}
                    listeningId={listeningId}
                    onStartRecognition={startRecognition}
                    result={results[fid]}
                    micError={micErrors[fid]}
                  />
                </div>
              );
            })}
          </section>

          {/* Quick phrases */}
          <section className="space-y-3 pt-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Quick phrases
            </h3>
            {QUICK_PHRASES.map((phrase, idx) => {
              const pid = `qp-${idx}`;
              return (
                <div
                  key={pid}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
                >
                  <div className="text-sm font-bold text-slate-900 dark:text-white break-words">
                    {phrase.en}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {phrase.vi}
                  </div>
                  <SpeechCardActions
                    id={pid}
                    targetText={phrase.en}
                    playingId={playingId}
                    setPlayingId={setPlayingId}
                    rate={rate}
                    recognitionSupported={recognitionSupported}
                    listeningId={listeningId}
                    onStartRecognition={startRecognition}
                    result={results[pid]}
                    micError={micErrors[pid]}
                  />
                </div>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
};
