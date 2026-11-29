/* ===== 코드 에디터: 줄번호 · 문법 강조 · 자동 들여쓰기 ===== */
(function () {
  const KW = /\b(import|from|as|for|in|if|elif|else|while|def|return|True|False|None|and|or|not|break|continue|pass|class|try|except|finally|with|lambda|global|print|range|len|input|str|int|float|list|dict)\b/g;

  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function paintPlain(text) {
    if (!text) return '';
    let out = '';
    let last = 0;
    // 먼저 escape 하지 않고 토큰 단위로 처리하기 위해 원문 기준으로 스캔
    const re = /(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)/g;
    let m;
    while ((m = re.exec(text))) {
      out += esc(text.slice(last, m.index));
      if (m[1]) {                       // 숫자
        out += '<span class="tok-num">' + esc(m[1]) + '</span>';
      } else {
        const word = m[2];
        const after = text.slice(m.index + word.length).match(/^\s*\(/);
        if (KW.test(word)) {
          out += '<span class="tok-kw">' + esc(word) + '</span>';
          KW.lastIndex = 0;
        } else if (after) {
          out += '<span class="tok-fn">' + esc(word) + '</span>';
        } else {
          out += esc(word);
        }
      }
      last = m.index + m[0].length;
    }
    out += esc(text.slice(last));
    return out;
  }

  function highlightLine(line) {
    let out = '', i = 0;
    while (i < line.length) {
      const ch = line[i];
      if (ch === '#') {
        out += '<span class="tok-com">' + esc(line.slice(i)) + '</span>';
        return out;
      }
      if (ch === '"' || ch === "'") {
        let j = i + 1;
        while (j < line.length) {
          if (line[j] === '\\') { j += 2; continue; }
          if (line[j] === ch) { j++; break; }
          j++;
        }
        out += '<span class="tok-str">' + esc(line.slice(i, j)) + '</span>';
        i = j;
        continue;
      }
      let j = i;
      while (j < line.length && line[j] !== '#' && line[j] !== '"' && line[j] !== "'") j++;
      out += paintPlain(line.slice(i, j));
      i = j;
    }
    return out;
  }

  const Editor = {
    ta: null, hl: null, gutter: null, lineLabel: null, blankLabel: null,
    init() {
      this.ta = document.getElementById('code');
      this.hl = document.getElementById('hl-code');
      this.gutter = document.getElementById('gutter');
      this.lineLabel = document.getElementById('cursor-pos');
      this.blankLabel = document.getElementById('blank-count');

      this.ta.addEventListener('input', () => this.render());
      this.ta.addEventListener('scroll', () => this.syncScroll());
      this.ta.addEventListener('keydown', (e) => this.onKey(e));
      ['click', 'keyup', 'focus'].forEach(ev => this.ta.addEventListener(ev, () => this.updateCursor()));
      this.render();
    },

    getValue() { return this.ta.value; },

    setValue(text, keepCursor) {
      const pos = keepCursor ? this.ta.selectionStart : 0;
      this.ta.value = text;
      this.render();
      if (keepCursor) this.ta.setSelectionRange(pos, pos);
      else this.ta.setSelectionRange(0, 0);
    },

    render() {
      const src = this.ta.value;
      const lines = src.split('\n');
      this.hl.innerHTML = lines.map(highlightLine).join('\n') + '\n';
      const cur = this.currentLine();
      let g = '';
      for (let i = 0; i < lines.length; i++) {
        g += '<div' + (i === cur ? ' class="cur"' : '') + '>' + (i + 1) + '</div>';
      }
      this.gutter.innerHTML = g;
      this.syncScroll();
      this.updateCursor();
      this.updateBlank();
    },

    currentLine() {
      const upto = this.ta.value.slice(0, this.ta.selectionStart);
      return upto.split('\n').length - 1;
    },

    updateCursor() {
      const upto = this.ta.value.slice(0, this.ta.selectionStart);
      const lineNo = upto.split('\n').length;
      const col = upto.length - upto.lastIndexOf('\n');
      if (this.lineLabel) this.lineLabel.textContent = '줄 ' + lineNo + ' · 칸 ' + col;
      // 현재 줄 표시
      const cur = lineNo - 1;
      [...this.gutter.children].forEach((d, i) => d.classList.toggle('cur', i === cur));
    },

    updateBlank() {
      if (!this.blankLabel) return;
      const n = (this.ta.value.match(/____/g) || []).length;
      this.blankLabel.textContent = n ? '빈칸 ' + n + '개 남음' : '';
      this.blankLabel.classList.toggle('blank-warn', n > 0);
    },

    syncScroll() {
      this.hl.scrollTop = this.ta.scrollTop;
      this.hl.scrollLeft = this.ta.scrollLeft;
      this.gutter.scrollTop = this.ta.scrollTop;
    },

    insert(text, selectFrom) {
      this.ta.focus();
      const ok = document.execCommand && document.execCommand('insertText', false, text);
      if (!ok) {
        const s = this.ta.selectionStart, e = this.ta.selectionEnd, v = this.ta.value;
        this.ta.value = v.slice(0, s) + text + v.slice(e);
        this.ta.setSelectionRange(s + text.length, s + text.length);
      }
      if (typeof selectFrom === 'number') {
        const end = this.ta.selectionStart;
        this.ta.setSelectionRange(end - selectFrom, end);
      }
      this.render();
    },

    insertColor(hex) {
      this.insert('"' + hex + '"');
    },

    /* 빈칸(____) n번째를 선택해서 바로 입력할 수 있게 */
    focusBlank(n) {
      const src = this.ta.value;
      let idx = -1;
      for (let k = 0; k <= n; k++) {
        idx = src.indexOf('____', idx + 1);
        if (idx < 0) break;
      }
      if (idx < 0) return false;
      this.ta.focus();
      this.ta.setSelectionRange(idx, idx + 4);
      this.scrollToLine(src.slice(0, idx).split('\n').length - 1);
      this.render();
      return true;
    },

    scrollToLine(line) {
      const lh = 14 * 1.72;
      this.ta.scrollTop = Math.max(0, line * lh - this.ta.clientHeight / 3);
      this.syncScroll();
    },

    /* "# ══════ 3단계" 같은 표시 위치로 이동 */
    scrollToSection(n) {
      const src = this.ta.value;
      const idx = src.search(new RegExp('═+\\s*' + n + '단계'));
      if (idx < 0) return;
      const line = src.slice(0, idx).split('\n').length - 1;
      this.scrollToLine(Math.max(0, line - 1));
      this.updateCursor();
    },

    onKey(e) {
      if (e.key === 'Tab') {
        e.preventDefault();
        this.insert('    ');
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        const v = this.ta.value;
        const s = this.ta.selectionStart;
        const lineStart = v.lastIndexOf('\n', s - 1) + 1;
        const line = v.slice(lineStart, s);
        let indent = (line.match(/^[ \t]*/) || [''])[0];
        if (/:\s*$/.test(line)) indent += '    ';
        this.insert('\n' + indent);
        return;
      }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { /* unreachable */ }
    }
  };

  window.Editor = Editor;
})();
