// Speech synthesis, latexToSpeech converter, and speech recognition helpers

const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function intToWords(n: number): string {
  if (!Number.isFinite(n) || !Number.isInteger(n)) return String(n);
  if (n < 0) return `minus ${intToWords(-n)}`;
  if (n < 20) return ONES[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const o = n % 10;
    return o === 0 ? TENS[t] : `${TENS[t]}-${ONES[o]}`;
  }
  if (n < 1000) {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    return rem === 0 ? `${ONES[h]} hundred` : `${ONES[h]} hundred ${intToWords(rem)}`;
  }
  if (n < 1000000) {
    const k = Math.floor(n / 1000);
    const rem = n % 1000;
    return rem === 0 ? `${intToWords(k)} thousand` : `${intToWords(k)} thousand ${intToWords(rem)}`;
  }
  return String(n);
}

function decimalToWords(numStr: string): string {
  const cleaned = numStr.replace('{,}', '.').replace(',', '.');
  if (!cleaned.includes('.')) {
    const n = Number(cleaned);
    return Number.isInteger(n) && n >= 0 && n < 1000000 ? intToWords(n) : cleaned;
  }
  const [intPart, decPart] = cleaned.split('.');
  const intWords = intPart === '' ? 'zero' : intToWords(Number(intPart));
  const decWords = decPart
    .split('')
    .map((d) => ONES[Number(d)] ?? d)
    .join(' ');
  return `${intWords} point ${decWords}`;
}

function readBalancedArg(str: string, startIndex: number): { content: string; endIndex: number } | null {
  if (str[startIndex] !== '{') return null;
  let depth = 0;
  for (let i = startIndex; i < str.length; i++) {
    if (str[i] === '{') depth++;
    else if (str[i] === '}') {
      depth--;
      if (depth === 0) {
        return { content: str.slice(startIndex + 1, i), endIndex: i + 1 };
      }
    }
  }
  return null;
}

