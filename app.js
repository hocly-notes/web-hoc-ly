'use strict';

const STORAGE_KEYS = {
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
    question: 'Một vật khối lượng $m = 2\\text{ kg}$ chịu tác dụng của hợp lực có độ lớn $F = 6\\text{ N}$. Gia tốc của vật có độ lớn bằng:',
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

const state = {
  chaptersData: null,
  baseQuestions: [],
  customQuestions: [],
  questions: [],
  theoryList: [],
  activeTab: 'practice',
  selectedChapterId: '10-2',
  isMobileFilterOpen: false,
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

function loadJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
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
    if (idx >= 0) {
      merged[idx] = cq;
    } else {
      merged.push(cq);
    }
  });
  state.questions = merged;
}

function renderMath(element) {
  if (!element) return;
  if (typeof window.renderMathInElement === 'function') {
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
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function findChapterMeta(chapterId) {
  if (!state.chaptersData) return null;
  for (const gradeObj of state.chaptersData.grades) {
    const found = gradeObj.chapters.find((ch) => ch.id === chapterId);
    if (found) {
      return { grade: gradeObj.grade, gradeTitle: gradeObj.title, ...found };
    }
  }
  return null;
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback bên dưới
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

function switchTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === tabName);
  });

  document.querySelectorAll('.tab-panel').forEach((panel) => {
    const isMatch = panel.id === `tab-${tabName}`;
    panel.hidden = !isMatch;
    panel.classList.toggle('is-active', isMatch);
  });

  if (tabName === 'theory') {
    renderMath(document.getElementById('theory-detail'));
  } else if (tabName === 'practice') {
    renderMath(document.getElementById('question-list'));
  }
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
  const provinces = Array.from(
    new Set(state.questions.map((q) => q.province).filter(Boolean))
  );

  select.innerHTML = '<option value="all">Tất cả</option>';
  provinces.forEach((prov) => {
    const opt = document.createElement('option');
    opt.value = prov;
    opt.textContent = prov;
    select.appendChild(opt);
  });

  if (provinces.includes(prev)) {
    select.value = prev;
  } else {
    state.filters.province = 'all';
    select.value = 'all';
  }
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

  [document.getElementById('btn-review-only'), document.getElementById('btn-review-mobile')].forEach(
    (btn) => {
      if (!btn) return;
      btn.classList.toggle('is-active', state.filters.reviewOnly);
      btn.setAttribute('aria-pressed', String(state.filters.reviewOnly));
    }
  );

  const activeCount = ['grade', 'chapterId', 'level', 'type', 'province'].filter(
    (k) => state.filters[k] !== 'all'
  ).length;
  const badge = document.getElementById('active-filter-badge');
  if (badge) {
    badge.textContent = String(activeCount);
    badge.hidden = activeCount === 0;
  }
}

function updateMcqScoreBanner(filtered) {
  const mcqs = filtered.filter((q) => q.type === 'Trắc nghiệm');
  const actionsEl = document.getElementById('mcq-global-actions');
  const scoreEl = document.getElementById('score-banner');

  if (mcqs.length === 0) {
    actionsEl.hidden = true;
    scoreEl.hidden = true;
    return;
  }

  actionsEl.hidden = false;
  const gradedMcqs = mcqs.filter((q) => state.mcqGraded[q.id]);
  if (gradedMcqs.length === 0) {
    scoreEl.hidden = true;
    return;
  }

  const correctCount = gradedMcqs.filter(
    (q) => state.mcqSelections[q.id] === q.correctAnswer
  ).length;
  const score10 = ((correctCount / mcqs.length) * 10).toFixed(1).replace('.', ',');
  scoreEl.textContent = `Điểm: ${correctCount}/${mcqs.length} (${score10}/10)`;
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
  const chapterLabel = chMeta ? `Chương ${chMeta.order}: ${chMeta.name}` : q.chapterName;
  const stepsText = (q.steps || []).map((s, idx) => `${idx + 1}. ${s}`).join('\n');
  const rubricText = (q.rubric || []).map((r) => `- ${r}`).join('\n');
  const answerText = studentAnswer && studentAnswer.trim()
    ? studentAnswer.trim()
    : '(Học sinh chưa nhập bài làm)';

  return [
    'Hãy đóng vai giám khảo chấm thi Học sinh giỏi Vật lí THPT. Chấm bài làm sau dựa trên đề bài và đáp án chuẩn.',
    '',
    'Yêu cầu chấm chi tiết:',
    '1. Chỉ ra BƯỚC SAI ĐẦU TIÊN (nếu có) và giải thích ngắn gọn vì sao sai.',
    '2. Kiểm tra việc đổi đơn vị, quy ước dấu và các điều kiện biên / điều kiện áp dụng.',
    '3. Chấm điểm từng phần theo thang điểm tham khảo và tính tổng điểm đạt được.',
    '4. Gợi ý cách trình bày gọn, chặt chẽ hơn.',
    '',
    '--- ĐỀ BÀI ---',
    `[Lớp ${q.grade} - ${chapterLabel}]`,
    q.question,
    '',
    '--- BÀI LÀM CỦA HỌC SINH ---',
    answerText,
    '',
    '--- ĐÁP ÁN & THANG ĐIỂM GỐC ---',
    stepsText || '(Chưa có lời giải mẫu)',
    '',
    rubricText ? `Thang điểm tham khảo:\n${rubricText}` : '',
    q.trap ? `\nLưu ý điều kiện biên & bẫy:\n${q.trap}` : ''
  ]
    .filter((line) => line !== undefined)
    .join('\n')
    .trim();
}

