const Lens = (() => {
  const two = (n) => String(n).padStart(2, "0");
  function stamp(v) {
    if (v == null) return "—";
    let n = Math.floor(v);
    return (
      (n >= 3600 ? two(Math.floor(n / 3600)) + ":" : "") +
      two(Math.floor(n / 60) % 60) +
      ":" +
      two(n % 60)
    );
  }
  function seconds(s) {
    const a = s.replace(",", ".").split(":").map(Number);
    if (
      !/^\d+(?::\d{2}){1,2}([.,]\d{1,3})?$/.test(s) ||
      a.slice(1).some((n) => n >= 60) ||
      a[0] > 9999
    )
      throw Error("Periksa format waktu. Gunakan [mm:ss] atau [jj:mm:ss].");
    return a.reduce((t, n) => 60 * t + n, 0);
  }
  function parse(raw) {
    if (raw.length > 200000) throw Error("Batas transkrip 200.000 karakter.");
    const text = raw.trim().replace(/\r\n?/g, "\n"),
      rows = [];
    if (text.includes("-->")) {
      for (const block of text.split(/\n[ \t]*\n+/)) {
        const lines = block.split("\n"),
          i = lines.findIndex((x) => x.includes("-->"));
        if (i < 0) continue;
        const [a, b] = lines[i]
          .split("-->")
          .map((s) => seconds(s.trim().split(/\s/)[0]));
        if (!(b > a))
          throw Error("Waktu akhir subtitle harus sesudah waktu mulai.");
        const body = lines
          .slice(i + 1)
          .join(" ")
          .replace(/<[^>]*>/g, "")
          .trim();
        if (body) rows.push({ time: a, text: body });
      }
    } else {
      for (const line of text
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)) {
        const m = line.match(/^\[([\d:.,]+)\]\s*(.*)$/);
        if (m) {
          if (m[2]) rows.push({ time: seconds(m[1]), text: m[2] });
        } else if (line.length > 340) {
          const sentences = line.match(/[^.!?]+[.!?]*|[.!?]+/g) || [line];
          for (const sentence of sentences)
            if (sentence.trim())
              rows.push({ time: null, text: sentence.trim() });
        } else rows.push({ time: null, text: line });
      }
    }
    if (!rows.length || rows.length > 3500)
      throw Error("Gunakan 1–3.500 bagian transkrip berisi teks.");
    if (rows.every((r) => r.time !== null))
      rows.sort((a, b) => a.time - b.time);
    return rows;
  }
  const skip = new Set(
    "apa yang dari atau dan saat pada oleh ini itu ada kita dengan dalam agar untuk suatu sebuah ketika jika maka sebagai bisa dapat seperti adalah yaitu akan juga karena bahwa anda saya saja harus tidak lebih cara menjadi setiap berikut antara misalnya biasanya menggunakan adalah bagaimana mengapa dimana siapa kapan jelaskan materi pertemuan tentang secara sudah mereka sebuah di ke the and this are with for from into that you our what how when".split(
      " ",
    ),
  );
  const tokens = (s) =>
    (s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter(
      (w) => w.length > 2 && !skip.has(w),
    );
  function compile(input) {
    const df = new Map(),
      rows = input.map(({ time, text }, index) => {
        const words = [...new Set(tokens(text))];
        for (const w of words) df.set(w, (df.get(w) || 0) + 1);
        return { index, time, text, words };
      });
    const rank = Array.from(df.keys()).sort((a, b) => df.get(b) - df.get(a));
    const value = (r) =>
      r.words.reduce((s, w) => s + Math.log2(1 + df.get(w)), 0) /
      Math.sqrt(r.words.length || 1);
    const sorted = rows.map((r) => [r, value(r)]).sort((a, b) => b[1] - a[1]);
    const summary = sorted
      .slice(0, Math.min(6, Math.ceil(rows.length * 0.5)))
      .map(([r]) => r)
      .sort((a, b) => a.index - b.index);
    const cards = [],
      used = new Set();
    for (const r of rows) {
      const term = r.words
        .filter((w) => !used.has(w))
        .sort((a, b) => df.get(b) - df.get(a))[0];
      if (!term || r.words.length < 2) continue;
      const pattern = new RegExp(
        "(?<![\\p{L}\\p{N}])" + term + "(?![\\p{L}\\p{N}])",
        "giu",
      );
      const answer = r.text.match(pattern)?.[0];
      if (!answer) continue;
      cards.push({
        answer,
        prompt: r.text.replace(pattern, "_____"),
        index: r.index,
      });
      used.add(term);
      if (cards.length >= 30) break;
    }
    return { rows, summary, cards, topics: rank.slice(0, 6), df };
  }
  function ask(book, query) {
    const keys = new Set(tokens(query));
    return book.rows
      .map((r) => [
        r,
        r.words.reduce(
          (s, w) =>
            s +
            (keys.has(w) ? 1 + Math.log(book.rows.length / book.df.get(w)) : 0),
          0,
        ),
      ])
      .filter((x) => x[1] > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map((x) => x[0]);
  }
  function quiz(book, card) {
    let a = [
      card.answer,
      ...book.cards
        .filter((c) => c !== card)
        .map((c) => c.answer)
        .slice(0, 3),
    ];
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const normalize = (chunks) =>
    chunks
      .filter((c) => c.text.trim())
      .map((c) => ({
        time: Number.isFinite(c.timestamp?.[0])
          ? Math.max(0, c.timestamp[0])
          : null,
        text: c.text.trim(),
      }));
  return { parse, compile, ask, stamp, quiz, normalize };
})();
if (typeof module !== "undefined") module.exports = Lens;
