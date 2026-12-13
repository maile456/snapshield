import { OcrWord, RedactionItem, SensitiveCategory } from '../types';

interface RuleDef {
  category: SensitiveCategory;
  label: string;
  regex: RegExp;
}

const SENSITIVE_RULES: RuleDef[] = [
  // OpenAI, Anthropic, GitHub, Google, AWS, Stripe, Slack, JWT, generic Bearer/secret tokens
  {
    category: 'api_key',
    label: 'OpenAI / Anthropic Key',
    regex: /\bsk-(?:proj-|ant-|live-|test-)?[A-Za-z0-9_-]{12,}\b/g,
  },
  {
    category: 'api_key',
    label: 'GitHub Token',
    regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{16,}\b/g,
  },
  {
    category: 'api_key',
    label: 'Google / Cloud Key',
    regex: /\b(?:AIza[0-9A-Za-z_-]{20,}|AKIA[0-9A-Z]{16})\b/g,
  },
  {
    category: 'api_key',
    label: 'Slack / Stripe Key',
    regex: /\b(?:xox[baprs]-[0-9A-Za-z-]{10,}|(?:pk|rk)_(?:live|test)_[0-9A-Za-z]{12,})\b/g,
  },
  {
    category: 'api_key',
    label: 'JWT Token',
    regex: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}(?:\.[A-Za-z0-9_-]{6,})?\b/g,
  },
  {
    category: 'api_key',
    label: 'Bearer / Secret Value',
    regex: /(?:Bearer\s+|(?:API_KEY|SECRET_KEY|ACCESS_TOKEN|PASSWORD|DB_PASS|AUTH_TOKEN)\s*[:=]\s*["']?)([A-Za-z0-9_./+=-]{8,})/gi,
  },
  // Email addresses
  {
    category: 'email',
    label: 'Email Address',
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  },
  // China 11-digit mobile numbers (with optional dashes or spaces) & international phone numbers
  {
    category: 'phone',
    label: 'Phone Number',
    regex: /(?<!\d)(?:\+?86[\s-]?)?1[3-9]\d[\s-]?\d{4}[\s-]?\d{4}(?!\d)/g,
  },
  {
    category: 'phone',
    label: 'Phone Number',
    regex: /(?<!\d)\+\d{1,3}[\s-]?\(?\d{2,4}\)?[\s-]?\d{3,4}[\s-]?\d{3,4}(?!\d)/g,
  },
  // IPv4 addresses (optionally with port)
  {
    category: 'ip',
    label: 'IP Address',
    regex: /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?::\d{1,5})?\b/g,
  },
  // China 18-digit Resident ID
  {
    category: 'id_card',
    label: 'ID Number',
    regex: /(?<!\d)[1-9]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dXx](?!\d)/g,
  },
  // Bank card / Order IDs
  {
    category: 'id_card',
    label: 'Card / Order ID',
    regex: /\b(?:ORD|INV|TXN|ORDER)[-_][A-Za-z0-9-]{6,}\b/gi,
  },
  {
    category: 'id_card',
    label: 'Card Number',
    regex: /(?<!\d)(?:\d{4}[\s-]){3}\d{4}(?!\d)/g,
  },
];

function uid(): string {
  return `red_${Math.random().toString(36).slice(2, 10)}`;
}

function unionBoxes(words: OcrWord[]): { x: number; y: number; w: number; h: number } {
  const x0 = Math.min(...words.map((w) => w.bbox.x0));
  const y0 = Math.min(...words.map((w) => w.bbox.y0));
  const x1 = Math.max(...words.map((w) => w.bbox.x1));
  const y1 = Math.max(...words.map((w) => w.bbox.y1));
  return { x: x0, y: y0, w: Math.max(4, x1 - x0), h: Math.max(4, y1 - y0) };
}

