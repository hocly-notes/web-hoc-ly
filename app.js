'use strict';

const STORAGE_KEYS = {
  PREFS: 'hocly_prefs_v2',
  REVIEW_IDS: 'hocly_review_question_ids_v1',
  CUSTOM_QUESTIONS: 'hocly_custom_questions_v1',
  ESSAY_DRAFTS: 'hocly_essay_drafts_v1',
  GRADED_IDS: 'hocly_graded_ids_v1',
  STREAK: 'hocly_streak_v1',
  LEARNED_LESSONS: 'vatly_learned_lessons_v1',
  REVIEW_META: 'vatly_review_meta_v1',
  LAST_LESSON: 'vatly_last_lesson_v1',
  READ_ARTICLES: 'vatly_read_articles_v1',
  CUSTOM_ARTICLES: 'vatly_custom_articles_v1'
};

const I18N = {
  vi: {
    brandTitle: 'Vật Lý',
    navHome: 'Trang chủ',
    navTheory: 'Lý thuyết',
    navPractice: 'Luyện tập',
    statGraded: 'Đã chấm',
    statReview: 'Cần ôn lại',
    statStreak: 'Ngày liên tiếp',
    quickLesson: 'Ôn tập bài học',
    quickExam: 'Giữa kì / Cuối kì',
    quickHsg: 'Luyện HSG',
    dailyTitle: 'Bài học hôm nay',
    dailyBtn: 'Học tiếp →',
    articlesHeading: 'Vật lý đời sống & Bài đọc',
    trackLesson: 'Ôn tập bài học',
    trackChapter: 'Ôn tập tổng chương',
    trackExam: 'Giữa kì / Cuối kì',
    trackHsg: 'Học sinh giỏi',
    btnFilter: 'Bộ lọc',
    btnReview: 'Ôn lại',
    viewList: 'Danh sách',
    viewFocus: 'Từng câu',
    btnReset: 'Đặt lại',
    btnApply: 'Áp dụng',
    btnGradeAll: 'Chấm tất cả',
    btnPrev: '← Câu trước',
    btnNext: 'Câu tiếp →',
    settingsTitle: 'Cài đặt',
    grpDisplay: 'Hiển thị & Ngôn ngữ',
    lblTheme: 'Giao diện',
    themeLight: 'Sáng',
    themeDark: 'Tối',
    themeSystem: 'Hệ thống',
    lblLang: 'Ngôn ngữ',
    lblFont: 'Cỡ chữ',
    fontSm: 'Nhỏ',
    fontMd: 'Vừa',
    fontLg: 'Lớn',
    lblReduceMotion: 'Giảm chuyển động',
    grpImport: 'Nạp đề & Dữ liệu',
    btnOpenImport: 'Mở trình nạp đề (.json)',
    btnExportAll: 'Xuất JSON tổng',
    grpReminder: 'Nhắc nhở ôn tập',
    lblReminderOn: 'Nhắc khi đang mở web',
    lblReminderTime: 'Giờ nhắc hằng ngày',
    btnDownloadIcs: 'Thêm vào Lịch (.ics)',
    grpProfile: 'Hồ sơ cục bộ & Sao lưu',
    lblNickname: 'Biệt danh (tùy chọn)',
    profileNote: 'Chưa có đăng nhập đám mây — dữ liệu lưu tại máy này.',
    btnBackup: 'Sao lưu tiến độ (.json)',
    btnRestore: 'Khôi phục tiến độ',
    btnWipe: 'Xóa dữ liệu cục bộ'
  },
  en: {
    brandTitle: 'Physics',
    navHome: 'Home',
    navTheory: 'Theory',
    navPractice: 'Practice',
    statGraded: 'Graded',
    statReview: 'Review',
    statStreak: 'Day streak',
    quickLesson: 'Lesson review',
    quickExam: 'Mid / Final exams',
    quickHsg: 'Olympiad prep',
    dailyTitle: 'Today\'s lesson',
    dailyBtn: 'Continue →',
    articlesHeading: 'Physics in daily life',
    trackLesson: 'Lesson review',
    trackChapter: 'Chapter review',
    trackExam: 'Midterm / Final',
    trackHsg: 'Olympiad (HSG)',
    btnFilter: 'Filters',
    btnReview: 'Review',
    viewList: 'List',
    viewFocus: 'Focus',
    btnReset: 'Reset',
    btnApply: 'Done',
    btnGradeAll: 'Grade all',
    btnPrev: '← Previous',
    btnNext: 'Next →',
    settingsTitle: 'Settings',
    grpDisplay: 'Display & Language',
    lblTheme: 'Theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    lblLang: 'Language',
    lblFont: 'Font size',
    fontSm: 'Small',
    fontMd: 'Medium',
    fontLg: 'Large',
    lblReduceMotion: 'Reduce motion',
    grpImport: 'Import & Data',
    btnOpenImport: 'Open JSON importer',
    btnExportAll: 'Export full JSON',
    grpReminder: 'Study reminder',
    lblReminderOn: 'Notify while open',
    lblReminderTime: 'Daily time',
    btnDownloadIcs: 'Add to Calendar (.ics)',
    grpProfile: 'Local profile & Backup',
    lblNickname: 'Nickname (optional)',
    profileNote: 'No cloud login yet — data stays on this device.',
    btnBackup: 'Backup progress (.json)',
    btnRestore: 'Restore progress',
    btnWipe: 'Clear local data'
  }
};

const SAMPLE_IMPORT_JSON = [
  {
    id: 'custom-demo-01',
    grade: 10,
    chapterId: '10-3',
    chapterName: 'Động lực học',
    lessonId: '10-3-2',
    category: 'bai_hoc',
    level: 'Phổ thông',
    type: 'Trắc nghiệm',
    province: 'Đề tự nạp',
    question: 'Một vật khối lượng $m = 2\\text{ kg}$ chịu tác dụng của hợp lực có độ lớn $F = 6\\text{ N}$. Gia tốc của vật bằng:',
    options: {
      A: '$1{,}5\\text{ m/s}^2$',
      B: '$3\\text{ m/s}^2$',
      C: '$4\\text{ m/s}^2$',
      D: '$12\\text{ m/s}^2$'
    },
    correctAnswer: 'B',
    steps: [
      'Áp dụng định luật II Newton: $a = \\frac{F}{m} = \\frac{6}{2} = 3\\text{ m/s}^2$.'
    ],
    trap: 'Tránh nhân nhầm $F \\cdot m$ thay vì chia $F / m$.'
  }
];

const EXTRACT_PROMPTS = {
  full: `Hãy trích xuất đề bài và đáp án trong tài liệu tôi gửi thành mảng JSON chuẩn KaTeX (chỉ trả về JSON, không thêm chữ thừa):
- Trắc nghiệm: id, grade (10/11/12), chapterId (vd "10-2", "11-1", "12-1"), chapterName, lessonId (tùy chọn, vd "10-2-3"), category ("bai_hoc" | "tong_chuong" | "giua_ki" | "cuoi_ki" | "hsg"), level ("Phổ thông" hoặc "HSG Thành phố"), type ("Trắc nghiệm"), province, question, options ({"A":"","B":"","C":"","D":""}), correctAnswer, steps (mảng lời giải), trap.
- Tự luận: id, grade, chapterId, chapterName, lessonId (tùy chọn), category, level, type ("Tự luận"), province, question, hints, steps, rubric, trap.
- Giữ nguyên đáp án gốc. Câu có hình/đồ thị đọc chưa rõ thì thêm [Cần kiểm tra hình] ở đầu question.`,

  'key-only': `Tài liệu tôi gửi gồm đề và bảng đáp án (không có lời giải chi tiết). Hãy xuất mảng JSON chuẩn KaTeX (có trường category: "bai_hoc" | "tong_chuong" | "giua_ki" | "cuoi_ki" | "hsg"):
- Khóa cứng correctAnswer theo bảng đáp án gốc và viết thêm steps + trap.
- Nếu tính ra khác đáp án gốc, giữ nguyên đáp án gốc và thêm [Cần kiểm tra đáp án] ở đầu question.
- Câu có hình/đồ thị chưa rõ thì thêm [Cần kiểm tra hình].`,

  'no-key': `Tài liệu tôi gửi chưa có đáp án. Hãy xuất mảng JSON chuẩn KaTeX (có trường category: "bai_hoc" | "tong_chuong" | "giua_ki" | "cuoi_ki" | "hsg"):
- Tự giải cẩn thận, điền correctAnswer (nếu trắc nghiệm), steps, rubric (nếu tự luận) và trap.
- Thêm nhãn [AI tự giải] ở đầu trường question để tôi biết cần đối chiếu lại.
- Câu có hình/đồ thị chưa rõ thì thêm [Cần kiểm tra hình].`
};

const DEFAULT_PREFS = {
  theme: 'system',
  lang: 'vi',
  fontSize: 'md',
  reduceMotion: false,
  reminderEnabled: false,
  reminderTime: '20:00',
  nickname: ''
};

const state = {
  prefs: { ...DEFAULT_PREFS },
  chaptersData: null,
  baseQuestions: [],
  customQuestions: [],
  questions: [],
  theoryList: [],
  baseArticles: [],
  customArticles: [],
  articles: [],
  readArticles: new Set(),
  lastOpenedLesson: null,
  articleTopic: 'all',
  activeTab: 'home',
  selectedChapterId: '10-2',
  selectedLessonId: '10-2-1',
  expandedChapterIds: new Set(['10-2']),
  mobileTheoryGrade: 10,
  track: 'bai_hoc', // 'bai_hoc' | 'tong_chuong' | 'exam' | 'hsg'
  examSub: 'all',   // 'all' | 'giua_ki' | 'cuoi_ki'
  isFilterOpen: false,
  viewMode: 'list',
  focusIndex: 0,
  importMode: 'merged',
  promptMode: 'full',
  pendingImport: null,
  wipeArmed: false,
  cloudClient: null,
  cloudUser: null,
  cloudRole: 'guest', // 'guest' | 'user' | 'admin'
  cloudSyncTimer: null,
  statusFilter: 'all',
  shuffleOrder: null,
  filters: {
    grade: 'all',
    chapterId: 'all',
    lessonId: 'all',
    level: 'all',
    type: 'all',
    province: 'all',
    reviewOnly: false
  },
  reviewIds: new Set(),
  reviewMeta: {},
  learnedLessons: new Set(),
  gradedIds: new Set(),
  streak: { count: 0, lastDate: '' },
  mcqSelections: {},
  mcqGraded: {},
  essayDrafts: {}
};

let toastTimer = null;
let reminderTimer = null;

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  el.setAttribute('aria-hidden', 'false');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('is-visible');
    el.setAttribute('aria-hidden', 'true');
  }, 2400);
}

function loadJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const ACTIVE_CLOUD_USER_KEY = 'vatly_active_cloud_uid';
const PROGRESS_STORAGE_KEYS = [
  STORAGE_KEYS.REVIEW_IDS,
  STORAGE_KEYS.ESSAY_DRAFTS,
  STORAGE_KEYS.GRADED_IDS,
  STORAGE_KEYS.STREAK,
  STORAGE_KEYS.LEARNED_LESSONS,
  STORAGE_KEYS.REVIEW_META,
  STORAGE_KEYS.LAST_LESSON,
  STORAGE_KEYS.READ_ARTICLES
];

function resetInMemoryProgress() {
  state.learnedLessons = new Set();
  state.gradedIds = new Set();
  state.reviewIds = new Set();
  state.reviewMeta = {};
  state.streak = { count: 0, lastDate: '' };
  state.lastOpenedLesson = null;
  state.readArticles = new Set();
  state.essayDrafts = {};
}

function clearLocalProgressStorage() {
  PROGRESS_STORAGE_KEYS.forEach((k) => {
    try { localStorage.removeItem(k); } catch {}
  });
}

function refreshAllProgressViews() {
  renderHomeStats();
  renderDailyQuestion();
  renderArticles();
  renderTheoryRoadmap();
  renderTheoryDetail();
  renderQuestions();
}

function saveCurrentProgressToLocal() {
  if (state.guestMode && !state.cloudUser) return;
  saveJsonStorage(STORAGE_KEYS.LEARNED_LESSONS, Array.from(state.learnedLessons));
  saveJsonStorage(STORAGE_KEYS.GRADED_IDS, Array.from(state.gradedIds));
  saveJsonStorage(STORAGE_KEYS.REVIEW_IDS, Array.from(state.reviewIds));
  saveJsonStorage(STORAGE_KEYS.READ_ARTICLES, Array.from(state.readArticles));
  saveJsonStorage(STORAGE_KEYS.REVIEW_META, state.reviewMeta);
  saveJsonStorage(STORAGE_KEYS.STREAK, state.streak);
  saveJsonStorage(STORAGE_KEYS.ESSAY_DRAFTS, state.essayDrafts);
  if (state.lastOpenedLesson) saveJsonStorage(STORAGE_KEYS.LAST_LESSON, state.lastOpenedLesson);
  else try { localStorage.removeItem(STORAGE_KEYS.LAST_LESSON); } catch {}
}

function saveJsonStorage(key, val) {
  if (state.guestMode && !state.cloudUser) {
    return; // Chế độ khách: không lưu dữ liệu xuống thiết bị
  }
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Bỏ qua nếu bị chặn
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatQuestionHtml(text) {
  return escapeHtml(text).replace(
    /(\[(?:Cần kiểm tra hình|Cần kiểm tra đáp án|AI tự giải)\])/g,
    '<span class="flag-text">$1</span>'
  );
}

function renderMath(el) {
  if (!el || typeof window.renderMathInElement !== 'function') return;
  window.renderMathInElement(el, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false },
      { left: '\\(', right: '\\)', display: false },
      { left: '\\[', right: '\\]', display: true }
    ],
    throwOnError: false
  });
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch { /* fallback */ }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  document.body.removeChild(ta);
  return ok;
}

/* Prefs: theme, font scale, language, reduce motion */
function applyPrefs() {
  const { theme, fontSize, lang, reduceMotion } = state.prefs;

  let resolvedTheme = theme;
  if (theme === 'system') {
    resolvedTheme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-theme', resolvedTheme);

  const scaleMap = { sm: '0.92', md: '1', lg: '1.12' };
  document.documentElement.style.setProperty('--font-scale', scaleMap[fontSize] || '1');
  document.body.classList.toggle('reduce-motion', Boolean(reduceMotion));

  const dict = I18N[lang] || I18N.vi;
  document.documentElement.lang = lang === 'en' ? 'en' : 'vi';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });

  document.querySelectorAll('[data-theme-pref]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.themePref === theme);
  });
  document.querySelectorAll('[data-lang-pref]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.langPref === lang);
  });
  document.querySelectorAll('[data-font-pref]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.fontPref === fontSize);
  });
  document.getElementById('toggle-reduce-motion').checked = Boolean(reduceMotion);
  document.getElementById('toggle-reminder').checked = Boolean(state.prefs.reminderEnabled);
  document.getElementById('input-reminder-time').value = state.prefs.reminderTime || '20:00';
  document.getElementById('input-nickname').value = state.prefs.nickname || '';

  renderHomeStats();
}

function savePrefs() {
  saveJsonStorage(STORAGE_KEYS.PREFS, state.prefs);
  applyPrefs();
}

/* Streak */
function recordStudyActivity() {
  const today = todayKey();
  if (state.streak.lastDate === today) return;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

  if (state.streak.lastDate === yKey) {
    state.streak.count += 1;
  } else {
    state.streak.count = 1;
  }
  state.streak.lastDate = today;
  saveJsonStorage(STORAGE_KEYS.STREAK, state.streak);
  renderHomeStats();
}

/* Reminder when tab is open + .ics download */
function setupReminderCheck() {
  clearInterval(reminderTimer);
  if (!state.prefs.reminderEnabled) return;
  reminderTimer = setInterval(() => {
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (hhmm === state.prefs.reminderTime && now.getSeconds() < 15) {
      const last = sessionStorage.getItem('hocly_last_reminded');
      if (last === todayKey()) return;
      sessionStorage.setItem('hocly_last_reminded', todayKey());
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Vật Lý GDPT 2018', { body: 'Đến giờ ôn tập Vật lý hôm nay rồi!' });
      } else {
        showToast('Đến giờ ôn tập Vật lý hôm nay rồi!');
      }
    }
  }, 15000);
}