function convertFractionsAndRoots(s: string): string {
  let out = s;
  // \dfrac{A}{B} and \frac{A}{B}
  let guard = 0;
  while (/\\d?frac\s*\{/.test(out) && guard++ < 20) {
    const m = /\\d?frac\s*\{/.exec(out);
    if (!m) break;
    const arg1 = readBalancedArg(out, m.index + m[0].length - 1);
    if (!arg1) break;
    let restStart = arg1.endIndex;
    while (restStart < out.length && /\s/.test(out[restStart])) restStart++;
    const arg2 = readBalancedArg(out, restStart);
    if (!arg2) break;
    const numSpeech = latexToSpeech(arg1.content);
    const denSpeech = latexToSpeech(arg2.content);
    let replacement = `${numSpeech} over ${denSpeech}`;
    if (arg1.content.trim() === '1' && arg2.content.trim() === '2') {
      replacement = 'one half';
    }
    out = out.slice(0, m.index) + ` ${replacement} ` + out.slice(arg2.endIndex);
  }

  // \sqrt{A}
  guard = 0;
  while (/\\sqrt\s*\{/.test(out) && guard++ < 20) {
    const m = /\\sqrt\s*\{/.exec(out);
    if (!m) break;
    const arg = readBalancedArg(out, m.index + m[0].length - 1);
    if (!arg) break;
    const inner = latexToSpeech(arg.content);
    out = out.slice(0, m.index) + ` the square root of ${inner} ` + out.slice(arg.endIndex);
  }
  return out;
}

function convertIntervals(s: string): string {
  // Handle intervals like [a; b], (a; b), [a; b), (a; b]
  // Note: avoid matching uppercase point coordinates like I(a; b)
  return s.replace(/([A-Z])?\s*([\[(])\s*([^;\[\]()]+?)\s*;\s*([^;\[\]()]+?)\s*([\])])/g, (full, prefix, lb, aRaw, bRaw, rb) => {
    if (prefix && /^[A-Z]$/.test(prefix) && lb === '(' && rb === ')') {
      return `${prefix} with coordinates ${latexToSpeech(aRaw)} and ${latexToSpeech(bRaw)}`;
    }
    const aSp = latexToSpeech(aRaw);
    const bSp = latexToSpeech(bRaw);
    const lead = prefix ? `${prefix} ` : '';
    if (lb === '[' && rb === ']') {
      return `${lead}the closed interval from ${aSp} to ${bSp}`;
    }
    if (lb === '(' && rb === ')') {
      return `${lead}the open interval from ${aSp} to ${bSp}`;
    }
    const aInc = lb === '[' ? 'included' : 'excluded';
    const bInc = rb === ']' ? 'included' : 'excluded';
    return `${lead}the interval from ${aSp}, ${aInc}, to ${bSp}, ${bInc}`;
  });
}

export function latexToSpeech(tex: string): string {
  if (!tex) return '';
  let s = tex.trim();

  // Piecewise cases: \begin{cases}...\end{cases}
  s = s.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (_m, body: string) => {
    const lines = body
      .split('\\\\')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => {
        const parts = l.split('&').map((p) => p.trim());
        if (parts.length >= 2) {
          return `${latexToSpeech(parts[0])}, if ${latexToSpeech(parts[1])}`;
        }
        return latexToSpeech(l);
      });
    return `defined piecewise: ${lines.join('; ')}`;
  });

  // Units
  s = s
    .replace(/\\mu\s*\\text\{g\/m\}\^3/g, ' micrograms per cubic meter ')
    .replace(/\\text\{kWh\}/g, ' kilowatt hours ')
    .replace(/\\text\{m\}\^2/g, ' square meters ')
    .replace(/\\text\{m\/s\}\^2/g, ' meters per second squared ')
    .replace(/\\text\{m\/s\}/g, ' meters per second ')
    .replace(/\\text\{km\}/g, ' kilometers ')
    .replace(/\\text\{m\}/g, ' meters ')
    .replace(/\\text\{s\}/g, ' seconds ');

  // Unwrap generic \text{...}
  s = s.replace(/\\text\{([^}]*)\}/g, ' $1 ');

  // Remove \left and \right
  s = s.replace(/\\left\s*/g, '').replace(/\\right\s*/g, '');

  // Sets \{ ... \}
  s = s.replace(/\\\{([^}]*)\\\}/g, (_m, inner: string) => {
    const items = inner.split(';').map((x) => latexToSpeech(x.trim()));
    return ` the set containing ${items.join(' and ')} `;
  });

  // Fractions & roots recursively
  s = convertFractionsAndRoots(s);

  // Vectors
  s = s.replace(/\\overrightarrow\{([^}]*)\}/g, (_m, v: string) => ` vector ${v.split('').join(' ')} `);

  // Trig squared
  s = s.replace(/\\cos\^2\s*\\alpha/g, ' cosine squared alpha ');
  s = s.replace(/\\sin\^2\s*\\alpha/g, ' sine squared alpha ');
  s = s.replace(/\\cos\b/g, ' cosine ');
  s = s.replace(/\\sin\b/g, ' sine ');
  s = s.replace(/\\tan\b/g, ' tangent ');

  // Symbols
  s = s
    .replace(/\\Delta'/g, ' delta prime ')
    .replace(/\\Delta\b/g, ' delta ')
    .replace(/\\alpha\b/g, ' alpha ')
    .replace(/b'/g, ' b prime ')
    .replace(/\\mathbb\{R\}/g, ' the set of real numbers ')
    .replace(/\+\\infty/g, ' plus infinity ')
    .replace(/-\\infty/g, ' minus infinity ')
    .replace(/\\infty/g, ' infinity ')
    .replace(/\\varnothing/g, ' the empty set ')
    .replace(/\\cup/g, ' union ')
    .replace(/\\cap/g, ' intersection ')
    .replace(/\\setminus/g, ' excluding ')
    .replace(/\\notin/g, ' does not belong to ')
    .replace(/\\in\b/g, ' belongs to ')
    .replace(/\\forall\b/g, ' for all ')
    .replace(/\\exists\b/g, ' there exists ')
    .replace(/\\Rightarrow/g, ' implies ')
    .replace(/\\iff/g, ' if and only if ')
    .replace(/\\to\b/g, ' goes to ')
    .replace(/\\approx/g, ' is approximately ')
    .replace(/\\gtrless/g, ' compared with ')
    .replace(/\\ne\b/g, ' is not equal to ')
    .replace(/\\le\b/g, ' is less than or equal to ')
    .replace(/\\ge\b/g, ' is greater than or equal to ')
    .replace(/\\pm/g, ' plus or minus ')
    .replace(/\\mp/g, ' minus or plus ')
    .replace(/\\cdot/g, ' times ')
    .replace(/\\times/g, ' times ');

  // Intervals & coordinates before replacing <, >, parentheses
  s = convertIntervals(s);

  // Function calls like f(x), S(x), g(x), h(t), T(x)
  s = s.replace(/\b([A-Za-z])\(([A-Za-z0-9_]+)\)/g, '$1 of $2');

  // Subscripts
  s = s
    .replace(/y_\{\\min\}/g, ' y minimum ')
    .replace(/y_\{\\max\}/g, ' y maximum ')
    .replace(/([a-zA-Z])_0\b/g, '$1 zero')
    .replace(/([a-zA-Z])_\{(\d+)\}/g, (_m, v: string, d: string) => `${v} sub ${intToWords(Number(d))}`)
    .replace(/([a-zA-Z])_(\d)/g, (_m, v: string, d: string) => `${v} sub ${intToWords(Number(d))}`)
    .replace(/([a-zA-Z])_\{([^}]+)\}/g, '$1 sub $2');

  // Exponents
  s = s
    .replace(/\^2\b/g, ' squared')
    .replace(/\^3\b/g, ' cubed')
    .replace(/\^\{([^}]+)\}/g, (_m, e: string) => ` to the power ${latexToSpeech(e)}`)
    .replace(/\^([a-zA-Z0-9])/g, ' to the power $1');

  // Operators & comparisons
  s = s
    .replace(/=/g, ' equals ')
    .replace(/</g, ' is less than ')
    .replace(/>/g, ' is greater than ')
    .replace(/\+/g, ' plus ');

  // Minus: leading or after open paren/comparison/keyword -> negative, else minus
  s = s.replace(/(^|[(]|equals|is less than|is greater than|from|to|and|,)\s*-\s*(?=[A-Za-z0-9])/g, '$1 negative ');
  s = s.replace(/-/g, ' minus ');

  // Decimal numbers written as 4{,}9 or 57.9 (including before variables like 4{,}9t)
  s = s.replace(/\b\d+(?:\{,\}\d+|\.\d+)/g, (num) => `${decimalToWords(num)} `);

  // Integers standalone
  s = s.replace(/\b\d+\b/g, (num) => intToWords(Number(num)));

  // Strip any remaining unrecognized LaTeX commands quietly
  s = s.replace(/\\[a-zA-Z]+/g, ' ');
  s = s.replace(/[{}]/g, ' ');

  // Clean whitespace
  return s.replace(/\s+/g, ' ').trim();
}

