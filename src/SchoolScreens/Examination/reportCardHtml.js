// utils/reportCardHtml.js

const cleanText = (v) => (v === '' || v === null || v === undefined || String(v).trim() === '0' ? '' : String(v).trim());
const escHtml = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const isStd1To4Report = (reportData) => {
  if (!reportData) return false;
  if (reportData.std1to4_report) return true;
  const cn = String(reportData?.student?.class_name || "").toUpperCase().trim();
  if (!cn) return false;
  if (/(NUR|NURSERY|KG|KINDERGARTEN)/i.test(cn)) return false;
  if (/\b(5|6|7|8|9|10|11|12)(?:TH)?\b/.test(cn)) return false;
  return (
    /\b(1|2|3|4)(?:ST|ND|RD|TH)?\b/.test(cn) ||
    /^(CLASS|STD|STANDARD)\s*(1|2|3|4)\b/.test(cn) ||
    /^(I|II|III|IV)(?:\s|$|-)/.test(cn) ||
    ["1", "2", "3", "4", "I", "II", "III", "IV"].includes(cn)
  );
};

export const isStd5To8Report = (reportData) => {
  if (!reportData) return false;
  if (reportData.std5to8_report) return true;
  const cn = String(reportData?.student?.class_name || '').toUpperCase().trim();
  if (!cn) return false;
  if (/\b(1|2|3|4|9|10|11|12)\b/.test(cn)) return false;
  return (
    /\b(5|6|7|8)(?:TH)?\b/.test(cn) ||
    /^(CLASS|STD|STANDARD)\s*(5|6|7|8)\b/.test(cn) ||
    /^(V|VI|VII|VIII)(?:\s|$|-)/.test(cn)
  );
};