function downloadReminderIcs() {
  const [hh = '20', mm = '00'] = (state.prefs.reminderTime || '20:00').split(':');
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const endH = String((Number(hh) + 1) % 24).padStart(2, '0');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HocLy//StudyReminder//VI',
    'BEGIN:VEVENT',
    `UID:hocly-daily-${Date.now()}@local`,
    `DTSTART:${ymd}T${hh}${mm}00`,
    `DTEND:${ymd}T${endH}${mm}00`,
    'RRULE:FREQ=DAILY',
    'SUMMARY:Ôn tập Vật lý (Vật Lý)',
    'DESCRIPTION:Dành 15-30 phút ôn lý thuyết và luyện tập câu hỏi cần ôn lại.',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'nhac-hoc-ly.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Đã tạo lịch nhắc nhac-hoc-ly.ics');
}

/* Questions category backward compatibility */
function resolveCategory(q) {
  if (q.category) return q.category;
  return q.level === 'HSG Thành phố' ? 'hsg' : 'bai_hoc';
}

function syncMergedQuestions() {
  const merged = [...state.baseQuestions];
  state.customQuestions.forEach((cq) => {
    const idx = merged.findIndex((q) => q.id === cq.id);
    if (idx >= 0) merged[idx] = cq;
    else merged.push(cq);
  });
  state.questions = merged;
}

function findChapterMeta(chapterId) {
  if (!state.chaptersData) return null;
  for (const gradeObj of state.chaptersData.grades) {
    const found = gradeObj.chapters.find((ch) => ch.id === chapterId);
    if (found) return { grade: gradeObj.grade, gradeTitle: gradeObj.title, ...found };
  }
  return null;
}

/* Sliding Navigation */
function updateNavIndicator(tabName) {
  const indicator = document.getElementById('nav-indicator');
  const order = ['home', 'theory', 'practice'];
  const idx = Math.max(0, order.indexOf(tabName));
  if (indicator) indicator.style.transform = `translateX(${idx * 100}%)`;
}

function switchTab(tabName) {
  state.activeTab = tabName;
  updateNavIndicator(tabName);

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === tabName);
  });

  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.hidden = panel.id !== `tab-${tabName}`;
  });

  if (tabName === 'theory') renderMath(document.getElementById('theory-detail'));
  else if (tabName === 'practice') renderMath(document.getElementById('question-list'));
  else if (tabName === 'home') renderHomeStats();
}


function findLessonMeta(chapterId, lessonId) {
  const ch = findChapterMeta(chapterId);
  if (!ch || !Array.isArray(ch.lessons)) return null;
  return ch.lessons.find((l) => l.id === lessonId) || null;
}

function getAllLessonsFlat() {
  const out = [];
  if (!state.chaptersData) return out;
  state.chaptersData.grades.forEach((g) => {
    g.chapters.forEach((ch) => {
      (ch.lessons || []).forEach((l) => {
        out.push({ grade: g.grade, chapterId: ch.id, chapterOrder: ch.order, chapterName: ch.name, lesson: l });
      });
    });
  });
  return out;
}

function getQuestionStatus(q) {
  if (state.mcqGraded[q.id]) {
    return state.mcqSelections[q.id] === q.correctAnswer ? 'correct' : 'wrong';
  }
  const meta = state.reviewMeta[q.id];
  if (meta && meta.lastResult === 'wrong') return 'wrong';
  if (state.gradedIds.has(q.id)) return 'graded';
  return 'unseen';
}

function isQuestionDue(qId) {
  const meta = state.reviewMeta[qId];
  if (!meta || !meta.nextReviewAt) return false;
  return Date.now() >= meta.nextReviewAt;
}

function recordSpacedRepetition(qId, isCorrect) {
  const prev = state.reviewMeta[qId] || { wrongCount: 0, intervalDays: 1, nextReviewAt: 0, lastResult: '' };
  const DAY = 86400000;
  if (isCorrect) {
    const nextInterval = prev.intervalDays >= 3 ? 7 : 3;
    state.reviewMeta[qId] = {
      wrongCount: prev.wrongCount || 0,
      intervalDays: nextInterval,
      nextReviewAt: Date.now() + nextInterval * DAY,
      lastResult: 'correct'
    };
  } else {
    state.reviewMeta[qId] = {
      wrongCount: (prev.wrongCount || 0) + 1,
      intervalDays: 1,
      nextReviewAt: Date.now() + 1 * DAY,
      lastResult: 'wrong'
    };
  }
  saveJsonStorage(STORAGE_KEYS.REVIEW_META, state.reviewMeta);
}

function markForReviewMeta(qId) {
  const prev = state.reviewMeta[qId] || { wrongCount: 0, intervalDays: 1, nextReviewAt: 0, lastResult: '' };
  state.reviewMeta[qId] = {
    ...prev,
    intervalDays: 1,
    nextReviewAt: Date.now(),
    lastResult: prev.lastResult || 'review'
  };
  saveJsonStorage(STORAGE_KEYS.REVIEW_META, state.reviewMeta);
}

function computeProgress(chapterId = null) {
  const allLessons = getAllLessonsFlat();
  const scopedLessons = chapterId ? allLessons.filter((x) => x.chapterId === chapterId) : allLessons;
  let totalLessons = scopedLessons.length;
  let learnedCount = scopedLessons.filter((x) => state.learnedLessons.has(x.lesson.id)).length;
  let unitLabel = 'bài';
  if (totalLessons === 0 && state.chaptersData) {
    const chs = state.chaptersData.grades.flatMap((g) => g.chapters);
    totalLessons = chapterId ? (chs.some((c) => c.id === chapterId) ? 1 : 0) : chs.length;
    unitLabel = 'chương';
  }
  const lessonPct = totalLessons ? Math.round((learnedCount / totalLessons) * 100) : 0;

  const scopedQuestions = chapterId
    ? state.questions.filter((q) => q.chapterId === chapterId)
    : state.questions;
  const totalQ = scopedQuestions.length;
  const correctQ = scopedQuestions.filter((q) => {
    if (state.mcqGraded[q.id]) return state.mcqSelections[q.id] === q.correctAnswer;
    const meta = state.reviewMeta[q.id];
    return meta && meta.lastResult === 'correct';
  }).length;
  return { totalLessons, learnedCount, lessonPct, totalQ, correctQ, unitLabel };
}

function updateLessonFilterOptions() {
  const wrap = document.getElementById('filter-lesson-wrap');
  const select = document.getElementById('filter-lesson');
  if (!wrap || !select) return;
  const chId = state.filters.chapterId;
  const ch = chId !== 'all' ? findChapterMeta(chId) : null;
  if (!ch || !Array.isArray(ch.lessons) || !ch.lessons.length) {
    wrap.hidden = true;
    state.filters.lessonId = 'all';
    select.innerHTML = '<option value="all">Tất cả bài</option>';
    return;
  }
  const prev = state.filters.lessonId;
  select.innerHTML = '<option value="all">Tất cả bài</option>';
  ch.lessons.forEach((l) => {
    const opt = document.createElement('option');
    opt.value = l.id;
    opt.textContent = `Bài ${l.number}: ${l.title}`;
    select.appendChild(opt);
  });
  state.filters.lessonId = ch.lessons.some((l) => l.id === prev) ? prev : 'all';
  select.value = state.filters.lessonId;
  wrap.hidden = false;
}

function closeAllOverlays() {
  if (typeof closeSettings === 'function') closeSettings();
  if (typeof closeArticleDrawer === 'function') closeArticleDrawer();
  if (typeof closeImportModal === 'function') closeImportModal();
}

/* Tab Trang chủ */
function renderHomeStats() {
  const name = (state.prefs.nickname || '').trim();
  const isEn = state.prefs.lang === 'en';
  document.getElementById('home-greeting').textContent = name
    ? (isEn ? `Welcome back, ${name}` : `Chào mừng quay lại, ${name}`)
    : (isEn ? 'Welcome back' : 'Chào mừng quay lại');

  document.getElementById('stat-graded').textContent = String(state.gradedIds.size);
  document.getElementById('stat-review').textContent = String(state.reviewIds.size);
  document.getElementById('stat-streak').textContent = String(state.streak.count || 0);

  const prog = computeProgress();
  const lEl = document.getElementById('home-progress-lessons');
  const pctEl = document.getElementById('home-progress-pct');
  const bEl = document.getElementById('home-progress-bar');
  const tEl = document.getElementById('home-progress-track');
  if (lEl) {
    lEl.textContent = isEn
      ? `Progress (${prog.learnedCount}/${prog.totalLessons})`
      : `Tiến độ học (${prog.learnedCount}/${prog.totalLessons} ${prog.unitLabel})`;
  }
  if (pctEl) pctEl.textContent = `${prog.lessonPct}%`;
  if (bEl) bEl.style.width = `${prog.lessonPct}%`;
  if (tEl) tEl.setAttribute('aria-valuenow', String(prog.lessonPct));
}

function pickTodayLesson() {
  const flat = getAllLessonsFlat();
  if (!flat.length) return null;

  // 1. Ưu tiên bài đang học dở (mở gần nhất nhưng chưa đánh dấu đã học)
  if (state.lastOpenedLesson && state.lastOpenedLesson.lessonId) {
    const lastId = state.lastOpenedLesson.lessonId;
    if (!state.learnedLessons.has(lastId)) {
      const found = flat.find((x) => x.lesson.id === lastId);
      if (found) return { item: found, status: 'in_progress' };
    }
    // 2. Nếu bài gần nhất đã học xong -> bài chưa học kế tiếp
    const lastIdx = flat.findIndex((x) => x.lesson.id === lastId);
    if (lastIdx >= 0) {
      for (let i = lastIdx + 1; i < flat.length; i++) {
        if (!state.learnedLessons.has(flat[i].lesson.id)) {
          return { item: flat[i], status: 'next' };
        }
      }
      const anyLeft = flat.find((x) => !state.learnedLessons.has(x.lesson.id));
      if (anyLeft) return { item: anyLeft, status: 'next' };
    }
  }

  // 3. Chưa học bài nào -> gợi ý bài đầu tiên có lý thuyết (hoặc bài đầu tiên)
  const firstWithTheory = flat.find((x) => {
    const th = state.theoryList.find((t) => t.chapterId === x.chapterId);
    return th && th.lessons && th.lessons[x.lesson.id];
  });
  return { item: firstWithTheory || flat[0], status: 'start' };
}

