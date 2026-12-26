const test = require("node:test"),
  assert = require("node:assert/strict");
const { parse, stamp, compile, ask, quiz, normalize } = require("../core.js");
const lesson =
  "[00:10] Array menyimpan elemen secara berurutan.\n[00:25] Stack memakai prinsip LIFO untuk mengambil data.\n[02:05] Antrean melayani pelanggan paling awal dengan aturan FIFO.";
test("plain paragraphs have no invented timestamps", () => {
  let a = parse("Materi pertama. Kalimat kedua.\nMateri berikutnya.");
  assert.equal(a[0].time, null);
  assert.equal(a.length, 2);
});
test("timecodes support hours, fractions and sorting", () => {
  let a = parse("[01:10:02.5] Lama\n[00:08] Awal");
  assert.equal(a[1].time, 4202.5);
  assert.equal(stamp(4202.5), "01:10:02");
  assert.equal(stamp(8), "00:08");
});
test("VTT cues include multiline content without tags", () => {
  let a = parse(
    "WEBVTT\n\n00:01.500 --> 00:03.000 align:start\n<i>Satu</i>\nDua\n\n00:05.000 --> 00:07.000\nTiga",
  );
  assert.deepEqual(a, [
    { time: 1.5, text: "Satu Dua" },
    { time: 5, text: "Tiga" },
  ]);
});
test("SRT cues with CRLF", () =>
  assert.equal(
    parse("1\r\n00:00:02,500 --> 00:00:03,500\r\nIsi")[0].time,
    2.5,
  ));
test("reject malformed, oversized and empty input", () => {
  for (const s of [
    "",
    "   ",
    "a".repeat(200001),
    "[00:93] A",
    "00:10 --> 00:01\nA",
  ])
    assert.throws(() => parse(s));
});
test("search returns original passages with citations and handles misses", () => {
  let book = compile(parse(lesson));
  assert.equal(ask(book, "Bagaimana prinsip LIFO?")[0].time, 25);
  assert.deepEqual(ask(book, "astronomi galaksi"), []);
  assert.deepEqual(ask(book, "apa yang di"), []);
});
test("summary is extractive and follows the source order", () => {
  let b = compile(parse(lesson));
  assert.ok(b.summary.length);
  for (const entry of b.summary)
    assert.equal(b.rows[entry.index].text, entry.text);
  assert.deepEqual(
    b.summary.map((x) => x.index),
    b.summary.map((x) => x.index).sort((a, b) => a - b),
  );
});
test("cards conceal terms and quiz has unique answers", () => {
  const b = compile(parse(lesson));
  assert.ok(b.cards.length >= 3);
  for (const c of b.cards) {
    assert.ok(!c.prompt.toLowerCase().includes(c.answer.toLowerCase()));
    const q = quiz(b, c);
    assert.equal(new Set(q).size, q.length);
    assert.ok(q.includes(c.answer) && q.length >= 2);
  }
});
test("no fabricated timestamps for Whisper chunks", () =>
  assert.deepEqual(
    normalize([
      { text: " satu ", timestamp: [null, null] },
      { text: "dua", timestamp: [2, 4] },
    ]),
    [
      { text: "satu", time: null },
      { text: "dua", time: 2 },
    ],
  ));
test("short inputs remain readable", () => {
  const x = compile(parse("Hi"));
  assert.equal(x.summary[0].text, "Hi");
  assert.equal(x.cards.length, 0);
});
