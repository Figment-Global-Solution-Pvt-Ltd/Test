// // src/utils/reportCardPdf.js
// // React Native port of the web report-card PDF (client/src/utils/primaryReportCardPdf.js + the
// // Pre-Primary "Student's Performance Report"). Builds the same 1400x990 sheet as HTML and prints
// // it to an A4-landscape PDF with expo-print.
// import * as Print from 'expo-print';
// import { loadReportAssets } from './reportCardAssets';

// /* ───────── page / sheet geometry (same as web) ───────── */
// const SHEET_W = 1400;
// const SHEET_H = 990;
// const DECOR = 16;
// const INNER_H = SHEET_H - DECOR * 2;
// const PAGE_W = 842; // A4 landscape in points
// const PAGE_H = 595;
// const SCALE = Math.min(PAGE_W / SHEET_W, PAGE_H / SHEET_H);

// const NAVY = '#0F243E';
// const SUB_NAVY = '#1F3864';
// const DARK_RED = '#632523';
// const RED = '#C00000';
// const BROWN = '#974706';
// const TERM_BAR = '#C4D79B';
// const HEAD = '#DDD9C4';
// const TEAL = '#009999';
// const LABEL = '#EBF1DE';
// const PALE_BLUE = '#DAEEF3';
// const F = "font-family:Cambria,Georgia,'Times New Roman',serif;font-weight:700;";

// /* ───────── helpers ───────── */
// const show = (v) => (v === null || v === undefined ? '' : String(v));
// const esc = (v) => show(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// const att = (a) => {
//   if (a && typeof a === 'object') return a.total > 0 ? `${a.present}/${a.total}` : '';
//   return show(a);
// };
// // CSS cannot shrink-to-fit without JS, so estimate the largest font that fits one line
// const fitFont = (text, avail, max, min = 14, k = 0.74) =>
//   Math.max(min, Math.min(max, Math.floor(avail / (Math.max(1, String(text).length) * k))));

// export const isTerm2Name = (n) => /term\s*(2|ii)\b|\bt2\b|second|annual|final/i.test(String(n || ''));
// export const isPrimaryReportData = (rd) => rd?.layout_mode === 'primary_term1' || rd?.layout_mode === 'primary_term2';
// const PRE_RE = /\b(NUR|NURSERY|JR\.?\s*KG|SR\.?\s*KG|JUNIOR\s*KG|SENIOR\s*KG|KG\s*1|KG\s*2|KG-I|KG-II|LKG|UKG|KG\s*I|KG\s*II)\b/i;
// export const isPrePrimaryReportData = (rd) =>
//   !isPrimaryReportData(rd) &&
//   (/(pre|kg|nursery)/i.test(String(rd?.layout_mode || '')) || PRE_RE.test(String(rd?.student?.class_name || '')));

// /** Next standard as a suggestion, e.g. class "1", section "A" -> "STD II - A". */
// export const suggestPrimaryPromotedTo = (className, sectionName) => {
//   const s = String(className || '');
//   const m = s.match(/(^|[^0-9])([1-4])(?![0-9])/);
//   const roman = s.toUpperCase().match(/\b(IV|III|II|I)\b/);
//   const std = m ? Number(m[2]) : roman ? { I: 1, II: 2, III: 3, IV: 4 }[roman[1]] : 0;
//   if (!std) return '';
//   return `STD ${['', 'I', 'II', 'III', 'IV', 'V'][std + 1]}${sectionName ? ` - ${sectionName}` : ''}`;
// };

// const safeName = (s) => String(s || '').trim().replace(/[^\w.-]+/g, '_').replace(/_+/g, '_').replace(/^_+|_+$/g, '');

// /* ───────── document shell + 4-sided decorative border ───────── */
// const wrapDocument = (inner, A) => `<!DOCTYPE html><html><head><meta charset="utf-8"/>
// <style>
//   @page { size: ${PAGE_W}px ${PAGE_H}px; margin: 0; }
//   * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
//   html, body { margin: 0; padding: 0; width: ${PAGE_W}px; height: ${PAGE_H}px; overflow: hidden; background: #fff; }
//   .page { position: relative; width: ${PAGE_W}px; height: ${PAGE_H}px; overflow: hidden; }
//   .sheet { position: absolute; left: 0; top: 0; width: ${SHEET_W}px; height: ${SHEET_H}px; transform: scale(${SCALE}); transform-origin: 0 0; background: #fff; overflow: hidden; }
//   .bd { background-image: url("${A.border.src}"); background-repeat: repeat-x; background-size: auto ${DECOR}px; }
//   table { border-collapse: collapse; }
// </style></head><body><div class="page"><div class="sheet">${inner}</div></div></body></html>`;

// const bordersHtml = () => `
//   <div class="bd" style="position:absolute;left:0;top:0;width:${SHEET_W}px;height:${DECOR}px;"></div>
//   <div class="bd" style="position:absolute;left:0;bottom:0;width:${SHEET_W}px;height:${DECOR}px;transform:rotate(180deg);"></div>
//   <div style="position:absolute;left:0;top:0;width:${DECOR}px;height:${SHEET_H}px;overflow:hidden;">
//     <div class="bd" style="position:absolute;top:50%;left:50%;width:${SHEET_H}px;height:${DECOR}px;transform:translate(-50%,-50%) rotate(90deg);"></div></div>
//   <div style="position:absolute;right:0;top:0;width:${DECOR}px;height:${SHEET_H}px;overflow:hidden;">
//     <div class="bd" style="position:absolute;top:50%;left:50%;width:${SHEET_H}px;height:${DECOR}px;transform:translate(-50%,-50%) rotate(-90deg);"></div></div>`;

// /* ───────── data normalisers ───────── */
// const studentOf = (rd, p, joiner) => {
//   const st = rd.student || {};
//   return {
//     name: p.name || st.name || `${st.first_name || ''} ${st.last_name || ''}`.trim(),
//     roll: show(p.roll_number ?? st.roll_number ?? ''),
//     gr: show(p.gr_no ?? st.admission_number ?? ''),
//     classSec: [st.class_name, st.section_name].filter(Boolean).join(joiner),
//     session: show(st.session_name || p.academic_year || ''),
//   };
// };

// /**
//  * Pre-Primary (Nursery / JR KG / SR KG). The server shape for this layout was not visible while
//  * porting, so several likely keys are tried. If a value stays empty, console.log(reportData)
//  * in useReportCardDownload and add the real key here.
//  */
// const pickPrePrimary = (rd) => {
//   const p = rd.pre_primary_report || rd.pre_primary || rd.prePrimary || rd.kg || rd.nursery || rd.primary || {};
//   const raw = p.subjects || rd.subjects || p.rows || [];
//   const seen = new Map();
//   raw.forEach((s) => {
//     const name = String(s.label || s.subject_name || s.name || '').trim();
//     const row = {
//       name,
//       max: s.max ?? s.max_marks ?? s.out_of ?? s.t1?.out ?? '',
//       grade: s.grade || s.t1?.grade || s.term1_grade || '',
//       grade2: s.t2?.grade || s.term2_grade || '',
//     };
//     const key = name.toLowerCase();
//     const prev = seen.get(key);
//     // the same subject can come twice (stale structure) – keep the row that has a grade
//     if (!prev || (!prev.grade && row.grade)) seen.set(key, row);
//   });
//   const isT2 = Boolean(p.is_term2 || rd.is_term2 || isTerm2Name(rd.term_name || rd.term?.term_name || p.term_name));
//   return {
//     p, isT2, subjects: [...seen.values()],
//     overallGrade: p.overall?.grade || p.total_grade || rd.overall?.grade || '',
//     attendance: att(p.attendance?.t1 ?? p.attendance),
//     attendance2: att(p.attendance?.t2),
//   };
// };

// /* ───────── Pre-Primary grading panel (drawn, so no extra image is needed) ───────── */
// const SCALE_25 = [[23, 25, 'A+'], [20, 22, 'A'], [18, 19, 'B+'], [15, 17, 'B'], [13, 14, 'C+'], [0, 12, 'C']];
// const SCALE_50 = [[45, 50], [40, 44], [35, 39], [30, 34], [25, 29], [0, 24]];
// const prePrimaryGradingPanel = (W) => `
//   <div style="width:${W}px;height:${INNER_H}px;background:linear-gradient(180deg,#e6f3f7 0%,#ffffff 55%,#eef7ee 100%);box-shadow:-7px 0 10px -3px rgba(0,0,0,0.35);padding:28px 18px;display:flex;flex-direction:column;">
//     <div style="${F}margin:0 6px 36px;text-align:center;color:#fff;font-size:22px;letter-spacing:1px;padding:12px 0;border-radius:6px;background:linear-gradient(180deg,#8a8a3a,#5f5f22);box-shadow:0 3px 5px rgba(0,0,0,.35);">GRADING SYSTEM</div>
//     ${SCALE_25.map((r, i) => `
//       <div style="display:flex;gap:6px;margin-bottom:12px;">
//         ${[`${r[0]}-${r[1]}`, r[2], `${SCALE_50[i][0]}-${SCALE_50[i][1]}`].map((t, c) => `
//           <div style="flex:${c === 1 ? 0.8 : 1};height:56px;border:2px solid #cfe8c4;border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;${c === 1 ? F : 'font-family:Georgia,serif;'}font-size:20px;color:#222;">${t}</div>`).join('')}
//       </div>`).join('')}
//     <div style="flex:1;"></div>
//     <div style="text-align:center;font-family:Georgia,serif;font-style:italic;color:#E26B0A;font-size:17px;line-height:1.5;padding-bottom:90px;">
//       <u style="font-weight:700;">Contact</u><br/>Website : www.sfsnagpur.in</div>
//   </div>`;