function renderDailyQuestion() {
  const card = document.getElementById('daily-lesson-card');
  if (!card) return;
  const picked = pickTodayLesson();
  if (!picked) {
    card.hidden = true;
    return;
  }
  card.hidden = false;
  const { item, status } = picked;
  const isEn = state.prefs.lang === 'en';
  const statusEl = document.getElementById('daily-lesson-status');
  const statusLabel = status === 'in_progress'
    ? (isEn ? 'In progress' : 'Đang học dở')
    : status === 'next'
      ? (isEn ? 'Up next' : 'Bài tiếp theo')
      : (isEn ? 'Start' : 'Bắt đầu');
  if (statusEl) {
    statusEl.textContent = statusLabel;
    statusEl.dataset.status = status;
  }

  document.getElementById('daily-meta').textContent = `Lớp ${item.grade} · Chương ${item.chapterOrder}: ${item.chapterName}`;
  const titleEl = document.getElementById('daily-lesson-title');
  if (titleEl) titleEl.textContent = `Bài ${item.lesson.number}: ${item.lesson.title}`;

  const th = state.theoryList.find((t) => t.chapterId === item.chapterId);
  const lt = th && th.lessons ? th.lessons[item.lesson.id] : null;
  const snippet = (lt && lt.shortNotes && lt.shortNotes[0]) || (th && th.summary) || 'Mở bài để xem tóm tắt lý thuyết, công thức và bẫy thường gặp.';
  const excerptEl = document.getElementById('daily-excerpt');
  excerptEl.innerHTML = escapeHtml(snippet);
  renderMath(excerptEl);

  const btn = document.getElementById('btn-do-daily');
  btn.textContent = status === 'start' ? (isEn ? 'Start lesson →' : 'Bắt đầu học →') : (isEn ? 'Continue →' : 'Học tiếp →');
  btn.onclick = () => {
    state.selectedChapterId = item.chapterId;
    state.selectedLessonId = item.lesson.id;
    state.expandedChapterIds.add(item.chapterId);
    state.mobileTheoryGrade = item.grade;
    syncMobileGradeChips();
    renderTheoryRoadmap();
    renderTheoryDetail();
    switchTab('theory');
    if (window.innerWidth <= 768) {
      setTimeout(() => document.getElementById('theory-detail').scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    }
  };
}

function isArticleRecent(a) {
  if (a.isNew === true) return true;
  if (!a.date) return false;
  const t = Date.parse(a.date);
  if (Number.isNaN(t)) return false;
  return (Date.now() - t) <= 7 * 86400000;
}

function syncMergedArticles() {
  const byId = new Map();
  (state.baseArticles || []).forEach((a) => byId.set(a.id, a));
  (state.customArticles || []).forEach((a) => byId.set(a.id, a));
  state.articles = Array.from(byId.values()).sort((a, b) => {
    const da = a.date ? Date.parse(a.date) || 0 : 0;
    const db = b.date ? Date.parse(b.date) || 0 : 0;
    return db - da;
  });
}

function renderArticles() {
  const grid = document.getElementById('articles-grid');
  const filtered = state.articleTopic === 'all'
    ? state.articles
    : state.articles.filter((a) => a.topic === state.articleTopic);

  if (!filtered.length) {
    grid.innerHTML = '<div class="empty-state">Chưa có bài đọc cho chủ đề này.</div>';
    return;
  }

  grid.innerHTML = filtered
    .map((a) => {
      const isRead = state.readArticles.has(a.id);
      const isNew = isArticleRecent(a) && !isRead;
      const dateStr = a.date ? ` · ${escapeHtml(a.date)}` : '';
      return `
        <button type="button" class="article-card ${isRead ? 'is-read' : ''}" data-article-id="${escapeHtml(a.id)}">
          <div class="article-meta">
            <span>${escapeHtml(a.topic)} · Lớp ${escapeHtml(a.grade)} · ${escapeHtml(a.readTime || '2 phút')}${dateStr}</span>
            ${isNew ? '<span class="article-badge-new">Mới</span>' : (isRead ? '<span class="article-badge-read">Đã đọc</span>' : '')}
          </div>
          <h3 class="article-title">${escapeHtml(a.title)}</h3>
          <p class="article-excerpt">${escapeHtml(a.excerpt)}</p>
        </button>
      `;
    })
    .join('');

  grid.querySelectorAll('.article-card').forEach((btn) => {
    btn.addEventListener('click', () => openArticleDrawer(btn.dataset.articleId));
  });
}

function openArticleDrawer(articleId) {
  const a = state.articles.find((item) => item.id === articleId);
  if (!a) return;
  state.readArticles.add(a.id);
  saveJsonStorage(STORAGE_KEYS.READ_ARTICLES, Array.from(state.readArticles));
  renderArticles();

  document.getElementById('article-drawer-meta').textContent = `${a.topic} · Lớp ${a.grade} · ${a.readTime || '2 phút'}${a.date ? ` · ${a.date}` : ''}`;
  const body = document.getElementById('article-drawer-body');
  const sourceLinkHtml = a.sourceUrl
    ? `<a href="${escapeHtml(a.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-surface btn-sm">Đọc nguồn gốc ↗</a>`
    : '';
  body.innerHTML = `
    <h2 style="margin:0 0 14px; font-size:1.22rem; line-height:1.35;" id="article-drawer-title">${escapeHtml(a.title)}</h2>
    ${(a.paragraphs || []).map((p) => `<p style="margin:0 0 12px; font-size:0.95rem; line-height:1.72;">${escapeHtml(p)}</p>`).join('')}
    <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:20px; padding-top:14px; border-top:1px solid var(--border);">
      <button type="button" class="btn btn-primary btn-sm" id="btn-article-jump-theory">Học chương liên quan →</button>
      ${sourceLinkHtml}
    </div>
  `;
  renderMath(body);

  document.getElementById('btn-article-jump-theory').onclick = () => {
    closeArticleDrawer();
    state.selectedChapterId = a.chapterId;
    state.expandedChapterIds.add(a.chapterId);
    state.mobileTheoryGrade = a.grade;
    const ch = findChapterMeta(a.chapterId);
    if (ch && ch.lessons && ch.lessons.length) state.selectedLessonId = ch.lessons[0].id;
    syncMobileGradeChips();
    renderTheoryRoadmap();
    renderTheoryDetail();
    switchTab('theory');
  };

  document.getElementById('article-backdrop').hidden = false;
  document.getElementById('article-drawer').hidden = false;
}

function closeArticleDrawer() {
  document.getElementById('article-backdrop').hidden = true;
  document.getElementById('article-drawer').hidden = true;
}

/* Tab Lý thuyết (Video + Lý thuyết ngắn + Công thức + Bẫy) */
function syncMobileGradeChips() {
  document.querySelectorAll('[data-theory-grade]').forEach((b) => {
    b.classList.toggle('is-active', Number(b.dataset.theoryGrade) === Number(state.mobileTheoryGrade));
  });
}

function renderTheoryRoadmap() {
  const roadmapEl = document.getElementById('theory-roadmap');
  if (!state.chaptersData) return;

  roadmapEl.innerHTML = state.chaptersData.grades
    .map((gradeObj) => {
      const isMobileActive = Number(gradeObj.grade) === Number(state.mobileTheoryGrade);
      const chaptersHtml = gradeObj.chapters
        .map((ch) => {
          const theoryObj = state.theoryList.find((t) => t.chapterId === ch.id);
          const hasTheory = Boolean(theoryObj);
          const isExpanded = state.expandedChapterIds.has(ch.id);
          const isSelected = state.selectedChapterId === ch.id;
          const lessons = Array.isArray(ch.lessons) ? ch.lessons : [];
          const lessonsHtml = isExpanded && lessons.length
            ? `<div class="roadmap-lessons">
                ${lessons
                  .map((l) => {
                    const isLessonActive = isSelected && state.selectedLessonId === l.id;
                    const isLearned = state.learnedLessons.has(l.id);
                    const hasLessonTheory = Boolean(theoryObj && theoryObj.lessons && theoryObj.lessons[l.id]);
                    const dotClass = isLearned ? 'is-learned' : (hasLessonTheory ? 'has-content' : '');
                    return `
                      <button type="button" class="roadmap-lesson-btn ${isLessonActive ? 'is-active' : ''}" data-chapter-id="${escapeHtml(ch.id)}" data-lesson-id="${escapeHtml(l.id)}">
                        <span>Bài ${l.number}: ${escapeHtml(l.title)}</span>
                        <span class="lesson-dot ${dotClass}" title="${isLearned ? 'Đã học' : (hasLessonTheory ? 'Có nội dung' : 'Chưa gắn nội dung')}"></span>
                      </button>
                    `;
                  })
                  .join('')}
               </div>`
            : '';

          return `
            <div class="roadmap-chapter-group">
              <button type="button" class="chapter-item roadmap-item ${isSelected ? 'is-selected' : ''} ${isExpanded ? 'is-expanded' : ''}" data-chapter-id="${escapeHtml(ch.id)}" aria-expanded="${isExpanded}">
                <span class="roadmap-item-main">
                  ${lessons.length ? '<span class="roadmap-chevron" aria-hidden="true">▸</span>' : ''}
                  <span>${ch.order}. ${escapeHtml(ch.name)}</span>
                </span>
                ${hasTheory ? '<span class="chapter-dot" title="Có tóm tắt"></span>' : ''}
              </button>
              ${lessonsHtml}
            </div>
          `;
        })
        .join('');
      return `
        <div class="roadmap-grade-group ${isMobileActive ? 'is-mobile-active' : ''}">
          <h3 class="roadmap-grade-title">${escapeHtml(gradeObj.title)}</h3>
          <div class="roadmap-chapters">${chaptersHtml}</div>
        </div>
      `;
    })
    .join('');

  roadmapEl.querySelectorAll('.chapter-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chId = btn.dataset.chapterId;
      const meta = findChapterMeta(chId);
      if (state.expandedChapterIds.has(chId) && state.selectedChapterId === chId) {
        state.expandedChapterIds.delete(chId);
      } else {
        state.expandedChapterIds.add(chId);
      }
      state.selectedChapterId = chId;
      if (meta && Array.isArray(meta.lessons) && meta.lessons.length) {
        const keepLesson = meta.lessons.some((l) => l.id === state.selectedLessonId);
        if (!keepLesson) state.selectedLessonId = meta.lessons[0].id;
      } else {
        state.selectedLessonId = null;
      }
      if (meta) state.mobileTheoryGrade = meta.grade;
      syncMobileGradeChips();
      renderTheoryRoadmap();
      renderTheoryDetail();
      if (window.innerWidth <= 768 && (!meta || !meta.lessons || !meta.lessons.length)) {
        document.getElementById('theory-detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  roadmapEl.querySelectorAll('.roadmap-lesson-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chId = btn.dataset.chapterId;
      const lId = btn.dataset.lessonId;
      const meta = findChapterMeta(chId);
      state.selectedChapterId = chId;
      state.selectedLessonId = lId;
      state.expandedChapterIds.add(chId);
      if (meta) state.mobileTheoryGrade = meta.grade;
      syncMobileGradeChips();
      renderTheoryRoadmap();
      renderTheoryDetail();
      if (window.innerWidth <= 768) {
        document.getElementById('theory-detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

function renderTheoryDetail() {
  const detailEl = document.getElementById('theory-detail');
  const chMeta = findChapterMeta(state.selectedChapterId);
  const theory = state.theoryList.find((t) => t.chapterId === state.selectedChapterId);

  if (!chMeta) {
    detailEl.innerHTML = '<div class="empty-state">Chọn một chương để xem lý thuyết.</div>';
    return;
  }

  const lessons = Array.isArray(chMeta.lessons) ? chMeta.lessons : [];
  const lessonMeta = state.selectedLessonId ? findLessonMeta(chMeta.id, state.selectedLessonId) : (lessons[0] || null);
  if (lessonMeta && state.selectedLessonId !== lessonMeta.id) {
    state.selectedLessonId = lessonMeta.id;
  }
  if (lessonMeta) {
    state.lastOpenedLesson = { chapterId: chMeta.id, lessonId: lessonMeta.id };
    saveJsonStorage(STORAGE_KEYS.LAST_LESSON, state.lastOpenedLesson);
  }
  const lessonTheory = (theory && theory.lessons && lessonMeta && theory.lessons[lessonMeta.id]) ? theory.lessons[lessonMeta.id] : null;

  const prog = computeProgress(chMeta.id);
  const progressHtml = `
    <div class="mini-progress" style="margin-top:10px;">
      <div class="mini-progress-head">
        <span>Tiến độ chương: ${prog.lessonPct}% bài đã học (${prog.learnedCount}/${prog.totalLessons})</span>
        <span>${prog.correctQ}/${prog.totalQ} câu đúng</span>
      </div>
      <div class="mini-progress-track">
        <div class="mini-progress-bar" style="width:${prog.lessonPct}%;"></div>
      </div>
    </div>
  `;

  const activeData = lessonTheory || theory || null;
  const videos = activeData && Array.isArray(activeData.videos) ? activeData.videos : [];
  const videoSectionHtml = videos.length
    ? `<div class="video-list">
        ${videos
          .map(
            (v) => `
          <div class="video-card" data-yt-id="${escapeHtml(v.youtubeId || '')}">
            <button type="button" class="video-trigger">
              <span>▶ ${escapeHtml(v.title)}</span>
              <span style="font-size:0.78rem; color:var(--text-soft);">${escapeHtml(v.duration || '')}</span>
            </button>
          </div>`
          )
          .join('')}
       </div>`
    : `<div class="video-placeholder">Chưa gắn video — thêm <code>youtubeId</code> vào <code>data/theory.json</code>.</div>`;

  const headerTitle = lessonMeta ? `Bài ${lessonMeta.number}: ${lessonMeta.title}` : chMeta.name;
  const headerKicker = lessonMeta
    ? `Lớp ${chMeta.grade} · Chương ${chMeta.order}: ${chMeta.name}`
    : `Lớp ${chMeta.grade} · Chương ${chMeta.order}`;

  const isLearned = lessonMeta ? state.learnedLessons.has(lessonMeta.id) : false;

  const flat = getAllLessonsFlat();
  const flatIdx = lessonMeta ? flat.findIndex((x) => x.lesson.id === lessonMeta.id) : -1;
  const prevItem = flatIdx > 0 ? flat[flatIdx - 1] : null;
  const nextItem = flatIdx >= 0 && flatIdx < flat.length - 1 ? flat[flatIdx + 1] : null;

  const lessonNavHtml = lessonMeta
    ? `<div class="theory-lesson-nav">
        <button type="button" class="btn btn-surface btn-sm" id="btn-prev-lesson" ${prevItem ? '' : 'disabled'}>← ${prevItem ? `Bài ${prevItem.lesson.number}: ${escapeHtml(prevItem.lesson.title)}` : 'Bài trước'}</button>
        <button type="button" class="btn btn-surface btn-sm" id="btn-next-lesson" ${nextItem ? '' : 'disabled'}>${nextItem ? `Bài ${nextItem.lesson.number}: ${escapeHtml(nextItem.lesson.title)}` : 'Bài tiếp'} →</button>
      </div>`
    : '';

  const actionsHtml = `
    <div class="theory-lesson-actions">
      ${lessonMeta ? `<button type="button" class="btn btn-surface btn-sm btn-learned ${isLearned ? 'is-learned' : ''}" id="btn-toggle-learned">${isLearned ? 'Đã học ✓' : 'Đánh dấu đã học bài này'}</button>` : '<span></span>'}
      <button type="button" class="btn btn-primary btn-sm" id="btn-go-chapter-questions">${lessonMeta ? 'Luyện tập bài này →' : 'Luyện tập chương này →'}</button>
    </div>
    ${lessonNavHtml}
  `;

  if (!activeData) {
    detailEl.innerHTML = `
      <div class="theory-detail-header">
        <div class="theory-kicker">${escapeHtml(headerKicker)}</div>
        <h3 class="theory-detail-title">${escapeHtml(headerTitle)}</h3>
        ${progressHtml}
      </div>
      <h4 class="theory-subhead" style="margin-top:0;">Video bài giảng</h4>
      ${videoSectionHtml}
      <div class="empty-state" style="margin-top:16px;">
        Chưa có thẻ lý thuyết cho bài này. Hiện có sẵn ở: Động học (10), Dao động (11), Vật lí nhiệt (12).
      </div>
      ${actionsHtml}
    `;
  } else {
    const shortNotes = activeData.shortNotes || [];
    const formulas = activeData.formulas || [];
    const traps = activeData.commonTraps || activeData.traps || [];
    const shortNotesHtml = shortNotes.map((n) => `<li>${escapeHtml(n)}</li>`).join('');
    const formulasHtml = formulas
      .map(
        (f) => `
        <div class="formula-card">
          <div class="formula-name">${escapeHtml(f.name)}</div>
          <div class="formula-math">$$${f.latex}$$</div>
        </div>`
      )
      .join('');
    const trapsHtml = traps.map((t) => `<li>${escapeHtml(t)}</li>`).join('');

    detailEl.innerHTML = `
      <div class="theory-detail-header">
        <div class="theory-kicker">${escapeHtml(headerKicker)}</div>
        <h3 class="theory-detail-title">${escapeHtml(headerTitle)}</h3>
        ${!lessonTheory && theory && theory.summary ? `<p class="theory-summary">${escapeHtml(theory.summary)}</p>` : ''}
        ${progressHtml}
      </div>

      <h4 class="theory-subhead" style="margin-top:0;">Video bài giảng</h4>
      ${videoSectionHtml}

      ${shortNotesHtml ? `<h4 class="theory-subhead">Lý thuyết ngắn</h4><ul class="short-notes-list">${shortNotesHtml}</ul>` : ''}

      ${formulasHtml ? `<h4 class="theory-subhead">Tóm tắt công thức</h4><div class="formula-list">${formulasHtml}</div>` : ''}

      ${trapsHtml ? `<div class="theory-traps"><h4>Bẫy thường gặp</h4><ul>${trapsHtml}</ul></div>` : ''}

      ${actionsHtml}
    `;
  }

  const toggleLearnedBtn = document.getElementById('btn-toggle-learned');
  if (toggleLearnedBtn && lessonMeta) {
    toggleLearnedBtn.addEventListener('click', () => {
      if (state.learnedLessons.has(lessonMeta.id)) {
        state.learnedLessons.delete(lessonMeta.id);
      } else {
        state.learnedLessons.add(lessonMeta.id);
        recordStudyActivity();
      }
      saveJsonStorage(STORAGE_KEYS.LEARNED_LESSONS, Array.from(state.learnedLessons));
      scheduleCloudSync();
      renderTheoryRoadmap();
      renderTheoryDetail();
      renderHomeStats();
      renderDailyQuestion();
    });
  }

  const prevLessonBtn = document.getElementById('btn-prev-lesson');
  if (prevLessonBtn && prevItem) {
    prevLessonBtn.addEventListener('click', () => {
      state.selectedChapterId = prevItem.chapterId;
      state.selectedLessonId = prevItem.lesson.id;
      state.expandedChapterIds.add(prevItem.chapterId);
      state.mobileTheoryGrade = prevItem.grade;
      syncMobileGradeChips();
      renderTheoryRoadmap();
      renderTheoryDetail();
      document.getElementById('theory-detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
  const nextLessonBtn = document.getElementById('btn-next-lesson');
  if (nextLessonBtn && nextItem) {
    nextLessonBtn.addEventListener('click', () => {
      state.selectedChapterId = nextItem.chapterId;
      state.selectedLessonId = nextItem.lesson.id;
      state.expandedChapterIds.add(nextItem.chapterId);
      state.mobileTheoryGrade = nextItem.grade;
      syncMobileGradeChips();
      renderTheoryRoadmap();
      renderTheoryDetail();
      document.getElementById('theory-detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // Lazy-load YouTube iframe (chỉ tải khi người dùng bấm xem)
  detailEl.querySelectorAll('.video-card').forEach((card) => {
    const trigger = card.querySelector('.video-trigger');
    const ytId = card.dataset.ytId;
    if (!trigger || !ytId) return;
    trigger.addEventListener('click', () => {
      card.innerHTML = `
        <div class="video-frame-wrap">
          <iframe
            src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?rel=0"
            title="Video bài giảng Vật lý"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
            loading="lazy"
          ></iframe>
        </div>
      `;
    });
  });

  const jumpBtn = document.getElementById('btn-go-chapter-questions');
  if (jumpBtn) {
    jumpBtn.addEventListener('click', () => {
      state.track = 'bai_hoc';
      state.examSub = 'all';
      syncTrackButtonsUI();
      state.filters.grade = String(chMeta.grade);
      document.getElementById('filter-grade').value = state.filters.grade;
      updateChapterFilterOptions();
      state.filters.chapterId = chMeta.id;
      document.getElementById('filter-chapter').value = chMeta.id;
      updateLessonFilterOptions();
      state.filters.lessonId = lessonMeta ? lessonMeta.id : 'all';
      const lSel = document.getElementById('filter-lesson');
      if (lSel) lSel.value = state.filters.lessonId;
      state.statusFilter = 'all';
      state.filters.reviewOnly = false;
      state.focusIndex = 0;
      switchTab('practice');
      renderQuestions();
    });
  }

  renderMath(detailEl);
}

/* Tab Luyện tập */
function syncTrackButtonsUI() {
  const trackSel = document.getElementById('track-select');
  if (trackSel) trackSel.value = state.track;
  document.querySelectorAll('[data-track]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.track === state.track);
  });
  document.getElementById('exam-subfilter').hidden = state.track !== 'exam';
  document.querySelectorAll('[data-exam-sub]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.examSub === state.examSub);
  });
}

function syncViewButtonsUI() {
  document.querySelectorAll('[data-view]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.view === state.viewMode);
  });
}

function setFilterPanelOpen(open) {
  state.isFilterOpen = Boolean(open);
  const shell = document.getElementById('filter-collapse');
  const btn = document.getElementById('btn-toggle-filters');
  shell.classList.toggle('is-open', state.isFilterOpen);
  shell.setAttribute('aria-hidden', String(!state.isFilterOpen));
  btn.setAttribute('aria-expanded', String(state.isFilterOpen));
}

function updateChapterFilterOptions() {
  const select = document.getElementById('filter-chapter');
  const selectedGrade = state.filters.grade;
  const previousValue = state.filters.chapterId;

  select.innerHTML = '<option value="all">Tất cả chương</option>';
  if (!state.chaptersData) return;

  const gradesToShow = selectedGrade === 'all'
    ? state.chaptersData.grades
    : state.chaptersData.grades.filter((g) => String(g.grade) === String(selectedGrade));

  gradesToShow.forEach((gradeObj) => {
    if (selectedGrade === 'all') {
      const group = document.createElement('optgroup');
      group.label = gradeObj.title;
      gradeObj.chapters.forEach((ch) => {
        const opt = document.createElement('option');
        opt.value = ch.id;
        opt.textContent = `Chương ${ch.order}: ${ch.name}`;
        group.appendChild(opt);
      });
      select.appendChild(group);
    } else {
      gradeObj.chapters.forEach((ch) => {
        const opt = document.createElement('option');
        opt.value = ch.id;
        opt.textContent = `Chương ${ch.order}: ${ch.name}`;
        select.appendChild(opt);
      });
    }
  });

  const stillValid = Array.from(select.options).some((opt) => opt.value === previousValue);
  state.filters.chapterId = stillValid ? previousValue : 'all';
  select.value = state.filters.chapterId;
}

function populateProvinceFilter() {
  const select = document.getElementById('filter-province');
  const prev = state.filters.province;
  const provinces = Array.from(new Set(state.questions.map((q) => q.province).filter(Boolean)));
  select.innerHTML = '<option value="all">Tất cả</option>';
  provinces.forEach((prov) => {
    const opt = document.createElement('option');
    opt.value = prov;
    opt.textContent = prov;
    select.appendChild(opt);
  });
  state.filters.province = provinces.includes(prev) ? prev : 'all';
  select.value = state.filters.province;
}

function getFilteredQuestions() {
  const f = state.filters;
  const activeReview = f.reviewOnly || state.statusFilter === 'review';
  const list = state.questions.filter((q) => {
    if (!activeReview && state.statusFilter !== 'wrong') {
      const cat = resolveCategory(q);
      if (state.track === 'exam') {
        if (state.examSub === 'all' && cat !== 'giua_ki' && cat !== 'cuoi_ki') return false;
        if (state.examSub !== 'all' && cat !== state.examSub) return false;
      } else if (cat !== state.track) {
        return false;
      }
    }
    if (f.grade !== 'all' && String(q.grade) !== String(f.grade)) return false;
    if (f.chapterId !== 'all' && q.chapterId !== f.chapterId) return false;
    if (f.lessonId && f.lessonId !== 'all' && q.lessonId !== f.lessonId) return false;
    if (f.level !== 'all' && q.level !== f.level) return false;
    if (f.type !== 'all' && q.type !== f.type) return false;
    if (f.province !== 'all' && q.province !== f.province) return false;
    if (activeReview && !state.reviewIds.has(q.id)) return false;
    if (state.statusFilter === 'unseen' && getQuestionStatus(q) !== 'unseen') return false;
    if (state.statusFilter === 'wrong' && getQuestionStatus(q) !== 'wrong') return false;
    return true;
  });

  if (activeReview) {
    list.sort((a, b) => {
      const dueA = isQuestionDue(a.id) ? 1 : 0;
      const dueB = isQuestionDue(b.id) ? 1 : 0;
      if (dueB !== dueA) return dueB - dueA;
      const wA = (state.reviewMeta[a.id] && state.reviewMeta[a.id].wrongCount) || 0;
      const wB = (state.reviewMeta[b.id] && state.reviewMeta[b.id].wrongCount) || 0;
      return wB - wA;
    });
  } else if (state.shuffleOrder) {
    list.sort((a, b) => (state.shuffleOrder[a.id] || 0) - (state.shuffleOrder[b.id] || 0));
  }
  return list;
}

function updateFilterBadges() {
  document.querySelectorAll('.review-count-val').forEach((el) => {
    el.textContent = String(state.reviewIds.size);
  });
  const reviewBtn = document.getElementById('btn-review-toggle');
  if (reviewBtn) {
    reviewBtn.classList.toggle('is-active', state.filters.reviewOnly);
    reviewBtn.setAttribute('aria-pressed', String(state.filters.reviewOnly));
  }

  const unseenCount = state.questions.filter((q) => getQuestionStatus(q) === 'unseen').length;
  const wrongCount = state.questions.filter((q) => getQuestionStatus(q) === 'wrong').length;
  const unseenEl = document.getElementById('unseen-count-val');
  const wrongEl = document.getElementById('wrong-count-val');
  const retryBtn = document.getElementById('btn-retry-wrong');
  if (unseenEl) unseenEl.textContent = String(unseenCount);
  if (wrongEl) wrongEl.textContent = String(wrongCount);
  if (retryBtn) retryBtn.hidden = wrongCount === 0;
  document.querySelectorAll('[data-status-filter]').forEach((b) => {
    const sf = b.dataset.statusFilter;
    const isAct = sf === state.statusFilter || (sf === 'review' && state.filters.reviewOnly);
    b.classList.toggle('is-active', isAct);
  });

  const activeKeys = ['grade', 'chapterId', 'lessonId', 'level', 'type', 'province'].filter((k) => state.filters[k] !== 'all');
  const totalActive = activeKeys.length + (state.statusFilter !== 'all' ? 1 : 0);
  const badge = document.getElementById('active-filter-badge');
  badge.textContent = String(totalActive);
  badge.hidden = totalActive === 0;

  const summaryBtn = document.getElementById('active-filter-summary');
  const parts = [];
  if (state.filters.grade !== 'all') parts.push(`Lớp ${state.filters.grade}`);
  if (state.filters.chapterId !== 'all') {
    const ch = findChapterMeta(state.filters.chapterId);
    if (ch) parts.push(ch.name);
  }
  if (state.filters.level !== 'all') parts.push(state.filters.level);
  if (state.filters.type !== 'all') parts.push(state.filters.type);
  if (state.filters.province !== 'all') parts.push(state.filters.province);
  if (parts.length) {
    summaryBtn.textContent = parts.join(' · ');
    summaryBtn.hidden = false;
  } else {
    summaryBtn.hidden = true;
  }
}

function updateMcqScoreBanner(filtered) {
  const mcqs = filtered.filter((q) => q.type === 'Trắc nghiệm');
  const actionsEl = document.getElementById('mcq-global-actions');
  const scoreEl = document.getElementById('score-banner');
  const gradeAllBtn = document.getElementById('btn-grade-all');

  if (!mcqs.length) {
    actionsEl.hidden = true;
    scoreEl.hidden = true;
    return;
  }

  actionsEl.hidden = false;
  gradeAllBtn.hidden = state.viewMode === 'focus' && mcqs.length <= 1;

  const graded = mcqs.filter((q) => state.mcqGraded[q.id]);
  if (!graded.length) {
    scoreEl.hidden = true;
    return;
  }
  const correct = graded.filter((q) => state.mcqSelections[q.id] === q.correctAnswer).length;
  const score10 = ((correct / mcqs.length) * 10).toFixed(1).replace('.', ',');
  scoreEl.textContent = `${correct}/${mcqs.length} đúng · ${score10}đ`;
  scoreEl.hidden = false;
}

function gradeMcqQuestion(q) {
  const chosen = state.mcqSelections[q.id];
  if (!chosen) return false;
  state.mcqGraded[q.id] = true;
  state.gradedIds.add(q.id);
  saveJsonStorage(STORAGE_KEYS.GRADED_IDS, Array.from(state.gradedIds));
  scheduleCloudSync();
  const isCorrect = chosen === q.correctAnswer;
  recordSpacedRepetition(q.id, isCorrect);
  if (!isCorrect) {
    state.reviewIds.add(q.id);
    saveJsonStorage(STORAGE_KEYS.REVIEW_IDS, Array.from(state.reviewIds));
  }
  recordStudyActivity();
  return true;
}

function buildExaminerPrompt(q, studentAnswer) {
  const chMeta = findChapterMeta(q.chapterId);
  const chapterLabel = chMeta ? `Chương ${chMeta.order}: ${chMeta.name}` : q.chapterName || '';
  const stepsText = (q.steps || []).map((s, idx) => `${idx + 1}. ${s}`).join('\n');
  const rubricText = (q.rubric || []).map((r) => `- ${r}`).join('\n');
  const answerText = studentAnswer && studentAnswer.trim()
    ? studentAnswer.trim()
    : '(Mình sẽ đính kèm ảnh chụp bài làm viết tay bên dưới — hãy đọc ảnh và chấm giúp mình.)';

  return [
    'Hãy đóng vai giám khảo chấm thi Học sinh giỏi Vật lí THPT. Chấm bài làm sau dựa trên đề bài và đáp án chuẩn:',
    '1. Chỉ ra BƯỚC SAI ĐẦU TIÊN (nếu có) và giải thích ngắn gọn lý do.',
    '2. Kiểm tra đổi đơn vị, quy ước dấu và điều kiện biên / điều kiện áp dụng.',
    '3. Chấm điểm từng phần theo thang điểm và tổng kết điểm đạt được.',
    '4. Gợi ý cách trình bày gọn, chặt chẽ hơn.',
    '',
    '--- ĐỀ BÀI ---',
    `[Lớp ${q.grade}${chapterLabel ? ` - ${chapterLabel}` : ''}]`,
    q.question,
    '',
    '--- BÀI LÀM ---',
    answerText,
    '',
    '--- ĐÁP ÁN & THANG ĐIỂM GỐC ---',
    stepsText || '(Chưa có lời giải mẫu)',
    rubricText ? `\nThang điểm:\n${rubricText}` : '',
    q.trap ? `\nLưu ý bẫy:\n${q.trap}` : ''
  ].filter(Boolean).join('\n').trim();
}

function buildAccordionHtml(title, innerHtml, isOpen = false) {
  return `
    <div class="accordion ${isOpen ? 'is-open' : ''}">
      <button type="button" class="accordion-trigger" aria-expanded="${isOpen}">
        <span>${escapeHtml(title)}</span>
        <svg class="accordion-chevron" viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M5 7.5l5 5 5-5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <div class="accordion-content">
        <div class="accordion-inner"><div class="accordion-body">${innerHtml}</div></div>
      </div>
    </div>
  `;
}

function buildQuestionCardHtml(q) {
  const chMeta = findChapterMeta(q.chapterId);
  const metaParts = [`Lớp ${q.grade}`];
  if (chMeta) metaParts.push(chMeta.name);
  else if (q.chapterName) metaParts.push(q.chapterName);
  if (q.lessonId) {
    const lm = findLessonMeta(q.chapterId, q.lessonId);
    if (lm) metaParts.push(`Bài ${lm.number}`);
  }
  if (q.level) metaParts.push(q.level);
  if (q.province) metaParts.push(q.province);

  const isMarkedReview = state.reviewIds.has(q.id);
  const reviewDotHtml = isMarkedReview
    ? '<span class="meta-review-dot"><span class="dot-amber" aria-hidden="true"></span>Ôn lại</span>'
    : '';

  let bodyHtml = '';
  if (q.type === 'Trắc nghiệm' && q.options) {
    const chosen = state.mcqSelections[q.id] || '';
    const isGraded = Boolean(state.mcqGraded[q.id]);
    const isCorrect = isGraded && chosen === q.correctAnswer;

    const optionRows = Object.entries(q.options)
      .map(([key, val]) => {
        let cls = 'mcq-option';
        if (isGraded) {
          if (key === q.correctAnswer) cls += ' is-correct';
          else if (key === chosen && chosen !== q.correctAnswer) cls += ' is-wrong';
        } else if (key === chosen) {
          cls += ' is-selected';
        }
        return `
          <label class="${cls}">
            <input type="radio" name="mcq-${escapeHtml(q.id)}" value="${escapeHtml(key)}" ${key === chosen ? 'checked' : ''} />
            <span class="mcq-key">${escapeHtml(key)}.</span>
            <span>${escapeHtml(val)}</span>
          </label>`;
      }).join('');

    const stepsHtml = (q.steps || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('');
    const feedbackHtml = isGraded
      ? `<span class="grade-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}">${isCorrect ? 'Chính xác' : `Sai · Đáp án: ${escapeHtml(q.correctAnswer)}`}</span>`
      : '';

    bodyHtml = `
      <div class="mcq-options">${optionRows}</div>
      <div class="question-actions-row">
        <button type="button" class="btn btn-primary btn-sm btn-grade-single" data-qid="${escapeHtml(q.id)}">${isGraded ? 'Chấm lại' : 'Chấm điểm'}</button>
        ${isMarkedReview ? `<button type="button" class="btn btn-ghost btn-sm btn-unmark-review" data-qid="${escapeHtml(q.id)}">Bỏ ôn lại</button>` : ''}
        ${feedbackHtml}
      </div>
      ${buildAccordionHtml('Xem lời giải', `<div class="answer-line">Đáp án: ${escapeHtml(q.correctAnswer)}</div><ol class="step-list">${stepsHtml}</ol>${q.trap ? `<div class="trap-box"><strong>Bẫy lý thuyết</strong>${escapeHtml(q.trap)}</div>` : ''}`, isGraded)}
    `;
  } else {
    const draft = state.essayDrafts[q.id] || '';
    const hintsHtml = (q.hints || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('');
    const stepsHtml = (q.steps || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('');
    const rubricHtml = (q.rubric || []).map((r) => `<li>${escapeHtml(r)}</li>`).join('');

    bodyHtml = `
      <div class="essay-work-box">
        <label class="input-label" for="essay-${escapeHtml(q.id)}">Bài làm nháp (tùy chọn — có thể chụp ảnh gửi Gemini)</label>
        <textarea id="essay-${escapeHtml(q.id)}" class="essay-input" rows="3" data-qid="${escapeHtml(q.id)}" placeholder="Gõ tóm tắt các bước làm hoặc để trống nếu gửi ảnh viết tay...">${escapeHtml(draft)}</textarea>
      </div>
      <div class="question-actions-row">
        <button type="button" class="btn btn-primary btn-sm btn-grade-gemini" data-qid="${escapeHtml(q.id)}">Chấm bằng Gemini</button>
        <button type="button" class="btn btn-surface btn-sm btn-copy-only" data-qid="${escapeHtml(q.id)}">Chỉ copy</button>
        ${isMarkedReview ? `<button type="button" class="btn btn-ghost btn-sm btn-unmark-review" data-qid="${escapeHtml(q.id)}">Bỏ ôn lại</button>` : ''}
      </div>
      ${hintsHtml ? buildAccordionHtml('Gợi ý tư duy', `<ul class="hint-list">${hintsHtml}</ul>`, false) : ''}
      ${buildAccordionHtml('Xem lời giải', `<ol class="step-list">${stepsHtml}</ol>${rubricHtml ? `<div class="rubric-box"><h4>Thang điểm tham khảo</h4><ul class="rubric-list">${rubricHtml}</ul></div>` : ''}${q.trap ? `<div class="trap-box"><strong>Điều kiện biên &amp; bẫy</strong>${escapeHtml(q.trap)}</div>` : ''}`, false)}
    `;
  }

  return `
    <article class="question-card" data-question-id="${escapeHtml(q.id)}">
      <div class="question-meta-line">
        <div class="meta-text">${metaParts.map((p) => `<span>${escapeHtml(p)}</span>`).join('<span class="meta-sep">·</span>')}</div>
        ${reviewDotHtml}
      </div>
      <div class="question-stem">${formatQuestionHtml(q.question)}</div>
      ${bodyHtml}
    </article>
  `;
}

function updateSingleQuestionCard(qid) {
  const q = state.questions.find((item) => item.id === qid);
  const existing = document.querySelector(`.question-card[data-question-id="${CSS.escape(qid)}"]`);
  if (!q || !existing) {
    renderQuestions();
    return;
  }
  const wrap = document.createElement('div');
  wrap.innerHTML = buildQuestionCardHtml(q);
  const next = wrap.firstElementChild;
  existing.replaceWith(next);
  bindQuestionCardEvents(next);
  renderMath(next);
  updateFilterBadges();
  updateMcqScoreBanner(getFilteredQuestions());
}

function renderQuestions() {
  const listEl = document.getElementById('question-list');
  const summaryEl = document.getElementById('practice-summary');
  const focusWrap = document.getElementById('focus-progress-wrap');
  const focusBar = document.getElementById('focus-progress-bar');
  const focusNav = document.getElementById('focus-nav');
  const filtered = getFilteredQuestions();

  updateFilterBadges();
  updateMcqScoreBanner(filtered);
  summaryEl.textContent = state.filters.reviewOnly ? `Ôn lại: ${filtered.length} câu` : `${filtered.length} câu hỏi`;

  if (!filtered.length) {
    focusWrap.hidden = true;
    focusNav.hidden = true;
    listEl.innerHTML = `<div class="empty-state">Chưa có câu hỏi ở phân khu này. Bạn có thể nạp thêm đề trong <strong>Cài đặt → Nạp đề</strong>.</div>`;
    return;
  }

  let toRender = filtered;
  if (state.viewMode === 'focus') {
    state.focusIndex = Math.max(0, Math.min(state.focusIndex, filtered.length - 1));
    toRender = [filtered[state.focusIndex]];
    focusBar.style.width = `${Math.round(((state.focusIndex + 1) / filtered.length) * 100)}%`;
    focusWrap.hidden = false;
    focusNav.hidden = filtered.length <= 1;
    document.getElementById('focus-counter').textContent = `${state.focusIndex + 1} / ${filtered.length}`;
    document.getElementById('btn-focus-prev').disabled = state.focusIndex === 0;
    document.getElementById('btn-focus-next').disabled = state.focusIndex === filtered.length - 1;
  } else {
    focusWrap.hidden = true;
    focusNav.hidden = true;
  }

  listEl.innerHTML = toRender.map(buildQuestionCardHtml).join('');
  bindQuestionCardEvents(listEl);
  renderMath(listEl);
}

function bindQuestionCardEvents(root) {
  root.querySelectorAll('.accordion-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const acc = btn.closest('.accordion');
      const nextOpen = !acc.classList.contains('is-open');
      acc.classList.toggle('is-open', nextOpen);
      btn.setAttribute('aria-expanded', String(nextOpen));
    });
  });

  root.querySelectorAll('.mcq-option input[type="radio"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      const card = e.target.closest('.question-card');
      const qid = card.dataset.questionId;
      state.mcqSelections[qid] = e.target.value;
      card.querySelectorAll('.mcq-option').forEach((lbl) => {
        lbl.classList.toggle('is-selected', lbl.querySelector('input').checked && !state.mcqGraded[qid]);
      });
    });
  });

  root.querySelectorAll('.btn-grade-single').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.qid;
      const q = state.questions.find((i) => i.id === qid);
      if (!q) return;
      if (!state.mcqSelections[qid]) {
        showToast('Hãy chọn 1 đáp án trước khi chấm');
        return;
      }
      gradeMcqQuestion(q);
      updateSingleQuestionCard(qid);
    });
  });

  root.querySelectorAll('.btn-unmark-review').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.qid;
      state.reviewIds.delete(qid);
      saveJsonStorage(STORAGE_KEYS.REVIEW_IDS, Array.from(state.reviewIds));
      showToast('Đã bỏ khỏi Ôn lại');
      if (state.filters.reviewOnly) renderQuestions();
      else updateSingleQuestionCard(qid);
    });
  });

  root.querySelectorAll('.essay-input').forEach((ta) => {
    ta.addEventListener('input', () => {
      state.essayDrafts[ta.dataset.qid] = ta.value;
      saveJsonStorage(STORAGE_KEYS.ESSAY_DRAFTS, state.essayDrafts);
    });
  });

  root.querySelectorAll('.btn-grade-gemini').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const qid = btn.dataset.qid;
      const q = state.questions.find((i) => i.id === qid);
      if (!q) return;
      recordStudyActivity();
      const ta = document.getElementById(`essay-${qid}`);
      const ok = await copyText(buildExaminerPrompt(q, ta ? ta.value : state.essayDrafts[qid] || ''));
      showToast(ok ? 'Đã copy prompt — dán vào Gemini' : 'Không copy được');
      window.open('https://gemini.google.com/app', '_blank', 'noopener,noreferrer');
    });
  });

  root.querySelectorAll('.btn-copy-only').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const qid = btn.dataset.qid;
      const q = state.questions.find((i) => i.id === qid);
      if (!q) return;
      const ta = document.getElementById(`essay-${qid}`);
      const ok = await copyText(buildExaminerPrompt(q, ta ? ta.value : state.essayDrafts[qid] || ''));
      showToast(ok ? 'Đã copy prompt chấm bài' : 'Không copy được');
    });
  });
}

