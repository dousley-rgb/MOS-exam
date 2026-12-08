/* A small formula engine: enough of Excel's formula language to support
   references, ranges, arithmetic, comparisons, text concatenation, and the
   function set used by the sandbox tasks. Not a full Excel clone. */

const FormulaEngine = (() => {
  function colLettersToIndex(letters) {
    let idx = 0;
    for (let i = 0; i < letters.length; i++) {
      idx = idx * 26 + (letters.charCodeAt(i) - 64);
    }
    return idx - 1; // 0-based
  }
  function indexToColLetters(idx) {
    let n = idx + 1;
    let s = "";
    while (n > 0) {
      const rem = (n - 1) % 26;
      s = String.fromCharCode(65 + rem) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }
  function parseCellId(id) {
    const m = /^([A-Za-z]+)(\d+)$/.exec(id);
    if (!m) return null;
    return { col: colLettersToIndex(m[1].toUpperCase()), row: parseInt(m[2], 10) - 1 };
  }
  function cellIdOf(col, row) {
    return indexToColLetters(col) + (row + 1);
  }

  class FormulaError extends Error {}

  // Strip '$' absolute-reference markers (e.g. $A$1 -> A1) outside of string
  // literals, before tokenizing. This engine doesn't copy formulas across
  // cells, so absolute vs. relative makes no evaluation difference — but
  // users should still be able to type real Excel syntax.
  function stripAbsoluteMarkers(src) {
    let out = "";
    let inQuotes = false;
    for (let i = 0; i < src.length; i++) {
      const c = src[i];
      if (c === '"') inQuotes = !inQuotes;
      if (c === "$" && !inQuotes) continue;
      out += c;
    }
    return out;
  }

  // ---------------- Tokenizer ----------------
  function tokenize(rawSrc) {
    const src = stripAbsoluteMarkers(rawSrc);
    const tokens = [];
    let i = 0;
    const n = src.length;
    while (i < n) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '"') {
        let j = i + 1, str = "";
        while (j < n && src[j] !== '"') { str += src[j]; j++; }
        tokens.push({ t: "string", v: str });
        i = j + 1;
        continue;
      }
      if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(src[i + 1] || ""))) {
        let j = i, num = "";
        while (j < n && /[0-9.]/.test(src[j])) { num += src[j]; j++; }
        tokens.push({ t: "number", v: parseFloat(num) });
        i = j;
        continue;
      }
      if (/[A-Za-z]/.test(c)) {
        let j = i, word = "";
        while (j < n && /[A-Za-z0-9]/.test(src[j])) { word += src[j]; j++; }
        // cell reference?
        const m = /^([A-Za-z]+)([0-9]+)$/.exec(word);
        if (m && /^[A-Za-z]+$/.test(m[1])) {
          tokens.push({ t: "ref", v: word.toUpperCase() });
        } else if (src[j] === "(") {
          tokens.push({ t: "func", v: word.toUpperCase() });
        } else {
          tokens.push({ t: "ident", v: word.toUpperCase() });
        }
        i = j;
        continue;
      }
      if (c === "<" && src[i + 1] === "=") { tokens.push({ t: "op", v: "<=" }); i += 2; continue; }
      if (c === ">" && src[i + 1] === "=") { tokens.push({ t: "op", v: ">=" }); i += 2; continue; }
      if (c === "<" && src[i + 1] === ">") { tokens.push({ t: "op", v: "<>" }); i += 2; continue; }
      if ("+-*/^()=<>:,&".includes(c)) { tokens.push({ t: "op", v: c }); i++; continue; }
      throw new FormulaError("Unexpected character: " + c);
    }
    return tokens;
  }

  // ---------------- Parser (recursive descent -> AST) ----------------
  function parse(tokens) {
    let pos = 0;
    function peek() { return tokens[pos]; }
    function next() { return tokens[pos++]; }
    function expectOp(v) {
      const t = next();
      if (!t || t.t !== "op" || t.v !== v) throw new FormulaError("Expected '" + v + "'");
    }

    function parseExpression() { return parseComparison(); }

    function parseComparison() {
      let left = parseConcat();
      while (peek() && peek().t === "op" && ["=", "<>", "<", ">", "<=", ">="].includes(peek().v)) {
        const op = next().v;
        const right = parseConcat();
        left = { type: "binop", op, left, right };
      }
      return left;
    }

    function parseConcat() {
      let left = parseAdditive();
      while (peek() && peek().t === "op" && peek().v === "&") {
        next();
        const right = parseAdditive();
        left = { type: "binop", op: "&", left, right };
      }
      return left;
    }

    function parseAdditive() {
      let left = parseTerm();
      while (peek() && peek().t === "op" && (peek().v === "+" || peek().v === "-")) {
        const op = next().v;
        const right = parseTerm();
        left = { type: "binop", op, left, right };
      }
      return left;
    }

    function parseTerm() {
      let left = parsePower();
      while (peek() && peek().t === "op" && (peek().v === "*" || peek().v === "/")) {
        const op = next().v;
        const right = parsePower();
        left = { type: "binop", op, left, right };
      }
      return left;
    }

    function parsePower() {
      let left = parseUnary();
      if (peek() && peek().t === "op" && peek().v === "^") {
        next();
        const right = parsePower();
        left = { type: "binop", op: "^", left, right };
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().t === "op" && peek().v === "-") {
        next();
        return { type: "neg", value: parseUnary() };
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const t = peek();
      if (!t) throw new FormulaError("Unexpected end of formula");
      if (t.t === "number") { next(); return { type: "number", value: t.v }; }
      if (t.t === "string") { next(); return { type: "string", value: t.v }; }
      if (t.t === "ident") {
        next();
        if (t.v === "TRUE") return { type: "bool", value: true };
        if (t.v === "FALSE") return { type: "bool", value: false };
        throw new FormulaError("Unknown identifier: " + t.v);
      }
      if (t.t === "ref") {
        next();
        if (peek() && peek().t === "op" && peek().v === ":") {
          next();
          const t2 = next();
          if (!t2 || t2.t !== "ref") throw new FormulaError("Expected range end reference");
          return { type: "range", from: t.v, to: t2.v };
        }
        return { type: "ref", value: t.v };
      }
      if (t.t === "func") {
        next();
        expectOp("(");
        const args = [];
        if (!(peek() && peek().t === "op" && peek().v === ")")) {
          args.push(parseExpression());
          while (peek() && peek().t === "op" && peek().v === ",") {
            next();
            args.push(parseExpression());
          }
        }
        expectOp(")");
        return { type: "call", name: t.v, args };
      }
      if (t.t === "op" && t.v === "(") {
        next();
        const e = parseExpression();
        expectOp(")");
        return e;
      }
      throw new FormulaError("Unexpected token: " + JSON.stringify(t));
    }

    const expr = parseExpression();
    if (pos !== tokens.length) throw new FormulaError("Unexpected trailing input");
    return expr;
  }

  // ---------------- Evaluation ----------------
  function rangeCells(from, to) {
    const a = parseCellId(from), b = parseCellId(to);
    if (!a || !b) throw new FormulaError("Bad range");
    const c1 = Math.min(a.col, b.col), c2 = Math.max(a.col, b.col);
    const r1 = Math.min(a.row, b.row), r2 = Math.max(a.row, b.row);
    const ids = [];
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) ids.push(cellIdOf(c, r));
    }
    return ids;
  }

  function toNumber(v) {
    if (typeof v === "number") return v;
    if (typeof v === "boolean") return v ? 1 : 0;
    if (v === "" || v == null) return 0;
    const n = parseFloat(v);
    return isNaN(n) ? NaN : n;
  }
  function toText(v) {
    if (v == null) return "";
    if (typeof v === "number") return String(v);
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    return String(v);
  }
  function isBlank(v) { return v === "" || v == null; }

  function matchesCriteria(value, criteria) {
    const critStr = toText(criteria).trim();
    const m = /^(<=|>=|<>|<|>|=)(.*)$/.exec(critStr);
    if (m) {
      const op = m[1];
      const rhsRaw = m[2];
      const rhsNum = parseFloat(rhsRaw);
      const lhsNum = toNumber(value);
      const useNum = !isNaN(rhsNum) && typeof value !== "string";
      if (useNum) {
        switch (op) {
          case "<=": return lhsNum <= rhsNum;
          case ">=": return lhsNum >= rhsNum;
          case "<>": return lhsNum !== rhsNum;
          case "<": return lhsNum < rhsNum;
          case ">": return lhsNum > rhsNum;
          case "=": return lhsNum === rhsNum;
        }
      } else {
        const lhsStr = toText(value).toLowerCase();
        const rhsStr = rhsRaw.toLowerCase();
        switch (op) {
          case "<>": return lhsStr !== rhsStr;
          case "=": return lhsStr === rhsStr;
          default: return false; // comparison ops on text: unsupported, treat as no match
        }
      }
    }
    // plain equality (numbers compared numerically, else case-insensitive text)
    if (typeof value === "number" && !isNaN(parseFloat(critStr))) {
      return value === parseFloat(critStr);
    }
    return toText(value).toLowerCase() === critStr.toLowerCase();
  }

  const FUNCTIONS = {
    SUM: (args) => flattenNumbers(args).reduce((a, b) => a + b, 0),
    AVERAGE: (args) => {
      const nums = flattenNumbers(args);
      if (nums.length === 0) throw new FormulaError("#DIV/0!");
      return nums.reduce((a, b) => a + b, 0) / nums.length;
    },
    COUNT: (args) => flattenValues(args).filter((v) => typeof v === "number" || (!isNaN(parseFloat(v)) && v !== "" && v != null && typeof v !== "boolean")).length,
    COUNTA: (args) => flattenValues(args).filter((v) => !isBlank(v)).length,
    MAX: (args) => Math.max(0, ...flattenNumbers(args)),
    MIN: (args) => {
      const nums = flattenNumbers(args);
      return nums.length ? Math.min(...nums) : 0;
    },
    COUNTIF: (args) => {
      const values = flattenValues([args[0]]);
      const criteria = evalToScalar(args[1]);
      return values.filter((v) => matchesCriteria(v, criteria)).length;
    },
    COUNTIFS: (args) => {
      if (args.length % 2 !== 0) throw new FormulaError("COUNTIFS needs range/criteria pairs");
      const pairCount = args.length / 2;
      const rangeValueLists = [];
      for (let i = 0; i < pairCount; i++) {
        rangeValueLists.push(flattenValues([args[i * 2]]));
      }
      const len = rangeValueLists[0] ? rangeValueLists[0].length : 0;
      let count = 0;
      for (let idx = 0; idx < len; idx++) {
        let ok = true;
        for (let p = 0; p < pairCount; p++) {
          const criteria = evalToScalar(args[p * 2 + 1]);
          if (!matchesCriteria(rangeValueLists[p][idx], criteria)) { ok = false; break; }
        }
        if (ok) count++;
      }
      return count;
    },
    SUMIF: (args) => {
      const testValues = flattenValues([args[0]]);
      const criteria = evalToScalar(args[1]);
      const sumValues = args[2] ? flattenValues([args[2]]) : testValues;
      let total = 0;
      for (let i = 0; i < testValues.length; i++) {
        if (matchesCriteria(testValues[i], criteria)) total += toNumber(sumValues[i]);
      }
      return total;
    },
    IF: (args) => {
      const cond = evalToScalar(args[0]);
      return cond ? evalToScalar(args[1]) : (args.length > 2 ? evalToScalar(args[2]) : false);
    },
    AND: (args) => flattenValues(args).every((v) => !!v && v !== 0),
    OR: (args) => flattenValues(args).some((v) => !!v && v !== 0),
    NOT: (args) => !evalToScalar(args[0]),
    ROUND: (args) => {
      const num = toNumber(evalToScalar(args[0]));
      const digits = toNumber(evalToScalar(args[1]));
      const f = Math.pow(10, digits);
      return Math.round(num * f) / f;
    },
    CONCATENATE: (args) => flattenValues(args).map(toText).join(""),
    CONCAT: (args) => flattenValues(args).map(toText).join(""),
    LEFT: (args) => toText(evalToScalar(args[0])).slice(0, args[1] ? toNumber(evalToScalar(args[1])) : 1),
    RIGHT: (args) => {
      const s = toText(evalToScalar(args[0]));
      const n = args[1] ? toNumber(evalToScalar(args[1])) : 1;
      return n >= s.length ? s : s.slice(s.length - n);
    },
    MID: (args) => {
      const s = toText(evalToScalar(args[0]));
      const start = toNumber(evalToScalar(args[1]));
      const n = toNumber(evalToScalar(args[2]));
      return s.slice(start - 1, start - 1 + n);
    },
    LEN: (args) => toText(evalToScalar(args[0])).length,
    UPPER: (args) => toText(evalToScalar(args[0])).toUpperCase(),
    LOWER: (args) => toText(evalToScalar(args[0])).toLowerCase(),
    PROPER: (args) => toText(evalToScalar(args[0])).replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.substr(1).toLowerCase()),
    TRIM: (args) => toText(evalToScalar(args[0])).trim().replace(/\s+/g, " "),
    TODAY: () => new Date().toISOString().slice(0, 10),
    YEAR: (args) => {
      const v = toText(evalToScalar(args[0]));
      const d = new Date(v);
      return isNaN(d.getTime()) ? NaN : d.getFullYear();
    },
    VLOOKUP: (args, ctx) => {
      const lookupValue = evalToScalar(args[0]);
      if (args[1].type !== "range") throw new FormulaError("VLOOKUP table must be a range");
      const ids = rangeCells(args[1].from, args[1].to);
      const fromCell = parseCellId(args[1].from);
      const toCell = parseCellId(args[1].to);
      const nCols = Math.abs(toCell.col - fromCell.col) + 1;
      const nRows = ids.length / nCols;
      const colIndex = toNumber(evalToScalar(args[2])) - 1;
      const baseCol = Math.min(fromCell.col, toCell.col);
      const baseRow = Math.min(fromCell.row, toCell.row);
      for (let r = 0; r < nRows; r++) {
        const keyId = cellIdOf(baseCol, baseRow + r);
        const keyVal = ctx.getValue(keyId);
        if (toText(keyVal).toLowerCase() === toText(lookupValue).toLowerCase() || keyVal === lookupValue) {
          const resultId = cellIdOf(baseCol + colIndex, baseRow + r);
          return ctx.getValue(resultId);
        }
      }
      throw new FormulaError("#N/A");
    },
  };

  let currentCtx = null;
  function flattenValues(argNodes) {
    const out = [];
    argNodes.forEach((node) => {
      if (node.type === "range") {
        rangeCells(node.from, node.to).forEach((id) => out.push(currentCtx.getValue(id)));
      } else {
        out.push(evalNode(node));
      }
    });
    return out;
  }
  function flattenNumbers(argNodes) {
    return flattenValues(argNodes)
      .map((v) => (isBlank(v) ? null : toNumber(v)))
      .filter((v) => v !== null && !isNaN(v));
  }
  function evalToScalar(node) {
    if (node.type === "range") {
      const ids = rangeCells(node.from, node.to);
      return currentCtx.getValue(ids[0]);
    }
    return evalNode(node);
  }

  function evalNode(node) {
    switch (node.type) {
      case "number": return node.value;
      case "string": return node.value;
      case "bool": return node.value;
      case "ref": return currentCtx.getValue(node.value);
      case "range": return evalToScalar(node); // bare range used as scalar: first cell
      case "neg": return -toNumber(evalToScalar(node.value));
      case "binop": {
        const op = node.op;
        if (op === "&") return toText(evalToScalar(node.left)) + toText(evalToScalar(node.right));
        const l = evalToScalar(node.left), r = evalToScalar(node.right);
        if (["=", "<>", "<", ">", "<=", ">="].includes(op)) {
          const bothNum = typeof l !== "string" && typeof r !== "string";
          const lv = bothNum ? toNumber(l) : toText(l).toLowerCase();
          const rv = bothNum ? toNumber(r) : toText(r).toLowerCase();
          switch (op) {
            case "=": return lv === rv;
            case "<>": return lv !== rv;
            case "<": return lv < rv;
            case ">": return lv > rv;
            case "<=": return lv <= rv;
            case ">=": return lv >= rv;
          }
        }
        const ln = toNumber(l), rn = toNumber(r);
        switch (op) {
          case "+": return ln + rn;
          case "-": return ln - rn;
          case "*": return ln * rn;
          case "/":
            if (rn === 0) throw new FormulaError("#DIV/0!");
            return ln / rn;
          case "^": return Math.pow(ln, rn);
        }
        throw new FormulaError("Unknown operator " + op);
      }
      case "call": {
        const fn = FUNCTIONS[node.name];
        if (!fn) throw new FormulaError("#NAME? (" + node.name + ")");
        return fn(node.args, currentCtx);
      }
      default:
        throw new FormulaError("Unknown node type " + node.type);
    }
  }

  /**
   * Evaluate an entire grid of raw cell inputs into computed values.
   * @param {Object} rawCells - map of cellId -> raw string as typed by the user
   * @returns {Object} map of cellId -> { value, display, error }
   */
  function evaluateGrid(rawCells) {
    const results = {};
    const resolving = new Set();

    const ctx = {
      getValue(cellId) {
        if (results[cellId] !== undefined) {
          if (results[cellId].error) throw new FormulaError(results[cellId].display);
          return results[cellId].value;
        }
        if (resolving.has(cellId)) throw new FormulaError("#REF! (circular reference)");
        return computeCell(cellId);
      },
    };

    function computeCell(cellId) {
      const raw = rawCells[cellId];
      if (raw === undefined || raw === null || raw === "") {
        const r = { value: "", display: "", error: false };
        results[cellId] = r;
        return "";
      }
      const trimmed = String(raw).trim();
      if (trimmed.startsWith("=")) {
        resolving.add(cellId);
        const prevCtx = currentCtx;
        currentCtx = ctx;
        try {
          const tokens = tokenize(trimmed.slice(1));
          const ast = parse(tokens);
          const value = evalToScalar(ast);
          const display = typeof value === "number" ? roundDisplay(value) : toText(value);
          results[cellId] = { value, display, error: false };
          return value;
        } catch (e) {
          const msg = e instanceof FormulaError ? e.message : "#ERROR!";
          const display = msg.startsWith("#") ? msg : "#ERROR!";
          results[cellId] = { value: NaN, display, error: true };
          throw new FormulaError(display);
        } finally {
          currentCtx = prevCtx;
          resolving.delete(cellId);
        }
      }
      // literal value
      const num = trimmed !== "" && !isNaN(trimmed) ? parseFloat(trimmed) : NaN;
      if (!isNaN(num) && /^-?[0-9]*\.?[0-9]+$/.test(trimmed)) {
        results[cellId] = { value: num, display: String(num), error: false };
        return num;
      }
      results[cellId] = { value: trimmed, display: trimmed, error: false };
      return trimmed;
    }

    Object.keys(rawCells).forEach((id) => {
      if (results[id] === undefined) {
        try { computeCell(id); } catch (e) { /* error already recorded */ }
      }
    });
    return results;
  }

  function roundDisplay(n) {
    if (Number.isInteger(n)) return String(n);
    return String(Math.round(n * 100000) / 100000);
  }

  return { evaluateGrid, parseCellId, cellIdOf, colLettersToIndex, indexToColLetters };
})();
