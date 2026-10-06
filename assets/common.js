/* Tiện ích dùng chung: lưu trữ an toàn, phát âm (Web Speech API), xáo trộn */
(function () {
  "use strict";

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; }
      catch (e) { return false; }
    },
    remove(key) { try { localStorage.removeItem(key); } catch (e) {} }
  };

  /* ---------- Phát âm ---------- */
  const synth = window.speechSynthesis || null;
  let voices = [];
  function loadVoices() { voices = synth ? synth.getVoices() : []; }
  if (synth) {
    loadVoices();
    if (typeof synth.addEventListener === "function") synth.addEventListener("voiceschanged", loadVoices);
    else synth.onvoiceschanged = loadVoices;
  }

  // Chọn giọng theo vùng; ưu tiên giọng chất lượng cao (Google/Microsoft/Natural)
  function pickVoice(lang, index) {
    if (!voices.length) loadVoices();
    const norm = (v) => (v.lang || "").replace("_", "-").toLowerCase();
    const want = lang.toLowerCase();
    let list = voices.filter((v) => norm(v) === want);
    if (!list.length) list = voices.filter((v) => norm(v).startsWith("en"));
    const score = (v) => (/natural|google|microsoft|siri|premium|enhanced/i.test(v.name) ? 0 : 1);
    list.sort((a, b) => score(a) - score(b));
    if (!list.length) return null;
    return list[(index || 0) % list.length];
  }

  function hasAccent(lang) {
    if (!voices.length) loadVoices();
    return voices.some((v) => (v.lang || "").replace("_", "-").toLowerCase() === lang.toLowerCase());
  }

  function stop() { if (synth) synth.cancel(); }

  // speak(text, {lang, rate, voiceIndex}) → Promise khi đọc xong
  function speak(text, opts) {
    opts = opts || {};
    return new Promise((resolve) => {
      if (!synth) { resolve(false); return; }
      const u = new SpeechSynthesisUtterance(text);
      u.lang = opts.lang || "en-GB";
      const v = pickVoice(u.lang, opts.voiceIndex || 0);
      if (v) u.voice = v;
      u.rate = opts.rate || 0.9;
      u.pitch = opts.pitch || 1;
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(true); } };
      u.onend = finish;
      u.onerror = finish;
      // Một số trình duyệt không bắn onend → hẹn giờ dự phòng
      setTimeout(finish, Math.max(2500, text.length * 160 / u.rate));
      synth.speak(u);
    });
  }

  // Đọc lần lượt nhiều câu (hội thoại), người nói khác nhau dùng giọng khác nhau
  async function speakLines(lines, opts, shouldStop) {
    opts = opts || {};
    stop();
    const speakers = [];
    for (let i = 0; i < lines.length; i++) {
      if (shouldStop && shouldStop()) return;
      const sp = lines[i].speaker || "A";
      if (!speakers.includes(sp)) speakers.push(sp);
      if (opts.onLine) opts.onLine(i);
      await speak(lines[i].text, { lang: opts.lang, rate: opts.rate, voiceIndex: speakers.indexOf(sp) });
      await new Promise((r) => setTimeout(r, 350));
    }
    if (opts.onLine) opts.onLine(-1);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  // Ảnh minh họa: emoji hoặc đường dẫn ảnh
  function imgHtml(img, alt) {
    if (!img) return '<span class="emoji" aria-hidden="true">🔤</span>';
    if (/\.(png|jpe?g|gif|webp|svg)$/i.test(img) || /^https?:/.test(img)) {
      return '<img class="pic" src="' + esc(img) + '" alt="' + esc(alt || "") + '" loading="lazy">';
    }
    return '<span class="emoji" role="img" aria-label="' + esc(alt || "") + '">' + esc(img) + "</span>";
  }

  window.EB = { store, speak, speakLines, stop, hasAccent, supportsSpeech: !!synth, shuffle, esc, imgHtml };
})();