/* Settings drawer & Import modal */
function openSettings() {
  document.getElementById('settings-backdrop').hidden = false;
  document.getElementById('settings-drawer').hidden = false;
  document.getElementById('btn-open-settings').setAttribute('aria-expanded', 'true');
  state.wipeArmed = false;
  document.getElementById('btn-wipe-data').textContent = (I18N[state.prefs.lang] || I18N.vi).btnWipe;
}

function closeSettings() {
  document.getElementById('settings-backdrop').hidden = true;
  document.getElementById('settings-drawer').hidden = true;
  document.getElementById('btn-open-settings').setAttribute('aria-expanded', 'false');
}

function openImportModal() {
  closeSettings();
  document.getElementById('import-backdrop').hidden = false;
  document.getElementById('import-modal').hidden = false;
}

function closeImportModal() {
  document.getElementById('import-backdrop').hidden = true;
  document.getElementById('import-modal').hidden = true;
}

function normalizeQuestionItem(item, index) {
  if (!item || typeof item !== 'object') throw new Error(`Phần tử #${index + 1} không hợp lệ.`);
  const grade = Number(item.grade);
  if (![10, 11, 12].includes(grade)) throw new Error(`Câu #${index + 1}: "grade" phải là 10, 11 hoặc 12.`);
  if (!item.question || typeof item.question !== 'string') throw new Error(`Câu #${index + 1}: thiếu "question".`);
  const type = item.type === 'Tự luận' ? 'Tự luận' : 'Trắc nghiệm';
  if (type === 'Trắc nghiệm' && (!item.options || typeof item.options !== 'object')) {
    throw new Error(`Câu #${index + 1}: trắc nghiệm cần có "options".`);
  }
  const chMeta = item.chapterId ? findChapterMeta(item.chapterId) : null;
  return {
    id: item.id ? String(item.id) : `custom-${Date.now()}-${index}`,
    grade,
    chapterId: item.chapterId || `${grade}-1`,
    chapterName: item.chapterName || (chMeta ? chMeta.name : 'Tự chọn'),
    category: item.category || (item.level === 'HSG Thành phố' ? 'hsg' : 'bai_hoc'),
    level: item.level || 'Phổ thông',
    type,
    province: item.province || 'Đề tự nạp',
    question: item.question,
    options: item.options || null,
    correctAnswer: item.correctAnswer || '',
    hints: Array.isArray(item.hints) ? item.hints : [],
    steps: Array.isArray(item.steps) ? item.steps : [],
    rubric: Array.isArray(item.rubric) ? item.rubric : [],
    trap: item.trap || ''
  };
}

