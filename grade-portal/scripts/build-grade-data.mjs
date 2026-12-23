import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORTAL_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(PORTAL_ROOT, '..');

const RAW_DIR = path.join(REPO_ROOT, 'grading', 'raw');
const DATA_DIR = path.join(REPO_ROOT, 'grading', 'data');
const OUTPUT_DATA_DIR = path.join(PORTAL_ROOT, 'public', 'data');
const FINAL_README_PATH = path.join(REPO_ROOT, 'final', 'README.md');

const LOOKUP_PEPPER = 'ajou-pwd-2026-2-grade-lookup-v1';
const KEY_PEPPER = 'ajou-pwd-2026-2-grade-key-v1';
const PBKDF2_ITERATIONS = 150000;

const SW_COLLEGE_DEPTS = new Set([
  '소프트웨어학과',
  '디지털미디어학과',
  '사이버보안학과',
  '인공지능융합학과',
  '국방디지털융합학과',
]);

function isEnglishName(name) {
  return /^[A-Za-z\s'-]+$/.test(name.trim());
}

function normalizeName(name) {
  const collapsed = String(name ?? '').trim().replace(/\s+/g, ' ');
  return isEnglishName(collapsed) ? collapsed.toLowerCase() : collapsed;
}

function getAllowedNameAliases(name) {
  const trimmed = String(name ?? '').trim().replace(/\s+/g, ' ');
  if (!isEnglishName(trimmed)) {
    return [trimmed];
  }
  const lower = trimmed.toLowerCase();
  const tokens = lower.split(' ').filter(Boolean);
  const aliases = new Set([lower]);
  if (tokens.length >= 1) {
    aliases.add(tokens[0]); // first name
    aliases.add(tokens[tokens.length - 1]); // last name
  }
  if (tokens.length >= 3) {
    aliases.add(`${tokens[0]} ${tokens[1]}`); // given name (first two tokens)
  }
  return [...aliases];
}

function computeLookupId(normalizedName, studentId) {
  return crypto
    .createHash('sha256')
    .update(`${LOOKUP_PEPPER}::${normalizedName}::${String(studentId).trim()}`)
    .digest('hex');
}

function encryptPayload(payloadObj, normalizedName, studentId) {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const password = `${KEY_PEPPER}::${normalizedName}::${String(studentId).trim()}`;
  const key = crypto.pbkdf2Sync(password, salt, PBKDF2_ITERATIONS, 32, 'sha256');
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const plaintext = Buffer.from(JSON.stringify(payloadObj), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();
  // Web Crypto API AES-GCM expects ciphertext || authTag concatenated
  const combined = Buffer.concat([encrypted, authTag]);

  return {
    v: 1,
    iter: PBKDF2_ITERATIONS,
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
    ct: combined.toString('base64'),
  };
}

async function findFirstFile(dir, predicate) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isFile() && predicate(entry.name)) {
      return path.join(dir, entry.name);
    }
  }
  return null;
}

async function loadProjectTitlesFromReadme() {
  const map = new Map();
  try {
    const content = await fs.readFile(FINAL_README_PATH, 'utf8');
    const lines = content.split(/\r?\n/);
    for (const line of lines) {
      if (!line.startsWith('|')) continue;
      const cells = line.split('|').map((c) => c.trim());
      // | 순번 | 발표시간 | 학번 | 발표자 | 폴더 | 자료 수집 | 요약 |
      const studentId = cells[3];
      if (!/^\d{9}$/.test(studentId || '')) continue;
      const summaryCell = cells[7] || '';
      const match = summaryCell.match(/\[([^\]]+?)\s*\(MD\)\]/);
      const title = match ? match[1].trim() : summaryCell.trim();
      const statusCell = cells[6] || '';
      map.set(studentId, { title, planningStatus: statusCell });
    }
  } catch {
    // Optional metadata
  }
  return map;
}

