/**
 * Examination Component Utilities
 * Standalone components (HW/CW, Projects, Orals, Assignments) and exam-name helpers.
 */

export const isStandaloneComponentName = (name) => {
  if (!name) return false;
  const lower = String(name).trim().toLowerCase();
  const keywords = [
    'hw', 'cw', 'hw/cw', 'homework', 'classwork', 'h.w.', 'c.w.',
    'project', 'projects', 'oral', 'orals', 'assignment', 'assignments',
    'internal assessment', 'internal', 'activity', 'activities', 'practical', 'practicals',
    'grade assessment', 'graded assessment', 'mass drill', 'drawing', 'art', 'craft', 'pt', 'p.t.',
    'assessment', 'assessments', 'notebook', 'viva', 'continuous assessment'
  ];
  return keywords.some(k => lower === k || lower.startsWith(k + ' ') || lower.endsWith(' ' + k) || lower.includes(`(${k})`));
};

export const isExamWrittenComponent = (name) => {
  if (!name) return false;
  if (isStandaloneComponentName(name)) return false;
  const lower = String(name).trim().toLowerCase();
  return (
    lower.includes('written') ||
    lower.includes('theory') ||
    lower.includes('unit test') ||
    lower.includes('mid term') ||
    lower.includes('terminal') ||
    lower.includes('annual') ||
    lower.includes('final') ||
    lower === 'exam' ||
    lower === 'term exam'
  );
};

export const isStandaloneComponent = (comp) => {
  if (!comp) return true;
  if (comp.assessment_category === 'graded') return true;
  if (isStandaloneComponentName(comp.component_name)) return true;
  if (!comp.exam_name) return true;
  const exam = String(comp.exam_name).trim().toLowerCase();
  if (/^term\s*\d+$/i.test(exam)) return true;
  return false;
};

export const getDisplayExamName = (comp) => {
  if (isStandaloneComponent(comp)) return null;
  const cName = String(comp.component_name || '').trim().toLowerCase();
  const exam = String(comp.exam_name || '').trim();
  if (comp.assessment_category === 'graded' || isStandaloneComponentName(cName)) return null;
  if (['term 1 written', 'term written', 'mid term written', 'written exam', 'theory', 'theory / written'].some(k => cName.includes(k))) {
    if (/unit\s*test/i.test(exam)) return 'Mid Term';
  }
  return exam || null;
};