function showImportStatus(msg, isError) {
  const el = document.getElementById('import-status');
  el.textContent = msg;
  el.className = `import-status ${isError ? 'is-error' : 'is-success'}`;
  el.hidden = false;
}

function updateImportedUI() {
  document.getElementById('imported-count').textContent = String(state.customQuestions.length);
  document.getElementById('btn-clear-imported').hidden = state.customQuestions.length === 0;
}

function buildImportPreview() {
  const statusEl = document.getElementById('import-status');
  const previewBox = document.getElementById('import-preview-box');
  statusEl.hidden = true;
  previewBox.hidden = true;

  try {
    let rawItems = [];
    if (state.importMode === 'merged') {
      const text = document.getElementById('import-json-input').value.trim();
      if (!text) throw new Error('Hãy dán JSON hoặc chọn file .json trước.');
      const parsed = JSON.parse(text);
      rawItems = Array.isArray(parsed) ? parsed : [parsed];
    } else {
      const qText = document.getElementById('import-questions-input').value.trim();
      const aText = document.getElementById('import-answers-input').value.trim();
      if (!qText) throw new Error('Hãy nhập hoặc chọn file Đề bài (.json).');
      const qParsed = JSON.parse(qText);
      const qList = Array.isArray(qParsed) ? qParsed : [qParsed];
      const answerMap = new Map();
      if (aText) {
        const aParsed = JSON.parse(aText);
        (Array.isArray(aParsed) ? aParsed : [aParsed]).forEach((ans) => {
          if (ans && ans.id) answerMap.set(String(ans.id), ans);
        });
      }
      rawItems = qList.map((q) => (q && q.id && answerMap.has(String(q.id)) ? { ...q, ...answerMap.get(String(q.id)) } : q));
    }

    if (!rawItems.length) throw new Error('Dữ liệu JSON đang trống.');
    const items = rawItems.map(normalizeQuestionItem);
    const existingIds = new Set(state.questions.map((q) => q.id));
    let newCount = 0;
    let dupCount = 0;
    const flagged = [];

    items.forEach((it) => {
      if (existingIds.has(it.id)) dupCount += 1;
      else newCount += 1;
      if (/\[(Cần kiểm tra hình|Cần kiểm tra đáp án|AI tự giải)\]/.test(it.question)) flagged.push(it.id);
    });

    state.pendingImport = { items, newCount, dupCount, flagged };
    previewBox.innerHTML = `
      <div class="preview-stats">
        <span>Tổng: ${items.length}</span>
        <span>Mới: ${newCount}</span>
        <span>Trùng ID: ${dupCount}</span>
      </div>
      ${flagged.length ? `<ul class="preview-flags"><li>Cần đối chiếu: ${escapeHtml(flagged.join(', '))}</li></ul>` : ''}
      ${dupCount > 0 ? `<div class="preview-dup-choice"><label><input type="radio" name="dup-mode" value="overwrite" checked /> Ghi đè câu trùng</label><label><input type="radio" name="dup-mode" value="skip" /> Bỏ qua câu trùng</label></div>` : ''}
      <div class="toolbar-row" style="margin-bottom:0;">
        <button type="button" class="btn btn-primary btn-sm" id="btn-confirm-import">Lưu vào web</button>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-cancel-import">Hủy</button>
      </div>
    `;
    previewBox.hidden = false;

    document.getElementById('btn-cancel-import').onclick = () => {
      state.pendingImport = null;
      previewBox.hidden = true;
    };
    document.getElementById('btn-confirm-import').onclick = () => {
      const r = previewBox.querySelector('input[name="dup-mode"]:checked');
      const dupMode = r ? r.value : 'overwrite';
      commitPendingImport(dupMode);
    };
  } catch (err) {
    showImportStatus(`Lỗi JSON: ${err.message}`, true);
  }
}

function commitPendingImport(dupMode) {
  if (!state.pendingImport) return;
  const existingIds = new Set(state.questions.map((q) => q.id));
  let saved = 0;
  state.pendingImport.items.forEach((nq) => {
    if (existingIds.has(nq.id) && dupMode === 'skip') return;
    const idx = state.customQuestions.findIndex((c) => c.id === nq.id);
    if (idx >= 0) state.customQuestions[idx] = nq;
    else state.customQuestions.push(nq);
    saved += 1;
  });
  saveJsonStorage(STORAGE_KEYS.CUSTOM_QUESTIONS, state.customQuestions);
  syncMergedQuestions();
  populateProvinceFilter();
  updateImportedUI();
  renderDailyQuestion();
  renderQuestions();
  state.pendingImport = null;
  document.getElementById('import-preview-box').hidden = true;
  showImportStatus(`Đã lưu ${saved} câu hỏi.`, false);
  showToast(`Đã lưu ${saved} câu hỏi mới`);
}

function exportJsonFile(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function readJsonFileIntoTextarea(fileInput, textareaId) {
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById(textareaId).value = String(reader.result || '');
      showToast(`Đã nạp ${file.name}`);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  });
}