// /* ───────── shared small builders ───────── */
// const cellTd = (content, o = {}) => `<td ${o.colspan ? `colspan="${o.colspan}"` : ''}
//   style="border:${o.bw || 1}px solid #000;height:${o.h || 34}px;padding:0 8px;text-align:${o.align || 'center'};vertical-align:middle;${F}font-size:${o.size || 15}px;color:${o.color || '#000'};background:${o.bg || '#fff'};white-space:nowrap;overflow:hidden;">${content}</td>`;

// const boxDiv = (content, o = {}) => `<div style="${o.last ? '' : 'border-bottom:1px solid #000;'}${o.grow ? `flex:${o.grow} 1 0;min-height:${o.h || 34}px;` : `height:${o.h || 34}px;flex-shrink:0;`}display:flex;align-items:center;justify-content:center;${F}font-size:${o.size || 14}px;color:${o.color || '#000'};background:${o.bg || '#fff'};text-align:center;">${content}</div>`;

// /* ═════════════ PRE-PRIMARY ═════════════ */
// const prePrimaryHtml = (rd, A) => {
//   const d = pickPrePrimary(rd);
//   const s = studentOf(rd, d.p, ' ');
//   const RIBBON_W = Math.round(INNER_H * A.ribbon.aspect);
//   const PANEL_W = 300;
//   const bodyW = SHEET_W - DECOR * 2 - RIBBON_W - PANEL_W - 52;
//   const line1 = "STUDENT'S PERFORMANCE REPORT";
//   const line2 = `${d.isT2 ? 'SECOND' : 'FIRST'} TERM EXAM (${s.session})`;
//   const f1 = fitFont(line1, bodyW, 40, 18, 0.8);
//   const f2 = fitFont(line2, bodyW, 36, 18, 0.8);
//   const title = `font-family:Georgia,'Times New Roman',serif;font-weight:800;color:#2F5597;text-shadow:1px 2px 2px rgba(0,0,0,.28);white-space:nowrap;text-align:center;`;

//   const rows = [...d.subjects];
//   while (rows.length < 8) rows.push(null);
//   const R_H = 44;
//   const row = (r) => `<tr>
//     ${cellTd(r ? esc(r.name.toUpperCase()) : '', { align: 'left', size: 15, color: SUB_NAVY, h: R_H, bw: 2 })}
//     ${cellTd(r ? esc(r.max) : '', { size: 18, color: SUB_NAVY, h: R_H, bw: 2 })}
//     ${d.isT2 ? cellTd(r ? esc(r.grade) : '', { size: 18, h: R_H, bw: 2 }) + cellTd(r ? esc(r.grade2) : '', { size: 18, h: R_H, bw: 2 })
//              : cellTd(r ? esc(r.grade) : '', { size: 18, h: R_H, bw: 2 })}</tr>`;
//   const table = `<table style="width:100%;table-layout:fixed;border:3px solid #000;">
//     <colgroup>${d.isT2 ? '<col style="width:34%"><col style="width:22%"><col style="width:22%"><col style="width:22%">' : '<col style="width:46%"><col style="width:27%"><col style="width:27%">'}</colgroup>
//     <tr>${cellTd(d.isT2 ? 'TERM - I &amp; II' : 'TERM - I', { colspan: d.isT2 ? 4 : 3, bg: TERM_BAR, size: 19, h: 44, bw: 2 })}</tr>
//     <tr>${cellTd('SUBJECT', { bg: '#F3F1E6', size: 14, h: 38, bw: 2 })}${cellTd('MARKS', { bg: '#F3F1E6', size: 14, h: 38, bw: 2 })}
//         ${d.isT2 ? cellTd('TERM I', { bg: '#F3F1E6', size: 14, h: 38, bw: 2 }) + cellTd('TERM II', { bg: '#F3F1E6', size: 14, h: 38, bw: 2 })
//                  : cellTd('GRADE', { bg: '#F3F1E6', size: 14, h: 38, bw: 2 })}</tr>
//     ${rows.map(row).join('')}</table>`;

//   const op = `
//     ${boxDiv('OVERALL PERFORMANCE', { color: '#fff', bg: TEAL, size: 17, h: 44 })}
//     ${boxDiv('TOTAL&nbsp;&nbsp;GRADES&nbsp;&nbsp;OBTAINED', { color: BROWN, bg: LABEL, size: 12.5, h: 34 })}
//     ${boxDiv(esc(d.overallGrade), { size: 24, h: 40, grow: 0.8 })}
//     ${boxDiv('ATTENDANCE', { color: BROWN, bg: LABEL, size: 13, h: 34 })}
//     ${boxDiv(esc(d.isT2 ? `${d.attendance}${d.attendance2 ? ' | ' + d.attendance2 : ''}` : d.attendance), { size: 22, h: 52, grow: 1.1, color: NAVY })}
//     ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;PARENT', { color: BROWN, bg: LABEL, size: 12.5, h: 34 })}
//     ${boxDiv('', { h: 56, grow: 1.5 })}
//     ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;TEACHER', { color: BROWN, bg: LABEL, size: 12.5, h: 34 })}
//     ${boxDiv('', { h: 56, grow: 1.5 })}
//     ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;HEADMISTRESS', { color: BROWN, bg: LABEL, size: 12.5, h: 34 })}
//     ${boxDiv('', { h: 56, grow: 1.5, last: true })}`;

//   const lab = (t) => `<div style="${F}font-size:16px;color:#984807;white-space:nowrap;">${t}</div>`;
//   const val = (v) => `<div style="${F}font-size:16px;color:#000;white-space:nowrap;overflow:hidden;border:1px solid #d9d9d9;padding:3px 12px;">${esc(v)}</div>`;

//   return `<div style="position:absolute;inset:0;background:#fff;">
//     ${bordersHtml()}
//     <div style="position:absolute;left:${DECOR}px;right:${DECOR}px;top:${DECOR}px;height:${INNER_H}px;display:flex;align-items:stretch;">
//       <div style="width:${RIBBON_W}px;height:${INNER_H}px;flex-shrink:0;"><img src="${A.ribbon.src}" style="width:${RIBBON_W}px;height:${INNER_H}px;display:block;"/></div>
//       <div style="flex:1;min-width:0;padding:24px 22px 30px 26px;display:flex;flex-direction:column;overflow:hidden;">
//         <div style="${title}font-size:${f1}px;line-height:1.2;">${esc(line1)}</div>
//         <div style="${title}font-size:${f2}px;line-height:1.2;">${esc(line2)}</div>
//         <div style="margin-top:22px;display:grid;grid-template-columns:auto 1fr;column-gap:16px;row-gap:3px;align-items:center;">
//           ${lab("STUDENT'S&nbsp;&nbsp;NAME :")}${val(s.name)}${lab('CLASS &amp; SECTION :')}${val(s.classSec)}${lab('ROLL NO :')}${val(s.roll)}${lab('GR. NO :')}${val(s.gr)}
//         </div>
//         <div style="margin-top:30px;display:flex;align-items:stretch;flex:1;min-height:0;">
//           <div style="flex:0 0 52%;min-width:0;align-self:flex-start;">${table}</div>
//           <div style="flex:0 0 5%;"></div>
//           <div style="flex:0 0 43%;min-width:0;border:2px solid #000;display:flex;flex-direction:column;overflow:hidden;">${op}</div>
//         </div>
//       </div>
//       <div style="width:${PANEL_W}px;flex-shrink:0;">${prePrimaryGradingPanel(PANEL_W)}</div>
//     </div></div>`;
// };

// /* ═════════════ STD 1–4 · TERM 1 (port of renderTerm1Pdf) ═════════════ */
// const primaryTerm1Html = (rd, A) => {
//   const p = rd.primary || {};
//   const s = studentOf(rd, p, ' - ');
//   const subjects = p.subjects || [];
//   const mains = subjects.filter((x) => x.main);
//   const others = subjects.filter((x) => !x.main);
//   const RIBBON_W = Math.round(INNER_H * A.ribbon.aspect);
//   const GRADING_W = Math.min(Math.round(INNER_H * A.gradingT1.aspect), Math.round(RIBBON_W * 0.9));
//   const bodyW = SHEET_W - DECOR * 2 - RIBBON_W - (GRADING_W + 18) - 44;
//   const t1 = "STUDENT'S PERFORMANCE REPORT";
//   const t2 = `FIRST TERM EXAM (${s.session})`;
//   const f1 = fitFont(t1, bodyW, 40, 18, 0.8);
//   const f2 = fitFont(t2, bodyW, 36, 18, 0.8);
//   const ROW_H = 34;

