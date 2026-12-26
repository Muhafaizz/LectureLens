const $ = (id) => document.getElementById(id),
  all = (s) => Array.from(document.querySelectorAll(s));
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
let delay;
function toast(msg) {
  $("toast").textContent = msg;
  $("toast").hidden = false;
  clearTimeout(delay);
  delay = setTimeout(() => ($("toast").hidden = true), 3600);
}
function icon(name, size = 18) {
  const paths = {
    plus: "M12 4v16M4 12h16",
    close: "M5 5l14 14M5 19 19 5",
    download: "M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5",
    book: "M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14",
    spark: "M9 4q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9M18 2v7m-3.5-3.5h7",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
    edit: "M14 5l5 5M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1z",
    list: "M8 6h13M8 12h13M8 18h13M3 6h.2M3 12h.2M3 18h.2",
    cards: "M3 6h16v13H3zM7 3h15v12",
    quiz: "M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7",
    chat: "M4 3h16q2 0 2 2v11q0 2-2 2H9l-6 4V5q0-2 1-2Z",
    play: "M6 4l13 8-13 8Z",
    pause: "M7 4h3v16H7zM15 4h3v16h-3z",
    next: "M5 12h14m-6-6 6 6-6 6",
    back: "M19 12H5m6-6-6 6 6 6",
    check: "M4 12l5 5L20 6",
    lock: "M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3",
    photo: "M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4M16 8h.1",
    camera: "M2 6h13v12H2zM15 10l7-4v12l-7-4",
    help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17h.1",
    chart: "M4 20V10M11 20V4M18 20V8",
    clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 3",
    wave: "M3 10v4M8 5v14M13 2v20M18 8v8M22 10v4",
  };
  return (
    '<svg aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="' +
    (["play", "pause"].includes(name) ? "currentColor" : "none") +
    '" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[name] +
    '"/></svg>'
  );
}
all("[data-icon]").forEach((b) =>
  b.insertAdjacentHTML("afterbegin", icon(b.dataset.icon)),
);
all("[data-close]").forEach(
  (b) => (b.onclick = () => b.closest("dialog").close()),
);
const { parse, stamp, compile, ask, quiz, normalize } = Lens;
const sample = `[00:00] Struktur data menentukan cara komputer menyimpan, mengatur, dan mengakses informasi.
[00:11] Array menyimpan elemen secara berurutan. Setiap elemen dapat diakses langsung melalui indeksnya.
[00:25] Linked list terdiri dari simpul yang menyimpan data dan tautan menuju simpul berikutnya.
[00:39] Stack memakai prinsip LIFO. Elemen yang terakhir masuk akan keluar lebih dahulu, seperti tumpukan buku.
[00:54] Operasi push menambahkan elemen ke puncak stack, sedangkan pop mengambil elemen teratas.
[01:08] Queue mengikuti prinsip FIFO. Data yang masuk lebih awal akan dilayani lebih dahulu.
[01:22] Antrean pencetakan dokumen adalah contoh penggunaan queue dalam kehidupan sehari-hari.
[01:36] Pemilihan struktur data bergantung pada operasi yang paling sering dilakukan, seperti pencarian atau penambahan elemen.`;
let book,
  title,
  source,
  active = -1,
  mode = "summary",
  card = 0,
  number = 0,
  score = 0,
  edit = false,
  rate = 1,
  offset = 0,
  positions = [],
  length = 0,
  clock = 0,
  timer = null,
  worker = null,
  run = 0;