function bindEvents() {
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Home quick buttons
  document.getElementById('quick-lesson').addEventListener('click', () => {
    state.track = 'bai_hoc';
    state.filters.reviewOnly = false;
    syncTrackButtonsUI();
    switchTab('practice');
    renderQuestions();
  });
  document.getElementById('quick-exam').addEventListener('click', () => {
    state.track = 'exam';
    state.examSub = 'all';
    state.filters.reviewOnly = false;
    syncTrackButtonsUI();
    switchTab('practice');
    renderQuestions();
  });
  document.getElementById('quick-hsg').addEventListener('click', () => {
    state.track = 'hsg';
    state.filters.reviewOnly = false;
    syncTrackButtonsUI();
    switchTab('practice');
    renderQuestions();
  });

  // Article topic filter
  document.querySelectorAll('[data-article-topic]').forEach((b) => {
    b.addEventListener('click', () => {
      state.articleTopic = b.dataset.articleTopic;
      document.querySelectorAll('[data-article-topic]').forEach((p) => {
        p.classList.toggle('is-active', p.dataset.articleTopic === state.articleTopic);
      });
      renderArticles();
    });
  });

  document.getElementById('btn-close-article').addEventListener('click', closeArticleDrawer);
  document.getElementById('article-backdrop').addEventListener('click', closeArticleDrawer);

  // Theory grade chips
  document.querySelectorAll('[data-theory-grade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mobileTheoryGrade = Number(btn.dataset.theoryGrade);
      syncMobileGradeChips();
      renderTheoryRoadmap();
    });
  });

  // Practice 4 tracks
  document.querySelectorAll('[data-track]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.track = btn.dataset.track;
      state.filters.reviewOnly = false;
      state.focusIndex = 0;
      syncTrackButtonsUI();
      renderQuestions();
    });
  });

  document.querySelectorAll('[data-exam-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.examSub = btn.dataset.examSub;
      state.focusIndex = 0;
      syncTrackButtonsUI();
      renderQuestions();
    });
  });

  // Collapsible filter
  const filterWrap = document.getElementById('filter-wrap');
  document.getElementById('btn-toggle-filters').addEventListener('click', () => setFilterPanelOpen(!state.isFilterOpen));
  document.getElementById('btn-close-filters').addEventListener('click', () => setFilterPanelOpen(false));
  document.getElementById('active-filter-summary').addEventListener('click', () => setFilterPanelOpen(!state.isFilterOpen));

  document.addEventListener('click', (e) => {
    if (state.isFilterOpen && !filterWrap.contains(e.target)) setFilterPanelOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.isFilterOpen) setFilterPanelOpen(false);
      closeSettings();
      closeArticleDrawer();
      closeImportModal();
    }
    if (state.activeTab === 'practice' && state.viewMode === 'focus' && document.activeElement.tagName !== 'TEXTAREA' && document.activeElement.tagName !== 'INPUT') {
      if (e.key === 'ArrowRight') { state.focusIndex += 1; renderQuestions(); }
      else if (e.key === 'ArrowLeft') { state.focusIndex -= 1; renderQuestions(); }
    }
  });

  ['grade', 'chapter', 'level', 'type', 'province'].forEach((k) => {
    const el = document.getElementById(`filter-${k}`);
    el.addEventListener('change', (e) => {
      const key = k === 'chapter' ? 'chapterId' : k;
      state.filters[key] = e.target.value;
      if (k === 'grade') updateChapterFilterOptions();
      state.focusIndex = 0;
      renderQuestions();
    });
  });

  const reviewToggleBtn = document.getElementById('btn-review-toggle');
  if (reviewToggleBtn) reviewToggleBtn.addEventListener('click', () => {
    state.filters.reviewOnly = !state.filters.reviewOnly;
    state.focusIndex = 0;
    renderQuestions();
  });

  document.getElementById('btn-reset-filters').addEventListener('click', () => {
    state.statusFilter = 'all';
    state.filters = { grade: 'all', chapterId: 'all', lessonId: 'all', level: 'all', type: 'all', province: 'all', reviewOnly: false };
    document.getElementById('filter-grade').value = 'all';
    updateChapterFilterOptions();
    updateLessonFilterOptions();
    document.getElementById('filter-level').value = 'all';
    document.getElementById('filter-type').value = 'all';
    document.getElementById('filter-province').value = 'all';
    state.focusIndex = 0;
    renderQuestions();
    showToast('Đã đặt lại bộ lọc');
  });

  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.viewMode = btn.dataset.view;
      state.focusIndex = 0;
      syncViewButtonsUI();
      renderQuestions();
    });
  });

  document.getElementById('btn-focus-prev').addEventListener('click', () => { state.focusIndex -= 1; renderQuestions(); });
  document.getElementById('btn-focus-next').addEventListener('click', () => { state.focusIndex += 1; renderQuestions(); });

  document.getElementById('btn-grade-all').addEventListener('click', () => {
    const mcqs = getFilteredQuestions().filter((q) => q.type === 'Trắc nghiệm');
    let any = false;
    mcqs.forEach((q) => { if (state.mcqSelections[q.id]) { gradeMcqQuestion(q); any = true; } });
    if (!any) { showToast('Hãy chọn ít nhất 1 đáp án'); return; }
    renderQuestions();
    showToast('Đã chấm điểm xong');
  });

  // Settings drawer
  document.getElementById('btn-open-settings').addEventListener('click', openSettings);
  document.getElementById('btn-close-settings').addEventListener('click', closeSettings);
  document.getElementById('settings-backdrop').addEventListener('click', closeSettings);

  document.querySelectorAll('[data-theme-pref]').forEach((b) => {
    b.addEventListener('click', () => { state.prefs.theme = b.dataset.themePref; savePrefs(); });
  });
  document.querySelectorAll('[data-lang-pref]').forEach((b) => {
    b.addEventListener('click', () => { state.prefs.lang = b.dataset.langPref; savePrefs(); });
  });
  document.querySelectorAll('[data-font-pref]').forEach((b) => {
    b.addEventListener('click', () => { state.prefs.fontSize = b.dataset.fontPref; savePrefs(); });
  });
  document.getElementById('toggle-reduce-motion').addEventListener('change', (e) => {
    state.prefs.reduceMotion = e.target.checked;
    savePrefs();
  });

  document.getElementById('toggle-reminder').addEventListener('change', async (e) => {
    state.prefs.reminderEnabled = e.target.checked;
    if (e.target.checked && 'Notification' in window && Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch { /* bỏ qua */ }
    }
    savePrefs();
    setupReminderCheck();
    showToast(e.target.checked ? 'Đã bật nhắc khi mở web' : 'Đã tắt nhắc');
  });

  document.getElementById('input-reminder-time').addEventListener('change', (e) => {
    state.prefs.reminderTime = e.target.value || '20:00';
    savePrefs();
    setupReminderCheck();
  });

  document.getElementById('btn-download-ics').addEventListener('click', downloadReminderIcs);

  document.getElementById('input-nickname').addEventListener('input', (e) => {
    state.prefs.nickname = e.target.value.slice(0, 32);
    saveJsonStorage(STORAGE_KEYS.PREFS, state.prefs);
    renderHomeStats();
  });

  document.getElementById('btn-backup-progress').addEventListener('click', () => {
    exportJsonFile({
      prefs: state.prefs,
      reviewIds: Array.from(state.reviewIds),
      gradedIds: Array.from(state.gradedIds),
      streak: state.streak,
      essayDrafts: state.essayDrafts,
      customQuestions: state.customQuestions,
      learnedLessons: Array.from(state.learnedLessons),
      reviewMeta: state.reviewMeta
    }, 'vatly-backup.json');
    showToast('Đã xuất file sao lưu vatly-backup.json');
  });

  document.getElementById('input-restore-progress').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || '{}'));
        if (data.prefs) state.prefs = { ...DEFAULT_PREFS, ...data.prefs };
        if (Array.isArray(data.reviewIds)) state.reviewIds = new Set(data.reviewIds);
        if (Array.isArray(data.gradedIds)) state.gradedIds = new Set(data.gradedIds);
        if (data.streak) state.streak = data.streak;
        if (data.essayDrafts) state.essayDrafts = data.essayDrafts;
        if (Array.isArray(data.customQuestions)) state.customQuestions = data.customQuestions;
        if (Array.isArray(data.learnedLessons)) state.learnedLessons = new Set(data.learnedLessons);
        if (data.reviewMeta && typeof data.reviewMeta === 'object') state.reviewMeta = data.reviewMeta;
        if (Array.isArray(data.readArticles)) state.readArticles = new Set(data.readArticles);
        if (data.lastOpenedLesson) state.lastOpenedLesson = data.lastOpenedLesson;

        saveJsonStorage(STORAGE_KEYS.LEARNED_LESSONS, Array.from(state.learnedLessons));
        saveJsonStorage(STORAGE_KEYS.READ_ARTICLES, Array.from(state.readArticles));
        if (state.lastOpenedLesson) saveJsonStorage(STORAGE_KEYS.LAST_LESSON, state.lastOpenedLesson);
        saveJsonStorage(STORAGE_KEYS.REVIEW_META, state.reviewMeta);
        saveJsonStorage(STORAGE_KEYS.PREFS, state.prefs);
        saveJsonStorage(STORAGE_KEYS.REVIEW_IDS, Array.from(state.reviewIds));
        saveJsonStorage(STORAGE_KEYS.GRADED_IDS, Array.from(state.gradedIds));
        saveJsonStorage(STORAGE_KEYS.STREAK, state.streak);
        saveJsonStorage(STORAGE_KEYS.ESSAY_DRAFTS, state.essayDrafts);
        saveJsonStorage(STORAGE_KEYS.CUSTOM_QUESTIONS, state.customQuestions);

        syncMergedQuestions();
        applyPrefs();
        populateProvinceFilter();
        updateImportedUI();
        refreshAllProgressViews();
        scheduleCloudSync();
        showToast('Đã khôi phục tiến độ thành công');
      } catch {
        showToast('File sao lưu không hợp lệ');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  });

  document.getElementById('btn-wipe-data').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    if (!state.wipeArmed) {
      state.wipeArmed = true;
      btn.textContent = 'Bấm lần nữa để xác nhận xóa';
      return;
    }
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    state.prefs = { ...DEFAULT_PREFS };
    state.reviewIds = new Set();
    state.gradedIds = new Set();
    state.streak = { count: 0, lastDate: '' };
    state.essayDrafts = {};
    state.customQuestions = [];
    state.mcqSelections = {};
    state.mcqGraded = {};
    state.wipeArmed = false;
    syncMergedQuestions();
    applyPrefs();
    updateImportedUI();
    renderQuestions();
    closeSettings();
    showToast('Đã xóa toàn bộ dữ liệu cục bộ');
  });

  // Import modal
  document.getElementById('btn-open-import-modal').addEventListener('click', openImportModal);
  document.getElementById('btn-close-import-modal').addEventListener('click', closeImportModal);
  document.getElementById('import-backdrop').addEventListener('click', closeImportModal);

  document.getElementById('btn-export-json').addEventListener('click', () => {
    exportJsonFile(state.questions, 'questions.json');
    showToast('Đã tải questions.json tổng');
  });

  document.getElementById('btn-clear-imported').addEventListener('click', () => {
    state.customQuestions = [];
    saveJsonStorage(STORAGE_KEYS.CUSTOM_QUESTIONS, []);
    syncMergedQuestions();
    populateProvinceFilter();
    updateImportedUI();
    renderDailyQuestion();
    renderQuestions();
    showToast('Đã xóa đề tự nạp');
  });

  document.querySelectorAll('[data-import-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.importMode = btn.dataset.importMode;
      document.querySelectorAll('[data-import-mode]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.importMode === state.importMode);
      });
      document.getElementById('import-pane-merged').hidden = state.importMode !== 'merged';
      document.getElementById('import-pane-split').hidden = state.importMode !== 'split';
      document.getElementById('import-pane-prompt').hidden = state.importMode !== 'prompt';
      document.getElementById('import-action-bar').hidden = state.importMode === 'prompt';
      document.getElementById('import-preview-box').hidden = true;
    });
  });

  readJsonFileIntoTextarea(document.getElementById('import-json-file'), 'import-json-input');
  readJsonFileIntoTextarea(document.getElementById('import-questions-file'), 'import-questions-input');
  readJsonFileIntoTextarea(document.getElementById('import-answers-file'), 'import-answers-input');

  document.getElementById('btn-copy-sample-json').addEventListener('click', async () => {
    const ok = await copyText(JSON.stringify(SAMPLE_IMPORT_JSON, null, 2));
    showToast(ok ? 'Đã copy JSON mẫu' : 'Không copy được');
  });

  document.getElementById('btn-preview-import').addEventListener('click', buildImportPreview);

  const promptPreview = document.getElementById('extract-prompt-preview');
  promptPreview.value = EXTRACT_PROMPTS[state.promptMode];
  document.querySelectorAll('[data-prompt-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.promptMode = btn.dataset.promptMode;
      document.querySelectorAll('[data-prompt-mode]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.promptMode === state.promptMode);
      });
      promptPreview.value = EXTRACT_PROMPTS[state.promptMode];
    });
  });

  document.getElementById('btn-copy-extract-prompt').addEventListener('click', async () => {
    const ok = await copyText(EXTRACT_PROMPTS[state.promptMode]);
    showToast(ok ? 'Đã copy prompt tách đề' : 'Không copy được');
  });

  // Unified single toolbar: track dropdown
  const trackSelectEl = document.getElementById('track-select');
  if (trackSelectEl) {
    trackSelectEl.addEventListener('change', (e) => {
      state.track = e.target.value;
      if (state.track !== 'exam') state.examSub = 'all';
      syncTrackButtonsUI();
      state.focusIndex = 0;
      renderQuestions();
    });
  }


  // Import custom articles (.json) locally
  const importArtInput = document.getElementById('input-import-articles');
  if (importArtInput) {
    importArtInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '[]'));
          const items = Array.isArray(parsed) ? parsed : [parsed];
          const valid = items.filter((a) => a && a.id && a.title && a.topic);
          if (!valid.length) {
            showToast('File bài đọc chưa hợp lệ (cần id, title, topic)');
            return;
          }
          const byId = new Map((state.customArticles || []).map((a) => [a.id, a]));
          valid.forEach((a) => byId.set(a.id, a));
          state.customArticles = Array.from(byId.values());
          saveJsonStorage(STORAGE_KEYS.CUSTOM_ARTICLES, state.customArticles);
          syncMergedArticles();
          renderArticles();
          showToast(`Đã nhập ${valid.length} bài đọc mới`);
        } catch {
          showToast('Không đọc được file JSON bài đọc');
        }
      };
      reader.readAsText(file, 'utf-8');
      e.target.value = '';
    });
  }

  // v4: Brand logo click -> Home & scroll top
  const brandBtn = document.getElementById('btn-brand-home');
  if (brandBtn) {
    brandBtn.addEventListener('click', () => {
      closeAllOverlays();
      switchTab('home');
      window.scrollTo({ top: 0, behavior: state.prefs.reduceMotion ? 'auto' : 'smooth' });
    });
  }

  // v4: Chapter filter change updates lesson dropdown
  const chSelect = document.getElementById('filter-chapter');
  if (chSelect) {
    chSelect.addEventListener('change', () => {
      state.filters.lessonId = 'all';
      updateLessonFilterOptions();
    });
  }
  const lessonSelect = document.getElementById('filter-lesson');
  if (lessonSelect) {
    lessonSelect.addEventListener('change', (e) => {
      state.filters.lessonId = e.target.value;
      state.focusIndex = 0;
      renderQuestions();
    });
  }

  // v4: Quick review pills
  document.querySelectorAll('[data-status-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sf = btn.dataset.statusFilter;
      state.statusFilter = sf;
      state.filters.reviewOnly = sf === 'review';
      state.focusIndex = 0;
      renderQuestions();
    });
  });

  // v4: Retry wrong questions button
  const retryWrongBtn = document.getElementById('btn-retry-wrong');
  if (retryWrongBtn) {
    retryWrongBtn.addEventListener('click', () => {
      const wrongQs = state.questions.filter((q) => getQuestionStatus(q) === 'wrong');
      if (!wrongQs.length) return;
      wrongQs.forEach((q) => {
        delete state.mcqSelections[q.id];
        delete state.mcqGraded[q.id];
      });
      state.statusFilter = 'wrong';
      state.filters.reviewOnly = false;
      state.focusIndex = 0;
      renderQuestions();
      showToast(`Sẵn sàng làm lại ${wrongQs.length} câu sai`);
    });
  }

  // v4: Shuffle questions button
  const shuffleBtn = document.getElementById('btn-shuffle-questions');
  if (shuffleBtn) {
    shuffleBtn.addEventListener('click', () => {
      if (state.shuffleOrder) {
        state.shuffleOrder = null;
        shuffleBtn.setAttribute('aria-pressed', 'false');
        showToast('Đã trở về thứ tự gốc');
      } else {
        const order = {};
        state.questions.forEach((q) => { order[q.id] = Math.random(); });
        state.shuffleOrder = order;
        shuffleBtn.setAttribute('aria-pressed', 'true');
        showToast('Đã xáo trộn thứ tự câu hỏi');
      }
      state.focusIndex = 0;
      renderQuestions();
    });
  }
}


/* ==========================================================================
   Supabase Online/Offline Hybrid Sync + Auth + Admin Role Separation
   ========================================================================== */
const GUEST_SESSION_KEY = 'vatly_guest_mode_session';
let authModalMode = 'login';

function getNormalizedCloudConfig() {
  const cfg = window.VATLY_CLOUD_CONFIG;
  if (!cfg || typeof cfg !== 'object') return { url: '', key: '' };
  const rawUrl = String(cfg.supabaseUrl || '').trim();
  const cleanUrl = rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  const cleanKey = String(cfg.supabaseAnonKey || '').trim();
  return { url: cleanUrl, key: cleanKey };
}