//   const row = (r) => `<tr>${cellTd(esc(r.label), { align: 'left', size: 14, color: SUB_NAVY, h: ROW_H })}${cellTd(esc(r.max || ''), { size: 20, color: SUB_NAVY, h: ROW_H })}${cellTd(esc(r.t1?.grade || ''), { size: 18, h: ROW_H })}</tr>`;
//   const table = `<table style="width:100%;table-layout:fixed;border:2px solid #000;">
//     <colgroup><col style="width:40%"><col style="width:27%"><col style="width:33%"></colgroup>
//     <tr>${cellTd('TERM - I', { colspan: 3, bg: TERM_BAR, size: 19, h: 40 })}</tr>
//     <tr>${cellTd('SUBJECT', { bg: HEAD, size: 14 })}${cellTd('MARKS', { bg: HEAD, size: 14 })}${cellTd('GRADE', { bg: HEAD, size: 14 })}</tr>
//     ${mains.map(row).join('')}
//     ${others.length ? `<tr>${cellTd('GRADED&nbsp;&nbsp;SUBJECTS', { colspan: 3, color: DARK_RED, bg: TERM_BAR, size: 16 })}</tr>${others.map(row).join('')}` : ''}</table>`;

//   const op = `
//     ${boxDiv('OVERALL PERFORMANCE', { color: '#fff', bg: TEAL, size: 17, h: 42 })}
//     ${boxDiv('TOTAL&nbsp;&nbsp;GRADES&nbsp;&nbsp;OBTAINED', { color: BROWN, bg: LABEL, size: 13, h: ROW_H })}
//     ${boxDiv(esc(p.overall?.grade || ''), { size: 24, h: 40, grow: 1 })}
//     ${boxDiv('ATTENDANCE', { color: BROWN, bg: LABEL, size: 13, h: ROW_H })}
//     ${boxDiv(esc(att(p.attendance?.t1) || '0'), { size: 26, h: 52, grow: 1.3 })}
//     ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;PARENT', { color: BROWN, bg: LABEL, size: 13, h: ROW_H })}
//     ${boxDiv('', { h: 56, grow: 1.6 })}
//     ${boxDiv('SIGNATURE OF TEACHER', { color: BROWN, bg: LABEL, size: 13, h: ROW_H })}
//     ${boxDiv('', { h: 56, grow: 1.6 })}
//     ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;HEADMISTRESS', { color: BROWN, bg: LABEL, size: 13, h: ROW_H })}
//     ${boxDiv('', { h: 56, grow: 1.6, last: true })}`;

//   const lab = (t) => `<div style="${F}font-size:16px;color:#984807;white-space:nowrap;">${t}</div>`;
//   const val = (v) => `<div style="${F}font-size:18px;color:#000;white-space:nowrap;overflow:hidden;padding-left:20px;">${esc(v)}</div>`;
//   const ttl = `text-align:center;color:#2F5597;font-family:Georgia,serif;font-weight:800;white-space:nowrap;line-height:1.25;`;

//   return `<div style="position:absolute;inset:0;background:#fff;">
//     ${bordersHtml()}
//     <div style="position:absolute;left:${DECOR}px;right:${DECOR}px;top:${DECOR}px;height:${INNER_H}px;display:flex;align-items:stretch;">
//       <div style="width:${RIBBON_W}px;height:${INNER_H}px;flex-shrink:0;"><img src="${A.ribbon.src}" style="width:${RIBBON_W}px;height:${INNER_H}px;display:block;"/></div>
//       <div style="flex:1;min-width:0;padding:22px 20px 30px 24px;display:flex;flex-direction:column;overflow:hidden;">
//         <div style="${ttl}font-size:${f1}px;">${esc(t1)}</div>
//         <div style="${ttl}font-size:${f2}px;">${esc(t2)}</div>
//         <div style="margin-top:28px;display:grid;grid-template-columns:auto 1fr;row-gap:6px;align-items:center;">
//           ${lab("STUDENT'S&nbsp;&nbsp;NAME :")}${val(s.name)}${lab('CLASS &amp; SECTION :')}${val(s.classSec)}${lab('ROLL NO :')}${val(s.roll)}${lab('GR NO :')}${val(s.gr)}
//         </div>
//         <div style="margin-top:34px;flex:1;min-height:0;display:flex;align-items:stretch;width:100%;">
//           <div style="flex:0 0 52%;min-width:0;align-self:flex-start;">${table}</div>
//           <div style="flex:0 0 6%;"></div>
//           <div style="flex:0 0 42%;min-width:0;border:2px solid #000;display:flex;flex-direction:column;overflow:hidden;">${op}</div>
//         </div>
//       </div>
//       <div style="height:${INNER_H}px;flex-shrink:0;padding-left:12px;padding-right:6px;">
//         <div style="height:${INNER_H}px;box-shadow:-7px 0 10px -3px rgba(0,0,0,0.45);">
//           <img src="${A.gradingT1.src}" style="height:${INNER_H}px;width:${GRADING_W}px;display:block;"/></div>
//       </div>
//     </div></div>`;
// };

// /* ═════════════ STD 1–4 · TERM 2 (port of renderTerm2Pdf) ═════════════ */
// const primaryTerm2Html = (rd, A) => {
//   const p = rd.primary || {};
//   const s = studentOf(rd, p, ' - ');
//   const subjects = p.subjects || [];
//   const mains = subjects.filter((x) => x.main);
//   const others = subjects.filter((x) => !x.main);
//   const M = DECOR + 4;
//   const BANNER_TOP = M;
//   const BANNER_H = 64;
//   const PANEL_TOP = BANNER_TOP + BANNER_H + 16;
//   const PANEL_H = SHEET_H - PANEL_TOP - M;
//   const LEFT_COL = 284;
//   const RIGHT_COL = 322;
//   const LEFT_W = Math.min(LEFT_COL - M - 20, Math.round(PANEL_H * A.parentsT2.aspect));
//   const RIGHT_W = Math.min(RIGHT_COL - 8 - DECOR, Math.round(PANEL_H * A.gradingT2.aspect));
//   const RIGHT_H = Math.round(RIGHT_W / A.gradingT2.aspect);
//   const PROMO = { top: 0.755, bottom: 0.868 };
//   const ROW_H = 31;
//   const TROW = 40;
//   const bannerW = SHEET_W - Math.round(LEFT_COL * 0.27) - Math.round(RIGHT_COL * 0.36);
//   const bannerText = `PROGRESS   REPORT  ${s.session}`;
//   const bf = fitFont(bannerText, bannerW - 24, 46, 20, 0.72);

//   const tdT = (c, o = {}) => cellTd(c, { h: TROW, ...o });
//   const row = (r) => `<tr>${tdT(esc(r.label), { align: 'left', size: 15, color: SUB_NAVY })}${tdT(esc(r.max || ''), { size: 21, color: SUB_NAVY })}${tdT(esc(r.t1?.grade || ''), { size: 18 })}${tdT(esc(r.t2?.grade || ''), { size: 18 })}</tr>`;
//   const table = `<table style="width:100%;table-layout:fixed;border:2px solid #000;">
//     <colgroup><col style="width:36%"><col style="width:22%"><col style="width:21%"><col style="width:21%"></colgroup>
//     <tr>${tdT('PERFORMANCE', { colspan: 4, color: RED, bg: PALE_BLUE, size: 18 })}</tr>
//     <tr>${tdT('MAIN&nbsp;&nbsp;SUBJECTS', { colspan: 4, color: RED, bg: HEAD, size: 18 })}</tr>
//     <tr>${tdT('SUBJECT', { size: 15 })}${tdT('MARKS', { size: 15 })}${tdT('TERM 1', { size: 15 })}${tdT('TERM 2', { size: 15 })}</tr>
//     ${mains.map(row).join('')}
//     ${others.length ? `<tr>${tdT('GRADED&nbsp;&nbsp;SUBJECTS', { colspan: 4, color: RED, bg: HEAD, size: 18 })}</tr>${others.map(row).join('')}` : ''}</table>`;

//   const split = (a, b) => `<div style="display:flex;border-bottom:1px solid #000;height:${ROW_H}px;flex-shrink:0;">
//     <div style="flex:0 0 38%;border-right:1px solid #000;display:flex;align-items:center;justify-content:center;${F}font-size:13px;">${a}</div>
//     <div style="flex:1;display:flex;align-items:center;justify-content:center;${F}font-size:16px;">${b}</div></div>`;
//   const remarks = `
//     ${boxDiv('REMARKS', { color: RED, bg: PALE_BLUE, size: 15, h: ROW_H })}
//     ${boxDiv('OVERALL GRADE', { color: RED, bg: LABEL, size: 14, h: ROW_H })}
//     ${boxDiv(esc(p.overall?.grade || ''), { size: 20, h: 34 })}
//     ${boxDiv('PERCENTAGE', { color: RED, bg: LABEL, size: 14, h: ROW_H })}
//     ${boxDiv(esc(p.overall?.percentage ?? ''), { size: 20, h: 34 })}
//     ${boxDiv('ATTENDANCE', { color: RED, bg: LABEL, size: 14, h: ROW_H })}
//     ${split('TERM 1', esc(att(p.attendance?.t1)))}${split('TERM 2', esc(att(p.attendance?.t2)))}
//     ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;TEACHER', { color: RED, bg: LABEL, size: 14, h: ROW_H })}${boxDiv('', { h: 46, grow: 1 })}
//     ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;HEADMISTRESS', { color: RED, bg: LABEL, size: 14, h: ROW_H })}${boxDiv('', { h: 46, grow: 1 })}
//     ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;PARENT', { color: RED, bg: LABEL, size: 14, h: ROW_H })}${boxDiv('', { h: 46, grow: 1, last: true })}`;

