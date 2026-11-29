/* ===== 앱: 화면 구성 · 미션 · 진행도 ===== */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const STORE_KEY = 'ptl_progress_v1';
  const DRAFT_KEY = 'ptl_drafts_v1';

  const state = {
    tabId: 'free',
    toolId: 'free-hello',
    toolByTab: { free: 'free-hello', s1: 's1-circle', s2: 's2-flower', s3: 's3-card' },
    drafts: {},
    progress: { s1: {}, s2: {}, s3: { done: false } },
    hints: false,
    font: 14,
    lastEval: null,
    mtab: 'tools'
  };

  const isMobile = () => window.matchMedia('(max-width: 900px)').matches;

  /* 모바일에서 편집기가 숨겨져 있으면 코드 탭으로 먼저 전환 */
  function withEditor(fn) {
    if (isMobile() && state.mtab !== 'code') {
      setMTab('code');
      setTimeout(fn, 90);
    } else fn();
  }

  /* 모바일 탭 전환 */
  function setMTab(name) {
    state.mtab = name;
    document.body.classList.remove('mtab-tools', 'mtab-code', 'mtab-out');
    document.body.classList.add('mtab-' + name);
    document.querySelectorAll('.mtab').forEach(b => b.classList.toggle('active', b.dataset.mtab === name));
    if (name === 'out') setTimeout(fitStage, 40);
  }
  window.setMTab = setMTab;

  /* ---------- 저장/불러오기 ---------- */
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && p.s1 && p.s2 && p.s3) state.progress = p;
      }
    } catch (e) { }
  }
  function saveProgress() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state.progress)); } catch (e) { }
  }
  function saveDrafts() {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(state.drafts)); } catch (e) { }
  }
  let draftTimer = null;
  function saveDraftsSoon() {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDrafts, 400);
  }
  function loadDrafts() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && typeof d === 'object') state.drafts = d;
      }
    } catch (e) { }
  }

  /* ---------- 도우미 ---------- */
  const stageOf = (id) => LESSONS.find(l => l.id === id);
  const toolOf = (id) => {
    for (const s of LESSONS) { const t = s.tools.find(x => x.id === id); if (t) return t; }
    return null;
  };
  const currentStage = () => stageOf(state.tabId);
  const currentTool = () => toolOf(state.toolId);

  function stripComments(src) {
    return src.split('\n').map(line => {
      let q = null;
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (q) {
          if (c === '\\') { i++; continue; }
          if (c === q) q = null;
        } else if (c === '"' || c === "'") q = c;
        else if (c === '#') return line.slice(0, i);
      }
      return line;
    }).join('\n');
  }

  function sectionText(raw, n) {
    const re = /═+\s*(\d+)단계/g;
    let m, start = -1, end = raw.length;
    while ((m = re.exec(raw))) {
      const num = parseInt(m[1], 10);
      if (start < 0 && num === n) { start = m.index; }
      else if (start >= 0 && num !== n) { end = m.index; break; }
    }
    return start < 0 ? '' : raw.slice(start, end);
  }

  function stepOk(tool, step, code) {
    let target = code;
    if (tool.sectioned && step.section) target = sectionText(code, step.section);
    target = stripComments(target);
    try { return new RegExp(step.test, 'i').test(target); } catch (e) { return false; }
  }

  const blankCount = (code) => (code.match(/____/g) || []).length;

  function isStageCleared(id) {
    if (id === 's3') return !!state.progress.s3.done;
    const p = state.progress[id] || {};
    return Object.keys(p).some(k => p[k]);
  }

  /* ---------- 왼쪽: 미션 진행 ---------- */
  function renderMission() {
    const pills = $('#mission-pills');
    const stages = [
      { id: 's1', n: '1', name: '도형 마스터' },
      { id: 's2', n: '2', name: '반복 아티스트' },
      { id: 's3', n: '3', name: '타로 명함' }
    ];
    pills.innerHTML = stages.map(s => {
      const done = isStageCleared(s.id);
      const active = state.tabId === s.id;
      return '<button class="stage-pill' + (done ? ' done' : '') + (active ? ' active' : '') + '" data-stage="' + s.id + '">' +
        '<span class="num">' + (done ? '✓' : s.n) + '</span><span>' + s.name + '</span></button>';
    }).join('');
    $$('.stage-pill', pills).forEach(b => b.addEventListener('click', () => selectTab(b.dataset.stage)));

    const cleared = stages.filter(s => isStageCleared(s.id)).length;
    $('#clear-count').textContent = cleared + ' / 3 클리어';
    $$('#progress-bar i').forEach((el, i) => el.classList.toggle('on', i < cleared));
  }

  /* ---------- 탭 ---------- */
  function renderTabs() {
    const tabs = $('#tabs');
    tabs.innerHTML = LESSONS.map(s => {
      const done = s.stage > 0 && isStageCleared(s.id);
      const active = state.tabId === s.id;
      return '<button class="tab' + (active ? ' active' : '') + '" data-tab="' + s.id + '">' +
        '<b>' + s.badge + ' ' + s.name + (done ? ' ✓' : '') + '</b><span>' + s.sub + '</span></button>';
    }).join('');
    $$('.tab', tabs).forEach(b => b.addEventListener('click', () => selectTab(b.dataset.tab)));
  }

  /* ---------- 도구 목록 ---------- */
  function renderTools() {
    const stage = currentStage();
    const box = $('#tool-list');
    const label = $('#tool-label');
    if (stage.id === 's3') {
      label.textContent = '카드 단계 (누르면 그 단계로 이동)';
      const tool = stage.tools[0];
      box.innerHTML = tool.steps.map((st, i) =>
        '<button class="tool" data-section="' + (i + 1) + '">' +
        '<span class="t-emoji">' + ['🖼️', '🏷️', '⬤', '🙂', '🏫'][i] + '</span>' +
        '<span class="t-name">' + (i + 1) + '단계</span>' +
        '<span class="t-sub">' + ['테두리', '회사명', '가운데 도형', '닉네임', '학교-반번호이름'][i] + '</span>' +
        '</button>').join('');
      $$('.tool', box).forEach(b => b.addEventListener('click', () => {
        Editor.scrollToSection(parseInt(b.dataset.section, 10));
        b.classList.add('active');
        setTimeout(() => b.classList.remove('active'), 900);
      }));
      return;
    }
    label.textContent = '도구 · 예제';
    box.innerHTML = stage.tools.map(t => {
      const done = stage.stage > 0 && state.progress[stage.id] && state.progress[stage.id][t.id];
      return '<button class="tool' + (t.id === state.toolId ? ' active' : '') + (done ? ' done' : '') + '" data-tool="' + t.id + '">' +
        '<span class="t-done">✓</span>' +
        '<span class="t-emoji">' + t.emoji + '</span>' +
        '<span class="t-name">' + t.name + '</span>' +
        '<span class="t-sub">' + t.sub + '</span></button>';
    }).join('');
    $$('.tool', box).forEach(b => b.addEventListener('click', () => selectTool(b.dataset.tool)));
  }

  /* ---------- 코드 흐름 ---------- */
  function renderFlow() {
    const stage = currentStage();
    const tool = currentTool();
    $('#flow-title').textContent = '코드 흐름';
    $('#flow-sub').textContent = tool ? tool.emoji + ' ' + tool.name : '';
    $('#flow-tip').textContent = tool ? tool.tip : '';

    const list = $('#steps');
    if (!tool || !tool.steps.length) {
      list.innerHTML = '<li class="step"><span class="dot">✦</span><div class="s-body"><div class="s-text">' +
        (stage.intro || '') + '</div></div></li>';
    } else {
      list.innerHTML = tool.steps.map((st, i) =>
        '<li class="step" data-i="' + i + '">' +
        '<span class="dot">' + (i + 1) + '</span>' +
        '<div class="s-body"><div class="s-text">' + st.text + '</div>' +
        '<code class="s-cmd">' + escapeHtml(st.cmd || '') + '</code></div>' +
        '<span class="s-mark"></span></li>').join('');
      $$('.step', list).forEach((li, i) => li.addEventListener('click', () => {
        const st = tool.steps[i];
        if (tool.sectioned && st.section) { withEditor(() => Editor.scrollToSection(st.section)); return; }
        if (!stepOk(tool, st, Editor.getValue())) withEditor(() => Editor.focusBlank(i));
      }));
    }

    const foot = $('#flow-foot');
    const solved = isToolSolved(tool);
    let html = '<button class="mini" id="hint-btn">💡 힌트 ' + (state.hints ? '숨기기' : '보기') + '</button>';
    if (tool && tool.steps.length) html += '<button class="mini" id="solve-btn">정답 채우기</button>';
    if (solved) html += '<button class="mini primary" id="next-btn">다음 단계 →</button>';
    foot.innerHTML = html;

    const hb = $('#hint-btn');
    if (hb) hb.addEventListener('click', () => {
      state.hints = !state.hints;
      document.body.classList.toggle('hints', state.hints);
      renderFlow();
    });
    const sb = $('#solve-btn');
    if (sb) sb.addEventListener('click', async () => {
      if (!(await askConfirm('이 예제의 정답 코드로 채울까요?\n지금 쓴 코드는 사라져요.', '정답 채우기'))) return;
      Editor.setValue(tool.solution);
      state.drafts[tool.id] = tool.solution;
      saveDraftsSoon();
      toast('정답 코드를 채웠어요. 실행해 보세요!', '');
    });
    const nb = $('#next-btn');
    if (nb) nb.addEventListener('click', goNextStage);

    renderHintBox(tool);
  }

  function isToolSolved(tool) {
    if (!tool) return false;
    if (tool.id === 's3-card') return !!state.progress.s3.done;
    for (const s of LESSONS) {
      const p = state.progress[s.id];
      if (p && p[tool.id]) return true;
    }
    return false;
  }

  function renderHintBox(tool) {
    const box = $('#hintbox');
    if (!box) return;
    let rows = '';
    if (tool && tool.steps.length) {
      rows = tool.steps.filter(s => s.cmd).map(s => '<li>' + escapeHtml(s.cmd) + '</li>').join('');
    } else {
      rows = ['print("Hello Python")', 'import turtle', 't = turtle.Turtle()', 't.forward(100)', 't.right(90)', 't.circle(50)']
        .map(x => '<li>' + escapeHtml(x) + '</li>').join('');
    }
    box.innerHTML = '<h4>💡 이 예제에 쓰는 명령어</h4><ul>' + rows + '</ul>';
  }

  const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* 인페이지 확인창 (브라우저 기본 confirm 대신) */
  function askConfirm(text, yesLabel) {
    return new Promise((resolve) => {
      const box = $('#ask');
      $('#ask-text').textContent = text;
      $('#ask-yes').textContent = yesLabel || '확인';
      box.classList.add('open');
      const done = (v) => {
        box.classList.remove('open');
        $('#ask-yes').removeEventListener('click', onYes);
        $('#ask-no').removeEventListener('click', onNo);
        box.removeEventListener('click', onBack);
        resolve(v);
      };
      const onYes = () => done(true);
      const onNo = () => done(false);
      const onBack = (e) => { if (e.target === box) done(false); };
      $('#ask-yes').addEventListener('click', onYes);
      $('#ask-no').addEventListener('click', onNo);
      box.addEventListener('click', onBack);
    });
  }

  /* ---------- 색상 팔레트 ---------- */
  function renderPalette() {
    const box = $('#palette-swatches');
    box.innerHTML = PALETTE.map(c =>
      '<button class="sw" title="' + c.n + '  ' + c.h + '" data-hex="' + c.h + '" style="background:' + c.h + '"></button>'
    ).join('');
    $$('.sw', box).forEach(b => b.addEventListener('click', () => {
      withEditor(() => Editor.insertColor(b.dataset.hex));
      toast(b.title + ' 색을 넣었어요', '');
    }));
  }

  /* ---------- 탭/도구 선택 ---------- */
  function selectTab(tabId) {
    if (state.tabId === tabId) return;
    state.drafts[state.toolId] = Editor.getValue();
    saveDraftsSoon();
    state.tabId = tabId;
    const stage = stageOf(tabId);
    const toolId = state.toolByTab[tabId] || stage.tools[0].id;
    state.toolId = toolId;
    loadTool(toolOf(toolId));
    renderMission(); renderTabs(); renderTools(); renderFlow();
    updateStepMarks();
  }

  function selectTool(toolId) {
    if (state.toolId === toolId) return;
    state.drafts[state.toolId] = Editor.getValue();
    saveDraftsSoon();
    state.toolByTab[state.tabId] = toolId;
    state.toolId = toolId;
    loadTool(toolOf(toolId));
    renderTools(); renderFlow();
    updateStepMarks();
    if (isMobile()) setMTab('code');
  }

  function loadTool(tool) {
    if (!tool) return;
    const code = state.drafts[tool.id] !== undefined ? state.drafts[tool.id] : tool.code;
    Editor.setValue(code);
    $('#filechip').textContent = tool.file;
    state.lastEval = null;
    /* 예제를 바꾸면 실행창도 새로 */
    Runner.resetStage();
    Console.clear();
    Console.sys('📄 ' + tool.file + ' · [▶ 실행] 또는 Ctrl+Enter 로 실행');
  }

  function goNextStage() {
    const order = ['s1', 's2', 's3'];
    const i = order.indexOf(state.tabId);
    if (i >= 0 && i < order.length - 1) {
      selectTab(order[i + 1]);
      toast('다음 미션으로 이동!', '');
    } else {
      toast('마지막 단계예요. 명함을 PNG로 저장해 보세요!', 'gold');
      $('#btn-save').classList.add('pulse');
    }
  }

  /* ---------- 미션 판정 ---------- */
  function updateStepMarks(evalResult) {
    const tool = currentTool();
    if (!tool || !tool.steps.length) { state.lastEval = null; return; }
    const code = Editor.getValue();
    const results = evalResult || tool.steps.map(st => stepOk(tool, st, code));
    state.lastEval = results;
    $$('#steps .step').forEach((li, i) => {
      if (i >= results.length) return;
      li.classList.toggle('ok', results[i]);
      li.classList.toggle('ng', !results[i] && evalResult !== undefined);
      const mark = $('.s-mark', li);
      if (mark) mark.textContent = results[i] ? '✓' : (evalResult !== undefined ? '✗' : '');
    });
  }

  /* ---------- 실행 ---------- */
  async function runNow() {
    const tool = currentTool();
    const code = Editor.getValue();
    const blanks = blankCount(code);
    updateStepMarks();   // 빈칸/코드 상태 미리 반영

    if (!code.trim()) {
      Console.clear();
      Console.tip('코드가 비어 있어요. 왼쪽 도구를 골라 예제를 불러와 보세요.');
      return;
    }

    if (blanks > 0) {
      Console.clear();
      Console.tip('아직 빈칸(____)이 ' + blanks + '개 남아 있어요. 왼쪽 "코드 흐름"을 보고 채운 뒤 실행해 보세요.');
      Console.sys('   빨간 표시가 있는 단계를 누르면 그 빈칸으로 이동해요.');
      toast('빈칸 ' + blanks + '개를 먼저 채워 주세요!', 'gold');
      updateStepMarks([]);   // 미채점 표시
      // 실패 표시
      const results = tool && tool.steps.length ? tool.steps.map(st => stepOk(tool, st, code)) : [];
      updateStepMarks(results);
      return;
    }

    $('#btn-run').disabled = true;
    $('#btn-run').innerHTML = '<span>⏳</span> 실행 중';
    const res = await Runner.run(code);
    $('#btn-run').disabled = false;
    $('#btn-run').innerHTML = '<span>▶</span> 실행';
    $('#btn-save').classList.remove('pulse');

    if (!res || res.skipped) return;
    if (isMobile()) setMTab('out');
    if (res.ok) {
      updateStepMarks();
      checkMission();
    } else {
      updateStepMarks();
    }
  }

  function checkMission() {
    const stage = currentStage();
    const tool = currentTool();
    if (!tool || !tool.steps.length || stage.stage === 0) return;
    const code = Editor.getValue();
    if (blankCount(code) > 0) return;
    const allOk = tool.steps.every(st => stepOk(tool, st, code));
    if (!allOk) {
      const fail = tool.steps.filter(st => !stepOk(tool, st, code)).length;
      Console.tip('거의 다 왔어요! 아직 ' + fail + '단계가 남았어요. 왼쪽 빨간 단계를 확인하세요.');
      return;
    }
    if (isToolSolved(tool)) {
      Console.ok('이미 클리어한 미션이에요. 다른 도구도 도전해 보세요!');
      return;
    }
    /* 클리어! */
    const alreadyCleared = isStageCleared(stage.id);
    if (stage.id === 's3') {
      state.progress.s3.done = true;
    } else {
      state.progress[stage.id] = state.progress[stage.id] || {};
      state.progress[stage.id][tool.id] = true;
    }
    saveProgress();
    renderMission(); renderTabs(); renderTools(); renderFlow(); updateStepMarks();

    if (stage.id === 's3') {
      Console.ok('🎉 최종 클리어! 나만의 타로카드 명함 완성!');
      Console.tip('오른쪽 [🖼 PNG 저장]을 눌러 작품을 간직하세요.');
      confetti(90);
      toast('🎉 3단계 클리어! 타로 명함 완성!', 'gold');
      $('#btn-save').classList.add('pulse');
    } else if (alreadyCleared) {
      Console.ok('✓ ' + tool.name + ' 완성! 다른 도구도 도전해 보세요.');
      toast(tool.emoji + ' ' + tool.name + ' 완성!', 'green');
    } else {
      Console.ok('🎉 ' + stage.stage + '단계 미션 클리어!');
      confetti(60);
      toast('🎉 ' + stage.stage + '단계 클리어! 축하해요!', 'green');
    }
  }

  /* ---------- 토스트 · 컨페티 ---------- */
  function toast(msg, cls) {
    const w = $('#toast-wrap');
    const el = document.createElement('div');
    el.className = 'toast ' + (cls || '');
    el.textContent = msg;
    w.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  function confetti(n) {
    const box = $('#confetti');
    const colors = ['#6c5ce7', '#4dabf7', '#ffd43b', '#69db7c', '#ff6b6b', '#da77f2'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = (1.2 + Math.random() * 1.4) + 's';
      p.style.animationDelay = (Math.random() * 0.35) + 's';
      p.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
      p.style.borderRadius = Math.random() > 0.6 ? '50%' : '2px';
      box.appendChild(p);
      setTimeout(() => p.remove(), 3000);
    }
  }

  /* ---------- 화면 배율 ---------- */
  function fitStage() {
    const stage = $('#stage');
    const fit = $('#stage-fit');
    const outer = $('.stage-outer');
    if (!stage || !fit || !outer) return;
    const avail = outer.clientWidth - (isMobile() ? 16 : 24);
    if (avail < 60) return;
    const s = Math.min(avail / 760, 1);
    stage.style.transform = 'scale(' + s + ')';
    fit.style.width = (760 * s) + 'px';
    fit.style.height = (560 * s) + 'px';
  }

  function setFont(delta) {
    state.font = Math.min(22, Math.max(11, state.font + delta));
    $$('.code-area pre, .code-area textarea').forEach(el => el.style.fontSize = state.font + 'px');
    $('#gutter').style.fontSize = state.font + 'px';
    try { localStorage.setItem('ptl_font', state.font); } catch (e) { }
  }

  /* ---------- 시작 ---------- */
  function boot() {
    Editor.init();
    Runner.init();
    Runner.onStateChange = (running) => {
      $('#btn-stop').disabled = !running;
    };
    $('#btn-stop').disabled = true;

    loadProgress();
    loadDrafts();
    renderMission(); renderTabs(); renderTools(); renderFlow(); renderPalette();
    loadTool(currentTool());
    fitStage();
    if (isMobile()) setMTab('tools');
    else document.body.classList.remove('mtab-tools', 'mtab-code', 'mtab-out');
    document.querySelectorAll('.mtab').forEach(b => b.addEventListener('click', () => {
      setMTab(b.dataset.mtab);
      if (b.dataset.mtab === 'out') fitStage();
    }));
    $('#fab-run').addEventListener('click', runNow);
    window.addEventListener('resize', () => { fitStage(); });
    window.addEventListener('orientationchange', () => setTimeout(fitStage, 250));

    try {
      const f = parseInt(localStorage.getItem('ptl_font') || '14', 10);
      if (f >= 11 && f <= 22) { state.font = f - 1; setFont(1); }
    } catch (e) { }

    /* 버튼들 */
    $('#btn-run').addEventListener('click', runNow);
    $('#btn-stop').addEventListener('click', () => Runner.stop());
    $('#btn-reset').addEventListener('click', async () => {
      const tool = currentTool();
      if (!tool) return;
      if (!(await askConfirm('이 예제의 처음 코드로 되돌릴까요?', '되돌리기'))) return;
      state.drafts[tool.id] = tool.code;
      Editor.setValue(tool.code);
      saveDraftsSoon();
      Console.clear();
      Runner.resetStage();
      updateStepMarks();
      toast('처음 코드로 되돌렸어요', '');
    });
    $('#btn-font-dec').addEventListener('click', () => setFont(-1));
    $('#btn-font-inc').addEventListener('click', () => setFont(1));
    $('#btn-save').addEventListener('click', () => {
      const tool = currentTool();
      const base = (tool ? tool.name : 'turtle').replace(/\s+/g, '');
      const ok = Runner.savePng('터틀작품_' + base + '.png');
      if (ok) toast('PNG로 저장했어요! 다운로드 폴더를 확인하세요', 'green');
    });
    $('#btn-clear-stage').addEventListener('click', () => {
      Runner.resetStage();
      Console.clear();
      Console.sys('그림을 지웠어요. 다시 실행하면 새로 그려져요.');
    });
    $('#btn-cheat').addEventListener('click', openCheat);
    $('#cheat-close').addEventListener('click', () => $('#modal').classList.remove('open'));
    $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') $('#modal').classList.remove('open'); });

    /* 단축키 */
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runNow(); }
    });

    /* 에디터 입력 → 임시저장 + 빈칸 표시 */
    document.getElementById('code').addEventListener('input', () => {
      if (currentTool()) state.drafts[currentTool().id] = Editor.getValue();
      saveDraftsSoon();
    });

    /* 시작 안내 */
    Console.clear();
    Console.sys('🐢 파이썬 터틀 스튜디오에 온 걸 환영해요!');
    Console.sys('왼쪽에서 단계를 고르고, 가운데 빈칸을 채운 뒤 [▶ 실행]을 눌러 보세요.');
  }

  function openCheat() {
    const body = $('#cheat-body');
    body.innerHTML = CHEATSHEET.map(g =>
      '<h5>' + g.g + '</h5><div class="cmd-grid">' +
      g.rows.map(r => '<div class="cmd-row"><code>' + escapeHtml(r[0]) + '</code><span>' + escapeHtml(r[1]) + '</span></div>').join('') +
      '</div>').join('') +
      '<h5>이렇게 하면 좋아요</h5>' +
      '<p>· 코드를 실행하려면 <b>Ctrl + Enter</b> 또는 <b>[▶ 실행]</b> 버튼.</p>' +
      '<p>· 들여쓰기는 <b>Tab</b> 키. <b>:</b> 로 끝나는 줄에서 Enter를 누르면 자동으로 4칸 들여쓰기 돼요.</p>' +
      '<p>· 색은 왼쪽 아래 색상 팔레트를 누르면 커서 자리에 바로 들어가요.</p>' +
      '<p>· 실수해도 괜찮아요. [↺] 버튼을 누르면 예제 처음 코드로 돌아가요.</p>' +
      '<h5>🧑‍🏫 선생님 수업 팁</h5>' +
      '<p>· <b>수업 흐름</b>: 미션 1(도형) → 2(반복·색) → 3(타로 명함). 한 도구는 10~15분이면 충분해요.</p>' +
      '<p>· <b>시연</b>할 때는 [정답 채우기]로 완성 코드를 띄우고 [▶ 실행]을 눌러 보여 주세요. 학생 화면은 그대로 두고 선생님 PC에서만 써도 됩니다.</p>' +
      '<p>· <b>막히는 학생</b>: 왼쪽 [💡 힌트 보기]로 명령어를 보여 주고, 그래도 안 되면 빨간 단계를 눌러 그 빈칸으로 커서를 이동시켜 주세요.</p>' +
      '<p>· <b>작품 저장</b>: 명함을 완성하면 [🖼 PNG 저장] → 다운로드 폴더에 저장돼요.</p>' +
      '<p>· <b>진행도</b>는 그 PC의 브라우저에 저장됩니다. 다른 PC로 옮기면 처음부터 시작해요.</p>' +
      '<p>· <b>프로젝터</b>에서는 [A+]로 글자를 키우고, [⛶] 대신 브라우저 전체화면(F11)을 쓰면 크게 보여 줄 수 있어요.</p>';
    $('#modal').classList.add('open');
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