function hasCloudConfig() {
  const { url, key } = getNormalizedCloudConfig();
  return Boolean(url && key && window.supabase && typeof window.supabase.createClient === 'function');
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function translateAuthError(err) {
  const msg = String((err && err.message) || err || '').trim();
  const low = msg.toLowerCase();
  if (low.includes('invalid login credentials')) return 'Sai email hoặc mật khẩu. Hãy kiểm tra lại.';
  if (low.includes('email not confirmed')) return 'Email chưa được xác nhận. Hãy mở hộp thư (kể cả Spam) và bấm link xác nhận.';
  if (low.includes('user already registered')) return 'Email này đã được đăng ký. Hãy chuyển sang tab Đăng nhập.';
  if (low.includes('password should be at least')) return 'Mật khẩu phải có tối thiểu 6 ký tự.';
  if (low.includes('rate limit') || low.includes('too many requests')) return 'Bạn thao tác hơi nhanh. Vui lòng đợi ít phút rồi thử lại.';
  if (low.includes('invalid api key') || low.includes('api key')) return 'Publishable key trong supabase-config.js chưa đúng.';
  if (low.includes('failed to fetch') || low.includes('network')) return 'Không kết nối được máy chủ Supabase. Kiểm tra mạng hoặc API URL.';
  return msg || 'Có lỗi xảy ra, vui lòng thử lại.';
}

function setAuthFeedback(elId, type, text) {
  const el = document.getElementById(elId);
  if (!el) return;
  if (!text) {
    el.hidden = true;
    el.textContent = '';
    el.className = 'auth-feedback';
    return;
  }
  el.hidden = false;
  el.textContent = text;
  el.className = `auth-feedback is-${type || 'info'}`;
}

function setAuthModalMode(mode) {
  const allowed = ['login', 'signup', 'forgot', 'reset'];
  authModalMode = allowed.includes(mode) ? mode : 'login';

  const tabs = document.querySelector('.auth-tabs');
  const loginTab = document.getElementById('auth-tab-login');
  const signupTab = document.getElementById('auth-tab-signup');
  const emailWrap = document.getElementById('modal-auth-email-wrap');
  const pwWrap = document.getElementById('modal-auth-password-wrap');
  const pwLabel = document.getElementById('modal-auth-password-label');
  const forgotBtn = document.getElementById('btn-modal-forgot');
  const confirmWrap = document.getElementById('modal-auth-confirm-wrap');
  const submitBtn = document.getElementById('btn-modal-auth-submit');
  const backBtn = document.getElementById('btn-modal-back-login');
  const pwInput = document.getElementById('modal-auth-password');
  const titleEl = document.getElementById('auth-modal-title');
  const subEl = document.getElementById('auth-modal-sub');

  const isLogin = authModalMode === 'login';
  const isSignup = authModalMode === 'signup';
  const isForgot = authModalMode === 'forgot';
  const isReset = authModalMode === 'reset';

  if (tabs) tabs.hidden = isForgot || isReset;
  if (loginTab) {
    loginTab.classList.toggle('is-active', isLogin);
    loginTab.setAttribute('aria-selected', String(isLogin));
  }
  if (signupTab) {
    signupTab.classList.toggle('is-active', isSignup);
    signupTab.setAttribute('aria-selected', String(isSignup));
  }
  if (emailWrap) emailWrap.hidden = isReset;
  if (pwWrap) pwWrap.hidden = isForgot;
  if (confirmWrap) confirmWrap.hidden = !(isSignup || isReset);
  if (forgotBtn) forgotBtn.hidden = !isLogin;
  if (backBtn) backBtn.hidden = !isForgot;

  if (pwLabel) {
    pwLabel.textContent = isReset ? 'Mật khẩu mới (tối thiểu 6 ký tự)' : 'Mật khẩu (tối thiểu 6 ký tự)';
  }
  if (pwInput) {
    pwInput.setAttribute('autocomplete', (isSignup || isReset) ? 'new-password' : 'current-password');
    if (isReset) pwInput.value = '';
  }
  if (submitBtn) {
    if (isSignup) submitBtn.textContent = 'Tạo tài khoản';
    else if (isForgot) submitBtn.textContent = 'Gửi link đặt lại mật khẩu';
    else if (isReset) submitBtn.textContent = 'Lưu mật khẩu mới';
    else submitBtn.textContent = 'Đăng nhập';
  }
  if (titleEl) {
    if (isForgot) titleEl.textContent = 'Quên mật khẩu?';
    else if (isReset) titleEl.textContent = 'Đặt mật khẩu mới';
    else titleEl.textContent = 'Chào mừng đến với Vật Lý';
  }
  if (subEl) {
    if (isForgot) subEl.textContent = 'Nhập email đã đăng ký để nhận link đặt lại mật khẩu.';
    else if (isReset) subEl.textContent = 'Nhập mật khẩu mới cho tài khoản của bạn.';
    else subEl.textContent = 'Đăng nhập để lưu tiến độ học và đồng bộ giữa các thiết bị.';
  }
  setAuthFeedback('modal-auth-feedback', 'info', '');
}

function openAuthModal(mode) {
  const backdrop = document.getElementById('auth-modal-backdrop');
  const modal = document.getElementById('auth-modal');
  if (!backdrop || !modal) return;
  setAuthModalMode(mode || 'login');
  backdrop.hidden = false;
  modal.hidden = false;
  if (!hasCloudConfig()) {
    setAuthFeedback(
      'modal-auth-feedback',
      'error',
      'Chưa kết nối Supabase (supabase-config.js còn trống hoặc SDK chưa tải được). Bạn có thể chọn "Dùng chế độ khách (không lưu dữ liệu)" bên dưới.'
    );
  }
  const emailEl = document.getElementById('modal-auth-email');
  if (emailEl) setTimeout(() => emailEl.focus(), 60);
}

function closeAuthModal() {
  const backdrop = document.getElementById('auth-modal-backdrop');
  const modal = document.getElementById('auth-modal');
  if (backdrop) backdrop.hidden = true;
  if (modal) modal.hidden = true;
}

function enterGuestMode() {
  state.guestMode = true;
  state.cloudUser = null;
  state.cloudRole = 'guest';
  try { sessionStorage.setItem(GUEST_SESSION_KEY, '1'); } catch {}
  resetInMemoryProgress();
  refreshAllProgressViews();
  closeAuthModal();
  updateCloudUI('Đang ở chế độ khách — dữ liệu phiên này sẽ không được lưu trữ.');
  showToast('Đã vào chế độ khách (không lưu dữ liệu)');
}

function updateCloudUI(msgOverride) {
  const badge = document.getElementById('cloud-role-badge');
  const statusEl = document.getElementById('cloud-status-text');
  const outBox = document.getElementById('cloud-logged-out-box');
  const inBox = document.getElementById('cloud-logged-in-box');
  const emailEl = document.getElementById('cloud-user-email');
  const adminGrp = document.getElementById('settings-admin-group');

  if (!badge || !statusEl || !outBox || !inBox) return;

  if (!hasCloudConfig()) {
    badge.textContent = state.guestMode ? 'Khách' : 'Offline';
    badge.dataset.status = '';
    statusEl.textContent = msgOverride || 'Chưa cấu hình supabase-config.js — chưa thể đăng nhập trực tuyến.';
    outBox.hidden = false;
    inBox.hidden = true;
    if (adminGrp) adminGrp.hidden = true;
    return;
  }

  if (state.cloudUser) {
    outBox.hidden = true;
    inBox.hidden = false;
    if (emailEl) emailEl.textContent = state.cloudUser.email || 'Đã đăng nhập';
    const isAdmin = state.cloudRole === 'admin';
    badge.textContent = isAdmin ? 'Admin' : 'Thành viên';
    badge.dataset.status = isAdmin ? 'in_progress' : 'next';
    statusEl.textContent = msgOverride || (isAdmin
      ? 'Đã xác thực quyền Admin từ máy chủ. Bạn có quyền quản lý đề và bài đọc.'
      : 'Đã kết nối đám mây — tiến độ tự động sao lưu giữa các thiết bị.');
    if (adminGrp) adminGrp.hidden = !isAdmin;
  } else {
    outBox.hidden = false;
    inBox.hidden = true;
    badge.textContent = state.guestMode ? 'Khách' : 'Chưa đăng nhập';
    badge.dataset.status = '';
    statusEl.textContent = msgOverride || (state.guestMode
      ? 'Đang ở chế độ khách — dữ liệu sẽ không được lưu trữ.'
      : 'Chưa đăng nhập — bấm "Mở bảng đăng nhập / tạo tài khoản" hoặc đăng nhập bên dưới.');
    if (adminGrp) adminGrp.hidden = true;
  }
  const localHint = document.getElementById('local-profile-hint');
  if (localHint) {
    if (state.cloudUser) {
      localHint.textContent = 'Đang đồng bộ theo tài khoản ' + (state.cloudUser.email || '') + '.';
    } else if (state.guestMode) {
      localHint.textContent = 'Đang ở chế độ khách — tiến độ phiên này không được lưu.';
    } else {
      localHint.textContent = 'Chưa đăng nhập — tiến độ hiện tại là dữ liệu cục bộ.';
    }
  }
}

async function fetchUserRole() {
  if (!state.cloudClient || !state.cloudUser) {
    state.cloudRole = 'guest';
    return 'guest';
  }
  try {
    const { data, error } = await state.cloudClient
      .from('profiles')
      .select('role, display_name')
      .eq('id', state.cloudUser.id)
      .maybeSingle();
    if (error || !data) {
      state.cloudRole = 'user';
      return 'user';
    }
    state.cloudRole = data.role === 'admin' ? 'admin' : 'user';
    if (data.display_name && !state.prefs.nickname) {
      state.prefs.nickname = data.display_name;
      saveJsonStorage(STORAGE_KEYS.PREFS, state.prefs);
      applyPrefs();
    }
    return state.cloudRole;
  } catch {
    state.cloudRole = 'user';
    return 'user';
  }
}

async function pushCloudProgress() {
  if (!state.cloudClient || !state.cloudUser) return;
  try {
    await state.cloudClient.from('user_progress').upsert({
      user_id: state.cloudUser.id,
      learned_lessons: Array.from(state.learnedLessons),
      graded_ids: Array.from(state.gradedIds),
      review_ids: Array.from(state.reviewIds),
      review_meta: state.reviewMeta || {},
      streak: state.streak || { count: 0, lastDate: '' },
      last_opened_lesson: state.lastOpenedLesson || null,
      read_articles: Array.from(state.readArticles),
      prefs: state.prefs,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });
  } catch {
    // Ngoại tuyến -> vẫn an toàn trong localStorage
  }
}

function scheduleCloudSync() {
  if (!state.cloudClient || !state.cloudUser) return;
  clearTimeout(state.cloudSyncTimer);
  state.cloudSyncTimer = setTimeout(() => { pushCloudProgress(); }, 800);
}

async function pullAndMergeCloudProgress() {
  if (!state.cloudClient || !state.cloudUser) return;
  const uid = state.cloudUser.id;
  let lastUid = '';
  try { lastUid = localStorage.getItem(ACTIVE_CLOUD_USER_KEY) || ''; } catch {}
  const isSameAccount = Boolean(lastUid && lastUid === uid);

  try {
    const { data, error } = await state.cloudClient
      .from('user_progress')
      .select('*')
      .eq('user_id', uid)
      .maybeSingle();

    if (error) {
      updateCloudUI('Không tải được tiến độ từ đám mây: ' + (error.message || 'Lỗi quyền truy cập (403)'));
      return;
    }

    if (!data) {
      // Tài khoản mới chưa có tiến độ trên Supabase
      if (!isSameAccount) {
        resetInMemoryProgress();
        clearLocalProgressStorage();
      }
      try { localStorage.setItem(ACTIVE_CLOUD_USER_KEY, uid); } catch {}
      saveCurrentProgressToLocal();
      refreshAllProgressViews();
      await pushCloudProgress();
      return;
    }

    // Luôn ưu tiên dữ liệu của đúng tài khoản đang đăng nhập (tránh dính tiến độ tài khoản trước)
    if (isSameAccount) {
      if (Array.isArray(data.learned_lessons)) data.learned_lessons.forEach((x) => state.learnedLessons.add(x));
      if (Array.isArray(data.graded_ids)) data.graded_ids.forEach((x) => state.gradedIds.add(x));
      if (Array.isArray(data.review_ids)) data.review_ids.forEach((x) => state.reviewIds.add(x));
      if (Array.isArray(data.read_articles)) data.read_articles.forEach((x) => state.readArticles.add(x));
      if (data.review_meta && typeof data.review_meta === 'object') {
        state.reviewMeta = { ...data.review_meta, ...state.reviewMeta };
      }
      if (data.streak && (data.streak.count || 0) > (state.streak.count || 0)) {
        state.streak = data.streak;
      }
      if (!state.lastOpenedLesson && data.last_opened_lesson) {
        state.lastOpenedLesson = data.last_opened_lesson;
      }
    } else {
      state.learnedLessons = new Set(Array.isArray(data.learned_lessons) ? data.learned_lessons : []);
      state.gradedIds = new Set(Array.isArray(data.graded_ids) ? data.graded_ids : []);
      state.reviewIds = new Set(Array.isArray(data.review_ids) ? data.review_ids : []);
      state.readArticles = new Set(Array.isArray(data.read_articles) ? data.read_articles : []);
      state.reviewMeta = (data.review_meta && typeof data.review_meta === 'object') ? data.review_meta : {};
      state.streak = data.streak && typeof data.streak === 'object' ? data.streak : { count: 0, lastDate: '' };
      state.lastOpenedLesson = data.last_opened_lesson || null;
      state.essayDrafts = {};
      clearLocalProgressStorage();
    }

    try { localStorage.setItem(ACTIVE_CLOUD_USER_KEY, uid); } catch {}
    saveCurrentProgressToLocal();
    refreshAllProgressViews();
    if (isSameAccount) await pushCloudProgress();
  } catch {
    // Im lặng khi ngoại tuyến
  }
}

async function pullCloudContent() {
  if (!state.cloudClient) return;
  try {
    const [qRes, aRes] = await Promise.all([
      state.cloudClient.from('questions').select('payload'),
      state.cloudClient.from('articles').select('payload')
    ]);
    if (qRes && !qRes.error && Array.isArray(qRes.data) && qRes.data.length) {
      const cloudQs = qRes.data.map((r) => r.payload).filter(Boolean);
      const map = new Map(state.baseQuestions.map((q) => [q.id, q]));
      cloudQs.forEach((q) => map.set(q.id, q));
      state.baseQuestions = Array.from(map.values());
      syncMergedQuestions();
      populateProvinceFilter();
      renderQuestions();
    }
    if (aRes && !aRes.error && Array.isArray(aRes.data) && aRes.data.length) {
      const cloudAs = aRes.data.map((r) => r.payload).filter(Boolean);
      const map = new Map(state.baseArticles.map((a) => [a.id, a]));
      cloudAs.forEach((a) => map.set(a.id, a));
      state.baseArticles = Array.from(map.values());
      syncMergedArticles();
      renderArticles();
    }
  } catch {
    // Dùng dữ liệu JSON tĩnh khi ngoại tuyến
  }
}

async function performSignIn(email, password, feedbackElId, triggerBtn) {
  if (!hasCloudConfig()) {
    const msg = 'Chưa cấu hình supabase-config.js nên không thể đăng nhập. Hãy dán API URL và Publishable key vào file supabase-config.js.';
    setAuthFeedback(feedbackElId, 'error', msg);
    showToast(msg);
    return false;
  }
  const cleanEmail = String(email || '').trim();
  const cleanPassword = String(password || '');
  if (!isValidEmail(cleanEmail)) {
    setAuthFeedback(feedbackElId, 'error', 'Email chưa đúng định dạng.');
    return false;
  }
  if (cleanPassword.length < 6) {
    setAuthFeedback(feedbackElId, 'error', 'Mật khẩu phải có tối thiểu 6 ký tự.');
    return false;
  }

  const origText = triggerBtn ? triggerBtn.textContent : '';
  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.textContent = 'Đang đăng nhập...';
  }
  setAuthFeedback(feedbackElId, 'info', 'Đang kiểm tra tài khoản...');

  try {
    const { data, error } = await state.cloudClient.auth.signInWithPassword({
      email: cleanEmail,
      password: cleanPassword
    });
    if (error) {
      const viErr = translateAuthError(error);
      setAuthFeedback(feedbackElId, 'error', 'Đăng nhập thất bại: ' + viErr);
      showToast('Đăng nhập thất bại');
      return false;
    }

    state.cloudUser = data.user;
    state.guestMode = false;
    try { sessionStorage.removeItem(GUEST_SESSION_KEY); } catch {}
    await fetchUserRole();
    await pullAndMergeCloudProgress();
    updateCloudUI();
    setAuthFeedback(feedbackElId, 'success', 'Đăng nhập thành công! Đã đồng bộ tiến độ.');
    showToast('Đăng nhập thành công & đã đồng bộ tiến độ');
    setTimeout(() => closeAuthModal(), 450);
    return true;
  } catch (err) {
    const viErr = translateAuthError(err);
    setAuthFeedback(feedbackElId, 'error', 'Đăng nhập thất bại: ' + viErr);
    return false;
  } finally {
    if (triggerBtn) {
      triggerBtn.disabled = false;
      triggerBtn.textContent = origText;
    }
  }
}

async function performSignUp(email, password, confirmPassword, feedbackElId, triggerBtn) {
  if (!hasCloudConfig()) {
    const msg = 'Chưa cấu hình supabase-config.js nên chưa thể tạo tài khoản. Hãy dán API URL và Publishable key vào file supabase-config.js.';
    setAuthFeedback(feedbackElId, 'error', msg);
    showToast(msg);
    return false;
  }
  const cleanEmail = String(email || '').trim();
  const cleanPassword = String(password || '');
  if (!isValidEmail(cleanEmail)) {
    setAuthFeedback(feedbackElId, 'error', 'Email chưa đúng định dạng.');
    return false;
  }
  if (cleanPassword.length < 6) {
    setAuthFeedback(feedbackElId, 'error', 'Mật khẩu phải có tối thiểu 6 ký tự.');
    return false;
  }
  if (confirmPassword !== null && confirmPassword !== cleanPassword) {
    setAuthFeedback(feedbackElId, 'error', 'Mật khẩu nhập lại không khớp.');
    return false;
  }

  const origText = triggerBtn ? triggerBtn.textContent : '';
  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.textContent = 'Đang tạo tài khoản...';
  }
  setAuthFeedback(feedbackElId, 'info', 'Đang gửi yêu cầu tạo tài khoản...');

  try {
    const { data, error } = await state.cloudClient.auth.signUp({
      email: cleanEmail,
      password: cleanPassword,
      options: { data: { display_name: state.prefs.nickname || '' } }
    });
    if (error) {
      const viErr = translateAuthError(error);
      setAuthFeedback(feedbackElId, 'error', 'Tạo tài khoản thất bại: ' + viErr);
      showToast('Tạo tài khoản thất bại');
      return false;
    }

    // Supabase trả về identities rỗng nếu email đã tồn tại (khi bật Confirm Email)
    if (data && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      setAuthFeedback(feedbackElId, 'error', 'Email này đã được đăng ký trước đó. Hãy chuyển sang tab Đăng nhập.');
      return false;
    }

    if (data && data.session && data.user) {
      state.cloudUser = data.user;
      state.guestMode = false;
      try { sessionStorage.removeItem(GUEST_SESSION_KEY); } catch {}
      await fetchUserRole();
      await pullAndMergeCloudProgress();
      updateCloudUI();
      setAuthFeedback(feedbackElId, 'success', 'Tạo tài khoản thành công! Bạn đã được đăng nhập luôn.');
      showToast('Tạo tài khoản & đăng nhập thành công!');
      setTimeout(() => closeAuthModal(), 700);
      return true;
    }

    setAuthFeedback(
      feedbackElId,
      'success',
      'Đã tạo tài khoản thành công! Vui lòng mở email ' + cleanEmail + ' (kiểm tra cả mục Spam/Quảng cáo) và bấm link xác nhận, sau đó quay lại Đăng nhập.'
    );
    showToast('Đã tạo tài khoản! Hãy xác nhận email.');
    return true;
  } catch (err) {
    const viErr = translateAuthError(err);
    setAuthFeedback(feedbackElId, 'error', 'Tạo tài khoản thất bại: ' + viErr);
    return false;
  } finally {
    if (triggerBtn) {
      triggerBtn.disabled = false;
      triggerBtn.textContent = origText;
    }
  }
}

