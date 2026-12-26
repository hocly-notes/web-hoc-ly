'use strict';

const STORAGE_KEYS = {
  THEME: 'hocly_theme_v1',
  REVIEW_IDS: 'hocly_review_question_ids_v1',
  CUSTOM_QUESTIONS: 'hocly_custom_questions_v1',
  ESSAY_DRAFTS: 'hocly_essay_drafts_v1'
};

const SAMPLE_IMPORT_JSON = [
  {
    id: 'custom-demo-01',
    grade: 10,
    chapterId: '10-3',
    chapterName: 'Động lực học',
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
- Trắc nghiệm: id, grade (10/11/12), chapterId (vd "10-2", "11-1", "12-1"), chapterName, level ("Phổ thông" hoặc "HSG Thành phố"), type ("Trắc nghiệm"), province, question, options ({"A":"","B":"","C":"","D":""}), correctAnswer, steps (mảng lời giải từng bước), trap (bẫy lý thuyết).
- Tự luận: id, grade, chapterId, chapterName, level, type ("Tự luận"), province, question, hints (mảng gợi ý), steps (mảng lời giải), rubric (mảng thang điểm), trap.
- Giữ nguyên đáp án gốc. Nếu câu nào có hình vẽ, mạch điện hoặc đồ thị đọc chưa chắc chắn, thêm nhãn [Cần kiểm tra hình] ở đầu question.`,

  'key-only': `Tài liệu tôi gửi gồm đề và bảng đáp án (không có lời giải chi tiết). Hãy xuất mảng JSON chuẩn KaTeX (chỉ trả về JSON):
- Khóa cứng correctAnswer theo bảng đáp án gốc và viết thêm lời giải từng bước (steps) + bẫy lý thuyết (trap).
- Nếu tính toán ra kết quả khác bảng đáp án gốc, GIỮ NGUYÊN đáp án gốc và thêm nhãn [Cần kiểm tra đáp án] ở đầu trường question.
- Nếu câu có hình vẽ/đồ thị đọc chưa rõ, thêm nhãn [Cần kiểm tra hình] ở đầu question.`,

  'no-key': `Tài liệu tôi gửi chưa có đáp án. Hãy xuất mảng JSON chuẩn KaTeX (chỉ trả về JSON):
- Tự giải cẩn thận, điền correctAnswer (nếu trắc nghiệm), steps, rubric (nếu tự luận) và trap.
- Thêm nhãn [AI tự giải] ở đầu trường question để tôi biết cần đối chiếu lại khi ôn tập.
- Nếu câu có hình vẽ/đồ thị đọc chưa rõ, thêm nhãn [Cần kiểm tra hình].`
};

const state = {
  chaptersData: null,
  baseQuestions: [],
  customQuestions: [],
  questions: [],
  theoryList: [],
  activeTab: 'practice',
  selectedChapterId: '10-2',
  mobileTheoryGrade: 10,
  isFilterOpen: false,
  viewMode: 'list', // 'list' | 'focus'
  focusIndex: 0,
  importMode: 'merged', // 'merged' | 'split'
  promptMode: 'full',
  pendingImport: null, // { items, newCount, dupCount, flagged }
  filters: {
    grade: 'all',
    chapterId: 'all',
    level: 'all',
    type: 'all',
    province: 'all',
    reviewOnly: false
  },
  reviewIds: new Set(),
  mcqSelections: {},
  mcqGraded: {},
  essayDrafts: {}
};

let toastTimer = null;

function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-visible');
  el.setAttribute('aria-hidden', 'false');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('is-visible');
    el.setAttribute('aria-hidden', 'true');
  }, 2200);
}

function loadJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}

function applyTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, next);
  } catch {
    // Bỏ qua
  }
}

function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEYS.THEME);
  } catch {
    saved = null;
  }
  if (saved === 'dark' || saved === 'light') {
    applyTheme(saved);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
  } else {
    applyTheme('light');
  }
}

function loadReviewIds() {
  const arr = loadJsonStorage(STORAGE_KEYS.REVIEW_IDS, []);
  return Array.isArray(arr) ? new Set(arr) : new Set();
}

function saveReviewIds() {
  saveJsonStorage(STORAGE_KEYS.REVIEW_IDS, Array.from(state.reviewIds));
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

function renderMath(element) {
  if (!element || typeof window.renderMathInElement !== 'function') return;
  window.renderMathInElement(element, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false },
      { left: '\\(', right: '\\)', display: false },
      { left: '\\[', right: '\\]', display: true }
    ],
    throwOnError: false
  });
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

function findChapterMeta(chapterId) {
  if (!state.chaptersData) return null;
  for (const gradeObj of state.chaptersData.grades) {
    const found = gradeObj.chapters.find((ch) => ch.id === chapterId);
    if (found) return { grade: gradeObj.grade, gradeTitle: gradeObj.title, ...found };
  }
  return null;
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

/* Điều hướng tab có thanh trượt mượt */
function updateNavIndicator(tabName) {
  const indicator = document.getElementById('nav-indicator');
  const order = ['practice', 'theory', 'import'];
  const idx = Math.max(0, order.indexOf(tabName));
  if (indicator) {
    indicator.style.transform = `translateX(${idx * 100}%)`;
  }
}

function switchTab(tabName) {
  state.activeTab = tabName;
  updateNavIndicator(tabName);

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === tabName);
  });

  document.querySelectorAll('.tab-panel').forEach((panel) => {
    const isMatch = panel.id === `tab-${tabName}`;
    panel.hidden = !isMatch;
  });

  if (tabName === 'theory') {
    renderMath(document.getElementById('theory-detail'));
  } else if (tabName === 'practice') {
    renderMath(document.getElementById('question-list'));
  }
}

/* Bộ lọc gập/mở */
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

  const gradesToShow =
    selectedGrade === 'all'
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
  return state.questions.filter((q) => {
    if (f.grade !== 'all' && String(q.grade) !== String(f.grade)) return false;
    if (f.chapterId !== 'all' && q.chapterId !== f.chapterId) return false;
    if (f.level !== 'all' && q.level !== f.level) return false;
    if (f.type !== 'all' && q.type !== f.type) return false;
    if (f.province !== 'all' && q.province !== f.province) return false;
    if (f.reviewOnly && !state.reviewIds.has(q.id)) return false;
    return true;
  });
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

  const activeKeys = ['grade', 'chapterId', 'level', 'type', 'province'].filter(
    (k) => state.filters[k] !== 'all'
  );
  const badge = document.getElementById('active-filter-badge');
  if (badge) {
    badge.textContent = String(activeKeys.length);
    badge.hidden = activeKeys.length === 0;
  }

  // Tóm tắt nhanh bộ lọc đang bật ngay cạnh nút
  const summaryBtn = document.getElementById('active-filter-summary');
  if (summaryBtn) {
    const parts = [];
    if (state.filters.grade !== 'all') parts.push(`Lớp ${state.filters.grade}`);
    if (state.filters.chapterId !== 'all') {
      const ch = findChapterMeta(state.filters.chapterId);
      if (ch) parts.push(ch.name);
    }
    if (state.filters.level !== 'all') parts.push(state.filters.level);
    if (state.filters.type !== 'all') parts.push(state.filters.type);
    if (state.filters.province !== 'all') parts.push(state.filters.province);

    if (parts.length > 0) {
      summaryBtn.textContent = parts.join(' · ');
      summaryBtn.hidden = false;
    } else {
      summaryBtn.hidden = true;
    }
  }
}

function updateMcqScoreBanner(filtered) {
  const mcqs = filtered.filter((q) => q.type === 'Trắc nghiệm');
  const actionsEl = document.getElementById('mcq-global-actions');
  const scoreEl = document.getElementById('score-banner');
  const gradeAllBtn = document.getElementById('btn-grade-all');

  if (mcqs.length === 0) {
    actionsEl.hidden = true;
    scoreEl.hidden = true;
    return;
  }

  actionsEl.hidden = false;
  if (gradeAllBtn) {
    gradeAllBtn.hidden = state.viewMode === 'focus' && mcqs.length <= 1;
  }

  const gradedMcqs = mcqs.filter((q) => state.mcqGraded[q.id]);
  if (gradedMcqs.length === 0) {
    scoreEl.hidden = true;
    return;
  }

  const correctCount = gradedMcqs.filter(
    (q) => state.mcqSelections[q.id] === q.correctAnswer
  ).length;
  const score10 = ((correctCount / mcqs.length) * 10).toFixed(1).replace('.', ',');
  scoreEl.textContent = `${correctCount}/${mcqs.length} đúng · ${score10}đ`;
  scoreEl.hidden = false;
}

function gradeMcqQuestion(q) {
  const chosen = state.mcqSelections[q.id];
  if (!chosen) return false;
  state.mcqGraded[q.id] = true;
  if (chosen !== q.correctAnswer) {
    state.reviewIds.add(q.id);
    saveReviewIds();
  }
  return true;
}

function buildExaminerPrompt(q, studentAnswer) {
  const chMeta = findChapterMeta(q.chapterId);
  const chapterLabel = chMeta ? `Chương ${chMeta.order}: ${chMeta.name}` : q.chapterName || '';
  const stepsText = (q.steps || []).map((s, idx) => `${idx + 1}. ${s}`).join('\n');
  const rubricText = (q.rubric || []).map((r) => `- ${r}`).join('\n');
  const answerText = studentAnswer && studentAnswer.trim()
    ? studentAnswer.trim()
    : '(Mình sẽ đính kèm ảnh chụp bài làm viết tay ngay bên dưới — hãy đọc ảnh và chấm giúp mình.)';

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
  ]
    .filter(Boolean)
    .join('\n')
    .trim();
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
        <div class="accordion-inner">
          <div class="accordion-body">${innerHtml}</div>
        </div>
      </div>
    </div>
  `;
}

function buildQuestionCardHtml(q) {
  const chMeta = findChapterMeta(q.chapterId);
  const chapterText = chMeta ? chMeta.name : q.chapterName || '';
  const metaParts = [`Lớp ${q.grade}`];
  if (chapterText) metaParts.push(chapterText);
  if (q.level) metaParts.push(q.level);
  if (q.province) metaParts.push(q.province);

  const isMarkedReview = state.reviewIds.has(q.id);
  const reviewDotHtml = isMarkedReview
    ? `<span class="meta-review-dot"><span class="dot-amber" aria-hidden="true"></span>Ôn lại</span>`
    : '';

  let bodyHtml = '';
  if (q.type === 'Trắc nghiệm' && q.options) {
    const chosen = state.mcqSelections[q.id] || '';
    const isGraded = Boolean(state.mcqGraded[q.id]);
    const isCorrect = isGraded && chosen === q.correctAnswer;

    const optionRows = Object.entries(q.options)
      .map(([key, val]) => {
        let optClass = 'mcq-option';
        if (isGraded) {
          if (key === q.correctAnswer) optClass += ' is-correct';
          else if (key === chosen && chosen !== q.correctAnswer) optClass += ' is-wrong';
        } else if (key === chosen) {
          optClass += ' is-selected';
        }
        return `
          <label class="${optClass}">
            <input type="radio" name="mcq-${escapeHtml(q.id)}" value="${escapeHtml(key)}" ${key === chosen ? 'checked' : ''} />
            <span class="mcq-key">${escapeHtml(key)}.</span>
            <span>${escapeHtml(val)}</span>
          </label>
        `;
      })
      .join('');

    const stepsHtml = (q.steps || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('');
    const feedbackHtml = isGraded
      ? `<span class="grade-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}">${
          isCorrect ? 'Chính xác' : `Sai · Đáp án đúng: ${escapeHtml(q.correctAnswer)}`
        }</span>`
      : '';

    const solutionInner = `
      <div class="answer-line">Đáp án: ${escapeHtml(q.correctAnswer)}</div>
      <ol class="step-list">${stepsHtml}</ol>
      ${q.trap ? `<div class="trap-box"><strong>Bẫy lý thuyết</strong>${escapeHtml(q.trap)}</div>` : ''}
    `;

    bodyHtml = `
      <div class="mcq-options">${optionRows}</div>
      <div class="question-actions-row">
        <button type="button" class="btn btn-primary btn-sm btn-grade-single" data-qid="${escapeHtml(q.id)}">
          ${isGraded ? 'Chấm lại' : 'Chấm điểm'}
        </button>
        ${
          isMarkedReview
            ? `<button type="button" class="btn btn-ghost btn-sm btn-unmark-review" data-qid="${escapeHtml(q.id)}">Bỏ ôn lại</button>`
            : ''
        }
        ${feedbackHtml}
      </div>
      ${buildAccordionHtml('Xem lời giải', solutionInner, isGraded)}
    `;
  } else {
    const draft = state.essayDrafts[q.id] || '';
    const hintsHtml = (q.hints || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('');
    const stepsHtml = (q.steps || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('');
    const rubricHtml = (q.rubric || []).map((r) => `<li>${escapeHtml(r)}</li>`).join('');

    const solutionInner = `
      <ol class="step-list">${stepsHtml}</ol>
      ${rubricHtml ? `<div class="rubric-box"><h4>Thang điểm tham khảo</h4><ul class="rubric-list">${rubricHtml}</ul></div>` : ''}
      ${q.trap ? `<div class="trap-box"><strong>Điều kiện biên &amp; bẫy</strong>${escapeHtml(q.trap)}</div>` : ''}
    `;

    bodyHtml = `
      <div class="essay-work-box">
        <label class="input-label" for="essay-${escapeHtml(q.id)}">Bài làm nháp (tùy chọn — có thể chụp ảnh gửi sang Gemini)</label>
        <textarea
          id="essay-${escapeHtml(q.id)}"
          class="essay-input"
          rows="3"
          data-qid="${escapeHtml(q.id)}"
          placeholder="Gõ tóm tắt các bước làm hoặc để trống nếu muốn đính kèm ảnh viết tay..."
        >${escapeHtml(draft)}</textarea>
      </div>
      <div class="question-actions-row">
        <button type="button" class="btn btn-primary btn-sm btn-grade-gemini" data-qid="${escapeHtml(q.id)}">
          Chấm bằng Gemini
        </button>
        <button type="button" class="btn btn-surface btn-sm btn-copy-only" data-qid="${escapeHtml(q.id)}">
          Chỉ copy
        </button>
        ${
          isMarkedReview
            ? `<button type="button" class="btn btn-ghost btn-sm btn-unmark-review" data-qid="${escapeHtml(q.id)}">Bỏ ôn lại</button>`
            : ''
        }
      </div>
      ${hintsHtml ? buildAccordionHtml('Gợi ý tư duy', `<ul class="hint-list">${hintsHtml}</ul>`, false) : ''}
      ${buildAccordionHtml('Xem lời giải', solutionInner, false)}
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

/* Cập nhật cục bộ đúng 1 thẻ câu hỏi — không giật cuộn, không nháy KaTeX */
function updateSingleQuestionCard(qid) {
  const q = state.questions.find((item) => item.id === qid);
  const existingCard = document.querySelector(`.question-card[data-question-id="${CSS.escape(qid)}"]`);
  if (!q || !existingCard) {
    renderQuestions();
    return;
  }
  const wrapper = document.createElement('div');
  wrapper.innerHTML = buildQuestionCardHtml(q);
  const newCard = wrapper.firstElementChild;
  existingCard.replaceWith(newCard);
  bindQuestionCardEvents(newCard);
  renderMath(newCard);

  const filtered = getFilteredQuestions();
  updateFilterBadges();
  updateMcqScoreBanner(filtered);
}

function renderQuestions() {
  const listEl = document.getElementById('question-list');
  const summaryEl = document.getElementById('practice-summary');
  const focusProgressWrap = document.getElementById('focus-progress-wrap');
  const focusProgressBar = document.getElementById('focus-progress-bar');
  const focusNav = document.getElementById('focus-nav');
  const filtered = getFilteredQuestions();

  updateFilterBadges();
  updateMcqScoreBanner(filtered);

  summaryEl.textContent = state.filters.reviewOnly
    ? `Ôn lại: ${filtered.length} câu`
    : `${filtered.length} / ${state.questions.length} câu`;

  if (filtered.length === 0) {
    focusProgressWrap.hidden = true;
    focusNav.hidden = true;
    listEl.innerHTML = `
      <div class="empty-state">
        <strong>Không có câu hỏi phù hợp.</strong><br />
        ${state.filters.reviewOnly ? 'Chưa có câu sai nào được lưu trong Ôn lại.' : 'Thử mở Bộ lọc để đổi điều kiện.'}
      </div>
    `;
    return;
  }

  let toRender = filtered;
  if (state.viewMode === 'focus') {
    if (state.focusIndex >= filtered.length) state.focusIndex = filtered.length - 1;
    if (state.focusIndex < 0) state.focusIndex = 0;
    toRender = [filtered[state.focusIndex]];

    const pct = Math.round(((state.focusIndex + 1) / filtered.length) * 100);
    focusProgressBar.style.width = `${pct}%`;
    focusProgressWrap.hidden = false;
    focusNav.hidden = filtered.length <= 1;
    document.getElementById('focus-counter').textContent = `${state.focusIndex + 1} / ${filtered.length}`;
    document.getElementById('btn-focus-prev').disabled = state.focusIndex === 0;
    document.getElementById('btn-focus-next').disabled = state.focusIndex === filtered.length - 1;
  } else {
    focusProgressWrap.hidden = true;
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
        const input = lbl.querySelector('input');
        lbl.classList.toggle('is-selected', input.checked && !state.mcqGraded[qid]);
      });
    });
  });

  root.querySelectorAll('.btn-grade-single').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.qid;
      const q = state.questions.find((item) => item.id === qid);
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
      saveReviewIds();
      showToast('Đã bỏ khỏi danh sách Ôn lại');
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
      const q = state.questions.find((item) => item.id === qid);
      if (!q) return;
      const ta = document.getElementById(`essay-${qid}`);
      const prompt = buildExaminerPrompt(q, ta ? ta.value : state.essayDrafts[qid] || '');
      const ok = await copyText(prompt);
      showToast(ok ? 'Đã copy prompt — dán vào Gemini' : 'Không copy được, thử lại nhé');
      window.open('https://gemini.google.com/app', '_blank', 'noopener,noreferrer');
    });
  });

  root.querySelectorAll('.btn-copy-only').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const qid = btn.dataset.qid;
      const q = state.questions.find((item) => item.id === qid);
      if (!q) return;
      const ta = document.getElementById(`essay-${qid}`);
      const prompt = buildExaminerPrompt(q, ta ? ta.value : state.essayDrafts[qid] || '');
      const ok = await copyText(prompt);
      showToast(ok ? 'Đã copy prompt chấm bài' : 'Không copy được');
    });
  });
}

/* Tab Lý thuyết */
function renderTheoryRoadmap() {
  const roadmapEl = document.getElementById('theory-roadmap');
  if (!state.chaptersData) return;
  const availableIds = new Set(state.theoryList.map((t) => t.chapterId));

  roadmapEl.innerHTML = state.chaptersData.grades
    .map((gradeObj) => {
      const isMobileActive = Number(gradeObj.grade) === Number(state.mobileTheoryGrade);
      const chaptersHtml = gradeObj.chapters
        .map((ch) => {
          const hasTheory = availableIds.has(ch.id);
          const isSelected = state.selectedChapterId === ch.id;
          return `
            <button type="button" class="chapter-item ${isSelected ? 'is-selected' : ''}" data-chapter-id="${escapeHtml(ch.id)}">
              <span>${ch.order}. ${escapeHtml(ch.name)}</span>
              ${hasTheory ? '<span class="chapter-dot" title="Có tóm tắt"></span>' : ''}
            </button>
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
      state.selectedChapterId = btn.dataset.chapterId;
      const meta = findChapterMeta(state.selectedChapterId);
      if (meta) state.mobileTheoryGrade = meta.grade;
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

  if (!theory) {
    detailEl.innerHTML = `
      <div class="theory-detail-header">
        <div>
          <div class="theory-kicker">Lớp ${escapeHtml(chMeta.grade)} · Chương ${chMeta.order}</div>
          <h3 class="theory-detail-title">${escapeHtml(chMeta.name)}</h3>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-go-chapter-questions">Luyện chương này</button>
      </div>
      <div class="empty-state">
        Chưa có thẻ tóm tắt cho chương này.<br />
        Hiện có sẵn ở: Động học (10), Dao động (11), Vật lí nhiệt (12).
      </div>
    `;
  } else {
    const formulasHtml = (theory.formulas || [])
      .map(
        (f) => `
        <div class="formula-card">
          <div class="formula-name">${escapeHtml(f.name)}</div>
          <div class="formula-math">$$${f.latex}$$</div>
        </div>
      `
      )
      .join('');
    const trapsHtml = (theory.traps || []).map((t) => `<li>${escapeHtml(t)}</li>`).join('');

    detailEl.innerHTML = `
      <div class="theory-detail-header">
        <div>
          <div class="theory-kicker">Lớp ${escapeHtml(chMeta.grade)} · Chương ${chMeta.order}</div>
          <h3 class="theory-detail-title">${escapeHtml(chMeta.name)}</h3>
          <p class="theory-summary">${escapeHtml(theory.summary)}</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-go-chapter-questions">Luyện chương này</button>
      </div>
      <div class="formula-list">${formulasHtml}</div>
      <div class="theory-traps">
        <h4>Bẫy thường gặp</h4>
        <ul>${trapsHtml}</ul>
      </div>
    `;
  }

  const jumpBtn = document.getElementById('btn-go-chapter-questions');
  if (jumpBtn) {
    jumpBtn.addEventListener('click', () => {
      state.filters.grade = String(chMeta.grade);
      document.getElementById('filter-grade').value = state.filters.grade;
      updateChapterFilterOptions();
      state.filters.chapterId = chMeta.id;
      document.getElementById('filter-chapter').value = chMeta.id;
      state.focusIndex = 0;
      switchTab('practice');
      renderQuestions();
    });
  }

  renderMath(detailEl);
}

/* Tab Nạp đề: gộp chung / tách đề-đáp án / xem trước / xuất JSON */
function showImportStatus(message, isError) {
  const el = document.getElementById('import-status');
  el.textContent = message;
  el.className = `import-status ${isError ? 'is-error' : 'is-success'}`;
  el.hidden = false;
}

function updateImportedUI() {
  const clearBtn = document.getElementById('btn-clear-imported');
  document.getElementById('imported-count').textContent = String(state.customQuestions.length);
  clearBtn.hidden = state.customQuestions.length === 0;
}

function normalizeQuestionItem(item, index) {
  if (!item || typeof item !== 'object') {
    throw new Error(`Phần tử #${index + 1} không phải JSON hợp lệ.`);
  }
  const grade = Number(item.grade);
  if (![10, 11, 12].includes(grade)) {
    throw new Error(`Câu #${index + 1}: "grade" phải là 10, 11 hoặc 12.`);
  }
  if (!item.question || typeof item.question !== 'string') {
    throw new Error(`Câu #${index + 1}: thiếu "question".`);
  }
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
        const aList = Array.isArray(aParsed) ? aParsed : [aParsed];
        aList.forEach((ans) => {
          if (ans && ans.id) answerMap.set(String(ans.id), ans);
        });
      }

      rawItems = qList.map((q) => {
        const matched = q && q.id ? answerMap.get(String(q.id)) : null;
        return matched ? { ...q, ...matched } : q;
      });
    }

    if (rawItems.length === 0) throw new Error('Dữ liệu JSON đang trống.');
    const items = rawItems.map(normalizeQuestionItem);

    const existingIds = new Set(state.questions.map((q) => q.id));
    let newCount = 0;
    let dupCount = 0;
    const flagged = [];

    items.forEach((item) => {
      if (existingIds.has(item.id)) dupCount += 1;
      else newCount += 1;

      if (/\[(Cần kiểm tra hình|Cần kiểm tra đáp án|AI tự giải)\]/.test(item.question)) {
        flagged.push(item.id);
      }
    });

    state.pendingImport = { items, newCount, dupCount, flagged };

    previewBox.innerHTML = `
      <div class="preview-stats">
        <span>Tổng: ${items.length} câu</span>
        <span>Mới: ${newCount}</span>
        <span>Trùng ID: ${dupCount}</span>
      </div>
      ${
        flagged.length > 0
          ? `<ul class="preview-flags"><li>Cần đối chiếu: ${escapeHtml(flagged.join(', '))}</li></ul>`
          : ''
      }
      ${
        dupCount > 0
          ? `
          <div class="preview-dup-choice">
            <label><input type="radio" name="dup-mode" value="overwrite" checked /> Ghi đè câu trùng</label>
            <label><input type="radio" name="dup-mode" value="skip" /> Bỏ qua câu trùng</label>
          </div>`
          : ''
      }
      <div class="toolbar-row" style="margin-bottom: 0;">
        <button type="button" class="btn btn-primary btn-sm" id="btn-confirm-import">Lưu vào web</button>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-cancel-import">Hủy</button>
      </div>
    `;
    previewBox.hidden = false;

    document.getElementById('btn-cancel-import').addEventListener('click', () => {
      state.pendingImport = null;
      previewBox.hidden = true;
    });

    document.getElementById('btn-confirm-import').addEventListener('click', () => {
      const dupRadio = previewBox.querySelector('input[name="dup-mode"]:checked');
      const dupMode = dupRadio ? dupRadio.value : 'overwrite';
      commitPendingImport(dupMode);
    });
  } catch (err) {
    showImportStatus(`Lỗi JSON: ${err.message}`, true);
  }
}

function commitPendingImport(dupMode) {
  if (!state.pendingImport) return;
  const existingIds = new Set(state.questions.map((q) => q.id));
  let savedCount = 0;

  state.pendingImport.items.forEach((nq) => {
    const isDup = existingIds.has(nq.id);
    if (isDup && dupMode === 'skip') return;

    const idx = state.customQuestions.findIndex((c) => c.id === nq.id);
    if (idx >= 0) state.customQuestions[idx] = nq;
    else state.customQuestions.push(nq);
    savedCount += 1;
  });

  saveJsonStorage(STORAGE_KEYS.CUSTOM_QUESTIONS, state.customQuestions);
  syncMergedQuestions();
  populateProvinceFilter();
  updateImportedUI();
  renderQuestions();

  state.pendingImport = null;
  document.getElementById('import-preview-box').hidden = true;
  showImportStatus(`Đã lưu ${savedCount} câu hỏi. Mở mục "Luyện đề" để làm bài ngay.`, false);
  showToast(`Đã lưu ${savedCount} câu hỏi mới`);
}

function exportMergedJson() {
  const data = JSON.stringify(state.questions, null, 2);
  const blob = new Blob([data], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'questions.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Đã tải file questions.json tổng');
}

function resetAllFilters() {
  state.filters = {
    grade: 'all',
    chapterId: 'all',
    level: 'all',
    type: 'all',
    province: 'all',
    reviewOnly: false
  };
  document.getElementById('filter-grade').value = 'all';
  updateChapterFilterOptions();
  document.getElementById('filter-level').value = 'all';
  document.getElementById('filter-type').value = 'all';
  document.getElementById('filter-province').value = 'all';
  state.focusIndex = 0;
  renderQuestions();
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
    reader.onerror = () => showImportStatus('Không đọc được file đã chọn.', true);
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  });
}