export const buildStd1To4ReportHtml = (reportData, images) => {
  const student = reportData.student || {};
  const p = reportData.std1to4_report || {};
  const isTerm2 = Boolean(p.is_term2 ?? reportData.is_term2);
  const displayYear = p.academic_year || student.session_name || "";
  const termExamLabel = isTerm2 ? "SECOND TERM EXAM" : "FIRST TERM EXAM";
  const termRoman = isTerm2 ? "TERM - II" : "TERM - I";
  const fullName = `${student.first_name || ""} ${student.last_name || ""}`.trim().toUpperCase();
  const classSec = `${student.class_name || ""}${student.section_name ? ` ${student.section_name}` : ""}`.trim();
  const rollNo = student.roll_number || "";
  const grNo = cleanText(p.gr_no || student.gr_no || student.admission_number);
  const attRatio = p.attendance?.ratio || "";

  const mainList = p.main_subjects || [];
  const gradedList = p.graded_subjects || [];
  const minMainRows = Math.max(mainList.length, 6);
  const minGradedRows = Math.max(gradedList.length, 6);
  const totalSubRows = minMainRows + minGradedRows;
  const dynRowH = Math.max(22, Math.min(32, Math.floor(380 / (totalSubRows + 2))));

  const SHEET_W = 1122;
  const SHEET_H = 794;
  const DECOR = 14;
  const INNER_H = SHEET_H - DECOR * 2;
  const LEFT_W = 248;
  const RIGHT_W = 252;
  const CENTER_W = SHEET_W - DECOR * 2 - LEFT_W - RIGHT_W;

  const headingSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="168" viewBox="0 0 540 84">
    <defs>
      <linearGradient id="waBlueP" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#76B2F2"/>
        <stop offset="35%" stop-color="#4B88D6"/>
        <stop offset="78%" stop-color="#2F67B5"/>
        <stop offset="100%" stop-color="#4A86D4"/>
      </linearGradient>
    </defs>
    <g font-family="'Times New Roman', Times, serif" font-weight="700" text-anchor="middle">
      <text x="270" y="34" font-size="28" letter-spacing="0.5" fill="url(#waBlueP)" stroke="#2A5DA6" stroke-width="0.6" paint-order="stroke fill">STUDENT'S PERFORMANCE REPORT</text>
      <text x="270" y="70" font-size="26" letter-spacing="0.4" fill="url(#waBlueP)" stroke="#2A5DA6" stroke-width="0.6" paint-order="stroke fill">${escHtml(termExamLabel)} (${escHtml(displayYear)} )</text>
    </g>
  </svg>`;
  const headingDataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(headingSvg)}`;

  const mainRowsHtml = Array.from({ length: minMainRows }).map((_, i) => {
    const sub = mainList[i];
    return `
      <tr style="height:${dynRowH}px;">
        <td style="border:1.5px solid #000;padding:3px 8px;text-align:left;vertical-align:middle;font-family:'Times New Roman',Times,serif;font-weight:700;font-size:12.5px;color:#002060;">${sub ? escHtml(sub.subject_name) : "&nbsp;"}</td>
        <td style="border:1.5px solid #000;padding:2px 4px;text-align:center;vertical-align:middle;font-family:'Times New Roman',Times,serif;font-weight:700;font-size:13px;color:#1F4E78;">${sub ? escHtml(sub.max_marks) : "&nbsp;"}</td>
        <td style="border:1.5px solid #000;padding:2px 4px;text-align:center;vertical-align:middle;font-family:'Times New Roman',Times,serif;font-weight:700;font-size:13px;color:#000000;">${sub && sub.grade ? escHtml(sub.grade) : "&nbsp;"}</td>
      </tr>
    `;
  }).join("");

  const gradedRowsHtml = Array.from({ length: minGradedRows }).map((_, i) => {
    const sub = gradedList[i];
    return `
      <tr style="height:${dynRowH}px;">
        <td style="border:1.5px solid #000;padding:3px 8px;text-align:left;vertical-align:middle;font-family:'Times New Roman',Times,serif;font-weight:700;font-size:12.5px;color:#002060;">${sub ? escHtml(sub.subject_name) : "&nbsp;"}</td>
        <td style="border:1.5px solid #000;padding:2px 4px;text-align:center;vertical-align:middle;font-family:'Times New Roman',Times,serif;font-weight:700;font-size:13px;color:#1F4E78;">${sub ? escHtml(sub.max_marks) : "&nbsp;"}</td>
        <td style="border:1.5px solid #000;padding:2px 4px;text-align:center;vertical-align:middle;font-family:'Times New Roman',Times,serif;font-weight:700;font-size:13px;color:#000000;">${sub && sub.grade ? escHtml(sub.grade) : "&nbsp;"}</td>
      </tr>
    `;
  }).join("");

  return `
    <div style="width:${SHEET_W}px;height:${SHEET_H}px;background:#ffffff;box-sizing:border-box;display:flex;flex-direction:column;font-family:'Times New Roman',Times,serif;color:#000000;-webkit-font-smoothing:antialiased;overflow:hidden;">
      <div style="width:${SHEET_W}px;height:${DECOR}px;background-image:url('${images.border}');background-repeat:repeat-x;background-size:auto ${DECOR}px;flex-shrink:0;"></div>
      <div style="display:flex;width:${SHEET_W}px;height:${INNER_H}px;overflow:hidden;">
        <div style="width:${DECOR}px;height:${INNER_H}px;overflow:hidden;position:relative;flex-shrink:0;">
          <div style="position:absolute;top:50%;left:50%;width:${INNER_H}px;height:${DECOR}px;transform:translate(-50%, -50%) rotate(90deg);background-image:url('${images.border}');background-repeat:repeat-x;background-size:auto ${DECOR}px;"></div>
        </div>
        <div style="width:${LEFT_W}px;height:${INNER_H}px;flex-shrink:0;overflow:hidden;background:#ffffff;">
          <img src="${images.leftBanner}" alt="Emblem" style="width:100%;height:100%;object-fit:fill;display:block;" />
        </div>
        <div style="width:${CENTER_W}px;height:${INNER_H}px;flex-shrink:0;padding:14px 18px 18px 18px;box-sizing:border-box;display:flex;flex-direction:column;background:#ffffff;">
          <div style="text-align:center;width:100%;">
            <img src="${headingDataUri}" alt="Title" style="width:100%;height:72px;object-fit:contain;display:block;margin:0 auto;" />
          </div>
          <div style="margin-top:8px;margin-bottom:10px;font-family:'Times New Roman',Times,serif;font-weight:700;font-size:13px;line-height:1.7;">
            <div style="display:flex;align-items:baseline;"><span style="color:#833C0C;width:160px;flex-shrink:0;">STUDENT'S NAME :</span><span style="color:#000000;font-size:13.5px;">${escHtml(fullName)}</span></div>
            <div style="display:flex;align-items:baseline;"><span style="color:#833C0C;width:160px;flex-shrink:0;">CLASS & SECTION :</span><span style="color:#000000;">${escHtml(classSec)}</span></div>
            <div style="display:flex;align-items:baseline;"><span style="color:#833C0C;width:160px;flex-shrink:0;">ROLL NO :</span><span style="color:#000000;">${escHtml(rollNo)}</span></div>
            <div style="display:flex;align-items:baseline;"><span style="color:#833C0C;width:160px;flex-shrink:0;">GR NO :</span><span style="color:#000000;">${escHtml(grNo)}</span></div>
          </div>
          <div style="display:flex;gap:16px;align-items:stretch;flex:1;">
            <div style="flex:1.2;display:flex;flex-direction:column;">
              <table style="width:100%;border-collapse:collapse;border:2px solid #000;">
                <thead>
                  <tr style="height:26px;"><th colspan="3" style="border:1.5px solid #000;background:#C5D9A4;font-size:13.5px;text-align:center;">${escHtml(termRoman)}</th></tr>
                  <tr style="height:24px;">
                    <th style="border:1.5px solid #000;background:#EBF1DE;font-size:12px;text-align:center;width:58%;">SUBJECT</th>
                    <th style="border:1.5px solid #000;background:#EBF1DE;font-size:12px;text-align:center;width:21%;">MARKS</th>
                    <th style="border:1.5px solid #000;background:#EBF1DE;font-size:12px;text-align:center;width:21%;">GRADE</th>
                  </tr>
                </thead>
                <tbody>
                  ${mainRowsHtml}
                  <tr style="height:24px;"><td colspan="3" style="border:1.5px solid #000;background:#C5D9A4;font-size:12.5px;text-align:center;">GRADED SUBJECTS</td></tr>
                  ${gradedRowsHtml}
                </tbody>
              </table>
            </div>
            <div style="flex:0.85;display:flex;flex-direction:column;">
              <table style="width:100%;border-collapse:collapse;border:2px solid #000;height:100%;">
                <thead>
                  <tr style="height:26px;"><th style="border:1.5px solid #000;background:#009999;color:#fff;font-size:12.5px;text-align:center;">OVERALL PERFORMANCE</th></tr>
                  <tr style="height:24px;"><th style="border:1.5px solid #000;background:#EBF1DE;font-size:11.5px;text-align:center;">TOTAL GRADES OBTAINED</th></tr>
                </thead>
                <tbody>
                  <tr style="height:36px;"><td style="border:1.5px solid #000;text-align:center;font-size:18px;">${escHtml(p.overall_grade || "")}</td></tr>
                  <tr style="height:24px;"><td style="border:1.5px solid #000;background:#EBF1DE;font-size:11.5px;text-align:center;">ATTENDANCE</td></tr>
                  <tr style="height:34px;"><td style="border:1.5px solid #000;text-align:center;font-size:15px;color:#1F4E78;">${escHtml(attRatio || "0")}</td></tr>
                  <tr style="height:22px;"><td style="border:1.5px solid #000;background:#EBF1DE;font-size:11px;text-align:center;">SIGNATURE OF PARENT</td></tr>
                  <tr style="height:44px;"><td style="border:1.5px solid #000;"></td></tr>
                  <tr style="height:22px;"><td style="border:1.5px solid #000;background:#EBF1DE;font-size:11px;text-align:center;">SIGNATURE OF TEACHER</td></tr>
                  <tr style="height:44px;"><td style="border:1.5px solid #000;"></td></tr>
                  <tr style="height:22px;"><td style="border:1.5px solid #000;background:#EBF1DE;font-size:11px;text-align:center;">SIGNATURE OF HEADMISTRESS</td></tr>
                  <tr style="height:52px;"><td style="border:1.5px solid #000;"></td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div style="width:${RIGHT_W}px;height:${INNER_H}px;flex-shrink:0;overflow:hidden;background:#ffffff;">
          <img src="${images.rightPanel}" alt="Grading System" style="width:100%;height:100%;object-fit:fill;display:block;" />
        </div>
        <div style="width:${DECOR}px;height:${INNER_H}px;overflow:hidden;position:relative;flex-shrink:0;">
          <div style="position:absolute;top:50%;left:50%;width:${INNER_H}px;height:${DECOR}px;transform:translate(-50%, -50%) rotate(270deg);background-image:url('${images.border}');background-repeat:repeat-x;background-size:auto ${DECOR}px;"></div>
        </div>
      </div>
      <div style="width:${SHEET_W}px;height:${DECOR}px;background-image:url('${images.border}');background-repeat:repeat-x;background-size:auto ${DECOR}px;transform:rotate(180deg);flex-shrink:0;"></div>
    </div>
  `;
};