function boxesOverlapSignificantly(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number }
): boolean {
  const xOverlap = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const yOverlap = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const inter = xOverlap * yOverlap;
  const minArea = Math.min(a.w * a.h, b.w * b.h);
  return minArea > 0 && inter / minArea > 0.65;
}

/**
 * Detect sensitive spans across OCR words grouped by line.
 * Handles matches spanning multiple adjacent words (e.g. phone numbers with spaces,
 * or "API_KEY=sk-..." where '=' splits tokens) and maps exact character ranges
 * back to proportional bounding boxes.
 */
export function detectSensitiveItems(
  words: OcrWord[],
  customKeywords: string[] = []
): RedactionItem[] {
  if (words.length === 0) return [];

  // Group words by lineIndex
  const linesMap = new Map<number, OcrWord[]>();
  for (const w of words) {
    if (!w.text.trim()) continue;
    const arr = linesMap.get(w.lineIndex) ?? [];
    arr.push(w);
    linesMap.set(w.lineIndex, arr);
  }

  const results: RedactionItem[] = [];

  const allRules: RuleDef[] = [...SENSITIVE_RULES];
  for (const kw of customKeywords) {
    const clean = kw.trim();
    if (!clean) continue;
    const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    allRules.push({
      category: 'custom',
      label: clean,
      regex: new RegExp(escaped, 'gi'),
    });
  }

  for (const lineWords of linesMap.values()) {
    // Sort left-to-right within the line
    lineWords.sort((a, b) => a.bbox.x0 - b.bbox.x0);

    // Build concatenated string and character-to-word span table
    let lineText = '';
    const spans: Array<{ start: number; end: number; word: OcrWord }> = [];
    for (let i = 0; i < lineWords.length; i++) {
      if (i > 0) lineText += ' ';
      const start = lineText.length;
      lineText += lineWords[i].text;
      const end = lineText.length;
      spans.push({ start, end, word: lineWords[i] });
    }

    for (const rule of allRules) {
      rule.regex.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = rule.regex.exec(lineText)) !== null) {
        // If rule has a capturing group (like SECRET_KEY=value), redact just the captured secret value!
        const hasGroup1 = match.length > 1 && match[1] !== undefined;
        const matchedStr = hasGroup1 ? match[1] : match[0];
        const matchStart = hasGroup1
          ? match.index + match[0].indexOf(match[1])
          : match.index;
        const matchEnd = matchStart + matchedStr.length;

        const overlappingSpans = spans.filter(
          (s) => s.end > matchStart && s.start < matchEnd
        );
        if (overlappingSpans.length === 0) continue;

        // Compute tight bounding box; if match is a substring inside a single word (e.g. KEY=sk-xxx),
        // interpolate x0..x1 proportionally by character offset!
        let box: { x: number; y: number; w: number; h: number };
        if (overlappingSpans.length === 1) {
          const sp = overlappingSpans[0];
          const wordLen = Math.max(1, sp.word.text.length);
          const relStart = Math.max(0, matchStart - sp.start) / wordLen;
          const relEnd = Math.min(wordLen, matchEnd - sp.start) / wordLen;
          const wordW = sp.word.bbox.x1 - sp.word.bbox.x0;
          const x = sp.word.bbox.x0 + wordW * relStart;
          const w = Math.max(6, wordW * (relEnd - relStart));
          box = {
            x,
            y: sp.word.bbox.y0,
            w,
            h: Math.max(6, sp.word.bbox.y1 - sp.word.bbox.y0),
          };
        } else {
          box = unionBoxes(overlappingSpans.map((s) => s.word));
        }

        // Deduplicate heavily overlapping detections
        const alreadyExists = results.some((r) => boxesOverlapSignificantly(r.box, box));
        if (!alreadyExists) {
          results.push({
            id: uid(),
            box,
            category: rule.category,
            label: rule.label,
            matchedText: matchedStr,
            enabled: true,
          });
        }
      }
    }
  }

  return results;
}
