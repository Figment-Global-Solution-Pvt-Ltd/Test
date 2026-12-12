/*
 * Std 1–4 grading: 91 / 81 / 71 / 61 / 51 / 41 / 33 / 21 % bands.
 * For a 50-mark subject: 46-50 A1, 41-45 A2, 36-40 B1, 31-35 B2, 26-30 C1, 21-25 C2, 17-20 D, 11-16 E1, 0-10 E2.
 */
export const PRIMARY_GRADES = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'D', 'E1', 'E2'];
const PCT_MIN = [91, 81, 71, 61, 51, 41, 33, 21, 0];

export const isPrimaryStdClass = (className) => {
  const s = String(className || '').trim();
  if (!s || /\b(kg|lkg|ukg|nursery|jr|sr)\b/i.test(s)) return false;
  const num = s.match(/(^|[^0-9])([1-9]|1[0-2])(?![0-9])/);
  if (num) return Number(num[2]) >= 1 && Number(num[2]) <= 4;
  return /\b(I|II|III|IV)\b/.test(s.toUpperCase());
};

export const primaryGradeMins = (max) => {
  const m = Number(max) > 0 ? Number(max) : 50;
  return PCT_MIN.map((p) => Math.ceil((p * m) / 100));
};

export const primaryGradeFor = (marks, max) => {
  if (marks === '' || marks === null || marks === undefined) return '';
  const n = Number(marks);
  if (Number.isNaN(n)) return '';
  const mins = primaryGradeMins(max);
  for (let i = 0; i < PRIMARY_GRADES.length; i++) if (n >= mins[i]) return PRIMARY_GRADES[i];
  return 'E2';
};

export const primaryGradeRows = (max) => {
  const m = Number(max) > 0 ? Number(max) : 50;
  const mins = primaryGradeMins(m);
  return PRIMARY_GRADES.map((grade, i) => ({
    grade,
    marks: `${mins[i]} – ${i === 0 ? m : Math.max(mins[i], mins[i - 1] - 1)}`,
  }));
};