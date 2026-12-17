import { safeEval } from './mathEval';

export type IneqSign = '>' | '>=' | '<' | '<=';

export interface IntervalPiece {
  from: number | null; // null means -Infinity
  to: number | null;   // null means +Infinity
  incFrom: boolean;
  incTo: boolean;
}

export interface QuadraticAnalysis {
  a: number;
  b: number;
  c: number;
  aTex: string;
  bTex: string;
  cTex: string;
  fxTex: string;
  delta: number;
  deltaTex: string;
  isEvenB: boolean;
  bPrime?: number;
  bPrimeTex?: string;
  deltaPrime?: number;
  deltaPrimeTex?: string;
  deltaSign: -1 | 0 | 1;
  roots: number[];
  rootTexs: string[];
  vertexX: number;
  vertexY: number;
  signIntervals: Array<{ labelTex: string; sign: '+' | '-' | '0' }>;
  solutionSets: Record<IneqSign, { tex: string; intervals: IntervalPiece[]; singlePoint?: number; isAllReals?: boolean; isEmpty?: boolean }>;
}

function gcd(x: number, y: number): number {
  let a = Math.abs(Math.round(x));
  let b = Math.abs(Math.round(y));
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a || 1;
}

// Convert decimal (up to 4 decimal places) to reduced fraction p/q
function toFraction(val: number): { p: number; q: number } | null {
  if (!Number.isFinite(val)) return null;
  const rounded = Math.round(val * 10000) / 10000;
  for (const q of [1, 2, 3, 4, 5, 6, 8, 10, 20, 25, 50, 100]) {
    const p = rounded * q;
    if (Math.abs(p - Math.round(p)) < 1e-6) {
      const rp = Math.round(p);
      const g = gcd(rp, q);
      return { p: rp / g, q: q / g };
    }
  }
  return null;
}

export function fmtNum(n: number, lang: 'vi' | 'en' = 'vi', decimals = 2): string {
  if (Math.abs(n) < 1e-9) return '0';
  const rounded = Number(n.toFixed(decimals));
  const str = Number.isInteger(rounded) ? String(rounded) : String(rounded);
  return lang === 'vi' ? str.replace('.', '{,}') : str;
}

export function fmtPlainNum(n: number, lang: 'vi' | 'en' = 'vi', decimals = 2): string {
  if (Math.abs(n) < 1e-9) return '0';
  const rounded = Number(n.toFixed(decimals));
  const str = String(rounded);
  return lang === 'vi' ? str.replace('.', ',') : str;
}

export function formatFractionTex(p: number, q: number): string {
  if (q < 0) {
    p = -p;
    q = -q;
  }
  const g = gcd(p, q);
  p /= g;
  q /= g;
  if (q === 1) return `${p}`;
  if (p < 0) return `-\\dfrac{${-p}}{${q}}`;
  return `\\dfrac{${p}}{${q}}`;
}

// Simplify sqrt(n) = k * sqrt(m) for positive integer n
function simplifySqrt(n: number): { k: number; m: number } {
  if (n <= 0 || !Number.isInteger(n)) return { k: 1, m: n };
  let k = 1;
  let m = n;
  for (let d = 2; d * d <= m; d++) {
    while (m % (d * d) === 0) {
      k *= d;
      m /= d * d;
    }
  }
  return { k, m };
}