//   const lab = (t) => `<div style="${F}font-size:19px;white-space:nowrap;">${t}</div>`;
//   const val = (v, c = '#000') => `<div style="${F}font-size:19px;color:${c};white-space:nowrap;overflow:hidden;padding-left:18px;">${esc(v)}</div>`;
//   const promo = esc(String(p.promoted_to || '').toUpperCase());

//   return `<div style="position:absolute;inset:0;background:#fff;">
//     ${bordersHtml()}
//     <div style="position:absolute;left:${LEFT_COL}px;top:${BANNER_TOP + BANNER_H}px;bottom:${M}px;border-left:2px solid #000;"></div>
//     <div style="position:absolute;left:${SHEET_W - RIGHT_COL}px;top:${BANNER_TOP + BANNER_H}px;bottom:${M}px;border-left:2px solid #000;"></div>
//     <div style="position:absolute;left:${Math.round(LEFT_COL * 0.27)}px;right:${Math.round(RIGHT_COL * 0.36)}px;top:${BANNER_TOP}px;height:${BANNER_H}px;border:2px solid #000;background:#F2F8EE;display:flex;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap;">
//       <div style="${F}font-size:${bf}px;color:${SUB_NAVY};letter-spacing:1px;">PROGRESS&nbsp;&nbsp;&nbsp;REPORT&nbsp;&nbsp;${esc(s.session)}</div></div>
//     <div style="position:absolute;left:${M + 6}px;top:${PANEL_TOP}px;width:${LEFT_W}px;"><img src="${A.parentsT2.src}" style="width:${LEFT_W}px;height:auto;display:block;"/></div>
//     <div style="position:absolute;left:${SHEET_W - RIGHT_COL + 4}px;top:${PANEL_TOP - 6}px;width:${RIGHT_W}px;height:${RIGHT_H}px;">
//       <img src="${A.gradingT2.src}" style="width:${RIGHT_W}px;height:${RIGHT_H}px;display:block;"/>
//       <div style="position:absolute;left:0;width:${RIGHT_W}px;top:${Math.round(RIGHT_H * PROMO.top)}px;height:${Math.round(RIGHT_H * (PROMO.bottom - PROMO.top))}px;display:flex;align-items:center;justify-content:center;${F}font-size:32px;color:#FF0000;text-align:center;">${promo}</div>
//     </div>
//     <div style="position:absolute;left:${LEFT_COL + 22}px;right:${RIGHT_COL + 22}px;top:${BANNER_TOP + BANNER_H + 14}px;bottom:${M + 14}px;display:flex;flex-direction:column;overflow:hidden;">
//       <div style="display:grid;grid-template-columns:auto 1fr;row-gap:2px;align-items:center;margin:4px 0 22px 4px;">
//         ${lab('ROLL&nbsp;&nbsp;NO :')}${val(s.roll)}${lab("STUDENT'S&nbsp;&nbsp;NAME :")}${val(s.name, '#984807')}${lab('CLASS&nbsp;&nbsp;&amp;&nbsp;&nbsp;SECTION :')}${val(s.classSec)}${lab('GR&nbsp;&nbsp;NO :')}${val(s.gr)}
//       </div>
//       <div style="flex:1;min-height:0;display:flex;align-items:stretch;">
//         <div style="flex:0 0 52%;min-width:0;align-self:flex-start;">${table}</div>
//         <div style="flex:0 0 6%;"></div>
//         <div style="flex:0 0 42%;min-width:0;border:2px solid #000;display:flex;flex-direction:column;overflow:hidden;">${remarks}</div>
//       </div>
//       <div style="display:flex;align-items:center;margin-top:16px;flex-shrink:0;">
//         <div style="flex:0 0 52%;display:flex;border:2px solid #000;height:56px;">
//           <div style="flex:0 0 52%;background:${TERM_BAR};display:flex;align-items:center;justify-content:center;${F}font-size:20px;color:${DARK_RED};border-right:1px solid #000;">OVERALL REMARK</div>
//           <div style="flex:1;display:flex;align-items:center;justify-content:center;${F}font-size:20px;">${esc(p.overall?.remark || '')}</div></div>
//         <div style="flex:0 0 6%;"></div>
//         <div style="flex:0 0 42%;text-align:center;font-family:Georgia,serif;font-style:italic;font-size:18px;color:#E26B0A;">Website : www.sfsnagpur.in</div>
//       </div>
//     </div></div>`;
// };

// /* ═════════════ GENERIC FALLBACK (Std 5–12 etc.) ═════════════
//  * The Std 5–12 layouts live in the web file client/src/utils/studentReportCardPdf.js, which was not
//  * part of the files shared, so they are NOT ported yet. This keeps the download working with a clean
//  * framed marks table until those layouts are ported. */
// const genericHtml = (rd) => {
//   const st = rd.student || {};
//   const p = rd.report || rd.data || rd.primary || {};
//   const s = studentOf(rd, p, ' - ');
//   const subs = p.subjects || p.marks || rd.subjects || [];
//   const rows = Array.isArray(subs) ? subs : [];
//   const body = rows.map((r) => `<tr>${cellTd(esc(r.subject_name || r.label || r.name || '-'), { align: 'left', size: 15 })}
//     ${cellTd(esc(r.marks_obtained ?? r.obtained ?? r.total ?? ''), { size: 15 })}${cellTd(esc(r.max_marks ?? r.max ?? ''), { size: 15 })}${cellTd(esc(r.grade || ''), { size: 15 })}</tr>`).join('');
//   return `<div style="position:absolute;inset:0;background:#fff;">
//     ${bordersHtml()}
//     <div style="position:absolute;left:60px;right:60px;top:50px;${F}">
//       <div style="text-align:center;color:#2F5597;font-size:38px;">STUDENT'S PERFORMANCE REPORT</div>
//       <div style="text-align:center;color:#2F5597;font-size:30px;">${esc(rd.term_name || rd.term?.term_name || '')} (${esc(s.session || st.session_name || '')})</div>
//       <div style="margin:26px 0;font-size:20px;line-height:1.7;"><span style="color:#984807;">NAME :</span> ${esc(s.name)} &nbsp;&nbsp; <span style="color:#984807;">CLASS :</span> ${esc(s.classSec)} &nbsp;&nbsp; <span style="color:#984807;">ROLL NO :</span> ${esc(s.roll)}</div>
//       <table style="width:100%;table-layout:fixed;border:2px solid #000;">
//         <tr>${cellTd('SUBJECT', { bg: HEAD })}${cellTd('MARKS', { bg: HEAD })}${cellTd('MAX', { bg: HEAD })}${cellTd('GRADE', { bg: HEAD })}</tr>${body}</table>
//     </div></div>`;
// };

// /* ───────── public API ───────── */
// export const buildReportCardHtml = async (reportData) => {
//   if (isPrimaryReportData(reportData)) {
//     if (reportData.layout_mode === 'primary_term2') {
//       const A = await loadReportAssets(['border', 'parentsT2', 'gradingT2']);
//       return wrapDocument(primaryTerm2Html(reportData, A), A);
//     }
//     const A = await loadReportAssets(['border', 'ribbon', 'gradingT1']);
//     return wrapDocument(primaryTerm1Html(reportData, A), A);
//   }
//   if (isPrePrimaryReportData(reportData)) {
//     const A = await loadReportAssets(['border', 'ribbon']);
//     return wrapDocument(prePrimaryHtml(reportData, A), A);
//   }
//   const A = await loadReportAssets(['border']);
//   return wrapDocument(genericHtml(reportData), A);
// };

// export const reportFileName = (reportData) => {
//   const st = reportData.student || {};
//   const p = reportData.primary || reportData.pre_primary_report || {};
//   const name = safeName(p.name || st.name || `${st.first_name || ''} ${st.last_name || ''}` || 'Student');
//   const roll = p.roll_number || st.roll_number || '0';
//   const t2 = reportData.layout_mode === 'primary_term2' || isTerm2Name(reportData.term_name || reportData.term?.term_name);
//   return `${name}_Roll_${roll}_${t2 ? 'Term2' : 'Term1'}_ReportCard.pdf`;
// };

// /** Renders the PDF into the app cache. Returns { uri, fileName }. */
// export const renderReportCardPdf = async (reportData) => {
//   const html = await buildReportCardHtml(reportData);
//   const { uri } = await Print.printToFileAsync({ html, width: PAGE_W, height: PAGE_H });
//   return { uri, fileName: reportFileName(reportData) };
// };



// src/utils/reportCardPdf.js
// React Native port of the web report-card PDF (client/src/utils/primaryReportCardPdf.js + the
// Pre-Primary "Student's Performance Report"). Builds the same 1400x990 sheet as HTML and prints
// it to an A4-landscape PDF with expo-print.
import * as Print from 'expo-print';
import { Platform } from 'react-native';
import { loadReportAssets } from './reportCardAssets';

/* ───────── page / sheet geometry (same as web) ───────── */
const SHEET_W = 1400;
const SHEET_H = 990;
const DECOR = 16;
const INNER_H = SHEET_H - DECOR * 2;
// expo-print: Android lays the HTML out in CSS px (96dpi) on an A4 page of 842x595 pt -> 1123x794 css px.
// iOS lays it out 1 css px = 1 pt -> 842x595. Using the wrong one shrinks the sheet inside the page.
const IS_ANDROID = Platform.OS === 'android';
const PAGE_W = IS_ANDROID ? 1123 : 842;
const PAGE_H = IS_ANDROID ? 794 : 595;
const PRINT_W = 842; // page size handed to expo-print (points)
const PRINT_H = 595;
const SCALE = Math.min(PAGE_W / SHEET_W, PAGE_H / SHEET_H);