function renderQuestions() {
  const listEl = document.getElementById('question-list');
  const summaryEl = document.getElementById('practice-summary');
  const filtered = getFilteredQuestions();

  updateFilterBadges();
  updateMcqScoreBanner(filtered);

  summaryEl.textContent = state.filters.reviewOnly
    ? `Ôn lại: ${filtered.length} câu`
    : `${filtered.length} / ${state.questions.length} câu hỏi`;

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <p><strong>Không có câu hỏi phù hợp.</strong></p>
        <p>${
          state.filters.reviewOnly
            ? 'Chưa có câu sai nào được lưu trong mục Ôn lại.'
            : 'Thử thay đổi bộ lọc hoặc bấm "Đặt lại".'
        }</p>
      </div>
    `;
    return;
  }

  listEl.innerHTML = filtered
    .map((q) => {
      const chMeta = findChapterMeta(q.chapterId);
      const chapterLabel = chMeta
        ? `Chương ${chMeta.order}: ${chMeta.name}`
        : q.chapterName || '';
      const levelClass = q.level === 'HSG Thành phố' ? 'badge-level-hsg' : '';
      const typeClass = q.type === 'Tự luận' ? 'badge-type-essay' : '';
      const isMarkedReview = state.reviewIds.has(q.id);

      let statusBadgeHtml = '';
      if (isMarkedReview) {
        statusBadgeHtml += '<span class="badge badge-review">Cần ôn lại</span>';
      }

      let bodyHtml = '';
      if (q.type === 'Trắc nghiệm' && q.options) {
        const chosen = state.mcqSelections[q.id] || '';
        const isGraded = Boolean(state.mcqGraded[q.id]);
        const isCorrect = isGraded && chosen === q.correctAnswer;

        if (isGraded) {
          statusBadgeHtml += isCorrect
            ? '<span class="badge badge-correct">Đúng</span>'
            : '<span class="badge badge-wrong">Sai</span>';
        }

        const optionRows = Object.entries(q.options)
          .map(([key, val]) => {
            let optClass = 'mcq-option';
            if (isGraded) {
              if (key === q.correctAnswer) {
                optClass += ' is-correct';
              } else if (key === chosen && chosen !== q.correctAnswer) {
                optClass += ' is-wrong';
              }
            } else if (key === chosen) {
              optClass += ' is-selected';
            }

            return `
              <label class="${optClass}">
                <input type="radio" name="mcq-${escapeHtml(q.id)}" value="${escapeHtml(key)}" ${
                  key === chosen ? 'checked' : ''
                } />
                <span class="mcq-key">${escapeHtml(key)}.</span>
                <span>${escapeHtml(val)}</span>
              </label>
            `;
          })
          .join('');

        const stepsHtml = (q.steps || [])
          .map((step) => `<li>${escapeHtml(step)}</li>`)
          .join('');

        const feedbackHtml = isGraded
          ? `<span class="grade-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}">${
              isCorrect
                ? 'Chính xác!'
                : `Chưa đúng (Đáp án: ${escapeHtml(q.correctAnswer)} — đã lưu vào Ôn lại)`
            }</span>`
          : '';

        bodyHtml = `
          <div class="mcq-options">${optionRows}</div>
          <div class="question-actions-row">
            <button type="button" class="btn btn-primary btn-sm btn-grade-single" data-qid="${escapeHtml(q.id)}">
              ${isGraded ? 'Chấm lại' : 'Chấm điểm'}
            </button>
            ${
              isMarkedReview
                ? `<button type="button" class="btn btn-outline-amber btn-sm btn-unmark-review" data-qid="${escapeHtml(q.id)}">Bỏ đánh dấu</button>`
                : ''
            }
            ${feedbackHtml}
          </div>
          <details class="question-details" ${isGraded ? 'open' : ''}>
            <summary>Xem lời giải</summary>
            <div class="details-body">
              <div class="answer-pill">Đáp án đúng: ${escapeHtml(q.correctAnswer)}</div>
              <ol class="step-list">${stepsHtml}</ol>
              ${
                q.trap
                  ? `<div class="trap-box"><strong>Bẫy lý thuyết</strong>${escapeHtml(q.trap)}</div>`
                  : ''
              }
            </div>
          </details>
        `;
      } else {
        const draft = state.essayDrafts[q.id] || '';
        const hintsHtml = (q.hints || [])
          .map((hint) => `<li>${escapeHtml(hint)}</li>`)
          .join('');
        const stepsHtml = (q.steps || [])
          .map((step) => `<li>${escapeHtml(step)}</li>`)
          .join('');
        const rubricHtml = (q.rubric || [])
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join('');

        bodyHtml = `
          <div class="essay-work-box">
            <label class="input-label" for="essay-${escapeHtml(q.id)}">Bài làm của bạn</label>
            <textarea
              id="essay-${escapeHtml(q.id)}"
              class="essay-input"
              rows="4"
              data-qid="${escapeHtml(q.id)}"
              placeholder="Nhập hoặc dán bài làm vào đây..."
            >${escapeHtml(draft)}</textarea>
          </div>
          <div class="question-actions-row">
            <button type="button" class="btn btn-primary btn-sm btn-copy-prompt" data-qid="${escapeHtml(q.id)}">
              Copy prompt chấm
            </button>
            ${
              isMarkedReview
                ? `<button type="button" class="btn btn-outline-amber btn-sm btn-unmark-review" data-qid="${escapeHtml(q.id)}">Bỏ đánh dấu</button>`
                : ''
            }
          </div>
          ${
            hintsHtml
              ? `
            <details class="question-details">
              <summary>Gợi ý tư duy</summary>
              <div class="details-body">
                <ul class="hint-list">${hintsHtml}</ul>
              </div>
            </details>`
              : ''
          }
          <details class="question-details">
            <summary>Xem lời giải</summary>
            <div class="details-body">
              <ol class="step-list">${stepsHtml}</ol>
              ${
                rubricHtml
                  ? `<div class="rubric-box"><h4>Thang điểm tham khảo</h4><ul class="rubric-list">${rubricHtml}</ul></div>`
                  : ''
              }
              ${
                q.trap
                  ? `<div class="trap-box"><strong>Điều kiện biên &amp; bẫy</strong>${escapeHtml(q.trap)}</div>`
                  : ''
              }
            </div>
          </details>
        `;
      }

      return `
        <article class="question-card" data-question-id="${escapeHtml(q.id)}">
          <div class="question-meta">
            <span class="badge badge-grade">Lớp ${escapeHtml(q.grade)}</span>
            ${chapterLabel ? `<span class="badge">${escapeHtml(chapterLabel)}</span>` : ''}
            <span class="badge ${levelClass}">${escapeHtml(q.level)}</span>
            <span class="badge ${typeClass}">${escapeHtml(q.type)}</span>
            <span class="badge">${escapeHtml(q.province || '')}</span>
            ${statusBadgeHtml}
          </div>
          <div class="question-stem">${escapeHtml(q.question)}</div>
          ${bodyHtml}
        </article>
      `;
    })
    .join('');

  bindQuestionCardEvents(listEl);
  renderMath(listEl);
}

function bindQuestionCardEvents(container) {
  container.querySelectorAll('.mcq-option input[type="radio"]').forEach((radio) => {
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

  container.querySelectorAll('.btn-grade-single').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.qid;
      const q = state.questions.find((item) => item.id === qid);
      if (!q) return;
      if (!state.mcqSelections[qid]) {
        const row = btn.closest('.question-actions-row');
        let msg = row.querySelector('.grade-feedback');
        if (!msg) {
          msg = document.createElement('span');
          msg.className = 'grade-feedback is-wrong';
          row.appendChild(msg);
        }
        msg.textContent = 'Hãy chọn 1 đáp án trước khi chấm.';
        return;
      }
      gradeMcqQuestion(q);
      renderQuestions();
    });
  });

  container.querySelectorAll('.btn-unmark-review').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.reviewIds.delete(btn.dataset.qid);
      saveReviewIds();
      renderQuestions();
    });
  });

  container.querySelectorAll('.essay-input').forEach((ta) => {
    ta.addEventListener('input', () => {
      const qid = ta.dataset.qid;
      state.essayDrafts[qid] = ta.value;
      saveJsonStorage(STORAGE_KEYS.ESSAY_DRAFTS, state.essayDrafts);
    });
  });

  container.querySelectorAll('.btn-copy-prompt').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const qid = btn.dataset.qid;
      const q = state.questions.find((item) => item.id === qid);
      if (!q) return;
      const ta = document.getElementById(`essay-${qid}`);
      const studentAnswer = ta ? ta.value : state.essayDrafts[qid] || '';
      const prompt = buildExaminerPrompt(q, studentAnswer);
      const ok = await copyText(prompt);
      const orig = btn.textContent.trim();
      btn.textContent = ok ? 'Đã copy prompt!' : 'Không copy được';
      setTimeout(() => {
        btn.textContent = orig;
      }, 2000);
    });
  });
}

function renderTheoryRoadmap() {
  const roadmapEl = document.getElementById('theory-roadmap');
  if (!state.chaptersData) return;

  const availableTheoryIds = new Set(state.theoryList.map((t) => t.chapterId));

  roadmapEl.innerHTML = state.chaptersData.grades
    .map((gradeObj) => {
      const chaptersHtml = gradeObj.chapters
        .map((ch) => {
          const hasTheory = availableTheoryIds.has(ch.id);
          const isSelected = state.selectedChapterId === ch.id;
          return `
            <button
              type="button"
              class="chapter-item ${isSelected ? 'is-selected' : ''}"
              data-chapter-id="${escapeHtml(ch.id)}"
            >
              <span class="chapter-item-label">
                <span class="chapter-item-num">${ch.order}.</span>${escapeHtml(ch.name)}
              </span>
              <span class="chapter-status ${hasTheory ? 'has-theory' : 'pending-theory'}">
                ${hasTheory ? 'Có' : 'Trống'}
              </span>
            </button>
          `;
        })
        .join('');

      return `
        <div class="roadmap-grade-group">
          <div class="roadmap-grade-header">
            <h3 class="roadmap-grade-title">${escapeHtml(gradeObj.title)}</h3>
          </div>
          <div class="roadmap-chapters">${chaptersHtml}</div>
        </div>
      `;
    })
    .join('');

  roadmapEl.querySelectorAll('.chapter-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedChapterId = btn.dataset.chapterId;
      renderTheoryRoadmap();
      renderTheoryDetail();
    });
  });
}

function renderTheoryDetail() {
  const detailEl = document.getElementById('theory-detail');
  const chMeta = findChapterMeta(state.selectedChapterId);
  const theory = state.theoryList.find((t) => t.chapterId === state.selectedChapterId);

  if (!chMeta) {
    detailEl.innerHTML = '<p>Chọn một chương để xem lý thuyết.</p>';
    return;
  }

  if (!theory) {
    detailEl.innerHTML = `
      <div class="theory-detail-header">
        <div>
          <span class="badge badge-grade">Lớp ${escapeHtml(chMeta.grade)}</span>
          <h3 class="theory-detail-title">Chương ${chMeta.order}: ${escapeHtml(chMeta.name)}</h3>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-go-chapter-questions">
          Luyện chương này
        </button>
      </div>
      <div class="empty-state">
        <p><strong>Chưa có tóm tắt cho chương này.</strong></p>
        <p>Hiện có sẵn ở: Lớp 10 (Động học), Lớp 11 (Dao động), Lớp 12 (Vật lí nhiệt).</p>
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

    const trapsHtml = (theory.traps || [])
      .map((trap) => `<li>${escapeHtml(trap)}</li>`)
      .join('');

    detailEl.innerHTML = `
      <div class="theory-detail-header">
        <div>
          <span class="badge badge-grade">Lớp ${escapeHtml(chMeta.grade)}</span>
          <h3 class="theory-detail-title">Chương ${chMeta.order}: ${escapeHtml(chMeta.name)}</h3>
          <p class="theory-summary">${escapeHtml(theory.summary)}</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-go-chapter-questions">
          Luyện chương này
        </button>
      </div>

      <h4 style="margin: 0 0 8px; font-size: 0.96rem;">Công thức trọng tâm</h4>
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
      switchTab('practice');
      renderQuestions();
    });
  }

  renderMath(detailEl);
}

function showImportStatus(message, isError) {
  const statusEl = document.getElementById('import-status');
  statusEl.textContent = message;
  statusEl.className = `import-status ${isError ? 'is-error' : 'is-success'}`;
  statusEl.hidden = false;
}

function updateImportedUI() {
  const clearBtn = document.getElementById('btn-clear-imported');
  const countEl = document.getElementById('imported-count');
  countEl.textContent = String(state.customQuestions.length);
  clearBtn.hidden = state.customQuestions.length === 0;
}

function normalizeImportedQuestions(rawText) {
  const parsed = JSON.parse(rawText);
  const items = Array.isArray(parsed) ? parsed : [parsed];
  if (items.length === 0) {
    throw new Error('Mảng JSON đang trống.');
  }

  return items.map((item, index) => {
    if (!item || typeof item !== 'object') {
      throw new Error(`Phần tử #${index + 1} không phải đối tượng JSON hợp lệ.`);
    }
    const grade = Number(item.grade);
    if (![10, 11, 12].includes(grade)) {
      throw new Error(`Câu #${index + 1}: "grade" phải là 10, 11 hoặc 12.`);
    }
    if (!item.question || typeof item.question !== 'string') {
      throw new Error(`Câu #${index + 1}: thiếu nội dung "question".`);
    }
    const type = item.type === 'Tự luận' ? 'Tự luận' : 'Trắc nghiệm';
    if (type === 'Trắc nghiệm') {
      if (!item.options || typeof item.options !== 'object') {
        throw new Error(`Câu #${index + 1}: trắc nghiệm cần có "options" (A/B/C/D).`);
      }
      if (!item.correctAnswer) {
        throw new Error(`Câu #${index + 1}: trắc nghiệm cần có "correctAnswer".`);
      }
    }

    const chMeta = item.chapterId ? findChapterMeta(item.chapterId) : null;
    const chapterName = item.chapterName || (chMeta ? chMeta.name : 'Tự chọn');

    return {
      id: item.id ? String(item.id) : `custom-${Date.now()}-${index}`,
      grade,
      chapterId: item.chapterId || `${grade}-1`,
      chapterName,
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
  });
}