async function performForgotPassword(email, feedbackElId, triggerBtn) {
  if (!hasCloudConfig()) {
    setAuthFeedback(feedbackElId, 'error', 'Chưa kết nối Supabase nên chưa gửi được email đặt lại mật khẩu.');
    return false;
  }
  const cleanEmail = String(email || '').trim();
  if (!isValidEmail(cleanEmail)) {
    setAuthFeedback(feedbackElId, 'error', 'Vui lòng nhập đúng email đã đăng ký.');
    return false;
  }
  const origText = triggerBtn ? triggerBtn.textContent : '';
  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.textContent = 'Đang gửi email...';
  }
  setAuthFeedback(feedbackElId, 'info', 'Đang gửi link đặt lại mật khẩu...');
  try {
    const redirectTo = window.location.origin + window.location.pathname;
    const { error } = await state.cloudClient.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
    if (error) {
      setAuthFeedback(feedbackElId, 'error', 'Không gửi được email: ' + translateAuthError(error));
      return false;
    }
    setAuthFeedback(
      feedbackElId,
      'success',
      'Đã gửi link đặt lại mật khẩu tới ' + cleanEmail + '. Hãy kiểm tra hộp thư (kể cả Spam) và bấm vào link để tạo mật khẩu mới.'
    );
    showToast('Đã gửi email đặt lại mật khẩu');
    return true;
  } catch (err) {
    setAuthFeedback(feedbackElId, 'error', 'Không gửi được email: ' + translateAuthError(err));
    return false;
  } finally {
    if (triggerBtn) {
      triggerBtn.disabled = false;
      triggerBtn.textContent = origText;
    }
  }
}

async function performUpdatePassword(newPassword, confirmPassword, feedbackElId, triggerBtn) {
  if (!hasCloudConfig()) {
    setAuthFeedback(feedbackElId, 'error', 'Chưa kết nối Supabase.');
    return false;
  }
  const pw = String(newPassword || '');
  if (pw.length < 6) {
    setAuthFeedback(feedbackElId, 'error', 'Mật khẩu mới phải có tối thiểu 6 ký tự.');
    return false;
  }
  if (confirmPassword !== pw) {
    setAuthFeedback(feedbackElId, 'error', 'Mật khẩu nhập lại không khớp.');
    return false;
  }
  const origText = triggerBtn ? triggerBtn.textContent : '';
  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.textContent = 'Đang lưu...';
  }
  setAuthFeedback(feedbackElId, 'info', 'Đang cập nhật mật khẩu mới...');
  try {
    const { data, error } = await state.cloudClient.auth.updateUser({ password: pw });
    if (error) {
      setAuthFeedback(feedbackElId, 'error', 'Cập nhật thất bại: ' + translateAuthError(error));
      return false;
    }
    if (data && data.user) state.cloudUser = data.user;
    state.guestMode = false;
    try { sessionStorage.removeItem(GUEST_SESSION_KEY); } catch {}
    // Dọn hash/query recovery khỏi thanh địa chỉ
    if (window.history && window.history.replaceState) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    await fetchUserRole();
    updateCloudUI('Đã đổi mật khẩu thành công.');
    setAuthFeedback(feedbackElId, 'success', 'Đổi mật khẩu thành công! Bạn đã đăng nhập.');
    showToast('Đã đổi mật khẩu thành công!');
    setTimeout(() => closeAuthModal(), 800);
    return true;
  } catch (err) {
    setAuthFeedback(feedbackElId, 'error', 'Cập nhật thất bại: ' + translateAuthError(err));
    return false;
  } finally {
    if (triggerBtn) {
      triggerBtn.disabled = false;
      triggerBtn.textContent = origText;
    }
  }
}

function bindCloudAuthEvents() {
  // Modal events
  const tabLogin = document.getElementById('auth-tab-login');
  const tabSignup = document.getElementById('auth-tab-signup');
  const modalForm = document.getElementById('auth-modal-form');
  const modalSubmit = document.getElementById('btn-modal-auth-submit');
  const guestBtn = document.getElementById('btn-modal-guest');
  const openModalBtn = document.getElementById('btn-open-auth-modal');

  const forgotModalBtn = document.getElementById('btn-modal-forgot');
  const backLoginBtn = document.getElementById('btn-modal-back-login');
  const settingsForgotBtn = document.getElementById('btn-auth-forgot');

  if (tabLogin) tabLogin.addEventListener('click', () => setAuthModalMode('login'));
  if (tabSignup) tabSignup.addEventListener('click', () => setAuthModalMode('signup'));
  if (forgotModalBtn) {
    forgotModalBtn.addEventListener('click', () => setAuthModalMode('forgot'));
  }
  if (backLoginBtn) {
    backLoginBtn.addEventListener('click', () => setAuthModalMode('login'));
  }
  if (guestBtn) guestBtn.addEventListener('click', () => enterGuestMode());
  if (openModalBtn) {
    openModalBtn.addEventListener('click', () => {
      closeSettingsDrawer();
      openAuthModal('login');
    });
  }
  if (settingsForgotBtn) {
    settingsForgotBtn.addEventListener('click', () => {
      const sEmail = document.getElementById('auth-email');
      const mEmail = document.getElementById('modal-auth-email');
      closeSettingsDrawer();
      openAuthModal('forgot');
      if (sEmail && mEmail && sEmail.value) mEmail.value = sEmail.value;
    });
  }

  if (modalForm) {
    modalForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('modal-auth-email').value;
      const password = document.getElementById('modal-auth-password').value;
      if (authModalMode === 'signup') {
        const confirmPw = document.getElementById('modal-auth-password-confirm').value;
        await performSignUp(email, password, confirmPw, 'modal-auth-feedback', modalSubmit);
      } else if (authModalMode === 'forgot') {
        await performForgotPassword(email, 'modal-auth-feedback', modalSubmit);
      } else if (authModalMode === 'reset') {
        const confirmPw = document.getElementById('modal-auth-password-confirm').value;
        await performUpdatePassword(password, confirmPw, 'modal-auth-feedback', modalSubmit);
      } else {
        await performSignIn(email, password, 'modal-auth-feedback', modalSubmit);
      }
    });
  }

  // Settings drawer auth events
  const loginBtn = document.getElementById('btn-auth-login');
  const signupBtn = document.getElementById('btn-auth-signup');
  const logoutBtn = document.getElementById('btn-auth-logout');
  const syncBtn = document.getElementById('btn-cloud-sync-now');

  if (loginBtn) {
    loginBtn.addEventListener('click', async () => {
      const email = document.getElementById('auth-email').value;
      const password = document.getElementById('auth-password').value;
      await performSignIn(email, password, 'cloud-auth-feedback', loginBtn);
    });
  }

  if (signupBtn) {
    signupBtn.addEventListener('click', async () => {
      const email = document.getElementById('auth-email').value;
      const password = document.getElementById('auth-password').value;
      await performSignUp(email, password, null, 'cloud-auth-feedback', signupBtn);
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      if (state.cloudClient) {
        try { await state.cloudClient.auth.signOut(); } catch {}
      }
      state.cloudUser = null;
      state.cloudRole = 'guest';
      state.guestMode = false;
      try {
        sessionStorage.removeItem(GUEST_SESSION_KEY);
        localStorage.removeItem(ACTIVE_CLOUD_USER_KEY);
      } catch {}
      resetInMemoryProgress();
      clearLocalProgressStorage();
      refreshAllProgressViews();
      setAuthFeedback('cloud-auth-feedback', 'info', 'Đã đăng xuất và xóa bản tạm cục bộ.');
      updateCloudUI();
      showToast('Đã đăng xuất');
      openAuthModal('login');
    });
  }

  if (syncBtn) {
    syncBtn.addEventListener('click', async () => {
      await pullAndMergeCloudProgress();
      await pullCloudContent();
      showToast('Đã đồng bộ đám mây');
    });
  }

  const bugSubmitBtn = document.getElementById('btn-submit-bug-report');
  if (bugSubmitBtn) {
    bugSubmitBtn.addEventListener('click', async () => {
      const catEl = document.getElementById('bug-report-category');
      const descEl = document.getElementById('bug-report-desc');
      const category = catEl ? catEl.value : 'khac';
      const description = descEl ? descEl.value.trim() : '';

      if (description.length < 5) {
        setAuthFeedback('bug-report-feedback', 'error', 'Vui lòng mô tả lỗi rõ hơn (tối thiểu 5 ký tự).');
        return;
      }
      if (!hasCloudConfig() || !state.cloudClient) {
        setAuthFeedback('bug-report-feedback', 'error', 'Chưa kết nối Supabase nên chưa gửi được báo cáo. Hãy thử lại khi có mạng.');
        return;
      }

      const origText = bugSubmitBtn.textContent;
      bugSubmitBtn.disabled = true;
      bugSubmitBtn.textContent = 'Đang gửi...';
      setAuthFeedback('bug-report-feedback', 'info', 'Đang gửi báo cáo tới quản trị viên...');

      try {
        const { error } = await state.cloudClient.from('bug_reports').insert({
          user_id: state.cloudUser ? state.cloudUser.id : null,
          category,
          description,
          page_tab: state.activeTab || 'home'
        });
        if (error) {
          setAuthFeedback('bug-report-feedback', 'error', 'Chưa gửi được báo cáo: ' + (error.message || 'Kiểm tra bảng bug_reports trên Supabase.'));
          return;
        }
        if (descEl) descEl.value = '';
        setAuthFeedback('bug-report-feedback', 'success', 'Đã gửi báo cáo lỗi thành công! Cảm ơn bạn đã góp ý.');
        showToast('Đã gửi báo cáo lỗi');
      } catch (err) {
        setAuthFeedback('bug-report-feedback', 'error', 'Không gửi được báo cáo. Vui lòng thử lại.');
      } finally {
        bugSubmitBtn.disabled = false;
        bugSubmitBtn.textContent = origText;
      }
    });
  }

}

async function initCloudAuth() {
  bindCloudAuthEvents();

  let rememberedGuest = false;
  try {
    rememberedGuest = sessionStorage.getItem(GUEST_SESSION_KEY) === '1';
  } catch {}

  if (!hasCloudConfig()) {
    state.guestMode = rememberedGuest;
    updateCloudUI();
    if (!rememberedGuest) openAuthModal('login');
    return;
  }

  const { url, key } = getNormalizedCloudConfig();
  state.cloudClient = window.supabase.createClient(url, key);

  let isRecoveryLink = false;
  try {
    const hash = window.location.hash || '';
    const search = window.location.search || '';
    isRecoveryLink = hash.includes('type=recovery') || search.includes('type=recovery');
  } catch {}

  if (state.cloudClient.auth && typeof state.cloudClient.auth.onAuthStateChange === 'function') {
    state.cloudClient.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        openAuthModal('reset');
      }
    });
  }

  try {
    const { data } = await state.cloudClient.auth.getSession();
    state.cloudUser = data && data.session ? data.session.user : null;
    if (state.cloudUser) {
      state.guestMode = false;
      try { sessionStorage.removeItem(GUEST_SESSION_KEY); } catch {}
      await fetchUserRole();
      await pullAndMergeCloudProgress();
    } else if (rememberedGuest) {
      state.guestMode = true;
    }
    await pullCloudContent();
  } catch {
    // Ngoại tuyến vẫn chạy được chế độ khách
  }

  updateCloudUI();
  if (!state.cloudUser) {
    // Nếu trước đó có tài khoản đăng nhập mà giờ đã đăng xuất thì không hiện tiến độ cũ
    let hadActiveUid = '';
    try { hadActiveUid = localStorage.getItem(ACTIVE_CLOUD_USER_KEY) || ''; } catch {}
    if (state.guestMode || hadActiveUid) {
      resetInMemoryProgress();
      refreshAllProgressViews();
    }
  }
  if (isRecoveryLink) {
    openAuthModal('reset');
  } else if (!state.cloudUser && !state.guestMode) {
    openAuthModal('login');
  }
}

async function init() {
  state.prefs = { ...DEFAULT_PREFS, ...loadJsonStorage(STORAGE_KEYS.PREFS, {}) };
  state.reviewIds = new Set(loadJsonStorage(STORAGE_KEYS.REVIEW_IDS, []));
  state.gradedIds = new Set(loadJsonStorage(STORAGE_KEYS.GRADED_IDS, []));
  state.customQuestions = loadJsonStorage(STORAGE_KEYS.CUSTOM_QUESTIONS, []);
  if (!Array.isArray(state.customQuestions)) state.customQuestions = [];
  state.essayDrafts = loadJsonStorage(STORAGE_KEYS.ESSAY_DRAFTS, {});
  state.streak = loadJsonStorage(STORAGE_KEYS.STREAK, { count: 0, lastDate: '' });
  state.learnedLessons = new Set(loadJsonStorage(STORAGE_KEYS.LEARNED_LESSONS, []));
  state.reviewMeta = loadJsonStorage(STORAGE_KEYS.REVIEW_META, {});
  if (!state.reviewMeta || typeof state.reviewMeta !== 'object') state.reviewMeta = {};
  state.lastOpenedLesson = loadJsonStorage(STORAGE_KEYS.LAST_LESSON, null);
  state.readArticles = new Set(loadJsonStorage(STORAGE_KEYS.READ_ARTICLES, []));
  state.customArticles = loadJsonStorage(STORAGE_KEYS.CUSTOM_ARTICLES, []);
  if (!Array.isArray(state.customArticles)) state.customArticles = [];

  bindEvents();
  applyPrefs();
  setupReminderCheck();
  updateNavIndicator(state.activeTab);
  updateImportedUI();

  try {
    const [chaptersRes, questionsRes, theoryRes, articlesRes] = await Promise.all([
      fetch('data/chapters.json'),
      fetch('data/questions.json'),
      fetch('data/theory.json'),
      fetch('data/articles.json').catch(() => null)
    ]);

    if (!chaptersRes.ok || !questionsRes.ok || !theoryRes.ok) {
      throw new Error('Không thể tải dữ liệu JSON.');
    }

    state.chaptersData = await chaptersRes.json();
    state.baseQuestions = await questionsRes.json();
    state.theoryList = await theoryRes.json();
    state.baseArticles = articlesRes && articlesRes.ok ? await articlesRes.json() : [];
    syncMergedArticles();

    syncMergedQuestions();
    updateChapterFilterOptions();
    populateProvinceFilter();
    renderHomeStats();
    renderDailyQuestion();
    renderArticles();
    renderTheoryRoadmap();
    renderTheoryDetail();
    renderQuestions();
    initCloudAuth();
  } catch (err) {
    initCloudAuth();
    document.getElementById('practice-summary').textContent = 'Lỗi tải dữ liệu. Hãy mở qua GitHub Pages.';
    document.getElementById('question-list').innerHTML = `<div class="empty-state">${escapeHtml(err.message)}</div>`;
  }
}

window.addEventListener('DOMContentLoaded', init);
window.addEventListener('load', () => renderMath(document.body));