// Parse string like "2*sqrt(3)", "-3/2", "4,9", "-1.5"
export function parseCoeffInput(input: string | number): {
  value: number;
  tex: string;
  radMult?: number;
  radBase?: number;
} {
  if (typeof input === 'number') {
    const frac = toFraction(input);
    return {
      value: input,
      tex: frac ? formatFractionTex(frac.p, frac.q) : String(input),
    };
  }

  const trimmed = input.trim().replace(/−/g, '-');
  // Detect k*sqrt(m) or sqrt(m)
  const sqrtMatch = /^([+-]?\d*\.?\d*)?\s*\*?\s*sqrt\(\s*(\d+)\s*\)$/i.exec(trimmed);
  if (sqrtMatch) {
    const multStr = sqrtMatch[1];
    const mult = multStr === '' || multStr === '+' ? 1 : multStr === '-' ? -1 : Number(multStr);
    const base = Number(sqrtMatch[2]);
    if (!Number.isNaN(mult) && base > 0) {
      const { k, m } = simplifySqrt(base);
      const finalMult = mult * k;
      const val = mult * Math.sqrt(base);
      let tex = '';
      if (m === 1) {
        tex = `${finalMult}`;
      } else {
        const prefix = finalMult === 1 ? '' : finalMult === -1 ? '-' : `${finalMult}`;
        tex = `${prefix}\\sqrt{${m}}`;
      }
      return { value: val, tex, radMult: finalMult, radBase: m };
    }
  }

  try {
    const val = safeEval(trimmed, 0);
    const frac = toFraction(val);
    return {
      value: val,
      tex: frac ? formatFractionTex(frac.p, frac.q) : String(Number(val.toFixed(4))),
    };
  } catch {
    return { value: NaN, tex: trimmed };
  }
}

function formatLinearRadicalRoot(
  numConst: number,
  radCoeff: number,
  radBase: number,
  denom: number
): string {
  // Represents (numConst + radCoeff * sqrt(radBase)) / denom
  if (denom < 0) {
    numConst = -numConst;
    radCoeff = -radCoeff;
    denom = -denom;
  }
  if (radCoeff === 0 || radBase === 1) {
    return formatFractionTex(numConst + radCoeff, denom);
  }
  const g = gcd(gcd(numConst, radCoeff), denom);
  const nc = numConst / g;
  const rc = radCoeff / g;
  const d = denom / g;

  const absRc = Math.abs(rc);
  const sqrtPart = absRc === 1 ? `\\sqrt{${radBase}}` : `${absRc}\\sqrt{${radBase}}`;
  const signStr = rc > 0 ? '+' : '-';

  if (nc === 0) {
    const body = rc < 0 ? `-${sqrtPart}` : sqrtPart;
    return d === 1 ? body : rc < 0 ? `-\\dfrac{${sqrtPart}}{${d}}` : `\\dfrac{${sqrtPart}}{${d}}`;
  }

  const expr = `${nc} ${signStr} ${sqrtPart}`;
  if (d === 1) return expr;
  return `\\dfrac{${expr}}{${d}}`;
}

export function buildFxTex(a: number, b: number, c: number, lang: 'vi' | 'en' = 'vi', aTex?: string, bTex?: string, cTex?: string): string {
  const parts: string[] = [];
  const fmtA = aTex || fmtNum(Math.abs(a), lang, 2);
  if (a === 1) parts.push('x^2');
  else if (a === -1) parts.push('-x^2');
  else parts.push(`${a < 0 ? '-' : ''}${fmtNum(Math.abs(a), lang, 2)}x^2`);

  if (Math.abs(b) > 1e-9) {
    const sign = b > 0 ? '+' : '-';
    const absB = Math.abs(b);
    const bStr = bTex
      ? (b < 0 && bTex.startsWith('-') ? bTex.slice(1) : bTex)
      : fmtNum(absB, lang, 2);
    if (Math.abs(absB - 1) < 1e-9) {
      parts.push(`${sign} x`);
    } else {
      parts.push(`${sign} ${bStr}x`);
    }
  }

  if (Math.abs(c) > 1e-9) {
    const sign = c > 0 ? '+' : '-';
    const absC = Math.abs(c);
    const cStr = cTex
      ? (c < 0 && cTex.startsWith('-') ? cTex.slice(1) : cTex)
      : fmtNum(absC, lang, 2);
    parts.push(`${sign} ${cStr}`);
  }

  return parts.join(' ').trim();
}

