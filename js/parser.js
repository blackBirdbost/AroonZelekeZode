function findMarker(s, letter, from) {
  const re = new RegExp("(^|\\s)" + letter + "\\)\\s*", "g");
  re.lastIndex = from;
  const m = re.exec(s);
  return m ? { index: m.index, end: m.index + m[0].length } : null;
}

function parseBlock(lines) {
  const text = lines.join("\n").trim();
  const errors = [];
  let main = text;
  let rest = "";

  const ansMatch = text.match(/(^|\n)\s*Answer\s*[:\-]\s*/i);
  if (ansMatch) {
    main = text.slice(0, ansMatch.index);
    rest = text.slice(ansMatch.index + ansMatch[0].length);
  } else {
    errors.push("Missing Answer line");
  }

  let answer = "";
  if (ansMatch) {
    const am = rest.match(/^\s*\(?([A-Da-d])(?![A-Za-z0-9])/);
    if (am) answer = am[1].toUpperCase();
    else errors.push("Answer must be A, B, C or D");
  }

  let explanation = "";
  const em = rest.match(/Explanation\s*[:\-]\s*([\s\S]*?)(?=\n\s*Difficulty\s*[:\-]|$)/i);
  if (em) explanation = em[1].trim();

  let difficulty = "";
  const dm = rest.match(/Difficulty\s*[:\-]\s*(Easy|Medium|Hard)/i);
  if (dm) difficulty = dm[1][0].toUpperCase() + dm[1].slice(1).toLowerCase();

  const out = { question: "", a: "", b: "", c: "", d: "", answer, explanation, difficulty, errors };

  const A = findMarker(main, "A", 0);
  const B = A && findMarker(main, "B", A.end);
  const C = B && findMarker(main, "C", B.end);
  const D = C && findMarker(main, "D", C.end);
  if (!A || !B || !C || !D) {
    errors.push("Need four options: A) B) C) D)");
    out.question = main.trim();
    return out;
  }

  out.question = main.slice(0, A.index).trim();
  out.a = main.slice(A.end, B.index).trim();
  out.b = main.slice(B.end, C.index).trim();
  out.c = main.slice(C.end, D.index).trim();
  out.d = main.slice(D.end).trim();

  if (!out.question) errors.push("Question text is empty");
  if (!out.a || !out.b || !out.c || !out.d) errors.push("An option is empty");
  return out;
}

function parseQuestions(text) {
  const lines = text.replace(/\r/g, "").split("\n");
  const startRe = /^\s*Q\d*\s*[:.)]\s*/i;
  const blocks = [];
  let cur = null;
  for (const line of lines) {
    if (startRe.test(line)) {
      cur = [line.replace(startRe, "")];
      blocks.push(cur);
    } else if (cur) {
      cur.push(line);
    }
  }
  return blocks.map(parseBlock);
}