export function richTextToSpeechSegments(text: string): string[] {
  if (!text) return [];
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const segments: string[] = [];

  let i = 0;
  while (i < lines.length) {
    if (lines[i].startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        if (!/^\|[\s\-:|]+\|$/.test(lines[i])) {
          tableLines.push(lines[i]);
        }
        i++;
      }
      if (tableLines.length > 0) {
        const parseRow = (r: string) =>
          r.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
        const headers = parseRow(tableLines[0]);
        for (let r = 1; r < tableLines.length; r++) {
          const cells = parseRow(tableLines[r]);
          const rowDesc = cells
            .map((cell, cIdx) => {
              const hLabel = headers[cIdx] ? convertInlineLatexForSpeech(headers[cIdx]) : '';
              const cVal = convertInlineLatexForSpeech(cell);
              return hLabel ? `${hLabel}: ${cVal}` : cVal;
            })
            .join(', ');
          if (rowDesc.trim()) segments.push(rowDesc);
        }
      }
      continue;
    }

    segments.push(convertInlineLatexForSpeech(lines[i]));
    i++;
  }

  return segments.filter(Boolean);
}

function convertInlineLatexForSpeech(line: string): string {
  let out = line
    .replace(/✓/g, ' correct ')
    .replace(/✗/g, ' incorrect ')
    .replace(/•/g, ', ')
    .replace(/⇒/g, ' implies ')
    .replace(/⇔/g, ' if and only if ');

  out = out.replace(/\$\$([\s\S]+?)\$\$/g, (_m, tex: string) => ` ${latexToSpeech(tex)} `);
  out = out.replace(/\$([^$\n]+?)\$/g, (_m, tex: string) => ` ${latexToSpeech(tex)} `);
  return out.replace(/\s+/g, ' ').trim();
}

