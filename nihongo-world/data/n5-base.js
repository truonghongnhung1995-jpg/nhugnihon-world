/* Giai đoạn 2 – JLPT N5: khung chương và hàm hỗ trợ khai báo nội dung (các tệp n5-c1…c5.js).
   Bài học, giải thích, ví dụ soạn riêng cho app. JLPT không công bố danh sách từ/ngữ pháp chính thức:
   việc xếp cấp N5 dựa trên tài liệu tham khảo phổ biến; mục có dấu "?" cần kiểm chứng. */
JP.n5 = (() => {
  const D = JP.data;
  const chapters = [
    {id: "c2-1", title: "Giới thiệu, đồ vật, số và thời gian", lessons: ["L2-01", "L2-02", "L2-03", "L2-04", "L2-05", "L2-06"]},
    {id: "c2-2", title: "Động từ trong đời sống", lessons: ["L2-07", "L2-08", "L2-09", "L2-10", "L2-11"]},
    {id: "c2-3", title: "Tính từ, sở thích, vị trí", lessons: ["L2-12", "L2-13", "L2-14", "L2-15", "L2-16", "L2-17"]},
    {id: "c2-4", title: "Thể て, thể ない, mong muốn", lessons: ["L2-18", "L2-19", "L2-20", "L2-21", "L2-22", "L2-23"]},
    {id: "c2-5", title: "Đọc, nghe và thi thử", lessons: ["L2-24", "L2-25", "L2-26"]}
  ];
  Object.assign(D.stages.find(s => s.id === "s2"), {status: "ready", chapters});
  D.vocabN5 = D.vocabN5 || []; D.grammarN5 = D.grammarN5 || [];

  /* Câu hỏi: đáp án đúng viết đầu tiên (app tự xáo trộn khi hiển thị) */
  const q = (ask, show, right, w1, w2, why) => ({q: ask, show, opts: [right, w1, w2], a: 0, why});
  /* Điểm ngữ pháp: ví dụ viết "câu|romaji|nghĩa" */
  const g = (id, lesson, title, meaning, form, explain, ex, quiz, note) =>
    D.grammarN5.push({id, lesson, title, meaning, form, explain, note, quiz, ex: ex.map(s => { const [jp, ro, vi] = s.split("|"); return {jp, ro, vi}; })});
  const all = [];
  /* Bài học thường: đoạn dẫn, mẹo, hội thoại [[người, câu, nghĩa]], câu hỏi riêng */
  function lesson(id, chapter, title, goals, prereq, intro, talk, tip, exercises) {
    all.push(id);
    D.lessons.push({id, stage: "s2", chapter, kind: "n5", minutes: 25, title, goals, prereq: [prereq], pass: 0.8,
      blocks: [{t: "p", text: intro}, {t: "listen", title: "Hội thoại mẫu", lines: talk.map(([who, jp, vi]) => ({who, jp, vi}))}, {t: "tip", text: tip}], exercises});
  }
  function test(id, chapter, title, prereq, lessons, count, info, mock) {
    D.lessons.push({id, stage: "s2", chapter, kind: "test", minutes: mock ? 40 : 15, title, goals: [`Đạt từ ${mock ? 70 : 85}% trong bài ${count} câu`], prereq: [prereq], pass: mock ? 0.7 : 0.85,
      test: {lessons, count, mock: !!mock}, blocks: [{t: "p", text: info}]});
  }
  return {q, g, lesson, test, vocab: text => D.vocabN5.push(text)};
})();