function bindEvents() {
  document.getElementById('btn-theme-toggle').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Đóng/mở Bộ lọc trên cả máy tính & điện thoại
  const toggleBtn = document.getElementById('btn-toggle-filters');
  const filterWrap = document.getElementById('filter-wrap');
  toggleBtn.addEventListener('click', () => setFilterPanelOpen(!state.isFilterOpen));
  document.getElementById('btn-close-filters').addEventListener('click', () => setFilterPanelOpen(false));
  document.getElementById('active-filter-summary').addEventListener('click', () => setFilterPanelOpen(!state.isFilterOpen));

  document.addEventListener('click', (e) => {
    if (state.isFilterOpen && !filterWrap.contains(e.target)) {
      setFilterPanelOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.isFilterOpen) {
      setFilterPanelOpen(false);
    }
    if (state.activeTab === 'practice' && state.viewMode === 'focus' && document.activeElement.tagName !== 'TEXTAREA') {
      if (e.key === 'ArrowRight') {
        state.focusIndex += 1;
        renderQuestions();
      } else if (e.key === 'ArrowLeft') {
        state.focusIndex -= 1;
        renderQuestions();
      }
    }
  });

  document.getElementById('filter-grade').addEventListener('change', (e) => {
    state.filters.grade = e.target.value;
    updateChapterFilterOptions();
    state.focusIndex = 0;
    renderQuestions();
  });

  document.getElementById('filter-chapter').addEventListener('change', (e) => {
    state.filters.chapterId = e.target.value;
    state.focusIndex = 0;
    renderQuestions();
  });

  document.getElementById('filter-level').addEventListener('change', (e) => {
    state.filters.level = e.target.value;
    state.focusIndex = 0;
    renderQuestions();
  });

  document.getElementById('filter-type').addEventListener('change', (e) => {
    state.filters.type = e.target.value;
    state.focusIndex = 0;
    renderQuestions();
  });

  document.getElementById('filter-province').addEventListener('change', (e) => {
    state.filters.province = e.target.value;
    state.focusIndex = 0;
    renderQuestions();
  });

  document.getElementById('btn-review-toggle').addEventListener('click', () => {
    state.filters.reviewOnly = !state.filters.reviewOnly;
    state.focusIndex = 0;
    renderQuestions();
  });

  document.getElementById('btn-reset-filters').addEventListener('click', () => {
    resetAllFilters();
    showToast('Đã đặt lại bộ lọc');
  });

  // Danh sách / Từng câu
  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.viewMode = btn.dataset.view;
      document.querySelectorAll('[data-view]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.view === state.viewMode);
      });
      state.focusIndex = 0;
      renderQuestions();
    });
  });

  document.getElementById('btn-focus-prev').addEventListener('click', () => {
    state.focusIndex -= 1;
    renderQuestions();
  });

  document.getElementById('btn-focus-next').addEventListener('click', () => {
    state.focusIndex += 1;
    renderQuestions();
  });

  document.getElementById('btn-grade-all').addEventListener('click', () => {
    const filteredMcqs = getFilteredQuestions().filter((q) => q.type === 'Trắc nghiệm');
    let gradedAny = false;
    filteredMcqs.forEach((q) => {
      if (state.mcqSelections[q.id]) {
        gradeMcqQuestion(q);
        gradedAny = true;
      }
    });
    if (!gradedAny) {
      showToast('Hãy chọn ít nhất 1 đáp án');
      return;
    }
    renderQuestions();
    showToast('Đã chấm điểm xong');
  });

  // Lý thuyết: nút chọn nhanh lớp 10 / 11 / 12 trên điện thoại
  document.querySelectorAll('[data-theory-grade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mobileTheoryGrade = Number(btn.dataset.theoryGrade);
      document.querySelectorAll('[data-theory-grade]').forEach((b) => {
        b.classList.toggle('is-active', Number(b.dataset.theoryGrade) === state.mobileTheoryGrade);
      });
      renderTheoryRoadmap();
    });
  });

  // Nạp đề: chuyển chế độ gộp / tách
  document.querySelectorAll('[data-import-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.importMode = btn.dataset.importMode;
      document.querySelectorAll('[data-import-mode]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.importMode === state.importMode);
      });
      document.getElementById('import-pane-merged').hidden = state.importMode !== 'merged';
      document.getElementById('import-pane-split').hidden = state.importMode !== 'split';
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
  document.getElementById('btn-export-json').addEventListener('click', exportMergedJson);

  document.getElementById('btn-clear-imported').addEventListener('click', () => {
    state.customQuestions = [];
    saveJsonStorage(STORAGE_KEYS.CUSTOM_QUESTIONS, []);
    syncMergedQuestions();
    populateProvinceFilter();
    updateImportedUI();
    renderQuestions();
    showImportStatus('Đã xóa toàn bộ đề tự nạp.', false);
    showToast('Đã xóa đề tự nạp');
  });

  // Tạo prompt tách đề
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
}