function parseRosterWorkbook(filePath) {
  const wb = XLSX.readFile(filePath);
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
  return rows
    .filter((row) => String(row['학번'] ?? '').trim())
    .map((row) => {
      const studentId = String(row['학번']).trim();
      const name = String(row['성명'] ?? '').trim();
      const department = String(row['학부'] ?? '').trim();
      const major = String(row['전공'] ?? '').trim();
      const year = String(row['학년'] ?? '').trim();
      const isForeign = String(row['외국인\n학생'] ?? row['외국인학생'] ?? '').trim().toLowerCase() === 'v';
      const excludedFromRelative = String(row['상대평가\n제외'] ?? row['상대평가제외'] ?? '').trim() === '1';
      const status = String(row['학적상태'] ?? '').trim();

      let evaluationGroup = SW_COLLEGE_DEPTS.has(department)
        ? '소프트웨어융합대학 계열'
        : '소프트웨어융합대학 계열 외';
      if (excludedFromRelative) {
        evaluationGroup = isForeign ? '상대평가 제외 (외국인 학생)' : '상대평가 제외';
      }

      return {
        studentId,
        name,
        department,
        major,
        year,
        isForeign,
        excludedFromRelative,
        evaluationGroup,
        status,
      };
    });
}

function parseAttendanceWorkbook(filePath) {
  const wb = XLSX.readFile(filePath);
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  // Header row has '학번' and date columns like '09/07'
  const headerIdx = matrix.findIndex((row) => row.includes('학번') && row.includes('성명'));
  if (headerIdx === -1) {
    throw new Error('출석부에서 헤더 행(학번/성명)을 찾을 수 없습니다.');
  }

  const headers = matrix[headerIdx].map((h) => String(h ?? '').trim());
  const idCol = headers.indexOf('학번');
  const dateCols = [];
  headers.forEach((h, idx) => {
    if (/^\d{2}\/\d{2}$/.test(h)) {
      dateCols.push({ date: h, idx });
    }
  });

  const dataRows = matrix.slice(headerIdx + 1).filter((row) => /^\d{9}$/.test(String(row[idCol] ?? '').trim()));

  // Determine which date columns were actual class sessions where attendance was taken
  // (at least one student has O, /, or X)
  const activeDates = dateCols.map(({ date, idx }) => {
    const symbols = dataRows.map((r) => String(r[idx] ?? '').trim());
    const hasAttendance = symbols.some((s) => s === 'O' || s === '/' || s === 'X');
    const isHoliday = symbols.every((s) => s === 'H');
    return { date, idx, active: hasAttendance, isHoliday };
  });

  const byStudentId = new Map();
  for (const row of dataRows) {
    const studentId = String(row[idCol]).trim();
    const sessions = [];
    let present = 0;
    let tardy = 0;
    let absent = 0;

    for (const col of activeDates) {
      const raw = String(row[col.idx] ?? '').trim();
      if (!col.active) {
        sessions.push({
          date: col.date,
          code: raw || '-',
          status: col.isHoliday ? 'holiday' : 'no_class',
          label: col.isHoliday ? '휴강' : '미진행',
          deduction: 0,
        });
        continue;
      }

      if (raw === 'O') {
        present += 1;
        sessions.push({ date: col.date, code: 'O', status: 'present', label: '출석', deduction: 0 });
      } else if (raw === '/') {
        tardy += 1;
        sessions.push({ date: col.date, code: '/', status: 'tardy', label: '지각', deduction: -0.5 });
      } else {
        // Both 'X' and '-' on active class days are counted as absent per instructor policy
        absent += 1;
        sessions.push({
          date: col.date,
          code: raw || '-',
          status: 'absent',
          label: '결석',
          deduction: -1.0,
        });
      }
    }

    const deduction = Number((absent * 1.0 + tardy * 0.5).toFixed(2));
    const score = Number(Math.max(0, 10 - deduction).toFixed(2));

    byStudentId.set(studentId, {
      maxScore: 10,
      score,
      totalSessions: activeDates.filter((c) => c.active).length,
      present,
      tardy,
      absent,
      deduction,
      ruleSummary: '10점 만점 · 결석 1회 -1.0점 · 지각 1회 -0.5점 (정상 수업일 미출석 포함)',
      sessions,
    });
  }

  return byStudentId;
}