const audio = $("audio");
function demo() {
  load("Mengenal Struktur Data", parse(sample), "Contoh transkrip");
}
function load(t, rows, origin, url = null) {
  pause();
  if (audio.src && audio.src !== url) {
    URL.revokeObjectURL(audio.src);
    audio.removeAttribute("src");
    audio.load();
  }
  if (url && audio.src !== url) audio.src = url;
  title = t;
  source = origin;
  book = compile(rows);
  active = -1;
  card = number = score = 0;
  offset = 0;
  $("title").textContent = t;
  $("meta").textContent =
    origin +
    "   ·   " +
    rows.length +
    " bagian   ·   " +
    rows.reduce((n, r) => n + r.text.split(/\s+/).length, 0) +
    " kata";
  $("playerLabel").innerHTML =
    icon(url ? "wave" : "book") +
    (url ? "Rekaman kuliah" : "Mode baca · tanpa audio");
  $("search").value = "";
  let next = 0;
  positions = rows.map((r) => {
    const p = r.time ?? next;
    next = p + Math.max(4, r.text.split(/\s+/).length * 0.55);
    return p;
  });
  length = Math.max(1, ...positions, next);
  if (url && Number.isFinite(audio.duration)) length = audio.duration;
  $("waves").innerHTML = Array.from({ length: 100 }, (_, i) => {
    let h =
      6 +
      Math.abs(Math.sin(i * 3.42) * Math.cos(i * 0.12) * 31) +
      Math.abs(Math.cos(i * 0.42) * 15);
    return (
      '<rect x="' +
      i * 5 +
      '" y="' +
      (29 - h / 2) +
      '" width="3" height="' +
      h +
      '" rx="1.5"/>'
    );
  }).join("");
  lines();
  jump(0);
  tab("summary");
}
function label(r) {
  return r.time == null ? "§ " + (r.index + 1) : stamp(r.time);
}
function lines() {
  const s = $("search").value.trim().toLowerCase();
  $("lines").innerHTML =
    book.rows
      .filter((r) => r.text.toLowerCase().includes(s))
      .map(
        (r) =>
          '<button data-index="' +
          r.index +
          '" class="' +
          (r.index === active ? "active" : "") +
          '"><span class="ts">' +
          label(r) +
          "</span><span>" +
          esc(r.text) +
          "</span></button>",
      )
      .join("") || "<p>Tidak ada bagian yang cocok.</p>";
}
$("lines").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) jump(positions[+b.dataset.index]);
};
$("search").oninput = lines;
function tick(time) {
  offset = Math.min(length, Math.max(0, time));
  let k = 0;
  for (let i = 0; i < positions.length; i++) if (positions[i] <= offset) k = i;
  if (active !== k) {
    active = k;
    showLine();
  }
  $("elapsed").textContent = stamp(offset);
  $("total").textContent = stamp(length);
  $("seek").value = (offset / length) * 1000;
  [...$("waves").children].forEach((r, i) =>
    r.setAttribute(
      "fill",
      i <= (offset / length) * 100 ? "white" : "#c9bdff99",
    ),
  );
}
function showLine() {
  const list = $("lines");
  list.querySelector(".active")?.classList.remove("active");
  const el = list.querySelector('[data-index="' + active + '"]');
  if (el) {
    el.classList.add("active");
    list.scrollTop +=
      el.getBoundingClientRect().top - list.getBoundingClientRect().top - 18;
  }
}
function jump(t) {
  if (audio.src && Number.isFinite(audio.duration))
    audio.currentTime = Math.min(t, audio.duration);
  tick(t);
}
function pause() {
  clearInterval(timer);
  timer = null;
  audio.pause();
  $("play").innerHTML = icon("play", 20);
  $("play").ariaLabel = "Putar";
}
$("play").onclick = async () => {
  if (timer !== null) return pause();
  if (offset >= length - 0.01) jump(0);
  if (audio.src) {
    try {
      audio.playbackRate = rate;
      await audio.play();
    } catch {
      return toast("Audio tidak dapat diputar.");
    }
  }
  clock = performance.now();
  $("play").innerHTML = icon("pause", 20);
  $("play").ariaLabel = "Jeda";
  timer = setInterval(() => {
    let now = performance.now();
    tick(
      audio.src ? audio.currentTime : offset + (rate * (now - clock)) / 1000,
    );
    clock = now;
    if (offset >= length) pause();
  }, 175);
};
audio.onended = () => {
  pause();
  tick(length);
};
audio.onloadedmetadata = () => {
  if (Number.isFinite(audio.duration)) {
    length = audio.duration;
    tick(offset);
  }
};
$("speed").onclick = () => {
  rate = rate === 2 ? 1 : rate + 0.5;
  $("speed").textContent = rate + "×";
  audio.playbackRate = rate;
};
$("seek").oninput = () => jump((length * $("seek").value) / 1000);
const cite = (r) =>
  '<button class="ts" data-ref="' + r.index + '">' + label(r) + " ↗</button>";
