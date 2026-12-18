/* Ứng dụng học sinh – định tuyến bằng hash (#/...) để chạy được trên GitHub Pages */
(function () {
  "use strict";
  const { store, speak, speakLines, stop, hasAccent, supportsSpeech, shuffle, esc, imgHtml } = window.EB;
  const CFG = window.SITE_CONFIG || {};
  const PASS_V = CFG.passVocab || 8;
  const PASS_L = CFG.passListening || 4;

  /* ---------- Dữ liệu (cho phép xem trước bản nháp của giáo viên) ---------- */
  const params = new URLSearchParams(location.search);
  // Bản của giáo viên: ?preview=1 (xem thử) hoặc giáo viên bấm "Áp dụng trên máy này"
  const applied = store.get("eb_use_draft", false);
  const draft = (params.get("preview") === "1" || applied) ? store.get("eb_draft", null) : null;
  const DATA = draft || window.LESSONS || { topics: [] };
  const TOPICS = DATA.topics || [];
  const byId = (id) => TOPICS.find((t) => t.id === id);

  /* ---------- Trạng thái học sinh ---------- */
  const K = { profile: "eb_profile", progress: "eb_progress_v1", wrong: "eb_wrong_v1", history: "eb_history_v1", accent: "eb_accent", rate: "eb_rate" };
  const suffix = params.get("preview")==="1" ? "_demo" : store.get("eb_active_v2","");
  if (suffix) for (const k of ["profile","progress","wrong","history"]) K[k]+=suffix;
  let profile = store.get(K.profile, null);
  let progress = store.get(K.progress, {});
  let wrong = store.get(K.wrong, {});
  let accent = store.get(K.accent, CFG.defaultAccent || "en-GB");
  let slow = store.get(K.rate, false);

  const rate = () => (slow ? 0.6 : 0.9);
  const say = (text) => speak(text, { lang: accent, rate: rate() });
  const P = (id) => (progress[id] = progress[id] || { seen: [], quizBest: null, listenBest: null, attempts: 0 });
  const save = () => { store.set(K.progress, progress); store.set(K.wrong, wrong); };

  function topicStatus(t) {
    const p = progress[t.id] || {};
    const seen = (p.seen || []).length;
    const steps = [
      seen >= t.words.length,
      (p.pron || 0) >= Math.min(5, t.words.length),
      p.listenBest != null && p.listenBest >= PASS_L,
      p.quizBest != null && p.quizBest >= PASS_V
    ];
    const pct = Math.round((steps.filter(Boolean).length / steps.length) * 100);
    return { steps, pct, done: steps.every(Boolean), p };
  }

  function logResult(topic, part, score, total) {
    const h = store.get(K.history, []);
    h.unshift({ topic: topic.title, topicId: topic.id, part, score, total, at: new Date().toISOString() });
    store.set(K.history, h.slice(0, 60));
  }

  /* ---------- Khung trang ---------- */
  const app = document.getElementById("app");
  document.title = CFG.siteTitle || "English Basics";
  document.getElementById("brandTitle").textContent = CFG.siteTitle || "English Basics";
  if (draft) {
    const bn = document.getElementById("draftBanner");
    bn.hidden = false;
    if (applied && params.get("preview") !== "1") bn.textContent = "📌 Máy này đang dùng bài do giáo viên soạn (lưu trong trình duyệt).";
  }
  const topicStyle = (t) => (t.color ? ` style="--topic:${esc(t.color)}"` : "");

  const accentBtn = document.getElementById("accentBtn");
  const slowBtn = document.getElementById("slowBtn");
  function paintToolbar() {
    accentBtn.textContent = accent === "en-GB" ? "🇬🇧 Anh-Anh" : "🇺🇸 Anh-Mỹ";
    accentBtn.setAttribute("aria-label", "Đổi giọng đọc, hiện tại " + (accent === "en-GB" ? "Anh-Anh" : "Anh-Mỹ"));
    slowBtn.textContent = slow ? "🐢 Chậm" : "🐇 Thường";
    slowBtn.setAttribute("aria-pressed", String(slow));
  }
  accentBtn.onclick = () => { accent = accent === "en-GB" ? "en-US" : "en-GB"; store.set(K.accent, accent); paintToolbar(); say("Hello"); warnVoice(); };
  slowBtn.onclick = () => { slow = !slow; store.set(K.rate, slow); paintToolbar(); };
  paintToolbar();

  function warnVoice() {
    const el = document.getElementById("voiceWarn");
    if (!supportsSpeech) { el.hidden = false; el.textContent = "Trình duyệt này không hỗ trợ đọc phát âm. Em hãy dùng Chrome, Edge hoặc Safari bản mới."; return; }
    setTimeout(() => {
      if (!hasAccent(accent)) {
        el.hidden = false;
        el.textContent = "Máy chưa có giọng " + (accent === "en-GB" ? "Anh-Anh" : "Anh-Mỹ") + " – đang dùng giọng tiếng Anh khác có sẵn.";
      } else el.hidden = true;
    }, 600);
  }
  warnVoice();

  /* ---------- Hồ sơ học sinh ---------- */
  function askProfile(force) {
    if (profile && !force) return;
    const dlg = document.getElementById("profileDlg");
    const f = dlg.querySelector("form");
    f.name.value = profile ? profile.name : "";
    f.className.value = profile ? profile.className : "";
    dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
    f.onsubmit = (e) => {
      e.preventDefault();
      const name = f.name.value.trim();
      if (!name) { f.name.focus(); return; }
      profile = { name, className: f.className.value.trim() };
      store.set(K.profile, profile);
      dlg.close ? dlg.close() : dlg.removeAttribute("open");
      render();
    };
    dlg.querySelector("[data-skip]").onclick = () => { dlg.close ? dlg.close() : dlg.removeAttribute("open"); };
  }

  /* ---------- Định tuyến ---------- */
  window.addEventListener("hashchange", render);
  function render() {
    stop();
    app.style.removeProperty("--topic");
    const parts = (location.hash.replace(/^#\/?/, "") || "").split("/").filter(Boolean);
    window.scrollTo(0, 0);
    if (!parts.length) return viewHome();
    if (parts[0] === "progress") return viewProgress();
    if (parts[0] === "review") return viewQuiz(null);
    if (parts[0] === "t") {
      const t = byId(parts[1]);
      if (!t) return viewNotFound();
      const step = parts[2] || "vocab";
      return viewTopic(t, step);
    }
    viewNotFound();
  }

  function viewNotFound() {
    app.innerHTML = '<section class="card center"><h2>Không tìm thấy trang</h2><a class="btn" href="#/">Về trang chủ</a></section>';
  }

  /* ---------- Trang chủ ---------- */
  function viewHome() {
    const wrongCount = Object.values(wrong).reduce((s, a) => s + a.length, 0);
    const refs = (CFG.references || []).map((r) =>
      `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a>${r.note ? `<small>${esc(r.note)}</small>` : ""}</li>`).join("");
    app.innerHTML = `
      <section class="hero">
        <div>
          <p class="eyebrow">${esc(CFG.teacherName || "")}</p>
          <h1>${esc(CFG.siteTitle || "English Basics")}</h1>
          <p class="lead">${esc(CFG.subtitle || "")}</p>
          <ol class="path" aria-label="Các bước học">
            <li>Từ vựng</li><li>Phát âm</li><li>Luyện nghe</li><li>Kiểm tra</li>
          </ol>
        </div>
        <div class="who">
          ${profile ? `<p>Xin chào <b>${esc(profile.name)}</b>${profile.className ? ` – lớp ${esc(profile.className)}` : ""}</p>
            <button class="link" id="editProfile">Đổi tên</button>` :
            `<button class="btn" id="editProfile">Nhập tên của em</button>`}
        </div>
      </section>
      ${wrongCount ? `<a class="review-banner" href="#/review">🔁 Ôn lại <b>${wrongCount}</b> từ em hay làm sai →</a>` : ""}
      <h2 class="section-title">Chọn chủ đề</h2>
      <div class="grid">
        ${TOPICS.map((t) => {
          const s = topicStatus(t);
          return `<a class="topic" href="#/t/${esc(t.id)}"${topicStyle(t)}>
            <span class="topic-icon" aria-hidden="true">${esc(t.icon || "📚")}</span>
            <span class="topic-name">${esc(t.vi || t.title)}</span>
            <span class="topic-vi">${esc(t.title)} · ${t.words.length} từ</span>
            <span class="bar" role="progressbar" aria-valuenow="${s.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ ${esc(t.title)}"><i style="width:${s.pct}%"></i></span>
            <span class="topic-meta">${s.done ? "✅ Hoàn thành" : s.pct + "%"}${s.p.quizBest != null ? ` · Quiz ${s.p.quizBest}/10` : ""}</span>
          </a>`;
        }).join("")}
      </div>
      ${refs ? `<h2 class="section-title">Tài liệu tham khảo</h2><ul class="refs">${refs}</ul>` : ""}
    `;
    document.getElementById("editProfile").onclick = () => askProfile(true);
    if (!profile) setTimeout(() => askProfile(false), 300);
  }

  /* ---------- Khung chủ đề + bước ---------- */
  const STEPS = [
    { key: "vocab", label: "Từ vựng", icon: "📖" },
    { key: "pron", label: "Phát âm", icon: "🗣️" },
    { key: "listen", label: "Luyện nghe", icon: "🎧" },
    { key: "quiz", label: "Kiểm tra", icon: "📝" }
  ];
  function viewTopic(t, step) {
    const s = topicStatus(t);
    app.style.setProperty("--topic", t.color || "");
    app.innerHTML = `
      <a class="back" href="#/">← Tất cả chủ đề</a>
      <header class="topic-head">
        <span class="topic-icon big" aria-hidden="true">${esc(t.icon || "📚")}</span>
        <div><h1>${esc(t.title)}</h1><p>${esc(t.vi || "")} · ${esc(t.level || "")}</p></div>
      </header>
      <nav class="steps" aria-label="Các bước">
        ${STEPS.map((st, i) => `<a href="#/t/${esc(t.id)}/${st.key}" class="${st.key === step ? "active" : ""}" ${st.key === step ? 'aria-current="page"' : ""}>
          <span class="n">${s.steps[i] ? "✓" : i + 1}</span><span>${st.icon} ${st.label}</span></a>`).join("")}
      </nav>
      <section id="stage"></section>`;
    const stage = document.getElementById("stage");
    if (step === "vocab") return stepVocab(t, stage);
    if (step === "pron") return stepPron(t, stage);
    if (step === "listen") return stepListen(t, stage);
    if (step === "quiz") return viewQuiz(t, stage);
    stepVocab(t, stage);
  }

  function nextLink(t, key, label) {
    return `<div class="next"><a class="btn" href="#/t/${esc(t.id)}/${key}">${label} →</a></div>`;
  }

  /* ---------- Bước 1: Từ vựng (thẻ ghi nhớ) ---------- */
  function stepVocab(t, stage) {
    let i = 0;
    const p = P(t.id);
    function markSeen(w) { if (!p.seen.includes(w.en)) { p.seen.push(w.en); save(); } }
    function draw() {
      const w = t.words[i];
      markSeen(w);
      stage.innerHTML = `
        <div class="flash card">
          <div class="flash-pic">${imgHtml(w.img, w.en)}</div>
          <div class="flash-body">
            <p class="count">${i + 1} / ${t.words.length}</p>
            <h2 class="word">${esc(w.en)}</h2>
            <p class="ipa">${esc(w.ipa || "")}</p>
            <div class="row">
              <button class="btn sound" data-say="${esc(w.en)}">🔊 Nghe</button>
              <button class="btn ghost" id="reveal">Xem nghĩa</button>
            </div>
            <div id="meaning" class="meaning" hidden>
              <p class="vi">${esc(w.vi)}</p>
              ${w.example ? `<p class="ex"><button class="mini" data-say="${esc(w.example)}" aria-label="Nghe câu ví dụ">🔊</button> ${esc(w.example)}</p>
              <p class="ex-vi">${esc(w.exampleVi || "")}</p>` : ""}
            </div>
          </div>
        </div>
        <div class="row between">
          <button class="btn ghost" id="prev" ${i === 0 ? "disabled" : ""}>← Trước</button>
          <button class="btn ghost" id="next" ${i === t.words.length - 1 ? "disabled" : ""}>Sau →</button>
        </div>
        <details class="all">
          <summary>Xem cả danh sách ${t.words.length} từ</summary>
          <ul class="wordlist">${t.words.map((x, k) => `<li><button class="link" data-go="${k}">${imgHtml(x.img, x.en)} <b>${esc(x.en)}</b> – ${esc(x.vi)}</button></li>`).join("")}</ul>
        </details>
        ${nextLink(t, "pron", "Sang bước Phát âm")}`;
      stage.querySelector("#reveal").onclick = (e) => { stage.querySelector("#meaning").hidden = false; e.target.remove(); };
      stage.querySelector("#prev").onclick = () => { i--; draw(); };
      stage.querySelector("#next").onclick = () => { i++; draw(); };
      stage.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => { i = +b.dataset.go; draw(); }));
      bindSay(stage);
      say(w.en);
    }
    draw();
  }

  function bindSay(root) {
    root.querySelectorAll("[data-say]").forEach((b) => (b.onclick = () => say(b.dataset.say)));
  }

  /* ---------- Bước 2: Phát âm (nghe – đọc theo) ---------- */
  function stepPron(t, stage) {
    const p = P(t.id);
    p.pronDone = p.pronDone || [];
    stage.innerHTML = `
      <div class="card tip">
        <b>Cách luyện:</b> bấm <b>Nghe – đọc theo</b>. Máy đọc mẫu 2 lần (thường rồi chậm), sau đó đến lượt em đọc to.
        Đổi giọng 🇬🇧/🇺🇸 ở thanh trên cùng để so sánh hai cách phát âm.
      </div>
      <ul class="pron">
        ${t.words.map((w, k) => `<li class="${p.pronDone.includes(w.en) ? "done" : ""}">
          <span class="pron-pic">${imgHtml(w.img, w.en)}</span>
          <span class="pron-word"><b>${esc(w.en)}</b><small>${esc(w.ipa || "")}</small></span>
          <span class="pron-act">
            <button class="mini" data-say="${esc(w.en)}" aria-label="Nghe ${esc(w.en)}">🔊</button>
            <button class="btn small" data-shadow="${k}">Nghe – đọc theo</button>
          </span>
          <span class="your-turn" id="turn${k}" hidden></span>
        </li>`).join("")}
      </ul>
      ${nextLink(t, "listen", "Sang bước Luyện nghe")}`;
    bindSay(stage);
    stage.querySelectorAll("[data-shadow]").forEach((b) => (b.onclick = async () => {
      const k = +b.dataset.shadow, w = t.words[k], turn = stage.querySelector("#turn" + k);
      b.disabled = true;
      await speak(w.en, { lang: accent, rate: 0.9 });
      await new Promise((r) => setTimeout(r, 400));
      await speak(w.en, { lang: accent, rate: 0.6 });
      turn.hidden = false;
      for (let c = 3; c > 0; c--) { turn.textContent = "🎤 Đến lượt em – đọc to! " + c; await new Promise((r) => setTimeout(r, 1000)); }
      turn.textContent = "👍 Tốt lắm!";
      b.disabled = false;
      if (!p.pronDone.includes(w.en)) { p.pronDone.push(w.en); p.pron = p.pronDone.length; save(); }
      b.closest("li").classList.add("done");
    }));
  }

  /* ---------- Bước 3: Luyện nghe ---------- */
  function stepListen(t, stage) {
    const L = t.listening;
    if (!L || !L.questions || !L.questions.length) { stage.innerHTML = '<div class="card">Chủ đề này chưa có bài nghe.</div>'; return; }
    let plays = 0, playing = false, stopFlag = false;
    const answers = new Array(L.questions.length).fill(null);
    stage.innerHTML = `
      <div class="card player">
        <h2>🎧 ${esc(L.title || "Listening")}</h2>
        <p class="muted">Nghe bao nhiêu lần cũng được. Lần đầu nghe ý chính, lần sau nghe chi tiết. Chọn đủ đáp án rồi bấm <b>Chấm điểm</b>.</p>
        ${L.audio ? `<audio id="mp3" src="${esc(L.audio)}" preload="none"></audio>` : ""}
        <div class="row">
          <button class="btn" id="play">▶ Phát bài nghe</button>
          <button class="btn ghost" id="stopBtn" hidden>■ Dừng</button>
          <span class="muted" id="plays">Đã nghe: 0 lần</span>
        </div>
      </div>
      <ol class="questions">
        ${L.questions.map((q, qi) => `<li class="card q" data-q="${qi}">
          <p class="q-text">${esc(q.q)}</p>
          <div class="opts">${q.options.map((o, oi) => `<button class="opt" data-q="${qi}" data-o="${oi}">${String.fromCharCode(65 + oi)}. ${esc(o)}</button>`).join("")}</div>
        </li>`).join("")}
      </ol>
      <div class="row center"><button class="btn big" id="submit" disabled>✅ Chấm điểm</button></div>
      <div id="result"></div>`;

    const mp3 = stage.querySelector("#mp3");
    const playBtn = stage.querySelector("#play"), stopBtn = stage.querySelector("#stopBtn");
    function setPlaying(v) { playing = v; playBtn.hidden = v; stopBtn.hidden = !v; }
    playBtn.onclick = async () => {
      plays++; stage.querySelector("#plays").textContent = "Đã nghe: " + plays + " lần";
      playBtn.textContent = "↻ Nghe lại";
      setPlaying(true); stopFlag = false;
      if (mp3) {
        mp3.playbackRate = slow ? 0.8 : 1;
        mp3.currentTime = 0;
        mp3.onended = () => setPlaying(false);
        mp3.play().catch(async () => { await speakLines(L.lines || [], { lang: accent, rate: rate() }, () => stopFlag); setPlaying(false); });
      } else {
        await speakLines(L.lines || [], { lang: accent, rate: rate() }, () => stopFlag);
        setPlaying(false);
      }
    };
    stopBtn.onclick = () => { stopFlag = true; stop(); if (mp3) mp3.pause(); setPlaying(false); };

    stage.querySelectorAll(".opt").forEach((b) => (b.onclick = () => {
      const qi = +b.dataset.q;
      answers[qi] = +b.dataset.o;
      stage.querySelectorAll(`.opt[data-q="${qi}"]`).forEach((x) => x.classList.toggle("picked", x === b));
      stage.querySelector("#submit").disabled = answers.includes(null);
    }));

    stage.querySelector("#submit").onclick = () => {
      stopFlag = true; stop(); if (mp3) mp3.pause();
      let score = 0;
      L.questions.forEach((q, qi) => {
        const ok = answers[qi] === q.answer;
        if (ok) score++;
        stage.querySelectorAll(`.opt[data-q="${qi}"]`).forEach((x) => {
          x.disabled = true;
          if (+x.dataset.o === q.answer) x.classList.add("right");
          else if (+x.dataset.o === answers[qi]) x.classList.add("wrong");
        });
      });
      const p = P(t.id);
      p.listenBest = Math.max(p.listenBest == null ? 0 : p.listenBest, score);
      p.attempts++; p.lastAt = Date.now(); save();
      logResult(t, "Luyện nghe", score, L.questions.length);
      stage.querySelector("#submit").remove();
      stage.querySelector("#result").innerHTML = resultCard(t, "Luyện nghe", score, L.questions.length, PASS_L) + `
        <details class="card transcript" open>
          <summary>📄 Lời bài nghe (đọc lại để kiểm tra)</summary>
          <ol>${(L.lines || []).map((l, k) => `<li data-line="${k}"><b>${esc(l.speaker || "")}:</b> ${esc(l.text)}</li>`).join("")}</ol>
          <button class="btn ghost" id="replayT">▶ Nghe lại và dò theo</button>
        </details>
        <div class="row center"><button class="btn ghost" id="again">↻ Làm lại</button>${"<a class='btn' href='#/t/" + esc(t.id) + "/quiz'>Sang bước Kiểm tra →</a>"}</div>`;
      bindResult(t, "Luyện nghe", score, L.questions.length);
      stage.querySelector("#again").onclick = () => stepListen(t, stage);
      stage.querySelector("#replayT").onclick = () => {
        const lis = stage.querySelectorAll(".transcript li");
        speakLines(L.lines || [], { lang: accent, rate: rate(), onLine: (k) => lis.forEach((li, j) => li.classList.toggle("hl", j === k)) });
      };
      stage.querySelector("#result").scrollIntoView({ behavior: "smooth" });
    };
  }

  /* ---------- Bước 4: Quiz từ vựng (và chế độ Ôn từ sai) ---------- */
  const QTYPES = ["pic", "en2vi", "audio", "vi2en"];
  function buildQuestions(pool) {
    // pool: [{word, topic}]
    return shuffle(pool).slice(0, 10).map((item, k) => {
      const type = QTYPES[k % QTYPES.length];
      const others = shuffle(item.topic.words.filter((w) => w.en !== item.word.en)).slice(0, 3);
      const choices = shuffle([item.word, ...others]);
      const field = type === "en2vi" ? "vi" : "en";
      return { type, word: item.word, topic: item.topic, choices: choices.map((c) => c[field]), answer: item.word[field] };
    });
  }

  function viewQuiz(t, stageEl) {
    let pool;
    if (t) pool = t.words.map((w) => ({ word: w, topic: t }));
    else {
      pool = [];
      Object.keys(wrong).forEach((id) => {
        const tp = byId(id);
        if (tp) wrong[id].forEach((en) => { const w = tp.words.find((x) => x.en === en); if (w) pool.push({ word: w, topic: tp }); });
      });
      app.innerHTML = '<a class="back" href="#/">← Trang chủ</a><h1>🔁 Ôn lại từ hay sai</h1><section id="stage"></section>';
      stageEl = document.getElementById("stage");
      if (!pool.length) { stageEl.innerHTML = '<div class="card center"><p>Tuyệt vời, em không còn từ nào cần ôn! 🎉</p><a class="btn" href="#/">Về trang chủ</a></div>'; return; }
    }
    const qs = buildQuestions(pool);
    let i = 0, score = 0, locked = false;
    const missed = [];

    function draw() {
      const q = qs[i];
      locked = false;
      const prompt = {
        pic: `<div class="q-pic">${imgHtml(q.word.img, "hình minh họa")}</div><p class="q-text">Đây là gì?</p>`,
        en2vi: `<p class="q-big">${esc(q.word.en)} <button class="mini" id="sayQ" aria-label="Nghe">🔊</button></p><p class="q-text">Nghĩa tiếng Việt là gì?</p>`,
        audio: `<p class="q-big"><button class="btn big" id="sayQ">🔊 Nghe từ</button></p><p class="q-text">Em nghe thấy từ nào?</p>`,
        vi2en: `<p class="q-big">${esc(q.word.vi)}</p><p class="q-text">Tiếng Anh là gì?</p>`
      }[q.type];
      stageEl.innerHTML = `
        <div class="quiz card">
          <div class="quiz-top"><span>Câu ${i + 1}/${qs.length}</span><span>Điểm: ${score}</span></div>
          <span class="bar"><i style="width:${(i / qs.length) * 100}%"></i></span>
          ${prompt}
          <div class="opts grid2">${q.choices.map((c) => `<button class="opt" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>
          <div id="fb" class="feedback" aria-live="polite"></div>
        </div>`;
      const sq = stageEl.querySelector("#sayQ");
      if (sq) sq.onclick = () => say(q.word.en);
      if (q.type === "audio") setTimeout(() => say(q.word.en), 250);
      stageEl.querySelectorAll(".opt").forEach((b) => (b.onclick = () => choose(b, q)));
    }

    function choose(b, q) {
      if (locked) return;
      locked = true;
      const ok = b.dataset.c === q.answer;
      if (ok) score++; else missed.push(q);
      stageEl.querySelectorAll(".opt").forEach((x) => {
        x.disabled = true;
        if (x.dataset.c === q.answer) x.classList.add("right");
        else if (x === b) x.classList.add("wrong");
      });
      // Cập nhật danh sách từ sai: sai → thêm, đúng trong chế độ ôn → bỏ ra
      const list = (wrong[q.topic.id] = wrong[q.topic.id] || []);
      if (!ok && !list.includes(q.word.en)) list.push(q.word.en);
      if (ok && !t) wrong[q.topic.id] = list.filter((x) => x !== q.word.en);
      if (!wrong[q.topic.id].length) delete wrong[q.topic.id];
      save();
      stageEl.querySelector("#fb").innerHTML = (ok ? `<p class="good">✅ Chính xác!</p>` :
        `<p class="bad">❌ Chưa đúng. Đáp án: <b>${esc(q.answer)}</b></p>`) +
        `<p class="muted">${imgHtml(q.word.img, "")} <b>${esc(q.word.en)}</b> ${esc(q.word.ipa || "")} – ${esc(q.word.vi)}</p>
         <button class="btn" id="nextQ">${i < qs.length - 1 ? "Câu tiếp →" : "Xem kết quả"}</button>`;
      say(q.word.en);
      const nb = stageEl.querySelector("#nextQ");
      nb.focus();
      nb.onclick = () => { i++; if (i < qs.length) draw(); else finish(); };
    }

    function finish() {
      const total = qs.length;
      const label = t ? "Quiz từ vựng" : "Ôn từ sai";
      if (t) {
        const p = P(t.id);
        p.quizBest = Math.max(p.quizBest == null ? 0 : p.quizBest, Math.round((score / total) * 10));
        p.attempts++; p.lastAt = Date.now(); save();
        logResult(t, label, score, total);
      }
      stageEl.innerHTML = resultCard(t, label, score, total, t ? PASS_V * total / 10 : total) +
        (missed.length ? `<div class="card"><h3>Từ cần ôn lại</h3><ul class="wordlist">${missed.map((q) =>
          `<li><button class="link" data-say="${esc(q.word.en)}">${imgHtml(q.word.img, "")} <b>${esc(q.word.en)}</b> – ${esc(q.word.vi)} 🔊</button></li>`).join("")}</ul></div>` : "") +
        `<div class="row center">
          <button class="btn ghost" id="again">↻ Làm lại</button>
          ${missed.length ? `<a class="btn ghost" href="#/review">🔁 Ôn từ sai</a>` : ""}
          <a class="btn" href="#/">Chủ đề khác →</a>
        </div>`;
      bindSay(stageEl);
      if (t) bindResult(t, label, score, total);
      stageEl.querySelector("#again").onclick = () => viewQuiz(t, t ? stageEl : null);
    }
    draw();
  }

  /* ---------- Thẻ kết quả + gửi cho giáo viên ---------- */
  function praise(score, total) {
    const r = score / total;
    if (r === 1) return ["🌟", "Xuất sắc! Em làm đúng tất cả."];
    if (r >= 0.8) return ["🎉", "Rất tốt! Em đã đạt yêu cầu."];
    if (r >= 0.5) return ["💪", "Khá rồi! Ôn lại các từ sai rồi làm lại nhé."];
    return ["🌱", "Không sao cả! Nghe lại bài, xem lại từ rồi thử lần nữa nhé."];
  }
  function confetti() {
    const box = document.createElement("div");
    box.className = "confetti"; box.setAttribute("aria-hidden", "true");
    const bits = ["🎉", "⭐", "🎈", "✨", "🌟"];
    for (let k = 0; k < 24; k++) {
      const i = document.createElement("i");
      i.textContent = bits[k % bits.length];
      i.style.left = Math.random() * 100 + "%";
      i.style.animationDelay = Math.random() * 0.6 + "s";
      box.appendChild(i);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 2800);
  }
  function resultCard(t, part, score, total, pass) {
    const [ico, msg] = praise(score, total);
    if (score >= pass) setTimeout(confetti, 50);
    const gf = CFG.googleForm && CFG.googleForm.enabled;
    return `<div class="card result ${score >= pass ? "pass" : ""}">
      <div class="result-ico" aria-hidden="true">${ico}</div>
      <p class="result-score">${score}<small>/${total}</small></p>
      <p>${esc(msg)}</p>
      ${t ? `<div class="row center">
        ${gf ? `<button class="btn" id="sendGF">📨 Gửi điểm cho cô</button>` : ""}
        <button class="btn ghost" id="copyRes">📋 Sao chép kết quả</button>
      </div>` : ""}
    </div>`;
  }
  function resultText(t, part, score, total) {
    const n = profile ? profile.name : "(chưa nhập tên)";
    const c = profile && profile.className ? profile.className : "";
    return `${n}${c ? " – lớp " + c : ""} | ${t.title} | ${part}: ${score}/${total} | ${new Date().toLocaleString("vi-VN")}`;
  }
  function bindResult(t, part, score, total) {
    const copy = document.getElementById("copyRes");
    if (copy) copy.onclick = async () => {
      const text = resultText(t, part, score, total);
      try { await navigator.clipboard.writeText(text); copy.textContent = "✔ Đã sao chép"; }
      catch (e) { prompt("Sao chép dòng sau:", text); }
    };
    const gf = document.getElementById("sendGF");
    if (gf) gf.onclick = () => {
      if (!profile) { askProfile(true); return; }
      const F = CFG.googleForm, f = F.fields || {};
      const q = new URLSearchParams({ usp: "pp_url" });
      if (f.name) q.set(f.name, profile.name);
      if (f.className) q.set(f.className, profile.className || "");
      if (f.topic) q.set(f.topic, t.title);
      if (f.part) q.set(f.part, part);
      if (f.score) q.set(f.score, score + "/" + total);
      window.open(F.formUrl + "?" + q.toString(), "_blank", "noopener");
    };
  }

  /* ---------- Trang tiến độ ---------- */
  function viewProgress() {
    const h = store.get(K.history, []);
    app.innerHTML = `
      <a class="back" href="#/">← Trang chủ</a>
      <h1>📊 Tiến độ của em</h1>
      ${profile ? `<p>${esc(profile.name)}${profile.className ? " – lớp " + esc(profile.className) : ""}</p>` : ""}
      <div class="card table-wrap"><table>
        <thead><tr><th>Chủ đề</th><th>Từ đã xem</th><th>Phát âm</th><th>Nghe (cao nhất)</th><th>Quiz (cao nhất)</th><th></th></tr></thead>
        <tbody>${TOPICS.map((t) => { const s = topicStatus(t), p = s.p;
          return `<tr><td>${esc(t.icon)} ${esc(t.title)}</td><td>${(p.seen || []).length}/${t.words.length}</td><td>${p.pron || 0}/${t.words.length}</td>
          <td>${p.listenBest == null ? "–" : p.listenBest + "/" + ((t.listening && t.listening.questions.length) || 5)}</td>
          <td>${p.quizBest == null ? "–" : p.quizBest + "/10"}</td><td>${s.done ? "✅" : ""}</td></tr>`; }).join("")}
        </tbody></table></div>
      <h2 class="section-title">Lịch sử làm bài</h2>
      ${h.length ? `<div class="card table-wrap"><table><thead><tr><th>Thời gian</th><th>Chủ đề</th><th>Phần</th><th>Điểm</th></tr></thead><tbody>
        ${h.map((r) => `<tr><td>${new Date(r.at).toLocaleString("vi-VN")}</td><td>${esc(r.topic)}</td><td>${esc(r.part)}</td><td>${r.score}/${r.total}</td></tr>`).join("")}
      </tbody></table></div>` : `<p class="muted">Chưa có bài làm nào.</p>`}
      <p class="muted small">Tiến độ được lưu trên trình duyệt của máy này. Nếu xóa dữ liệu trình duyệt hoặc đổi máy, tiến độ sẽ bắt đầu lại.</p>
      <div class="row"><button class="btn ghost" id="reset">Xóa tiến độ trên máy này</button></div>`;
    document.getElementById("reset").onclick = () => {
      if (!confirm("Xóa toàn bộ tiến độ trên máy này?")) return;
      [K.progress, K.wrong, K.history].forEach(store.remove);
      progress = {}; wrong = {}; render();
    };
  }

  render();
})();
