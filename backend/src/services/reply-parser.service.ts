export interface ParsedVocab {
  word: string;
  meaning: string;
}

export interface ParsedCoachReply {
  hasMistake: boolean;
  mistakeQuote?: string;
  corrected?: string;
  natural?: string;
  explanation?: string;
  vocab: ParsedVocab[];
  confidenceScore?: number;
  nextQuestion?: string;
}

/** Returns the text on the same line right after `marker`, or undefined. */
function matchLine(raw: string, marker: string): string | undefined {
  const idx = raw.indexOf(marker);
  if (idx === -1) return undefined;
  const rest = raw.slice(idx + marker.length);
  const line = rest.split("\n")[0]?.trim();
  return line || undefined;
}

export function parseCoachReply(raw: string): ParsedCoachReply {
  const mistakeQuote = matchLine(raw, "Mistake:**");
  const corrected = matchLine(raw, "Correct:**");
  const natural = matchLine(raw, "Natural:**");
  const vocabLine = matchLine(raw, "Vocabulary:**");
  const nextQuestion = matchLine(raw, "Next question:**");

  const scoreRaw = matchLine(raw, "Confidence Score:**");
  const scoreDigits = scoreRaw?.match(/\d{1,3}/)?.[0];

  // "Why" can span multiple lines, so it needs its own scan to the next
  // known section marker rather than a single-line grab.
  let explanation: string | undefined;
  const whyIdx = raw.indexOf("Why:**");
  if (whyIdx !== -1) {
    const rest = raw.slice(whyIdx + "Why:**".length);
    const stopMarkers = ["📚", "🎯", "**Next question"];
    let end = rest.length;
    for (const marker of stopMarkers) {
      const i = rest.indexOf(marker);
      if (i !== -1 && i < end) end = i;
    }
    explanation = rest.slice(0, end).trim() || undefined;
  }

  // Vocab pairs are "word: meaning; word: meaning" - split on the FIRST
  // colon per pair so meanings containing punctuation don't break parsing.
  const vocab: ParsedVocab[] = vocabLine
    ? vocabLine
        .split(";")
        .map((pair) => {
          const sepIdx = pair.indexOf(":");
          if (sepIdx === -1) return null;
          const word = pair.slice(0, sepIdx).trim();
          const meaning = pair.slice(sepIdx + 1).trim();
          return word && meaning ? { word, meaning } : null;
        })
        .filter((v): v is ParsedVocab => !!v)
    : [];

  return {
    hasMistake: !!mistakeQuote && !/^none/i.test(mistakeQuote),
    mistakeQuote,
    corrected,
    natural,
    explanation,
    vocab,
    confidenceScore: scoreDigits ? Math.min(100, parseInt(scoreDigits, 10)) : undefined,
    nextQuestion,
  };
}