const paragraphs = (list) =>
  list
    .map(
      (r, i) =>
        '<div class="entry"><strong>' +
        String(i + 1).padStart(2, "0") +
        "</strong><div><p>" +
        esc(r.text) +
        "</p>" +
        cite(r) +
        "</div></div>",
    )
    .join("");
const mount = $("content");
all("[data-tab]").forEach((b) => (b.onclick = () => tab(b.dataset.tab)));
function tab(key) {
  mode = key;
  all("[data-tab]").forEach((b) =>
    b.setAttribute("aria-pressed", key === b.dataset.tab),
  );
  const { rows, summary, cards, topics } = book;
  if (key === "summary")
    mount.innerHTML =
      '<h2>Ringkasan materi</h2><p>Kutipan penting yang dipilih dari transkrip.</p><div class="chips">' +
      topics
        .map(
          (w) => '<button data-word="' + esc(w) + '">' + esc(w) + "</button>",
        )
        .join("") +
      "</div><h3>Poin utama</h3>" +
      paragraphs(summary);
  else if (key === "ask") {
    mount.innerHTML =
      '<h2>Tanya materi</h2><p>Cari jawaban berupa kutipan asli berdasarkan kata kunci.</p><form class="flex" id="ask"><input required maxlength="240" id="question" aria-label="Pertanyaan" placeholder="Apa itu FIFO?"><button class="primary">Cari</button></form><div id="results" aria-live="polite"></div>';
    $("ask").onsubmit = (e) => {
      e.preventDefault();
      $("results").innerHTML =
        paragraphs(ask(book, $("question").value)) ||
        "<p>Belum ada kutipan yang cocok. Coba istilah lain.</p>";
    };
  } else if (cards.length < (key === "quiz" ? 2 : 1))
    mount.innerHTML =
      "<p>Tambahkan beberapa kalimat dengan istilah berbeda untuk membuat latihan.</p>";
  else if (key === "cards") {
    const c = cards[card];
    mount.innerHTML =
      '<div class="row"><h2>Kartu belajar</h2><span class="pill">' +
      (card + 1) +
      " / " +
      cards.length +
      '</span></div><div class="prompt">' +
      esc(c.prompt) +
      '<strong id="answer" hidden>' +
      esc(c.answer) +
      "</strong>" +
      cite(rows[c.index]) +
      '</div><div class="row"><button aria-label="Kartu sebelumnya" id="back">' +
      icon("back") +
      '</button><button id="flip" class="primary">Lihat jawaban</button><button id="next" aria-label="Kartu berikutnya">' +
      icon("next") +
      "</button></div>";
    $("flip").onclick = () => {
      $("answer").hidden = !$("answer").hidden;
      $("flip").textContent = $("answer").hidden
        ? "Lihat jawaban"
        : "Sembunyikan";
    };
    const move = (delta) => {
      card = (card + delta + cards.length) % cards.length;
      tab(key);
    };
    $("back").onclick = () => move(-1);
    $("next").onclick = () => move(1);
  } else {
    const total = Math.min(cards.length, 10),
      c = cards[number];
    if (number === total) {
      mount.innerHTML =
        '<h2>Kuis selesai</h2><div class="prompt">Skor kamu<strong>' +
        score +
        " / " +
        total +
        '</strong></div><button class="primary" id="retry">Ulangi kuis</button>';
      $("retry").onclick = () => {
        number = score = 0;
        tab(key);
      };
      return;
    }
    const opts = quiz(book, c);
    mount.innerHTML =
      '<div class="row"><h2>Lengkapi kalimat</h2><span class="pill">Soal ' +
      (number + 1) +
      " / " +
      total +
      '</span></div><div class="prompt">' +
      esc(c.prompt) +
      '</div><div class="choices">' +
      opts.map((x) => "<button>" + esc(x) + "</button>").join("") +
      '</div><div id="feedback" role="status"></div><button class="primary" id="advance" hidden>Lanjut</button>';
    all(".choices button").forEach(
      (b, i) =>
        (b.onclick = () => {
          const good = opts[i] === c.answer;
          if (good) score++;
          else b.classList.add("wrong");
          all(".choices button").forEach((x) => {
            x.disabled = true;
            if (x.textContent === c.answer) x.classList.add("correct");
          });
          $("feedback").innerHTML =
            (good ? "Benar. " : "Coba baca lagi. ") + cite(rows[c.index]);
          $("advance").hidden = false;
          number++;
        }),
    );
    $("advance").onclick = () => tab(key);
  }
}
mount.onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.hasAttribute("data-ref")) {
    $("search").value = "";
    lines();
    jump(positions[+b.dataset.ref]);
    showLine();
    $("lines").scrollIntoView({ block: "nearest" });
  } else if (b.dataset.word) {
    $("search").value = b.dataset.word;
    lines();
    $("search").focus();
  }
};
function rawText() {
  return book.rows
    .map(
      (r) =>
        (r.time === null
          ? ""
          : "[" +
            stamp(r.time) +
            (r.time % 1
              ? "." + String(Math.floor((r.time % 1) * 1000)).padStart(3, "0")
              : "") +
            "] ") + r.text,
    )
    .join("\n");
}
function exportsText() {
  return (
    title +
    "\n\nRingkasan\n" +
    book.summary.map((r) => label(r) + " · " + r.text).join("\n") +
    "\n\nKartu belajar\n" +
    book.cards.map((c) => c.prompt + " [" + c.answer + "]").join("\n") +
    "\n\nTranskrip\n" +
    rawText()
  );
}
$("print").onclick = () => {
  $("paper").style.whiteSpace = "pre-wrap";
  $("paper").textContent = exportsText();
  window.print();
};
$("save").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([exportsText()], { type: "text/plain;charset=utf-8" }),
  );
  a.download = "LectureLens.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1300);
};
$("help").onclick = () => $("guide").showModal();
$("demo").onclick = () => {
  $("guide").close();
  demo();
};
const modal = $("importer");
function openForm(updating) {
  edit = updating;
  pause();
  $("newform").reset();
  $("files").hidden = edit;
  $("status").textContent = "";
  $("modalTitle").textContent = edit ? "Edit transkrip" : "Materi baru";
  $("material").value = edit ? title : "";
  $("raw").value = edit ? rawText() : "";
  modal.showModal();
}
$("open").onclick = () => openForm(false);
$("edit").onclick = () => openForm(true);
$("source").onchange = () => {
  const f = $("source").files[0];
  if (f && !$("material").value)
    $("material").value = f.name.replace(/\.[^.]+$/, "").slice(0, 100);
};
function busy(flag) {
  all("#newform input,#newform textarea,#newform select,#process").forEach(
    (x) => (x.disabled = flag),
  );
}
function status(s, error = false) {
  $("status").className = error ? "error" : "";
  $("status").textContent = s;
}
modal.onclose = () => {
  run++;
  worker?.terminate();
  worker = null;
  busy(false);
};
async function decode(file) {
  if (file.size > 80 * 1024 * 1024) throw Error("Pilih audio hingga 80 MB.");
  const url = URL.createObjectURL(file);
  try {
    const duration = await new Promise((resolve, reject) => {
      const probe = new Audio();
      probe.preload = "metadata";
      probe.onloadedmetadata = () => resolve(probe.duration);
      probe.onerror = () =>
        reject(
          Error("Format audio tidak didukung browser. Coba WAV atau MP3."),
        );
      probe.src = url;
    });
    if (!Number.isFinite(duration) || duration > 1800)
      throw Error(
        "Batas audio 30 menit. Potong rekaman menjadi beberapa bagian.",
      );
    const ctx = new OfflineAudioContext(1, 1, 16000);
    const decoded = await ctx.decodeAudioData(await file.arrayBuffer());
    const mono = decoded.getChannelData(0).slice();
    if (decoded.numberOfChannels > 1) {
      const right = decoded.getChannelData(1);
      for (let i = 0; i < mono.length; i++) mono[i] = (mono[i] + right[i]) / 2;
    }
    return mono;
  } finally {
    URL.revokeObjectURL(url);
  }
}
async function speech(samples, lang) {
  const root = "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/";
  const code = `self.onmessage=async({data})=>{try{
 const {pipeline,env}=await import('${root}transformers.min.js');
 env.allowLocalModels=false;env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.wasmPaths='${root}';
 const asr=await pipeline('automatic-speech-recognition','Xenova/whisper-tiny',{quantized:true,progress_callback:x=>{if(x.status==='progress')postMessage({info:'Memuat '+x.file+' · '+Math.round(x.progress||0)+'%'})}});
 postMessage({info:'Mentranskripsi di perangkat ini…'});
 const result=await asr(data.samples,{chunk_length_s:28,stride_length_s:4,return_timestamps:true,task:'transcribe',...(data.lang?{language:data.lang}:{})});
 postMessage({chunks:result.chunks?.length?result.chunks:[{text:result.text}]})
 }catch(err){postMessage({error:String(err)})}}`;
  const src = URL.createObjectURL(
    new Blob([code], { type: "text/javascript" }),
  );
  try {
    worker = new Worker(src);
    return await new Promise((resolve, reject) => {
      worker.onerror = (e) => {
        console.warn("Whisper", e.message, e.filename, e.lineno);
        reject(Error("Browser gagal memulai Whisper. Coba Chrome atau Edge."));
      };
      worker.onmessage = ({ data }) => {
        if (data.error) {
          console.warn(data.error);
          reject(
            Error(
              "Whisper tidak dapat memproses audio. Periksa internet dan memori atau gunakan transkrip.",
            ),
          );
        } else if (data.info) status(data.info);
        else resolve(normalize(data.chunks));
      };
      worker.postMessage({ samples, lang }, [samples.buffer]);
    });
  } finally {
    URL.revokeObjectURL(src);
  }
}
$("newform").onsubmit = async (e) => {
  e.preventDefault();
  const token = ++run;
  const file = $("source").files[0],
    t = $("material").value.trim() || "Catatan kuliah",
    txt = $("raw").value.trim();
  try {
    busy(true);
    if (file && txt)
      throw Error("Pilih satu sumber saja. Hapus teks atau kosongkan file.");
    if (!file || /\.(srt|vtt|txt)$/i.test(file.name)) {
      if (file?.size > 900000) throw Error("File teks terlalu besar.");
      const rows = parse(file ? await file.text() : txt);
      if (token !== run) return;
      load(
        t,
        rows,
        edit ? source : "Transkrip impor",
        edit && audio.src ? audio.src : null,
      );
    } else {
      status("Membaca audio…");
      const pcm = await decode(file);
      if (token !== run) return;
      status("Memuat Whisper Tiny…");
      const rows = await speech(pcm, $("language").value);
      if (token !== run) return;
      if (!rows.length)
        throw Error(
          "Tidak ada ucapan yang terbaca. Coba rekaman yang lebih jelas.",
        );
      load(t, rows, "Whisper Tiny · periksa hasil", URL.createObjectURL(file));
    }
    modal.close();
  } catch (err) {
    if (token === run) {
      status(err.message, true);
      busy(false);
      worker?.terminate();
      worker = null;
    }
  }
};
demo();