// TTS Controller
export function speakText(
  text: string,
  rate: number = 1.0,
  onEnd?: () => void
): () => void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return () => {};
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-US';
  utter.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const enUs = voices.find((v) => v.lang === 'en-US') || voices.find((v) => v.lang.startsWith('en'));
  if (enUs) utter.voice = enUs;
  utter.onend = () => onEnd?.();
  utter.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utter);
  return () => {
    window.speechSynthesis.cancel();
  };
}

export function speakSegments(
  segments: string[],
  rate: number,
  onSegmentChange: (idx: number) => void,
  onFinish: () => void
): () => void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || segments.length === 0) {
    onFinish();
    return () => {};
  }

  let cancelled = false;
  window.speechSynthesis.cancel();

  const voices = window.speechSynthesis.getVoices();
  const enUs = voices.find((v) => v.lang === 'en-US') || voices.find((v) => v.lang.startsWith('en'));

  const playNext = (idx: number) => {
    if (cancelled || idx >= segments.length) {
      onSegmentChange(-1);
      onFinish();
      return;
    }
    onSegmentChange(idx);
    const utter = new SpeechSynthesisUtterance(segments[idx]);
    utter.lang = 'en-US';
    utter.rate = rate;
    if (enUs) utter.voice = enUs;
    utter.onend = () => {
      if (!cancelled) playNext(idx + 1);
    };
    utter.onerror = () => {
      if (!cancelled) {
        onSegmentChange(-1);
        onFinish();
      }
    };
    window.speechSynthesis.speak(utter);
  };

  playNext(0);

  return () => {
    cancelled = true;
    window.speechSynthesis.cancel();
    onSegmentChange(-1);
  };
}

// Speech Recognition evaluation
export interface PronunciationResult {
  transcript: string;
  score: number;
  words: Array<{ word: string; matched: boolean }>;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as Record<string, unknown>;
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function evaluatePronunciation(target: string, spoken: string): PronunciationResult {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/[.,!?;:'"()\-]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

  const targetWords = norm(target);
  const spokenWords = norm(spoken);

  const spokenSet = [...spokenWords];
  const words = targetWords.map((w) => {
    const idx = spokenSet.indexOf(w);
    if (idx !== -1) {
      spokenSet.splice(idx, 1);
      return { word: w, matched: true };
    }
    return { word: w, matched: false };
  });

  const matchedCount = words.filter((w) => w.matched).length;
  const score = targetWords.length > 0 ? Math.round((matchedCount / targetWords.length) * 100) : 0;

  return {
    transcript: spoken,
    score,
    words,
  };
}
