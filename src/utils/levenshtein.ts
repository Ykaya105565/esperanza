export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1];
      else dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

export function similarity(a: string, b: string): number {
  const normalize = (s: string) => s.toLowerCase().trim().replace(/[¿?!¡.,;:]/g, '');
  const na = normalize(a);
  const nb = normalize(b);
  if (na === nb) return 1;
  const maxLen = Math.max(na.length, nb.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(na, nb) / maxLen;
}

export function wordDiff(expected: string, actual: string): Array<{
  word: string;
  status: 'correct' | 'wrong' | 'missing' | 'extra';
}> {
  const expWords = expected.toLowerCase().split(/\s+/);
  const actWords = actual.toLowerCase().split(/\s+/);
  const result: Array<{ word: string; status: 'correct' | 'wrong' | 'missing' | 'extra' }> = [];
  const maxLen = Math.max(expWords.length, actWords.length);
  for (let i = 0; i < maxLen; i++) {
    if (i >= expWords.length) {
      result.push({ word: actWords[i], status: 'extra' });
    } else if (i >= actWords.length) {
      result.push({ word: expWords[i], status: 'missing' });
    } else if (expWords[i] === actWords[i]) {
      result.push({ word: expWords[i], status: 'correct' });
    } else {
      result.push({ word: expWords[i], status: 'wrong' });
    }
  }
  return result;
}
