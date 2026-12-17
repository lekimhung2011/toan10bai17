// Safe recursive-descent math expression parser and evaluator (no eval / new Function)

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenize(expr: string): Token[] {
  const cleaned = expr.replace(/−/g, '-').replace(/,/g, '.').trim();
  const tokens: Token[] = [];
  let i = 0;

  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        if (cleaned[i] === '.') dotCount++;
        if (dotCount > 1) throw new Error('Invalid number');
        numStr += cleaned[i];
        i++;
      }
      const value = Number(numStr);
      if (Number.isNaN(value)) throw new Error('NaN');
      tokens.push({ type: 'num', value });
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      let id = '';
      while (i < cleaned.length && /[a-zA-Z]/.test(cleaned[i])) {
        id += cleaned[i];
        i++;
      }
      tokens.push({ type: 'ident', value: id });
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    throw new Error(`Unexpected character: ${ch}`);
  }

  // Insert implicit multiplication tokens where appropriate:
  // num followed by ident/lparen, rparen followed by num/ident/lparen, ident(x/pi) followed by lparen
  const out: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const cur = tokens[idx];
    out.push(cur);
    if (idx + 1 < tokens.length) {
      const next = tokens[idx + 1];
      const curIsVal =
        cur.type === 'num' ||
        cur.type === 'rparen' ||
        (cur.type === 'ident' && cur.value !== 'sqrt' && cur.value !== 'abs');
      const nextStartsVal =
        next.type === 'num' || next.type === 'ident' || next.type === 'lparen';
      if (curIsVal && nextStartsVal) {
        out.push({ type: 'op', value: '*' });
      }
    }
  }
  return out;
}

class Parser {
  private tokens: Token[];
  private pos = 0;
  private xVal: number;

  constructor(tokens: Token[], xVal: number) {
    this.tokens = tokens;
    this.xVal = xVal;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    return this.tokens[this.pos++];
  }

  parseExpression(): number {
    let left = this.parseTerm();
    while (true) {
      const tok = this.peek();
      if (tok?.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        this.consume();
        const right = this.parseTerm();
        left = tok.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  private parseTerm(): number {
    let left = this.parseUnary();
    while (true) {
      const tok = this.peek();
      if (tok?.type === 'op' && (tok.value === '*' || tok.value === '/')) {
        this.consume();
        const right = this.parseUnary();
        left = tok.value === '*' ? left * right : left / right;
      } else {
        break;
      }
    }
    return left;
  }

  private parseUnary(): number {
    const tok = this.peek();
    if (tok?.type === 'op' && (tok.value === '+' || tok.value === '-')) {
      this.consume();
      const val = this.parseUnary();
      return tok.value === '-' ? -val : val;
    }
    return this.parsePower();
  }

  private parsePower(): number {
    const base = this.parsePrimary();
    const tok = this.peek();
    if (tok?.type === 'op' && tok.value === '^') {
      this.consume();
      // Right-associative; exponent can be unary e.g. 2^-1
      const exp = this.parseUnary();
      return Math.pow(base, exp);
    }
    return base;
  }

  private parsePrimary(): number {
    const tok = this.peek();
    if (!tok) throw new Error('Unexpected end of expression');

    if (tok.type === 'num') {
      this.consume();
      return tok.value;
    }

    if (tok.type === 'ident') {
      this.consume();
      const name = tok.value.toLowerCase();
      if (name === 'x' || name === 't') return this.xVal;
      if (name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;
      if (name === 'sqrt' || name === 'abs') {
        const lp = this.peek();
        if (lp?.type !== 'lparen') throw new Error(`Expected ( after ${name}`);
        this.consume();
        const arg = this.parseExpression();
        const rp = this.peek();
        if (rp?.type !== 'rparen') throw new Error('Expected )');
        this.consume();
        return name === 'sqrt' ? Math.sqrt(arg) : Math.abs(arg);
      }
      throw new Error(`Unknown identifier: ${tok.value}`);
    }

    if (tok.type === 'lparen') {
      this.consume();
      const val = this.parseExpression();
      const rp = this.peek();
      if (rp?.type !== 'rparen') throw new Error('Expected )');
      this.consume();
      return val;
    }

    throw new Error('Unexpected token');
  }

  hasMore(): boolean {
    return this.pos < this.tokens.length;
  }
}

export function safeEval(expr: string, x: number = 0): number {
  const tokens = tokenize(expr);
  if (tokens.length === 0) return NaN;
  const parser = new Parser(tokens, x);
  const res = parser.parseExpression();
  if (parser.hasMore()) throw new Error('Trailing tokens');
  return res;
}

export function isConstantExpr(expr: string): boolean {
  return !/[xt]/i.test(expr.replace(/sqrt/gi, ''));
}