const NAVY = '#0F243E';
const SUB_NAVY = '#1F3864';
const DARK_RED = '#632523';
const RED = '#C00000';
const BROWN = '#974706';
const TERM_BAR = '#C4D79B';
const HEAD = '#DDD9C4';
const TEAL = '#009999';
const LABEL = '#EBF1DE';
const PALE_BLUE = '#DAEEF3';
const F = "font-family:Cambria,Georgia,'Times New Roman',serif;font-weight:700;";


/* The ribbon file in your assets is the HIGH-SCHOOL one ("S.F.S. HIGH SCHOOL & JUNIOR COLLEGE").
 * Like the web (getPrimaryRibbon) we cover its text block with the paper colour and write the
 * primary-school text. If you have the real StudentReport_LeftTemplate_Primary.png in the ribbon slot,
 * set RIBBON_IS_HIGH_SCHOOL = false. */
const RIBBON_IS_HIGH_SCHOOL = true;
const RIBBON_PAPER = '#EBECE4';
const RIBBON_LINES = ['S.F.S.', 'PRE-', 'PRIMARY', '&', 'PRIMARY', 'SCHOOL', 'SADAR,', 'NAGPUR'];
const RIBBON_BOX = { x: 0.215, y: 0.495, w: 0.6, h: 0.465 };
const ribbonHtml = (A, W, H) => {
  const img = `<img src="${A.ribbon.src}" style="width:${W}px;height:${H}px;display:block;"/>`;
  if (!RIBBON_IS_HIGH_SCHOOL) return `<div style="width:${W}px;height:${H}px;flex-shrink:0;">${img}</div>`;
  const bx = RIBBON_BOX.x * W, by = RIBBON_BOX.y * H, bw = RIBBON_BOX.w * W, bh = RIBBON_BOX.h * H;
  const lineH = bh / (RIBBON_LINES.length + 0.4);
  const font = Math.round(Math.min(lineH * 0.82, (bw * 0.96) / 4.9));
  const lines = RIBBON_LINES.map((t, i) =>
    `<div style="position:absolute;left:${bx}px;width:${bw}px;top:${by + lineH * i + lineH * 0.1}px;height:${lineH}px;line-height:${lineH}px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-weight:bold;font-size:${font}px;color:#26368F;">${t.replace(/&/g, '&amp;')}</div>`).join('');
  return `<div style="position:relative;width:${W}px;height:${H}px;flex-shrink:0;overflow:hidden;">${img}
    <div style="position:absolute;left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px;background:${RIBBON_PAPER};"></div>${lines}</div>`;
};

