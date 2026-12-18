/* Trang soạn bài của giáo viên: sửa dữ liệu → lưu nháp → xem trước → tải lessons.js */
(function () {
  "use strict";
  const { store, speak, esc } = window.EB;
  const DRAFT = "eb_draft";
  const clone = (o) => JSON.parse(JSON.stringify(o));

  let data = clone(window.LESSONS || { version: 1, topics: [] });
  const saved = store.get(DRAFT, null);
  if (saved && JSON.stringify(saved.topics) !== JSON.stringify(data.topics) &&
      confirm("Có bản nháp chưa tải lên GitHub (lưu lúc " + (saved.savedAt ? new Date(saved.savedAt).toLocaleString("vi-VN") : "?") + "). Mở bản nháp?")) {
    data = saved;
  }
  let cur = 0;
  const EMBED_MAX = 600 * 1024;   // tệp nhỏ hơn mức này được nhúng thẳng vào bài
  let audioPreview = "", audioNote = "";

  const $ = (s) => document.querySelector(s);
  const statusEl = $("#status");
  let statusTimer;
  function status(msg) {
    statusEl.hidden = false; statusEl.textContent = msg;
    clearTimeout(statusTimer); statusTimer = setTimeout(() => (statusEl.hidden = true), 3500);
  }

  function saveDraft(quiet) {
    data.savedAt = new Date().toISOString();
    if (store.set(DRAFT, data)) { if (!quiet) status("💾 Đã lưu nháp trên máy này."); }
    else status("⚠️ Không lưu được nháp (trình duyệt chặn bộ nhớ). Hãy tải lessons.js ngay.");
    checks();
  }
  let autoTimer;
  const autosave = () => { clearTimeout(autoTimer); autoTimer = setTimeout(() => saveDraft(true), 600); };

  const slug = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "chu-de";

  function newTopic() {
    return {
      id: "chu-de-" + (data.topics.length + 1), title: "New topic", vi: "Chủ đề mới", icon: "📚", color: "#6c4cf5", level: "Pre-A1",
      words: [], listening: { title: "", audio: "", lines: [{ speaker: "A", text: "" }], questions: [{ q: "", options: ["", "", ""], answer: 0 }] }
    };
  }

  /* ---------- Danh sách chủ đề ---------- */
  function drawList() {
    $("#topicList").innerHTML = data.topics.map((t, i) => `<li>
      <button class="sel ${i === cur ? "on" : ""}" data-i="${i}">${esc(t.icon)} ${esc(t.title)}</button>
      <button class="icon-btn" data-up="${i}" title="Đưa lên" ${i === 0 ? "disabled" : ""}>↑</button>
    </li>`).join("");
    $("#topicList").querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { cur = +b.dataset.i; audioPreview = ""; audioNote = ""; drawAll(); }));
    $("#topicList").querySelectorAll("[data-up]").forEach((b) => (b.onclick = () => {
      const i = +b.dataset.up; [data.topics[i - 1], data.topics[i]] = [data.topics[i], data.topics[i - 1]]; cur = i - 1; autosave(); drawAll();
    }));
  }
  $("#addTopic").onclick = () => { data.topics.push(newTopic()); cur = data.topics.length - 1; autosave(); drawAll(); };

  /* ---------- Trình soạn một chủ đề ---------- */
  function drawEditor() {
    const t = data.topics[cur];
    const ed = $("#editor");
    if (!t) { ed.innerHTML = '<div class="card">Chưa có chủ đề. Bấm “Thêm chủ đề”.</div>'; return; }
    t.listening = t.listening || { title: "", audio: "", lines: [], questions: [] };
    const L = t.listening;
    ed.innerHTML = `
      <div class="card">
        <h2>Thông tin chủ đề <button class="icon-btn danger" id="delTopic" title="Xóa chủ đề">🗑 Xóa chủ đề</button></h2>
        <div class="fields">
          <label>Tên tiếng Anh <input data-k="title" value="${esc(t.title)}"></label>
          <label>Tên tiếng Việt <input data-k="vi" value="${esc(t.vi)}"></label>
          <label>Biểu tượng (emoji) <input data-k="icon" value="${esc(t.icon)}" maxlength="8"></label>
          <label>Màu chủ đề <input type="color" data-k="color" value="${esc(t.color || "#ff8a3d")}"></label>
          <label>Trình độ <select data-k="level">${["Pre-A1", "A1", "A2", "B1"].map((l) => `<option ${l === t.level ? "selected" : ""}>${l}</option>`).join("")}</select></label>
          <label>Mã (đường dẫn) <input data-k="id" value="${esc(t.id)}"></label>
        </div>
      </div>

      <div class="card">
        <h2>Từ vựng (${t.words.length}) <span>
          <button class="btn small ghost" id="bulkBtn" type="button">📋 Dán nhiều từ</button>
          <button class="btn small" id="addWord" type="button">＋ Thêm từ</button></span></h2>
        <div id="bulk" hidden>
          <p class="muted small">Mỗi dòng một từ, các cột cách nhau bằng dấu <b>Tab</b> (dán thẳng từ Excel/Google Sheets) hoặc dấu <b>|</b>:<br>
          <code>từ tiếng Anh | nghĩa | phiên âm | emoji hoặc images/anh.png | câu ví dụ | nghĩa câu ví dụ</code></p>
          <textarea id="bulkText" placeholder="hello | xin chào | /həˈləʊ/ | 👋 | Hello, I'm Lan. | Xin chào, mình là Lan."></textarea>
          <div class="row"><button class="btn small" id="bulkAdd" type="button">Thêm vào danh sách</button></div>
        </div>
        <div class="table-wrap"><table class="wtable">
          <thead><tr><th>Ảnh</th><th>Tiếng Anh</th><th>Nghĩa</th><th>Phiên âm</th><th>Câu ví dụ</th><th>Nghĩa câu</th><th></th></tr></thead>
          <tbody>${t.words.map((w, i) => `<tr>
            <td class="img-cell"><input data-w="${i}" data-f="img" value="${esc(w.img)}" aria-label="Ảnh"></td>
            <td><input data-w="${i}" data-f="en" value="${esc(w.en)}" aria-label="Tiếng Anh"></td>
            <td><input data-w="${i}" data-f="vi" value="${esc(w.vi)}" aria-label="Nghĩa"></td>
            <td><input data-w="${i}" data-f="ipa" value="${esc(w.ipa)}" aria-label="Phiên âm"></td>
            <td><input data-w="${i}" data-f="example" value="${esc(w.example)}" aria-label="Câu ví dụ"></td>
            <td><input data-w="${i}" data-f="exampleVi" value="${esc(w.exampleVi)}" aria-label="Nghĩa câu ví dụ"></td>
            <td class="act"><button class="icon-btn" data-say="${i}" title="Nghe thử">🔊</button><button class="icon-btn" data-wup="${i}" title="Đưa lên" ${i === 0 ? "disabled" : ""}>↑</button><button class="icon-btn danger" data-wdel="${i}" title="Xóa">✕</button></td>
          </tr>`).join("")}</tbody>
        </table></div>
      </div>

      <div class="card">
        <h2>Bài nghe</h2>
        <div class="fields">
          <label>Tiêu đề <input data-l="title" value="${esc(L.title)}"></label>
          <label>Tệp MP3 (để trống = máy đọc lời bên dưới)
            <input data-l="audio" value="${L.audio && L.audio.startsWith("data:") ? "(đã nhúng tệp vào bài)" : esc(L.audio)}" placeholder="audio/${esc(t.id)}.mp3" ${L.audio && L.audio.startsWith("data:") ? "readonly" : ""}></label>
        </div>
        <div class="row">
          <label class="btn small ghost file-chip">🎵 Chọn tệp MP3<input type="file" id="audioPick" accept="audio/*" hidden></label>
          ${L.audio ? `<button class="btn small ghost" id="audioClear" type="button">✕ Bỏ audio</button>` : ""}
        </div>
        ${L.audio ? `<audio controls preload="none" src="${esc(audioPreview || L.audio)}" class="audio-prev"></audio>` : ""}
        <p class="muted small" id="audioNote">${esc(audioNote)}</p>
        <h3>Lời bài nghe <button class="icon-btn" id="testLines" type="button" title="Nghe thử">▶ Nghe thử</button></h3>
        <p class="muted small">Mỗi dòng là một lượt nói; người nói khác nhau (A, B…) được đọc bằng giọng khác nhau nếu máy có. Nên 60–110 từ ≈ 20–40 giây. Lời này cũng hiện cho học sinh sau khi nộp bài.</p>
        ${L.lines.map((l, i) => `<div class="line-row">
          <input data-line="${i}" data-f="speaker" value="${esc(l.speaker)}" aria-label="Người nói">
          <input data-line="${i}" data-f="text" value="${esc(l.text)}" aria-label="Câu nói">
          <button class="icon-btn danger" data-ldel="${i}" title="Xóa">✕</button></div>`).join("")}
        <button class="btn small ghost" id="addLine" type="button">＋ Thêm câu</button>

        <h3>Câu hỏi (${L.questions.length})</h3>
        <p class="muted small">Chọn nút tròn bên cạnh đáp án đúng.</p>
        ${L.questions.map((q, qi) => `<div class="q-row">
          <div class="q-head"><input data-q="${qi}" value="${esc(q.q)}" placeholder="Câu hỏi ${qi + 1}" aria-label="Câu hỏi ${qi + 1}">
            <button class="icon-btn danger" data-qdel="${qi}" title="Xóa câu hỏi">✕</button></div>
          ${q.options.map((o, oi) => `<div class="opt-row">
            <input type="radio" name="ans${qi}" data-ans="${qi}" value="${oi}" ${q.answer === oi ? "checked" : ""} aria-label="Đáp án đúng">
            <input data-opt="${qi}" data-oi="${oi}" value="${esc(o)}" placeholder="Phương án ${String.fromCharCode(65 + oi)}">
            <button class="icon-btn danger" data-odel="${qi}" data-oi="${oi}" title="Xóa phương án" ${q.options.length <= 2 ? "disabled" : ""}>✕</button></div>`).join("")}
          ${q.options.length < 4 ? `<button class="btn small ghost" data-oadd="${qi}" type="button">＋ Phương án</button>` : ""}
        </div>`).join("")}
        <button class="btn small" id="addQ" type="button">＋ Thêm câu hỏi</button>
      </div>`;

    // Thông tin chủ đề
    ed.querySelectorAll("[data-k]").forEach((el) => (el.oninput = () => {
      t[el.dataset.k] = el.dataset.k === "id" ? slug(el.value) : el.value;
      autosave(); drawList();
    }));
    ed.querySelector("[data-k=id]").onchange = (e) => { e.target.value = t.id; };
    ed.querySelector("#delTopic").onclick = () => {
      if (!confirm("Xóa chủ đề “" + t.title + "”?")) return;
      data.topics.splice(cur, 1); cur = Math.max(0, cur - 1); autosave(); drawAll();
    };
    // Từ vựng
    ed.querySelectorAll("[data-w]").forEach((el) => (el.oninput = () => { t.words[+el.dataset.w][el.dataset.f] = el.value; autosave(); }));
    ed.querySelectorAll("[data-say]").forEach((b) => (b.onclick = () => speak(t.words[+b.dataset.say].en, { lang: (window.SITE_CONFIG || {}).defaultAccent || "en-GB" })));
    ed.querySelectorAll("[data-wdel]").forEach((b) => (b.onclick = () => { t.words.splice(+b.dataset.wdel, 1); autosave(); drawAll(); }));
    ed.querySelectorAll("[data-wup]").forEach((b) => (b.onclick = () => { const i = +b.dataset.wup; [t.words[i - 1], t.words[i]] = [t.words[i], t.words[i - 1]]; autosave(); drawAll(); }));
    ed.querySelector("#addWord").onclick = () => { t.words.push({ en: "", vi: "", ipa: "", img: "", example: "", exampleVi: "" }); autosave(); drawAll(); };
    ed.querySelector("#bulkBtn").onclick = () => { ed.querySelector("#bulk").hidden = !ed.querySelector("#bulk").hidden; };
    ed.querySelector("#bulkAdd").onclick = () => {
      const rows = ed.querySelector("#bulkText").value.split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
      let n = 0;
      rows.forEach((r) => {
        const c = (r.includes("\t") ? r.split("\t") : r.split("|")).map((x) => x.trim());
        if (!c[0]) return;
        t.words.push({ en: c[0], vi: c[1] || "", ipa: c[2] || "", img: c[3] || "", example: c[4] || "", exampleVi: c[5] || "" }); n++;
      });
      autosave(); drawAll(); status("Đã thêm " + n + " từ.");
    };
    // Bài nghe
    ed.querySelectorAll("[data-l]").forEach((el) => (el.oninput = () => { if (el.readOnly) return; L[el.dataset.l] = el.value.trim(); audioPreview = ""; autosave(); }));
    ed.querySelector("#audioPick").onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const name = slug(f.name.replace(/\.[^.]+$/, "")) + (f.name.match(/\.[a-z0-9]+$/i) || [".mp3"])[0].toLowerCase();
      if (f.size <= EMBED_MAX) {
        const r = new FileReader();
        r.onload = () => { L.audio = String(r.result); audioPreview = ""; audioNote = "Đã nhúng “" + f.name + "” vào bài (" + Math.round(f.size / 1024) + " KB) – chạy được ngay, không cần tải tệp lên GitHub."; autosave(); drawAll(); };
        r.readAsDataURL(f);
      } else {
        L.audio = "audio/" + name; audioPreview = URL.createObjectURL(f);
        audioNote = "Tệp " + Math.round(f.size / 1024) + " KB – quá lớn để nhúng. Hãy tải “" + f.name + "” vào thư mục audio/ trên GitHub và đặt tên " + name + ".";
        autosave(); drawAll();
      }
    };
    const clr = ed.querySelector("#audioClear");
    if (clr) clr.onclick = () => { L.audio = ""; audioPreview = ""; audioNote = ""; autosave(); drawAll(); };
    ed.querySelectorAll("[data-line]").forEach((el) => (el.oninput = () => { L.lines[+el.dataset.line][el.dataset.f] = el.value; autosave(); }));
    ed.querySelectorAll("[data-ldel]").forEach((b) => (b.onclick = () => { L.lines.splice(+b.dataset.ldel, 1); autosave(); drawAll(); }));
    ed.querySelector("#addLine").onclick = () => { const last = L.lines[L.lines.length - 1]; L.lines.push({ speaker: last && last.speaker === "A" ? "B" : "A", text: "" }); autosave(); drawAll(); };
    ed.querySelector("#testLines").onclick = () => window.EB.speakLines(L.lines.filter((l) => l.text.trim()), { lang: (window.SITE_CONFIG || {}).defaultAccent || "en-GB", rate: 0.9 });
    ed.querySelectorAll("[data-q]").forEach((el) => (el.oninput = () => { L.questions[+el.dataset.q].q = el.value; autosave(); }));
    ed.querySelectorAll("[data-opt]").forEach((el) => (el.oninput = () => { L.questions[+el.dataset.opt].options[+el.dataset.oi] = el.value; autosave(); }));
    ed.querySelectorAll("[data-ans]").forEach((el) => (el.onchange = () => { L.questions[+el.dataset.ans].answer = +el.value; autosave(); }));
    ed.querySelectorAll("[data-qdel]").forEach((b) => (b.onclick = () => { L.questions.splice(+b.dataset.qdel, 1); autosave(); drawAll(); }));
    ed.querySelectorAll("[data-oadd]").forEach((b) => (b.onclick = () => { L.questions[+b.dataset.oadd].options.push(""); autosave(); drawAll(); }));
    ed.querySelectorAll("[data-odel]").forEach((b) => (b.onclick = () => {
      const q = L.questions[+b.dataset.odel], oi = +b.dataset.oi;
      q.options.splice(oi, 1);
      if (q.answer === oi) q.answer = 0; else if (q.answer > oi) q.answer--;
      autosave(); drawAll();
    }));
    ed.querySelector("#addQ").onclick = () => { L.questions.push({ q: "", options: ["", "", ""], answer: 0 }); autosave(); drawAll(); };
  }

  /* ---------- Kiểm tra lỗi trước khi tải lên ---------- */
  function problems() {
    const errs = [], warns = [], ids = {};
    data.topics.forEach((t) => {
      const name = "“" + (t.title || t.id) + "”";
      if (ids[t.id]) errs.push(name + ": mã bị trùng với chủ đề khác"); ids[t.id] = 1;
      if (t.words.length < 4) errs.push(name + ": cần ít nhất 4 từ để tạo câu hỏi trắc nghiệm");
      const ens = t.words.map((w) => w.en.trim().toLowerCase());
      if (new Set(ens).size !== ens.length) errs.push(name + ": có từ tiếng Anh bị trùng");
      const vis = t.words.map((w) => w.vi.trim().toLowerCase());
      if (new Set(vis).size !== vis.length) warns.push(name + ": có hai từ trùng nghĩa tiếng Việt (câu hỏi có thể có 2 đáp án đúng)");
      t.words.forEach((w, i) => { if (!w.en.trim() || !w.vi.trim()) errs.push(name + ": từ số " + (i + 1) + " thiếu tiếng Anh hoặc nghĩa"); });
      if (t.words.length > 12) warns.push(name + ": hơn 12 từ – nên tách thành 2 chủ đề cho học sinh cơ bản");
      const L = t.listening;
      if (!L || !L.questions.length) warns.push(name + ": chưa có câu hỏi nghe");
      else L.questions.forEach((q, i) => {
        if (!q.q.trim() || q.options.some((o) => !o.trim())) errs.push(name + ": câu hỏi nghe số " + (i + 1) + " còn ô trống");
        if (q.answer >= q.options.length) errs.push(name + ": câu hỏi nghe số " + (i + 1) + " chưa có đáp án đúng");
      });
      if (L && !L.audio) {
        const wc = L.lines.map((l) => l.text).join(" ").split(/\s+/).filter(Boolean).length;
        if (wc > 130) warns.push(name + ": bài nghe dài (" + wc + " từ) – nên ≤ 110 từ");
      }
    });
    return { errs, warns };
  }
  function checks() {
    const { errs, warns } = problems();
    $("#checks").innerHTML = (!errs.length && !warns.length) ? '<p class="ok">✔ Dữ liệu hợp lệ.</p>' :
      (errs.length ? `<p class="err"><b>Cần sửa (${errs.length})</b></p><ul class="err">${errs.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>` : "") +
      (warns.length ? `<p><b>Gợi ý (${warns.length})</b></p><ul>${warns.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>` : "");
    return errs;
  }

  /* ---------- Thao tác tệp ---------- */
  $("#btnSave").onclick = () => saveDraft(false);
  const applyBtn = $("#btnApply");
  function paintApply() {
    const on = store.get("eb_use_draft", false);
    applyBtn.textContent = on ? "📌 Đang áp dụng trên máy này" : "📌 Áp dụng trên máy này";
    applyBtn.setAttribute("aria-pressed", String(on));
  }
  applyBtn.onclick = () => {
    const on = !store.get("eb_use_draft", false);
    if (on) saveDraft(true);
    store.set("eb_use_draft", on); paintApply();
    status(on ? "📌 Trang học sinh trên máy này sẽ dùng bài cô vừa soạn." : "Trang học sinh trên máy này quay về bài trên GitHub.");
  };
  paintApply();
  $("#btnPreview").onclick = () => { saveDraft(true); window.open("index.html?preview=1#/", "_blank"); };
  $("#btnDownload").onclick = () => {
    const errs = checks();
    if (errs.length && !confirm("Còn " + errs.length + " lỗi cần sửa (xem cột bên trái). Vẫn tải về?")) return;
    const out = clone(data); delete out.savedAt;
    out.updated = new Date().toISOString().slice(0, 10);
    const text = "/* Dữ liệu bài học – tạo bằng teacher.html ngày " + out.updated + ". Tải lên GitHub thay cho data/lessons.js */\n" +
      "window.LESSONS = " + JSON.stringify(out, null, 2) + ";\n";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
    a.download = "lessons.js"; document.body.appendChild(a); a.click(); a.remove();
    status("⬇️ Đã tải lessons.js – tải tệp này lên thư mục data/ trên GitHub.");
  };
  $("#fileOpen").onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const txt = String(r.result);
        let obj;
        if (/\.json$/i.test(f.name)) obj = JSON.parse(txt);
        else { const w = {}; new Function("window", txt)(w); obj = w.LESSONS; } // tệp lessons.js của chính cô
        if (!obj) throw new Error("empty");
        if (!Array.isArray(obj.topics)) throw new Error("no topics");
        data = obj; cur = 0; saveDraft(true); drawAll(); status("📂 Đã mở " + f.name);
      } catch (err) { status("⚠️ Không đọc được tệp. Hãy chọn tệp lessons.js tải từ trang này."); }
    };
    r.readAsText(f, "utf-8");
  };

  function drawAll() { drawList(); drawEditor(); checks(); }
  drawAll();
})();