async function loadOptionalOverrides() {
  const overridePath = path.join(DATA_DIR, 'scores-override.json');
  try {
    const raw = await fs.readFile(overridePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function main() {
  const rosterPath = await findFirstFile(RAW_DIR, (name) => name.endsWith('.xlsx') && !name.startsWith('~$'));
  const attendancePath = await findFirstFile(path.join(RAW_DIR, 'roster'), (name) =>
    (name.endsWith('.xls') || name.endsWith('.xlsx')) && !name.startsWith('~$')
  );

  if (!rosterPath) {
    throw new Error(`성적등록 엑셀(.xlsx)을 찾을 수 없습니다: ${RAW_DIR}`);
  }
  if (!attendancePath) {
    throw new Error(`출석부 엑셀(.xls/.xlsx)을 찾을 수 없습니다: ${path.join(RAW_DIR, 'roster')}`);
  }

  const roster = parseRosterWorkbook(rosterPath);
  const attendanceMap = parseAttendanceWorkbook(attendancePath);
  const projectTitles = await loadProjectTitlesFromReadme();
  const overrides = (await loadOptionalOverrides()) || {};

  const publishedItems = overrides.publishedItems || {
    attendance: true,
    assignments: false,
    projectDeliverable: false,
    projectPerformance: false,
    finalExam: false,
  };

  const allItemsPublished = Object.values(publishedItems).every(Boolean);

  const students = roster.map((student) => {
    const att = attendanceMap.get(student.studentId);
    const projectMeta = projectTitles.get(student.studentId);
    const studentOverride = overrides.students?.[student.studentId] || {};

    const attendance = {
      status: publishedItems.attendance ? 'graded' : 'pending',
      ...att,
      ...(studentOverride.attendance || {}),
    };

    const assignments = {
      status: publishedItems.assignments ? 'graded' : 'pending',
      maxScore: 20,
      score: studentOverride.assignments?.score ?? null,
      items: studentOverride.assignments?.items ?? [],
      feedback: studentOverride.assignments?.feedback ?? '',
    };

    const projectDeliverable = {
      status: publishedItems.projectDeliverable ? 'graded' : 'pending',
      maxScore: 20,
      score: studentOverride.projectDeliverable?.score ?? null,
      projectTitle: studentOverride.projectDeliverable?.projectTitle ?? projectMeta?.title ?? '',
      planningStatus: projectMeta?.planningStatus ?? '',
      links: studentOverride.projectDeliverable?.links ?? {},
      items: studentOverride.projectDeliverable?.items ?? [],
      feedback: studentOverride.projectDeliverable?.feedback ?? '',
    };

    const projectPerformance = {
      status: publishedItems.projectPerformance ? 'graded' : 'pending',
      maxScore: 20,
      score: studentOverride.projectPerformance?.score ?? null,
      rubric: studentOverride.projectPerformance?.rubric ?? [],
      feedback: studentOverride.projectPerformance?.feedback ?? '',
    };

    const finalExam = {
      status: publishedItems.finalExam ? 'graded' : 'pending',
      maxScore: 30,
      score: studentOverride.finalExam?.score ?? null,
      session: studentOverride.finalExam?.session ?? '',
      rubric: studentOverride.finalExam?.rubric ?? [],
      feedback: studentOverride.finalExam?.feedback ?? '',
    };

    const parts = [attendance, assignments, projectDeliverable, projectPerformance, finalExam];
    const gradedParts = parts.filter((p) => typeof p.score === 'number');
    const currentTotal = Number(gradedParts.reduce((acc, p) => acc + p.score, 0).toFixed(2));
    const currentMax = Number(gradedParts.reduce((acc, p) => acc + p.maxScore, 0).toFixed(2));

    const participationParts = [attendance, assignments, projectDeliverable].filter((p) => typeof p.score === 'number');
    const performanceParts = [finalExam, projectPerformance].filter((p) => typeof p.score === 'number');

    return {
      student: {
        studentId: student.studentId,
        name: student.name,
        department: student.department,
        major: student.major,
        year: student.year,
        evaluationGroup: student.evaluationGroup,
        isForeign: student.isForeign,
        excludedFromRelative: student.excludedFromRelative,
      },
      summary: {
        isFinalized: allItemsPublished && Boolean(studentOverride.letterGrade),
        letterGrade: studentOverride.letterGrade ?? null,
        rankInGroup: studentOverride.rankInGroup ?? null,
        groupSize: studentOverride.groupSize ?? null,
        currentTotal,
        currentMax,
        totalMax: 100,
        participationTotal: Number(participationParts.reduce((a, p) => a + p.score, 0).toFixed(2)),
        participationGradedMax: Number(participationParts.reduce((a, p) => a + p.maxScore, 0).toFixed(2)),
        participationMax: 50,
        performanceTotal: Number(performanceParts.reduce((a, p) => a + p.score, 0).toFixed(2)),
        performanceGradedMax: Number(performanceParts.reduce((a, p) => a + p.maxScore, 0).toFixed(2)),
        performanceMax: 50,
        overallComment: studentOverride.overallComment ?? '',
      },
      categories: {
        attendance,
        assignments,
        projectDeliverable,
        projectPerformance,
        finalExam,
      },
      updatedAt: new Date().toISOString(),
    };
  });

  // Save local unencrypted working file (gitignored)
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    path.join(DATA_DIR, 'students-grades.json'),
    JSON.stringify({ updatedAt: new Date().toISOString(), publishedItems, students }, null, 2),
    'utf8'
  );

  // Clean and write encrypted per-student files to grade-portal/public/data/
  await fs.rm(OUTPUT_DATA_DIR, { recursive: true, force: true });
  await fs.mkdir(OUTPUT_DATA_DIR, { recursive: true });

  let encryptedFileCount = 0;
  for (const record of students) {
    const aliases = getAllowedNameAliases(record.student.name);
    for (const alias of aliases) {
      const normalized = normalizeName(alias);
      const lookupId = computeLookupId(normalized, record.student.studentId);
      const envelope = encryptPayload(record, normalized, record.student.studentId);
      await fs.writeFile(path.join(OUTPUT_DATA_DIR, `${lookupId}.json`), JSON.stringify(envelope), 'utf8');
      encryptedFileCount += 1;
    }
  }

  // Write non-sensitive public course metadata
  const meta = {
    courseTitle: '실전 웹서비스 개발',
    courseCode: 'M014-1',
    semester: '2026학년도 2학기',
    instructor: '오현석',
    updatedAt: new Date().toISOString(),
    status: allItemsPublished ? 'finalized' : 'in_progress',
    statusLabel: allItemsPublished ? '최종 성적 확정' : '성적 집계 중 (항목별 순차 반영)',
    publishedItems,
    notice:
      overrides.notice ||
      '현재 출석 평가가 반영되어 있으며, 과제·프로젝트·기말고사 채점이 완료되는 대로 순차 업데이트됩니다. 성적 관련 문의 및 이의신청은 공지된 기간 내에 연락해 주세요.',
    criteria: {
      participation: [
        { key: 'attendance', label: '출석', weight: 10, detail: '결석 1회 -1.0점 · 지각 1회 -0.5점' },
        { key: 'assignments', label: '과제', weight: 20, detail: '주차별 실습 및 과제 수행' },
        { key: 'projectDeliverable', label: '프로젝트 결과물', weight: 20, detail: '기획·중간·기말 발표 및 웹/저장소 제출' },
      ],
      performance: [
        { key: 'finalExam', label: '기말고사', weight: 30, detail: '프로젝트 최종보고서 현장 작성 평가' },
        { key: 'projectPerformance', label: '프로젝트 성과 평가', weight: 20, detail: '구현 완성도·실제 동작·기술 적용 평가' },
      ],
      groups: ['소프트웨어융합대학 계열', '소프트웨어융합대학 계열 외'],
      ratios: [
        { grade: 'A+ ~ A0', ratio: '40%' },
        { grade: 'A+ ~ B0', ratio: '90%' },
        { grade: 'C+ ~ F', ratio: '10%' },
      ],
      note: '학교 규정에 따라 평가 분할별 점수 총합 순위를 기준으로 학점을 산정합니다. (상대평가 제외 대상은 별도 기준 적용)',
    },
  };

  await fs.writeFile(path.join(OUTPUT_DATA_DIR, 'meta.json'), JSON.stringify(meta, null, 2), 'utf8');

  console.log(
    `Synced ${students.length} students -> ${encryptedFileCount} encrypted records written to ${path.relative(REPO_ROOT, OUTPUT_DATA_DIR)}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