/* ───────── helpers ───────── */
const show = (v) => (v === null || v === undefined ? '' : String(v));
const esc = (v) => show(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const att = (a) => {
  if (a && typeof a === 'object') {
    if (a.ratio) return show(a.ratio);
    if (a.total_days > 0) return `${a.present_days ?? 0}/${a.total_days}`;
    return a.total > 0 ? `${a.present}/${a.total}` : '';
  }
  return show(a);
};
// CSS cannot shrink-to-fit without JS, so estimate the largest font that fits one line
const fitFont = (text, avail, max, min = 14, k = 0.74) =>
  Math.max(min, Math.min(max, Math.floor(avail / (Math.max(1, String(text).length) * k))));

export const isTerm2Name = (n) => /term\s*(2|ii)\b|\bt2\b|second|annual|final/i.test(String(n || ''));
export const isPrimaryReportData = (rd) => rd?.layout_mode === 'primary_term1' || rd?.layout_mode === 'primary_term2';
const PRE_RE = /\b(NUR|NURSERY|JR\.?\s*KG|SR\.?\s*KG|JUNIOR\s*KG|SENIOR\s*KG|KG\s*1|KG\s*2|KG-I|KG-II|LKG|UKG|KG\s*I|KG\s*II)\b/i;
export const isPrePrimaryReportData = (rd) =>
  !isPrimaryReportData(rd) &&
  (Boolean(rd?.kg_report || rd?.nursery_report) ||
    /(pre|kg|nursery)/i.test(String(rd?.layout_mode || '')) || PRE_RE.test(String(rd?.student?.class_name || '')));

/** Older server shape for Std 1–4 (std1to4_report) -> the layout_mode/primary shape used by the web PDF. */
export const normalizeReportData = (rd) => {
  if (!rd || rd.layout_mode || !rd.std1to4_report) return rd;
  const r = rd.std1to4_report;
  const isT2 = Boolean(r.is_term2 ?? rd.is_term2);
  const row = (s, main) => ({
    subject_id: s.subject_id, label: s.subject_name, main, max: s.max_marks,
    t1: { grade: s.t1_grade ?? s.grade ?? '' }, t2: { grade: s.t2_grade ?? '' },
  });
  return {
    ...rd,
    layout_mode: isT2 ? 'primary_term2' : 'primary_term1',
    primary: {
      name: `${rd.student?.first_name || ''} ${rd.student?.last_name || ''}`.trim().toUpperCase(),
      roll_number: rd.student?.roll_number, gr_no: r.gr_no || rd.student?.gr_no,
      student_id: rd.student?.student_id, promoted_to: r.promoted_to || '',
      subjects: [...(r.main_subjects || []).map((x) => row(x, true)), ...(r.graded_subjects || []).map((x) => row(x, false))],
      overall: { grade: r.overall_grade || '', percentage: r.percentage ?? '', remark: r.remark || '' },
      attendance: { t1: r.attendance?.ratio || '', t2: r.attendance?.ratio_t2 || '' },
    },
  };
};

/** Next standard as a suggestion, e.g. class "1", section "A" -> "STD II - A". */
export const suggestPrimaryPromotedTo = (className, sectionName) => {
  const s = String(className || '');
  const m = s.match(/(^|[^0-9])([1-4])(?![0-9])/);
  const roman = s.toUpperCase().match(/\b(IV|III|II|I)\b/);
  const std = m ? Number(m[2]) : roman ? { I: 1, II: 2, III: 3, IV: 4 }[roman[1]] : 0;
  if (!std) return '';
  return `STD ${['', 'I', 'II', 'III', 'IV', 'V'][std + 1]}${sectionName ? ` - ${sectionName}` : ''}`;
};

const safeName = (s) => String(s || '').trim().replace(/[^\w.-]+/g, '_').replace(/_+/g, '_').replace(/^_+|_+$/g, '');

/* ───────── document shell + 4-sided decorative border ───────── */
const wrapDocument = (inner, A) => `<!DOCTYPE html><html><head><meta charset="utf-8"/>
<style>
  @page { size: ${PAGE_W}px ${PAGE_H}px; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; width: ${PAGE_W}px; height: ${PAGE_H}px; overflow: hidden; background: #fff; }
  .page { position: relative; width: ${PAGE_W}px; height: ${PAGE_H}px; overflow: hidden; }
  .sheet { position: absolute; left: 0; top: 0; width: ${SHEET_W}px; height: ${SHEET_H}px; transform: scale(${SCALE}); transform-origin: 0 0; background: #fff; overflow: hidden; }
  .bd { background-image: url("${A.border.src}"); background-repeat: repeat-x; background-size: auto ${DECOR}px; }
  table { border-collapse: collapse; }
</style></head><body><div class="page"><div class="sheet">${inner}</div></div></body></html>`;

const bordersHtml = () => `
  <div class="bd" style="position:absolute;left:0;top:0;width:${SHEET_W}px;height:${DECOR}px;"></div>
  <div class="bd" style="position:absolute;left:0;bottom:0;width:${SHEET_W}px;height:${DECOR}px;transform:rotate(180deg);"></div>
  <div style="position:absolute;left:0;top:0;width:${DECOR}px;height:${SHEET_H}px;overflow:hidden;">
    <div class="bd" style="position:absolute;top:50%;left:50%;width:${SHEET_H}px;height:${DECOR}px;transform:translate(-50%,-50%) rotate(90deg);"></div></div>
  <div style="position:absolute;right:0;top:0;width:${DECOR}px;height:${SHEET_H}px;overflow:hidden;">
    <div class="bd" style="position:absolute;top:50%;left:50%;width:${SHEET_H}px;height:${DECOR}px;transform:translate(-50%,-50%) rotate(-90deg);"></div></div>`;

/* ───────── data normalisers ───────── */
const studentOf = (rd, p, joiner) => {
  const st = rd.student || {};
  return {
    name: p.name || st.name || `${st.first_name || ''} ${st.last_name || ''}`.trim(),
    roll: show(p.roll_number ?? st.roll_number ?? ''),
    gr: show(p.gr_no ?? st.admission_number ?? ''),
    classSec: [st.class_name, st.section_name].filter(Boolean).join(joiner),
    session: show(st.session_name || p.academic_year || ''),
  };
};

/** Pre-Primary data: reportData.kg_report (JR/SR KG) or reportData.nursery_report. */
const pickPrePrimary = (rd) => {
  const p = rd.kg_report || rd.nursery_report || {};
  const subjects = (p.subjects || []).map((s) => ({
    name: String(s.subject_name || s.label || s.name || '').trim(),
    max: s.max_marks ?? s.max ?? '',
    grade: s.t1_grade || s.grade || '',
    grade2: s.t2_grade || s.grade_t2 || '',
  }));
  const isT2 = Boolean(p.is_term2 ?? rd.is_term2);
  return {
    p, isT2, subjects,
    overallGrade: p.overall_grade || '',
    attendance: att(p.attendance),
    attendance2: att(p.attendance2 || p.attendance_t2),
  };
};

/* ───────── Pre-Primary grading panel (drawn, so no extra image is needed) ───────── */
const SCALE_25 = [[23, 25, 'A+'], [20, 22, 'A'], [18, 19, 'B+'], [15, 17, 'B'], [13, 14, 'C+'], [0, 12, 'C']];
const SCALE_50 = [[45, 50], [40, 44], [35, 39], [30, 34], [25, 29], [0, 24]];
const prePrimaryGradingPanel = (W) => `
  <div style="width:${W}px;height:${INNER_H}px;background:linear-gradient(180deg,#e6f3f7 0%,#ffffff 55%,#eef7ee 100%);box-shadow:-7px 0 10px -3px rgba(0,0,0,0.35);padding:28px 18px;display:flex;flex-direction:column;">
    <div style="${F}margin:0 6px 36px;text-align:center;color:#fff;font-size:22px;letter-spacing:1px;padding:12px 0;border-radius:6px;background:linear-gradient(180deg,#8a8a3a,#5f5f22);box-shadow:0 3px 5px rgba(0,0,0,.35);">GRADING SYSTEM</div>
    ${SCALE_25.map((r, i) => `
      <div style="display:flex;gap:6px;margin-bottom:12px;">
        ${[`${r[0]}-${r[1]}`, r[2], `${SCALE_50[i][0]}-${SCALE_50[i][1]}`].map((t, c) => `
          <div style="flex:${c === 1 ? 0.8 : 1};height:56px;border:2px solid #cfe8c4;border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;${c === 1 ? F : 'font-family:Georgia,serif;'}font-size:20px;color:#222;">${t}</div>`).join('')}
      </div>`).join('')}
    <div style="flex:1;"></div>
    <div style="text-align:center;font-family:Georgia,serif;font-style:italic;color:#E26B0A;font-size:17px;line-height:1.5;padding-bottom:90px;">
      <u style="font-weight:700;">Contact</u><br/>Website : www.sfsnagpur.in</div>
  </div>`;

/* ───────── shared small builders ───────── */
const cellTd = (content, o = {}) => `<td ${o.colspan ? `colspan="${o.colspan}"` : ''}
  style="border:${o.bw || 1}px solid #000;height:${o.h || 34}px;padding:0 8px;text-align:${o.align || 'center'};vertical-align:middle;${F}font-size:${o.size || 15}px;color:${o.color || '#000'};background:${o.bg || '#fff'};white-space:nowrap;overflow:hidden;">${content}</td>`;

const boxDiv = (content, o = {}) => `<div style="${o.last ? '' : 'border-bottom:1px solid #000;'}${o.grow ? `flex:${o.grow} 1 0;min-height:${o.h || 34}px;` : `height:${o.h || 34}px;flex-shrink:0;`}display:flex;align-items:center;justify-content:center;${F}font-size:${o.size || 14}px;color:${o.color || '#000'};background:${o.bg || '#fff'};text-align:center;">${content}</div>`;

/* ═════════════ PRE-PRIMARY ═════════════ */
const prePrimaryHtml = (rd, A) => {
  const d = pickPrePrimary(rd);
  const s = studentOf(rd, d.p, ' ');
  const RIBBON_W = Math.round(INNER_H * A.ribbon.aspect);
  const PANEL_W = 300;
  const bodyW = SHEET_W - DECOR * 2 - RIBBON_W - PANEL_W - 52;
  const line1 = "STUDENT'S PERFORMANCE REPORT";
  const line2 = `${d.isT2 ? 'SECOND' : 'FIRST'} TERM EXAM (${s.session})`;
  const f1 = fitFont(line1, bodyW, 40, 18, 0.8);
  const f2 = fitFont(line2, bodyW, 36, 18, 0.8);
  const title = `font-family:Georgia,'Times New Roman',serif;font-weight:800;color:#2F5597;text-shadow:1px 2px 2px rgba(0,0,0,.28);white-space:nowrap;text-align:center;`;

  const rows = [...d.subjects];
  while (rows.length < 8) rows.push(null);
  const R_H = 44;
  const row = (r) => `<tr>
    ${cellTd(r ? esc(r.name.toUpperCase()) : '', { align: 'left', size: 15, color: SUB_NAVY, h: R_H, bw: 2 })}
    ${cellTd(r ? esc(r.max) : '', { size: 18, color: SUB_NAVY, h: R_H, bw: 2 })}
    ${d.isT2 ? cellTd(r ? esc(r.grade) : '', { size: 18, h: R_H, bw: 2 }) + cellTd(r ? esc(r.grade2) : '', { size: 18, h: R_H, bw: 2 })
             : cellTd(r ? esc(r.grade) : '', { size: 18, h: R_H, bw: 2 })}</tr>`;
  const table = `<table style="width:100%;table-layout:fixed;border:3px solid #000;">
    <colgroup>${d.isT2 ? '<col style="width:34%"><col style="width:22%"><col style="width:22%"><col style="width:22%">' : '<col style="width:46%"><col style="width:27%"><col style="width:27%">'}</colgroup>
    <tr>${cellTd(d.isT2 ? 'TERM - I &amp; II' : 'TERM - I', { colspan: d.isT2 ? 4 : 3, bg: TERM_BAR, size: 19, h: 44, bw: 2 })}</tr>
    <tr>${cellTd('SUBJECT', { bg: '#F3F1E6', size: 14, h: 38, bw: 2 })}${cellTd('MARKS', { bg: '#F3F1E6', size: 14, h: 38, bw: 2 })}
        ${d.isT2 ? cellTd('TERM I', { bg: '#F3F1E6', size: 14, h: 38, bw: 2 }) + cellTd('TERM II', { bg: '#F3F1E6', size: 14, h: 38, bw: 2 })
                 : cellTd('GRADE', { bg: '#F3F1E6', size: 14, h: 38, bw: 2 })}</tr>
    ${rows.map(row).join('')}</table>`;

  const op = `
    ${boxDiv('OVERALL PERFORMANCE', { color: '#fff', bg: TEAL, size: 17, h: 44 })}
    ${boxDiv('TOTAL&nbsp;&nbsp;GRADES&nbsp;&nbsp;OBTAINED', { color: BROWN, bg: LABEL, size: 12.5, h: 34 })}
    ${boxDiv(esc(d.overallGrade), { size: 24, h: 40, grow: 0.8 })}
    ${boxDiv('ATTENDANCE', { color: BROWN, bg: LABEL, size: 13, h: 34 })}
    ${boxDiv(esc(d.isT2 ? `${d.attendance}${d.attendance2 ? ' | ' + d.attendance2 : ''}` : d.attendance), { size: 22, h: 52, grow: 1.1, color: NAVY })}
    ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;PARENT', { color: BROWN, bg: LABEL, size: 12.5, h: 34 })}
    ${boxDiv('', { h: 56, grow: 1.5 })}
    ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;TEACHER', { color: BROWN, bg: LABEL, size: 12.5, h: 34 })}
    ${boxDiv('', { h: 56, grow: 1.5 })}
    ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;HEADMISTRESS', { color: BROWN, bg: LABEL, size: 12.5, h: 34 })}
    ${boxDiv('', { h: 56, grow: 1.5, last: true })}`;

  const lab = (t) => `<div style="${F}font-size:16px;color:#984807;white-space:nowrap;">${t}</div>`;
  const val = (v) => `<div style="${F}font-size:16px;color:#000;white-space:nowrap;overflow:hidden;border:1px solid #d9d9d9;padding:3px 12px;">${esc(v)}</div>`;

  return `<div style="position:absolute;inset:0;background:#fff;">
    ${bordersHtml()}
    <div style="position:absolute;left:${DECOR}px;right:${DECOR}px;top:${DECOR}px;height:${INNER_H}px;display:flex;align-items:stretch;">
      ${ribbonHtml(A, RIBBON_W, INNER_H)}
      <div style="flex:1;min-width:0;padding:24px 22px 30px 26px;display:flex;flex-direction:column;overflow:hidden;">
        <div style="${title}font-size:${f1}px;line-height:1.2;">${esc(line1)}</div>
        <div style="${title}font-size:${f2}px;line-height:1.2;">${esc(line2)}</div>
        <div style="margin-top:22px;display:grid;grid-template-columns:auto 1fr;column-gap:16px;row-gap:3px;align-items:center;">
          ${lab("STUDENT'S&nbsp;&nbsp;NAME :")}${val(s.name)}${lab('CLASS &amp; SECTION :')}${val(s.classSec)}${lab('ROLL NO :')}${val(s.roll)}${lab('GR. NO :')}${val(s.gr)}
        </div>
        <div style="margin-top:30px;display:flex;align-items:stretch;flex:1;min-height:0;">
          <div style="flex:0 0 52%;min-width:0;align-self:flex-start;">${table}</div>
          <div style="flex:0 0 5%;"></div>
          <div style="flex:0 0 43%;min-width:0;border:2px solid #000;display:flex;flex-direction:column;overflow:hidden;">${op}</div>
        </div>
      </div>
      <div style="width:${PANEL_W}px;flex-shrink:0;">${prePrimaryGradingPanel(PANEL_W)}</div>
    </div></div>`;
};

/* ═════════════ STD 1–4 · TERM 1 (port of renderTerm1Pdf) ═════════════ */
const primaryTerm1Html = (rd, A) => {
  const p = rd.primary || {};
  const s = studentOf(rd, p, ' - ');
  const subjects = p.subjects || [];
  const mains = subjects.filter((x) => x.main);
  const others = subjects.filter((x) => !x.main);
  const RIBBON_W = Math.round(INNER_H * A.ribbon.aspect);
  const GRADING_W = Math.min(Math.round(INNER_H * A.gradingT1.aspect), Math.round(RIBBON_W * 0.9));
  const bodyW = SHEET_W - DECOR * 2 - RIBBON_W - (GRADING_W + 18) - 44;
  const t1 = "STUDENT'S PERFORMANCE REPORT";
  const t2 = `FIRST TERM EXAM (${s.session})`;
  const f1 = fitFont(t1, bodyW, 40, 18, 0.8);
  const f2 = fitFont(t2, bodyW, 36, 18, 0.8);
  const ROW_H = 34;

  const row = (r) => `<tr>${cellTd(esc(r.label), { align: 'left', size: 14, color: SUB_NAVY, h: ROW_H })}${cellTd(esc(r.max || ''), { size: 20, color: SUB_NAVY, h: ROW_H })}${cellTd(esc(r.t1?.grade || ''), { size: 18, h: ROW_H })}</tr>`;
  const table = `<table style="width:100%;table-layout:fixed;border:2px solid #000;">
    <colgroup><col style="width:40%"><col style="width:27%"><col style="width:33%"></colgroup>
    <tr>${cellTd('TERM - I', { colspan: 3, bg: TERM_BAR, size: 19, h: 40 })}</tr>
    <tr>${cellTd('SUBJECT', { bg: HEAD, size: 14 })}${cellTd('MARKS', { bg: HEAD, size: 14 })}${cellTd('GRADE', { bg: HEAD, size: 14 })}</tr>
    ${mains.map(row).join('')}
    ${others.length ? `<tr>${cellTd('GRADED&nbsp;&nbsp;SUBJECTS', { colspan: 3, color: DARK_RED, bg: TERM_BAR, size: 16 })}</tr>${others.map(row).join('')}` : ''}</table>`;

  const op = `
    ${boxDiv('OVERALL PERFORMANCE', { color: '#fff', bg: TEAL, size: 17, h: 42 })}
    ${boxDiv('TOTAL&nbsp;&nbsp;GRADES&nbsp;&nbsp;OBTAINED', { color: BROWN, bg: LABEL, size: 13, h: ROW_H })}
    ${boxDiv(esc(p.overall?.grade || ''), { size: 24, h: 40, grow: 1 })}
    ${boxDiv('ATTENDANCE', { color: BROWN, bg: LABEL, size: 13, h: ROW_H })}
    ${boxDiv(esc(att(p.attendance?.t1) || '0'), { size: 26, h: 52, grow: 1.3 })}
    ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;PARENT', { color: BROWN, bg: LABEL, size: 13, h: ROW_H })}
    ${boxDiv('', { h: 56, grow: 1.6 })}
    ${boxDiv('SIGNATURE OF TEACHER', { color: BROWN, bg: LABEL, size: 13, h: ROW_H })}
    ${boxDiv('', { h: 56, grow: 1.6 })}
    ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;HEADMISTRESS', { color: BROWN, bg: LABEL, size: 13, h: ROW_H })}
    ${boxDiv('', { h: 56, grow: 1.6, last: true })}`;

  const lab = (t) => `<div style="${F}font-size:16px;color:#984807;white-space:nowrap;">${t}</div>`;
  const val = (v) => `<div style="${F}font-size:18px;color:#000;white-space:nowrap;overflow:hidden;padding-left:20px;">${esc(v)}</div>`;
  const ttl = `text-align:center;color:#2F5597;font-family:Georgia,serif;font-weight:800;white-space:nowrap;line-height:1.25;`;

  return `<div style="position:absolute;inset:0;background:#fff;">
    ${bordersHtml()}
    <div style="position:absolute;left:${DECOR}px;right:${DECOR}px;top:${DECOR}px;height:${INNER_H}px;display:flex;align-items:stretch;">
      ${ribbonHtml(A, RIBBON_W, INNER_H)}
      <div style="flex:1;min-width:0;padding:22px 20px 30px 24px;display:flex;flex-direction:column;overflow:hidden;">
        <div style="${ttl}font-size:${f1}px;">${esc(t1)}</div>
        <div style="${ttl}font-size:${f2}px;">${esc(t2)}</div>
        <div style="margin-top:28px;display:grid;grid-template-columns:auto 1fr;row-gap:6px;align-items:center;">
          ${lab("STUDENT'S&nbsp;&nbsp;NAME :")}${val(s.name)}${lab('CLASS &amp; SECTION :')}${val(s.classSec)}${lab('ROLL NO :')}${val(s.roll)}${lab('GR NO :')}${val(s.gr)}
        </div>
        <div style="margin-top:34px;flex:1;min-height:0;display:flex;align-items:stretch;width:100%;">
          <div style="flex:0 0 52%;min-width:0;align-self:flex-start;">${table}</div>
          <div style="flex:0 0 6%;"></div>
          <div style="flex:0 0 42%;min-width:0;border:2px solid #000;display:flex;flex-direction:column;overflow:hidden;">${op}</div>
        </div>
      </div>
      <div style="height:${INNER_H}px;flex-shrink:0;padding-left:12px;padding-right:6px;">
        <div style="height:${INNER_H}px;box-shadow:-7px 0 10px -3px rgba(0,0,0,0.45);">
          <img src="${A.gradingT1.src}" style="height:${INNER_H}px;width:${GRADING_W}px;display:block;"/></div>
      </div>
    </div></div>`;
};

/* ═════════════ STD 1–4 · TERM 2 (port of renderTerm2Pdf) ═════════════ */
const primaryTerm2Html = (rd, A) => {
  const p = rd.primary || {};
  const s = studentOf(rd, p, ' - ');
  const subjects = p.subjects || [];
  const mains = subjects.filter((x) => x.main);
  const others = subjects.filter((x) => !x.main);
  const M = DECOR + 4;
  const BANNER_TOP = M;
  const BANNER_H = 64;
  const PANEL_TOP = BANNER_TOP + BANNER_H + 16;
  const PANEL_H = SHEET_H - PANEL_TOP - M;
  const LEFT_COL = 284;
  const RIGHT_COL = 322;
  const LEFT_W = Math.min(LEFT_COL - M - 20, Math.round(PANEL_H * A.parentsT2.aspect));
  const RIGHT_W = Math.min(RIGHT_COL - 8 - DECOR, Math.round(PANEL_H * A.gradingT2.aspect));
  const RIGHT_H = Math.round(RIGHT_W / A.gradingT2.aspect);
  const PROMO = { top: 0.755, bottom: 0.868 };
  const ROW_H = 31;
  const TROW = 40;
  const bannerW = SHEET_W - Math.round(LEFT_COL * 0.27) - Math.round(RIGHT_COL * 0.36);
  const bannerText = `PROGRESS   REPORT  ${s.session}`;
  const bf = fitFont(bannerText, bannerW - 24, 46, 20, 0.72);

  const tdT = (c, o = {}) => cellTd(c, { h: TROW, ...o });
  const row = (r) => `<tr>${tdT(esc(r.label), { align: 'left', size: 15, color: SUB_NAVY })}${tdT(esc(r.max || ''), { size: 21, color: SUB_NAVY })}${tdT(esc(r.t1?.grade || ''), { size: 18 })}${tdT(esc(r.t2?.grade || ''), { size: 18 })}</tr>`;
  const table = `<table style="width:100%;table-layout:fixed;border:2px solid #000;">
    <colgroup><col style="width:36%"><col style="width:22%"><col style="width:21%"><col style="width:21%"></colgroup>
    <tr>${tdT('PERFORMANCE', { colspan: 4, color: RED, bg: PALE_BLUE, size: 18 })}</tr>
    <tr>${tdT('MAIN&nbsp;&nbsp;SUBJECTS', { colspan: 4, color: RED, bg: HEAD, size: 18 })}</tr>
    <tr>${tdT('SUBJECT', { size: 15 })}${tdT('MARKS', { size: 15 })}${tdT('TERM 1', { size: 15 })}${tdT('TERM 2', { size: 15 })}</tr>
    ${mains.map(row).join('')}
    ${others.length ? `<tr>${tdT('GRADED&nbsp;&nbsp;SUBJECTS', { colspan: 4, color: RED, bg: HEAD, size: 18 })}</tr>${others.map(row).join('')}` : ''}</table>`;

  const split = (a, b) => `<div style="display:flex;border-bottom:1px solid #000;height:${ROW_H}px;flex-shrink:0;">
    <div style="flex:0 0 38%;border-right:1px solid #000;display:flex;align-items:center;justify-content:center;${F}font-size:13px;">${a}</div>
    <div style="flex:1;display:flex;align-items:center;justify-content:center;${F}font-size:16px;">${b}</div></div>`;
  const remarks = `
    ${boxDiv('REMARKS', { color: RED, bg: PALE_BLUE, size: 15, h: ROW_H })}
    ${boxDiv('OVERALL GRADE', { color: RED, bg: LABEL, size: 14, h: ROW_H })}
    ${boxDiv(esc(p.overall?.grade || ''), { size: 20, h: 34 })}
    ${boxDiv('PERCENTAGE', { color: RED, bg: LABEL, size: 14, h: ROW_H })}
    ${boxDiv(esc(p.overall?.percentage ?? ''), { size: 20, h: 34 })}
    ${boxDiv('ATTENDANCE', { color: RED, bg: LABEL, size: 14, h: ROW_H })}
    ${split('TERM 1', esc(att(p.attendance?.t1)))}${split('TERM 2', esc(att(p.attendance?.t2)))}
    ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;TEACHER', { color: RED, bg: LABEL, size: 14, h: ROW_H })}${boxDiv('', { h: 46, grow: 1 })}
    ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;HEADMISTRESS', { color: RED, bg: LABEL, size: 14, h: ROW_H })}${boxDiv('', { h: 46, grow: 1 })}
    ${boxDiv('SIGNATURE&nbsp;&nbsp;OF&nbsp;&nbsp;PARENT', { color: RED, bg: LABEL, size: 14, h: ROW_H })}${boxDiv('', { h: 46, grow: 1, last: true })}`;

  const lab = (t) => `<div style="${F}font-size:19px;white-space:nowrap;">${t}</div>`;
  const val = (v, c = '#000') => `<div style="${F}font-size:19px;color:${c};white-space:nowrap;overflow:hidden;padding-left:18px;">${esc(v)}</div>`;
  const promo = esc(String(p.promoted_to || '').toUpperCase());

  return `<div style="position:absolute;inset:0;background:#fff;">
    ${bordersHtml()}
    <div style="position:absolute;left:${LEFT_COL}px;top:${BANNER_TOP + BANNER_H}px;bottom:${M}px;border-left:2px solid #000;"></div>
    <div style="position:absolute;left:${SHEET_W - RIGHT_COL}px;top:${BANNER_TOP + BANNER_H}px;bottom:${M}px;border-left:2px solid #000;"></div>
    <div style="position:absolute;left:${Math.round(LEFT_COL * 0.27)}px;right:${Math.round(RIGHT_COL * 0.36)}px;top:${BANNER_TOP}px;height:${BANNER_H}px;border:2px solid #000;background:#F2F8EE;display:flex;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap;">
      <div style="${F}font-size:${bf}px;color:${SUB_NAVY};letter-spacing:1px;">PROGRESS&nbsp;&nbsp;&nbsp;REPORT&nbsp;&nbsp;${esc(s.session)}</div></div>
    <div style="position:absolute;left:${M + 6}px;top:${PANEL_TOP}px;width:${LEFT_W}px;"><img src="${A.parentsT2.src}" style="width:${LEFT_W}px;height:auto;display:block;"/></div>
    <div style="position:absolute;left:${SHEET_W - RIGHT_COL + 4}px;top:${PANEL_TOP - 6}px;width:${RIGHT_W}px;height:${RIGHT_H}px;">
      <img src="${A.gradingT2.src}" style="width:${RIGHT_W}px;height:${RIGHT_H}px;display:block;"/>
      <div style="position:absolute;left:0;width:${RIGHT_W}px;top:${Math.round(RIGHT_H * PROMO.top)}px;height:${Math.round(RIGHT_H * (PROMO.bottom - PROMO.top))}px;display:flex;align-items:center;justify-content:center;${F}font-size:32px;color:#FF0000;text-align:center;">${promo}</div>
    </div>
    <div style="position:absolute;left:${LEFT_COL + 22}px;right:${RIGHT_COL + 22}px;top:${BANNER_TOP + BANNER_H + 14}px;bottom:${M + 14}px;display:flex;flex-direction:column;overflow:hidden;">
      <div style="display:grid;grid-template-columns:auto 1fr;row-gap:2px;align-items:center;margin:4px 0 22px 4px;">
        ${lab('ROLL&nbsp;&nbsp;NO :')}${val(s.roll)}${lab("STUDENT'S&nbsp;&nbsp;NAME :")}${val(s.name, '#984807')}${lab('CLASS&nbsp;&nbsp;&amp;&nbsp;&nbsp;SECTION :')}${val(s.classSec)}${lab('GR&nbsp;&nbsp;NO :')}${val(s.gr)}
      </div>
      <div style="flex:1;min-height:0;display:flex;align-items:stretch;">
        <div style="flex:0 0 52%;min-width:0;align-self:flex-start;">${table}</div>
        <div style="flex:0 0 6%;"></div>
        <div style="flex:0 0 42%;min-width:0;border:2px solid #000;display:flex;flex-direction:column;overflow:hidden;">${remarks}</div>
      </div>
      <div style="display:flex;align-items:center;margin-top:16px;flex-shrink:0;">
        <div style="flex:0 0 52%;display:flex;border:2px solid #000;height:56px;">
          <div style="flex:0 0 52%;background:${TERM_BAR};display:flex;align-items:center;justify-content:center;${F}font-size:20px;color:${DARK_RED};border-right:1px solid #000;">OVERALL REMARK</div>
          <div style="flex:1;display:flex;align-items:center;justify-content:center;${F}font-size:20px;">${esc(p.overall?.remark || '')}</div></div>
        <div style="flex:0 0 6%;"></div>
        <div style="flex:0 0 42%;text-align:center;font-family:Georgia,serif;font-style:italic;font-size:18px;color:#E26B0A;">Website : www.sfsnagpur.in</div>
      </div>
    </div></div>`;
};

/* ═════════════ GENERIC FALLBACK (Std 5–12 etc.) ═════════════
 * The Std 5–12 layouts live in the web file client/src/utils/studentReportCardPdf.js, which was not
 * part of the files shared, so they are NOT ported yet. This keeps the download working with a clean
 * framed marks table until those layouts are ported. */
const genericHtml = (rd) => {
  const st = rd.student || {};
  const p = rd.report || rd.data || rd.primary || {};
  const s = studentOf(rd, p, ' - ');
  const subs = p.subjects || p.marks || rd.subjects || [];
  const rows = Array.isArray(subs) ? subs : [];
  const body = rows.map((r) => `<tr>${cellTd(esc(r.subject_name || r.label || r.name || '-'), { align: 'left', size: 15 })}
    ${cellTd(esc(r.marks_obtained ?? r.obtained ?? r.total ?? ''), { size: 15 })}${cellTd(esc(r.max_marks ?? r.max ?? ''), { size: 15 })}${cellTd(esc(r.grade || ''), { size: 15 })}</tr>`).join('');
  return `<div style="position:absolute;inset:0;background:#fff;">
    ${bordersHtml()}
    <div style="position:absolute;left:60px;right:60px;top:50px;${F}">
      <div style="text-align:center;color:#2F5597;font-size:38px;">STUDENT'S PERFORMANCE REPORT</div>
      <div style="text-align:center;color:#2F5597;font-size:30px;">${esc(rd.term_name || rd.term?.term_name || '')} (${esc(s.session || st.session_name || '')})</div>
      <div style="margin:26px 0;font-size:20px;line-height:1.7;"><span style="color:#984807;">NAME :</span> ${esc(s.name)} &nbsp;&nbsp; <span style="color:#984807;">CLASS :</span> ${esc(s.classSec)} &nbsp;&nbsp; <span style="color:#984807;">ROLL NO :</span> ${esc(s.roll)}</div>
      <table style="width:100%;table-layout:fixed;border:2px solid #000;">
        <tr>${cellTd('SUBJECT', { bg: HEAD })}${cellTd('MARKS', { bg: HEAD })}${cellTd('MAX', { bg: HEAD })}${cellTd('GRADE', { bg: HEAD })}</tr>${body}</table>
    </div></div>`;
};

/* ───────── public API ───────── */
export const buildReportCardHtml = async (rawReportData) => {
  const reportData = normalizeReportData(rawReportData);
  if (isPrimaryReportData(reportData)) {
    if (reportData.layout_mode === 'primary_term2') {
      const A = await loadReportAssets(['border', 'parentsT2', 'gradingT2']);
      return wrapDocument(primaryTerm2Html(reportData, A), A);
    }
    const A = await loadReportAssets(['border', 'ribbon', 'gradingT1']);
    return wrapDocument(primaryTerm1Html(reportData, A), A);
  }
  if (isPrePrimaryReportData(reportData)) {
    const A = await loadReportAssets(['border', 'ribbon']);
    return wrapDocument(prePrimaryHtml(reportData, A), A);
  }
  const A = await loadReportAssets(['border']);
  return wrapDocument(genericHtml(reportData), A);
};

export const reportFileName = (rawReportData) => {
  const reportData = normalizeReportData(rawReportData);
  const st = reportData.student || {};
  const p = reportData.primary || reportData.kg_report || reportData.nursery_report || {};
  const name = safeName(p.name || st.name || `${st.first_name || ''} ${st.last_name || ''}` || 'Student');
  const roll = p.roll_number || st.roll_number || '0';
  const t2 = reportData.layout_mode === 'primary_term2' || isTerm2Name(reportData.term_name || reportData.term?.term_name);
  return `${name}_Roll_${roll}_${t2 ? 'Term2' : 'Term1'}_ReportCard.pdf`;
};

/** Renders the PDF into the app cache. Returns { uri, fileName }. */
export const renderReportCardPdf = async (reportData) => {
  const html = await buildReportCardHtml(reportData);
  const { uri } = await Print.printToFileAsync({ html, width: PRINT_W, height: PRINT_H });
  return { uri, fileName: reportFileName(reportData) };
};