// Tổng hợp tại máy giáo viên, không lưu danh sách học sinh
(() => {
 const input=document.querySelector('#reports'), out=document.querySelector('#total'), csv=document.querySelector('#csv');
 let rows;
 input.onchange=async()=>{
  csv.hidden=true;
  const counts=new Map();let n=0,rounds=0,mastered=0;
  const valid=x=>Number.isSafeInteger(x)&&x>=0&&x<1000000;
  for(const file of input.files){
   try {
    if(file.size>1000000)continue;
    const r=JSON.parse(await file.text());
    if(r.format!=='eb2'||!valid(r.rounds)||!valid(r.mastered)||!Array.isArray(r.errors)||!r.errors.every(x=>Array.isArray(x)&&typeof x[0]==='string'&&valid(x[1])))continue;
    n++;rounds+=r.rounds;mastered+=r.mastered;
    for(const [word,k] of r.errors)counts.set(word,(counts.get(word)||0)+k)
   } catch { /* Bỏ qua tệp không đọc được */ }
  }
  const sorted=[...counts].sort((a,b)=>b[1]-a[1]);
  out.textContent=n+' / '+input.files.length+' báo cáo hợp lệ · '+rounds+' lượt hoàn tất · '+mastered+' lượt từ đã thuộc. Từ sai nhiều nhất — '+(sorted.slice(0,10).map(([w,k])=>w+' ('+k+')').join(', ')||'Chưa có');
  rows=[['Báo cáo','Lượt hoàn tất','Tổng số từ thuộc'],[n,rounds,mastered],[],['Từ','Số lần sai'],...sorted];csv.hidden=!n
 };
 csv.onclick=()=>{
  const quote=x=>'"'+String(x).replace(/^\s*[=+@-]/,"'$&").replace(/"/g,'""')+'"';
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  link.download='tong-hop-lop.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
 }
})();