function importQuestionsFromText(rawText) {
  const trimmed = (rawText || '').trim();
  if (!trimmed) {
    showImportStatus('Hãy dán JSON hoặc chọn file .json trước khi nạp.', true);
    return;
  }

  try {
    const normalized = normalizeImportedQuestions(trimmed);
    normalized.forEach((nq) => {
      const idx = state.customQuestions.findIndex((c) => c.id === nq.id);
      if (idx >= 0) {
        state.customQuestions[idx] = nq;
      } else {
        state.customQuestions.push(nq);
      }
    });

    saveJsonStorage(STORAGE_KEYS.CUSTOM_QUESTIONS, state.customQuestions);
    syncMergedQuestions();
    populateProvinceFilter();
    updateImportedUI();
    renderQuestions();
    showImportStatus(
      `Đã nạp thành công ${normalized.length} câu hỏi và lưu vào trình duyệt. Mở mục "Luyện đề" để làm bài ngay.`,
      false
    );
  } catch (err) {
    showImportStatus(`Lỗi dữ liệu JSON: ${err.message}`, true);
  }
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
  renderQuestions();
}

function toggleReviewFilter() {
  state.filters.reviewOnly = !state.filters.reviewOnly;
  renderQuestions();
}

function bindEvents() {
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  const toggleBtn = document.getElementById('btn-toggle-filters');
  const filterPanel = document.getElementById('filter-panel');
  toggleBtn.addEventListener('click', () => {
    state.isMobileFilterOpen = !state.isMobileFilterOpen;
    filterPanel.classList.toggle('is-open', state.isMobileFilterOpen);
    toggleBtn.setAttribute('aria-expanded', String(state.isMobileFilterOpen));
  });

  document.getElementById('filter-grade').addEventListener('change', (e) => {
    state.filters.grade = e.target.value;
    updateChapterFilterOptions();
    renderQuestions();
  });

  document.getElementById('filter-chapter').addEventListener('change', (e) => {
    state.filters.chapterId = e.target.value;
    renderQuestions();
  });

  document.getElementById('filter-level').addEventListener('change', (e) => {
    state.filters.level = e.target.value;
    renderQuestions();
  });

  document.getElementById('filter-type').addEventListener('change', (e) => {
    state.filters.type = e.target.value;
    renderQuestions();
  });

  document.getElementById('filter-province').addEventListener('change', (e) => {
    state.filters.province = e.target.value;
    renderQuestions();
  });

  document.getElementById('btn-review-only').addEventListener('click', toggleReviewFilter);
  document.getElementById('btn-review-mobile').addEventListener('click', toggleReviewFilter);
  document.getElementById('btn-reset-filters').addEventListener('click', resetAllFilters);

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
      const scoreEl = document.getElementById('score-banner');
      scoreEl.textContent = 'Hãy chọn ít nhất 1 đáp án trước khi chấm.';
      scoreEl.hidden = false;
      return;
    }
    renderQuestions();
  });

  document.getElementById('btn-copy-sample-json').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const sampleStr = JSON.stringify(SAMPLE_IMPORT_JSON, null, 2);
    const ok = await copyText(sampleStr);
    const orig = btn.textContent.trim();
    btn.textContent = ok ? 'Đã copy mẫu!' : 'Không copy được';
    setTimeout(() => {
      btn.textContent = orig;
    }, 2000);
  });

  document.getElementById('import-json-file').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById('import-json-input').value = String(reader.result || '');
      importQuestionsFromText(String(reader.result || ''));
    };
    reader.onerror = () => {
      showImportStatus('Không đọc được file đã chọn.', true);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  });

  document.getElementById('btn-import-json').addEventListener('click', () => {
    const raw = document.getElementById('import-json-input').value;
    importQuestionsFromText(raw);
  });

  document.getElementById('btn-clear-imported').addEventListener('click', () => {
    state.customQuestions = [];
    saveJsonStorage(STORAGE_KEYS.CUSTOM_QUESTIONS, []);
    syncMergedQuestions();
    populateProvinceFilter();
    updateImportedUI();
    renderQuestions();
    showImportStatus('Đã xóa toàn bộ câu hỏi tự nạp.', false);
  });
}

async function init() {
  state.reviewIds = loadReviewIds();
  state.customQuestions = loadJsonStorage(STORAGE_KEYS.CUSTOM_QUESTIONS, []);
  if (!Array.isArray(state.customQuestions)) state.customQuestions = [];
  state.essayDrafts = loadJsonStorage(STORAGE_KEYS.ESSAY_DRAFTS, {});
  if (!state.essayDrafts || typeof state.essayDrafts !== 'object') state.essayDrafts = {};

  bindEvents();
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
      'Lỗi tải dữ liệu. Hãy mở trang qua HTTP hoặc GitHub Pages.';
    document.getElementById('question-list').innerHTML = `
      <div class="empty-state">
        <p><strong>Không thể đọc tệp JSON.</strong></p>
        <p>${escapeHtml(err.message)}</p>
      </div>
    `;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  init();
});

window.addEventListener('load', () => {
  renderMath(document.body);
});
