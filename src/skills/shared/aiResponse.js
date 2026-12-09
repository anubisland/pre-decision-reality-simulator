// Reads a second-opinion reply pasted back from an external AI chat and merges
// it into a skill simulation. Rules:
//  - each failure has its own error code so the UI can say what to do next;
//  - the reply must echo the case id, so a stale or foreign reply is rejected;
//  - only plain strings are accepted (no "[object Object]" in the UI);
//  - the AI adds risks and questions but never changes the app's verdict or score.

export class AiReplyError extends Error {
  constructor(code) {
    super(code);
    this.code = code; // EMPTY_INPUT | NO_JSON_FOUND | INVALID_JSON | CASE_MISMATCH | NOTHING_USABLE
  }
}

/** Finds the first balanced {...} object, ignoring braces inside strings. */
function extractJsonObject(text) {
  const start = text.indexOf('{');
  if (start === -1) return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
    } else if (ch === '"') inString = true;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return text.slice(start, i + 1);
  }
  return null;
}

export function parseAiJson(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) throw new AiReplyError('EMPTY_INPUT');
  const body = extractJsonObject(rawText.replace(/```(?:json)?/gi, ''));
  if (!body) throw new AiReplyError('NO_JSON_FOUND');
  try {
    return JSON.parse(body);
  } catch {
    try {
      return JSON.parse(body.replace(/,\s*([}\]])/g, '$1')); // trailing commas, a common slip
    } catch {
      throw new AiReplyError('INVALID_JSON');
    }
  }
}

const str = (v) => (typeof v === 'string' ? v.trim() : '');
const same = (text) => ({ ar: text, en: text }); // the reply is in one language only

function list(arr, keys, max) {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((x) => x && typeof x === 'object')
    .map((x) => Object.fromEntries(keys.map((k) => [k, str(x[k])])))
    .filter((x) => x[keys[0]])
    .slice(0, max);
}

/** Validates a reply against the case id and returns only well-formed parts. */
export function readSecondOpinion(rawText, caseId) {
  const parsed = parseAiJson(rawText);
  if (str(parsed.caseId) !== caseId) throw new AiReplyError('CASE_MISMATCH');

  const opinion = {
    // true / false only when the AI said so plainly; anything else is "unclear", never "agrees".
    agreesWithVerdict: parsed.agreesWithVerdict === true ? true : parsed.agreesWithVerdict === false ? false : null,
    challenge: str(parsed.challenge),
    contractReview: str(parsed.contractReview),
    rulesToReverify: Array.isArray(parsed.rulesToReverify) ? parsed.rulesToReverify.map(str).filter(Boolean).slice(0, 5) : [],
    extraRisks: list(parsed.extraRisks, ['title', 'detail', 'impact'], 6),
    questionsToAsk: list(parsed.questionsToAsk, ['question', 'greenFlag', 'redFlag'], 6),
    alternatives: list(parsed.alternatives, ['title', 'detail'], 4),
  };
  const usable = opinion.challenge || opinion.extraRisks.length || opinion.questionsToAsk.length || opinion.alternatives.length;
  if (!usable) throw new AiReplyError('NOTHING_USABLE');
  return opinion;
}

/** Adds the AI's findings to the simulation. Verdict, score and red lines stay the app's. */
export function mergeSecondOpinion(simulation, opinion) {
  return {
    ...simulation,
    engineMode: 'skill_ai',
    blackHoles: [
      ...simulation.blackHoles,
      ...opinion.extraRisks.map((r) => ({ title: same(r.title), detail: same(r.detail), impact: r.impact ? same(r.impact) : null, source: 'ai' })),
    ],
    interrogation: [
      ...simulation.interrogation,
      ...opinion.questionsToAsk.map((q) => ({ question: same(q.question), greenFlag: same(q.greenFlag), redFlag: same(q.redFlag), source: 'ai' })),
    ],
    alternatives: [
      ...simulation.alternatives,
      ...opinion.alternatives.map((a) => ({ title: same(a.title), detail: same(a.detail), source: 'ai' })),
    ],
    skillReport: { ...simulation.skillReport, aiOpinion: opinion },
  };
}