export function analyzeQuadratic(
  aInput: number | string,
  bInput: number | string,
  cInput: number | string,
  lang: 'vi' | 'en' = 'vi'
): QuadraticAnalysis {
  const pa = parseCoeffInput(aInput);
  const pb = parseCoeffInput(bInput);
  const pc = parseCoeffInput(cInput);

  const a = pa.value;
  const b = pb.value;
  const c = pc.value;

  // Handle exact rational / sqrt(m) for b
  let rawDelta = b * b - 4 * a * c;
  if (pb.radMult !== undefined && pb.radBase !== undefined) {
    const bSq = pb.radMult * pb.radMult * pb.radBase;
    rawDelta = bSq - 4 * a * c;
  }
  const delta = Math.abs(rawDelta) < 1e-8 ? 0 : rawDelta;
  const deltaSign: -1 | 0 | 1 = delta > 0 ? 1 : delta < 0 ? -1 : 0;

  // Check if b is even integer or 2*k*sqrt(m)
  const isEvenIntB = Number.isInteger(b) && Math.abs(b) % 2 === 0;
  const isEvenRadB = pb.radMult !== undefined && Math.abs(pb.radMult) % 2 === 0;
  const isEvenB = isEvenIntB || isEvenRadB;

  let bPrime: number | undefined;
  let bPrimeTex: string | undefined;
  let deltaPrime: number | undefined;
  let deltaPrimeTex: string | undefined;

  if (isEvenB) {
    bPrime = b / 2;
    deltaPrime = delta / 4;
    if (isEvenRadB && pb.radMult !== undefined && pb.radBase !== undefined) {
      const bpMult = pb.radMult / 2;
      const prefix = bpMult === 1 ? '' : bpMult === -1 ? '-' : `${bpMult}`;
      bPrimeTex = `${prefix}\\sqrt{${pb.radBase}}`;
    } else {
      bPrimeTex = `${bPrime}`;
    }
    const dpFrac = toFraction(deltaPrime);
    deltaPrimeTex = dpFrac ? formatFractionTex(dpFrac.p, dpFrac.q) : fmtNum(deltaPrime, lang, 2);
  }

  const dFrac = toFraction(delta);
  const deltaTex = dFrac ? formatFractionTex(dFrac.p, dFrac.q) : fmtNum(delta, lang, 2);

  // Compute roots and exact LaTeX representations
  let roots: number[] = [];
  let rootTexs: string[] = [];

  const fa = toFraction(a);
  const fb = toFraction(b);
  const fc = toFraction(c);

  if (deltaSign === 0) {
    const x0 = -b / (2 * a);
    roots = [x0];
    if (pb.radMult !== undefined && pb.radBase !== undefined && fa) {
      // x0 = -b/(2a) = -pb.radMult*sqrt(pb.radBase) / (2 * fa.p / fa.q)
      const numCoeff = -pb.radMult * fa.q;
      const den = 2 * fa.p;
      rootTexs = [formatLinearRadicalRoot(0, numCoeff, pb.radBase, den)];
    } else if (fa && fb) {
      rootTexs = [formatFractionTex(-fb.p * fa.q, 2 * fa.p * fb.q)];
    } else {
      rootTexs = [fmtNum(x0, lang, 2)];
    }
  } else if (deltaSign === 1) {
    const sqrtD = Math.sqrt(delta);
    const r1 = (-b - sqrtD) / (2 * a);
    const r2 = (-b + sqrtD) / (2 * a);
    const minR = Math.min(r1, r2);
    const maxR = Math.max(r1, r2);
    roots = [minR, maxR];

    if (fa && fb && fc) {
      // Common integer multiplier L to make A, B, C integers
      const lcmQ = (q1: number, q2: number) => (q1 * q2) / gcd(q1, q2);
      const L = lcmQ(lcmQ(fa.q, fb.q), fc.q);
      const A = Math.round(a * L);
      const B = Math.round(b * L);
      const C = Math.round(c * L);
      const D = B * B - 4 * A * C;
      if (D > 0) {
        const { k, m } = simplifySqrt(D);
        // Roots are (-B - k*sqrt(m))/(2A) and (-B + k*sqrt(m))/(2A)
        const signA = A > 0 ? 1 : -1;
        // Smaller root uses minus when A>0, plus when A<0
        const t1 = formatLinearRadicalRoot(-B, -k * signA, m, 2 * A);
        const t2 = formatLinearRadicalRoot(-B, k * signA, m, 2 * A);
        rootTexs = [t1, t2];
      } else {
        rootTexs = [fmtNum(minR, lang, 2), fmtNum(maxR, lang, 2)];
      }
    } else {
      rootTexs = [fmtNum(minR, lang, 2), fmtNum(maxR, lang, 2)];
    }
  }

  const aSign: '+' | '-' = a > 0 ? '+' : '-';
  const oppSign: '+' | '-' = a > 0 ? '-' : '+';

  let signIntervals: Array<{ labelTex: string; sign: '+' | '-' | '0' }> = [];
  if (deltaSign === -1) {
    signIntervals = [{ labelTex: '(-\\infty; +\\infty)', sign: aSign }];
  } else if (deltaSign === 0) {
    const x0t = rootTexs[0];
    signIntervals = [
      { labelTex: `(-\\infty; ${x0t})`, sign: aSign },
      { labelTex: x0t, sign: '0' },
      { labelTex: `(${x0t}; +\\infty)`, sign: aSign },
    ];
  } else {
    const [x1t, x2t] = rootTexs;
    signIntervals = [
      { labelTex: `(-\\infty; ${x1t})`, sign: aSign },
      { labelTex: x1t, sign: '0' },
      { labelTex: `(${x1t}; ${x2t})`, sign: oppSign },
      { labelTex: x2t, sign: '0' },
      { labelTex: `(${x2t}; +\\infty)`, sign: aSign },
    ];
  }

  // Build solution sets for all 4 inequalities
  const solveFor = (op: IneqSign) => {
    const wantsPositive = op === '>' || op === '>=';
    const inclusive = op === '>=' || op === '<=';
    const matchesA = (a > 0 && wantsPositive) || (a < 0 && !wantsPositive);

    if (deltaSign === -1) {
      if (matchesA) {
        return {
          tex: '\\mathbb{R}',
          intervals: [{ from: null, to: null, incFrom: false, incTo: false }],
          isAllReals: true,
        };
      }
      return { tex: '\\varnothing', intervals: [], isEmpty: true };
    }

    if (deltaSign === 0) {
      const x0 = roots[0];
      const x0t = rootTexs[0];
      if (matchesA) {
        if (inclusive) {
          return {
            tex: '\\mathbb{R}',
            intervals: [{ from: null, to: null, incFrom: false, incTo: false }],
            isAllReals: true,
          };
        }
        return {
          tex: `\\mathbb{R} \\setminus \\left\\{${x0t}\\right\\}`,
          intervals: [
            { from: null, to: x0, incFrom: false, incTo: false },
            { from: x0, to: null, incFrom: false, incTo: false },
          ],
        };
      } else {
        if (inclusive) {
          return {
            tex: `\\left\\{${x0t}\\right\\}`,
            intervals: [],
            singlePoint: x0,
          };
        }
        return { tex: '\\varnothing', intervals: [], isEmpty: true };
      }
    }

    // deltaSign === 1
    const [x1, x2] = roots;
    const [x1t, x2t] = rootTexs;
    const lb = inclusive ? '[' : '(';
    const rb = inclusive ? ']' : ')';

    if (matchesA) {
      // Outside the roots
      return {
        tex: `(-\\infty; ${x1t}${rb} \\cup ${lb}${x2t}; +\\infty)`,
        intervals: [
          { from: null, to: x1, incFrom: false, incTo: inclusive },
          { from: x2, to: null, incFrom: inclusive, incTo: false },
        ],
      };
    } else {
      // Between the roots
      return {
        tex: `${lb}${x1t}; ${x2t}${rb}`,
        intervals: [{ from: x1, to: x2, incFrom: inclusive, incTo: inclusive }],
      };
    }
  };

  const vertexX = -b / (2 * a);
  const vertexY = a * vertexX * vertexX + b * vertexX + c;

  return {
    a,
    b,
    c,
    aTex: pa.tex,
    bTex: pb.tex,
    cTex: pc.tex,
    fxTex: buildFxTex(a, b, c, lang, pa.tex, pb.tex, pc.tex),
    delta,
    deltaTex,
    isEvenB,
    bPrime,
    bPrimeTex,
    deltaPrime,
    deltaPrimeTex,
    deltaSign,
    roots,
    rootTexs,
    vertexX,
    vertexY,
    signIntervals,
    solutionSets: {
      '>': solveFor('>'),
      '>=': solveFor('>='),
      '<': solveFor('<'),
      '<=': solveFor('<='),
    },
  };
}