async function init() {
  initTheme();
  state.reviewIds = loadReviewIds();
  state.customQuestions = loadJsonStorage(STORAGE_KEYS.CUSTOM_QUESTIONS, []);
  if (!Array.isArray(state.customQuestions)) state.customQuestions = [];
  state.essayDrafts = loadJsonStorage(STORAGE_KEYS.ESSAY_DRAFTS, {});
  if (!state.essayDrafts || typeof state.essayDrafts !== 'object') state.essayDrafts = {};

  bindEvents();
  updateNavIndicator(state.activeTab);
  updateImportedUI();

  try {
    const [chaptersRes, questionsRes, theoryRes] = await Promise.all([
      fetch('data/chapters.json'),
      fetch('data/questions.json'),
      fetch('data/theory.json')
    ]);
    if (!chaptersRes.ok || !questionsRes.ok || !theoryRes.ok) {
      throw new Error('Không thể tải dữ liệu JSON.');
    }

    state.chaptersData = await chaptersRes.json();
    state.baseQuestions = await questionsRes.json();
    state.theoryList = await theoryRes.json();

    syncMergedQuestions();
    updateChapterFilterOptions();
    populateProvinceFilter();
    renderQuestions();
    renderTheoryRoadmap();
    renderTheoryDetail();
  } catch (err) {
    document.getElementById('practice-summary').textContent =
      'Lỗi tải dữ liệu. Mở qua HTTP hoặc GitHub Pages.';
    document.getElementById('question-list').innerHTML = `
      <div class="empty-state">${escapeHtml(err.message)}</div>
    `;
  }
}

window.addEventListener('DOMContentLoaded', init);
window.addEventListener('load', () => renderMath(document.body));