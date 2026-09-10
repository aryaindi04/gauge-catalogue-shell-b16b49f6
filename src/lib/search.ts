/**
 * Lightweight relevance-based fuzzy search engine.
 *
 * Matching strategies (per query token against each target word):
 *  1. Exact token match        — highest score
 *  2. Prefix match             — query token is a prefix of a target word
 *  3. Substring/compound-word  — query token appears within a target word
 *  4. Levenshtein edit-distance — typo tolerance (distance ≤ 2)
 *
 * No external dependencies.
 */

/* ---- Levenshtein ---- */

function levenshtein(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  // Optimisation: single-row DP
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  let curr = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j]! + 1, curr[j - 1]! + 1, prev[j - 1]! + cost);
    }
    [prev, curr] = [curr, prev];
  }

  return prev[b.length]!;

}

/* ---- Tokenizer ---- */

function tokenize(text: string): string[] {
  return (text || "").toLowerCase().match(/[a-z0-9]+/g) || [];
}

/* ---- Per-token scoring ---- */

function scoreToken(queryToken: string, targetTokens: string[]): number {
  let best = 0;

  for (const target of targetTokens) {
    // 1. Exact match
    if (target === queryToken) return 100;

    // 2. Prefix match — query is a prefix of target
    if (target.startsWith(queryToken) && queryToken.length >= 2) {
      // Score proportional to how much of the target the query covers
      const coverage = queryToken.length / target.length;
      best = Math.max(best, 60 + 20 * coverage); // 62–80
    }

    // 3. Substring / compound-word match
    //    e.g. "ware" inside "hotelware", or "where" shares "here"/"where"
    if (queryToken.length >= 3 && target.length >= 3) {
      // Does the query token appear inside the target?
      if (target.includes(queryToken)) {
        const coverage = queryToken.length / target.length;
        best = Math.max(best, 35 + 20 * coverage); // 37–55
      }

      // Does the target appear inside the query token? (reverse compound)
      // e.g. query "where" contains target "ware"? No — but handles edge cases
      if (queryToken.includes(target) && target.length >= 3) {
        const coverage = target.length / queryToken.length;
        best = Math.max(best, 25 + 15 * coverage); // 28–40
      }

      // Shared suffix/prefix of significant length (≥3 chars)
      // Handles "where" → "hotelware" via shared suffix "re" — too short.
      // But "where" shares "here" with nothing; let's check a longer overlap.
      const minLen = Math.min(queryToken.length, target.length);
      for (let overlap = minLen; overlap >= 3; overlap--) {
        // Query suffix matches target suffix
        if (
          queryToken.slice(-overlap) === target.slice(-overlap) &&
          overlap >= 3
        ) {
          const overlapRatio = overlap / Math.max(queryToken.length, target.length);
          best = Math.max(best, 20 + 25 * overlapRatio); // 23–45
          break;
        }
        // Query suffix matches target substring
        if (target.includes(queryToken.slice(-overlap)) && overlap >= 3) {
          const overlapRatio = overlap / Math.max(queryToken.length, target.length);
          best = Math.max(best, 15 + 20 * overlapRatio); // 18–35
          break;
        }
      }
    }

    // 4. Levenshtein typo tolerance
    if (queryToken.length >= 3 && target.length >= 3) {
      const dist = levenshtein(queryToken, target);
      const maxDist = queryToken.length >= 4 ? 2 : 1;
      if (dist <= maxDist) {
        best = Math.max(best, dist === 0 ? 100 : dist === 1 ? 40 : 25);
      }
    }

    // 5. Typo in compound words (sliding window)
    // e.g. "where" (len 5) matching "ware" inside "hotelware"
    if (queryToken.length >= 4 && target.length > 4) {
      for (let i = 0; i <= target.length - 4; i++) {
        const sub4 = target.slice(i, i + 4);
        const sub5 = target.slice(i, i + 5);
        if (levenshtein(queryToken, sub4) <= 2 || levenshtein(queryToken, sub5) <= 2) {
          best = Math.max(best, 25);
        }
      }
    }
  }

  return best;
}

/* ---- Public API ---- */

export interface SearchField {
  value: string;
  weight: number;
}

/**
 * Calculate a relevance score for an item given a query and searchable fields.
 *
 * @returns A number ≥ 0. Higher = more relevant.
 *          Returns 0 when the query is empty.
 */
export function calculateRelevanceScore(
  query: string,
  fields: SearchField[],
): number {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return 0;

  const tokenizedFields = fields.map((f) => ({
    tokens: tokenize(f.value),
    weight: f.weight,
  }));

  let totalScore = 0;

  for (const qt of queryTokens) {
    let bestForToken = 0;
    for (const field of tokenizedFields) {
      const raw = scoreToken(qt, field.tokens);
      bestForToken = Math.max(bestForToken, raw * field.weight);
    }
    totalScore += bestForToken;
  }

  // Normalise by query token count so multi-word queries aren't over-inflated
  return totalScore / queryTokens.length;
}

/** Minimum score for a result to be considered a match. */
export const SEARCH_THRESHOLD = 18;
