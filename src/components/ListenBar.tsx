import React, { useState, useRef, useEffect } from 'react';
import { Volume2, Square } from 'lucide-react';
import { richTextToSpeechSegments, speakSegments } from '../utils/speech';

interface ListenBarProps {
  text: string;
  label: string;
  stopLabel: string;
  onActiveSegmentChange?: (idx: number) => void;
}

export const ListenBar: React.FC<ListenBarProps> = ({
  text,
  label,
  stopLabel,
  onActiveSegmentChange,
}) => {
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState<number>(1.0);
  const [segIdx, setSegIdx] = useState(-1);
  const [totalSegs, setTotalSegs] = useState(0);
  const cancelRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cancelRef.current?.();
    };
  }, []);

  const togglePlay = () => {
    if (playing) {
      cancelRef.current?.();
      setPlaying(false);
      setSegIdx(-1);
      onActiveSegmentChange?.(-1);
      return;
    }

    const segments = richTextToSpeechSegments(text);
    if (segments.length === 0) return;
    setTotalSegs(segments.length);
    setPlaying(true);
    cancelRef.current = speakSegments(
      segments,
      rate,
      (idx) => {
        setSegIdx(idx);
        onActiveSegmentChange?.(idx);
      },
      () => {
        setPlaying(false);
        setSegIdx(-1);
        onActiveSegmentChange?.(-1);
      }
    );
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? stopLabel : label}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors min-h-[36px] ${
          playing
            ? 'bg-red-50 border-red-300 text-red-700 dark:bg-red-950/40 dark:border-red-700 dark:text-red-300'
            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/40'
        }`}
      >
        {playing ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
        <span>{playing ? stopLabel : label}</span>
      </button>

      <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5 text-[11px]">
        {[0.8, 1.0, 1.2].map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRate(r)}
            className={`px-2 py-1 rounded-md font-medium tabular-nums ${
              rate === r
                ? 'bg-sky-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            {r}×
          </button>
        ))}
      </div>

      {playing && totalSegs > 0 && segIdx >= 0 && (
        <span className="text-[11px] font-medium text-sky-700 dark:text-sky-400 tabular-nums">
          {segIdx + 1}/{totalSegs}
        </span>
      )}
    </div>
  );
};
