import { latexToSpeech } from './speech';

export interface SpeechTestCase {
  name: string;
  input: string;
  expectedIncludes: string[];
}

export const LATEX_SPEECH_TESTS: SpeechTestCase[] = [
  {
    name: 'Discriminant formula',
    input: String.raw`\Delta = b^2 - 4ac`,
    expectedIncludes: ['delta', 'equals', 'b squared', 'minus'],
  },
  {
    name: 'Reduced discriminant formula',
    input: String.raw`\Delta' = b'^2 - ac`,
    expectedIncludes: ['delta prime', 'equals', 'b prime squared', 'minus'],
  },
  {
    name: 'Union of intervals',
    input: String.raw`(-\infty; x_1) \cup (x_2; +\infty)`,
    expectedIncludes: ['open interval', 'minus infinity', 'x sub one', 'union', 'x sub two', 'plus infinity'],
  },
  {
    name: 'Function evaluation',
    input: String.raw`f(x) = ax^2 + bx + c`,
    expectedIncludes: ['f of x', 'equals', 'squared', 'plus'],
  },
  {
    name: 'Closed interval',
    input: String.raw`[4; 6]`,
    expectedIncludes: ['closed interval', 'four', 'six'],
  },
  {
    name: 'Half-open interval',
    input: String.raw`[a; b)`,
    expectedIncludes: ['included', 'excluded'],
  },
  {
    name: 'Set notation',
    input: String.raw`\{2; 3\}`,
    expectedIncludes: ['the set containing', 'two', 'and', 'three'],
  },
  {
    name: 'Fraction and square root',
    input: String.raw`\dfrac{-b + \sqrt{\Delta}}{2a}`,
    expectedIncludes: ['over', 'square root of', 'delta'],
  },
  {
    name: 'Universal quantifier and reals',
    input: String.raw`\forall x \in \mathbb{R}`,
    expectedIncludes: ['for all', 'belongs to', 'the set of real numbers'],
  },
  {
    name: 'Inequality with decimal',
    input: String.raw`h(t) = -4{,}9t^2 + 20t + 1 \le 5`,
    expectedIncludes: ['h of t', 'four point nine', 'is less than or equal to', 'five'],
  },
  {
    name: 'Empty set and not equal',
    input: String.raw`x \ne x_0 \Rightarrow S = \varnothing`,
    expectedIncludes: ['is not equal to', 'x zero', 'implies', 'the empty set'],
  },
  {
    name: 'Coordinate point I(a; b)',
    input: String.raw`I(1; -2)`,
    expectedIncludes: ['I with coordinates', 'one', 'negative two'],
  },
];

export function runLatexToSpeechTests(): void {
  let passed = 0;
  for (const tc of LATEX_SPEECH_TESTS) {
    const out = latexToSpeech(tc.input).toLowerCase();
    const ok = tc.expectedIncludes.every((sub) => out.includes(sub.toLowerCase()));
    if (ok) {
      passed++;
    } else {
      console.warn(`[latexToSpeech test FAIL] ${tc.name}:`, { input: tc.input, output: out, expected: tc.expectedIncludes });
    }
  }
  console.debug(`[latexToSpeech tests] ${passed}/${LATEX_SPEECH_TESTS.length} passed`);
}
