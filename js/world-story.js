/* Nhugnihon World – Mốc 3: tập 1 "Lá thư không có địa chỉ".
   NPC: Mio, Kenta, Bà Hanae. Hội thoại rẽ nhánh chạy trên máy (không cần mạng).
   Lựa chọn trong hội thoại ghi bằng chứng học (kỹ năng "use"); đi bộ và chạm vật thì không.
   Câu tiếng Nhật do Claude soạn ở mức N5, CẦN người rành tiếng Nhật rà soát trước khi phát hành rộng.
   Mỗi lựa chọn: [câu nói, nghĩa Việt, nút tiếp theo, đúng?, id từ ghi bằng chứng, lý do khi sai]. */
JP.story = (() => {
  const S = JP.S;
  const GREET = ["おはよう", "こんにちは", "こんばんは", "こんばんは"];       /* theo bình minh / ngày / hoàng hôn / đêm */
  const TODVI = ["buổi sáng", "ban ngày", "buổi tối", "ban đêm"];
  const key = "worldQuest";
  const state = () => Object.assign({letter: false, mio: false, kenta: false, done: false, kotodama: []}, S.settings[key] || {});
  const save = q => S.setSetting(key, q);
  const set = (f, v = true) => { const q = state(); q[f] = v; save(q); return q; };

  const STEPS = [
    ["letter", "Lấy lá thư trên bàn viết trong tiệm của Mochi (nhà ở phố, cửa đầu tiên)."],
    ["mio", "Hỏi Mio ở quảng trường Cây Ngôn về lá thư."],
    ["kenta", "Ghé Konbini, gặp Kenta và mua trà."],
    ["done", "Mang trà và lá thư đến Bà Hanae, trước cửa nhà bà."]
  ];
  const NPC = {
    mio: {name: "Mio", vi: "Mio", look: {hair: "#3a2a3e", cloth: "#f6c453", skin: "#ffe0c8", h: 28}},
    kenta: {name: "Kenta", vi: "Kenta", look: {hair: "#2f4a3a", cloth: "#6fcf97", skin: "#ffd9b8", h: 30, cap: "#e8553c"}},
    hanae: {name: "Bà Hanae", vi: "Bà Hanae", look: {hair: "#d8d8e0", cloth: "#9d7fd0", skin: "#f7d6bc", h: 25, bun: true}}
  };

  /* ----- Cây hội thoại: node → {npc, vi, options}. "end" kết thúc. ----- */
  function tree(id, tod) {
    const g = GREET[tod], wrongG = GREET.filter((x, i) => x !== g && GREET.indexOf(x) === i);
    const gWhy = `Bây giờ là ${TODVI[tod]}, nên chào 「${g}」.`;
    const q0 = state();
    if ((id === "mio" || id === "kenta") && !q0.letter) return {start: {npc: id === "mio" ? g + "、モチ！ いい てんき ね。" : "いらっしゃいませ！", vi: id === "mio" ? "Chào Mochi! Thời tiết đẹp nhỉ." : "Xin chào quý khách!", options: [["こんにちは。".replace("こんにちは", id === "mio" ? g : "こんにちは"), "Chào.", "end", true, null, ""]]}};
    if (id === "mio" && q0.mio) return {start: {npc: "はなえさんの うちへ いってらっしゃい！", vi: "Đi đến nhà bà Hanae nhé!", options: [["ありがとう。", "Cảm ơn.", "end", true, null, ""]]}};
    if (id === "kenta" && q0.kenta) return {start: {npc: "また どうぞ！", vi: "Lần sau lại ghé nhé!", options: [["ありがとう。", "Cảm ơn.", "end", true, null, ""]]}};
    if (id === "mio") {
      return {
        start: {npc: g + "、モチ！", vi: "Chào Mochi!", options: [[g + "、ミオ。", "Chào Mio.", "m1", true, null, ""]].concat(wrongG.map(x => [x + "、ミオ。", "Chào Mio.", null, false, null, gWhy]))},
        m1: {npc: "それは なに？", vi: "Đó là gì vậy?", options: [["てがみ です。", "Là một lá thư.", "m2", true, "n5-tegami", ""], ["みず です。", "Là nước.", null, false, "n5-tegami", "Mochi đang cầm lá thư (てがみ), không phải nước (みず)."]]},
        m2: {npc: "さくらの はなびらが あるね。 はなえさんの うちに さくらの きが あるよ。", vi: "Có cánh hoa anh đào nhỉ. Nhà bà Hanae có cây anh đào đấy.", options: [["はなえさんの うちへ いきます。", "Mình sẽ đến nhà bà Hanae.", "m3", true, "n5-uchi", ""], ["コンビニへ いきません。", "Mình không đi konbini.", null, false, "n5-uchi", "Cánh hoa anh đào dẫn đến nhà bà Hanae (うち), hãy nói mình sẽ đi đến đó."]]},
        m3: {npc: "いってらっしゃい！ ともだちの てがみ かな。", vi: "Đi nhé! Có lẽ là thư của một người bạn.", options: [["いって きます。", "Mình đi đây.", "end", true, null, ""]], onEnd: () => set("mio")}
      };
    }
    if (id === "kenta") {
      return {
        start: {npc: "いらっしゃいませ！ はなえさんは おちゃが すき だよ。", vi: "Xin chào! Bà Hanae thích trà đấy.", options: [["おちゃを ください。", "Cho tôi trà.", "k2", true, "w-ocha", ""], ["みずを ください。", "Cho tôi nước.", null, false, "w-ocha", "Kenta vừa nói bà Hanae thích trà (おちゃ), nên hãy xin trà."]]},
        k2: {npc: "はい、おちゃ ですね。", vi: "Vâng, trà đúng không ạ.", options: [["いくら ですか。", "Bao nhiêu tiền?", "k3", true, "n5-ikura", ""], ["ありがとう ございます。", "Cảm ơn.", null, false, "n5-ikura", "Chưa biết giá; hãy hỏi 「いくら ですか」 (bao nhiêu tiền) trước."]]},
        k3: {npc: "ひゃくえん です。", vi: "100 yên ạ.", options: [["はい、どうぞ。", "Vâng, đây ạ.", "k4", true, "n5-en", ""], ["ひゃくえん ください。", "Xin 100 yên.", null, false, "n5-en", "Bạn đang đưa tiền, nên nói 「どうぞ」 (đây ạ). 「ください」 là xin người khác đưa cho mình."]]},
        k4: {npc: "ありがとう ございました！", vi: "Cảm ơn quý khách!", options: [["ありがとう。", "Cảm ơn nhé.", "end", true, null, ""]], onEnd: () => set("kenta")}
      };
    }
    if (id === "hanae") {
      const q = state();
      if (!(q.letter && q.mio && q.kenta) && !q.done) return {start: {npc: "あら、モチ。 あとで ゆっくり はなしましょう。", vi: "Ô, Mochi. Lát nữa mình nói chuyện thong thả nhé. (Hãy hoàn thành các bước trong Nhật ký trước.)", options: [["はい。", "Vâng.", "end", true, null, ""]]}};
      if (q.done) return {start: {npc: "おちゃ、おいしい わ。 ありがとう、モチ。", vi: "Trà ngon lắm. Cảm ơn Mochi.", options: [["どういたしまして。", "Không có gì ạ.", "end", true, null, ""]]}};
      return {
        start: {npc: "あら、モチ。 どうしたの？", vi: "Ô, Mochi. Có chuyện gì thế?", options: [["おちゃを どうぞ。", "Mời bà dùng trà.", "h1", true, "w-ocha", ""], ["てがみを ください。", "Xin bà lá thư.", null, false, "w-ocha", "Mochi muốn đưa trà cho bà nên nói 「どうぞ」. 「ください」 là xin người khác đưa cho mình."]]},
        h1: {npc: "ありがとう。 おちゃが すき なの。 おや、その てがみは？", vi: "Cảm ơn. Bà thích trà lắm. Ơ, lá thư đó là gì thế?", options: [["てがみ です。 どうぞ。", "Là thư ạ. Mời bà xem.", "h2", true, "n5-tegami", ""], ["ほん です。 どうぞ。", "Là sách ạ.", null, false, "n5-tegami", "Đó là thư (てがみ), không phải sách (ほん)."]]},
        h2: {npc: "さくらの はなびら… ともだちの てがみ だわ！ ありがとう、モチ。", vi: "Cánh hoa anh đào… là thư của bạn bà! Cảm ơn Mochi.", options: [["どういたしまして。", "Không có gì ạ.", "h3", true, "n5-tomodachi", ""], ["いただきます。", "Xin phép ăn ạ.", null, false, "n5-tomodachi", "「いただきます」 nói trước khi ăn. Đáp lời cảm ơn là 「どういたしまして」."]]},
        h3: {npc: "モチに ことのはを あげる。 「ありがとう」。", vi: "Bà tặng Mochi một chiếc lá lời: 「ありがとう」 (cảm ơn).", options: [["ありがとう ございます！", "Cảm ơn bà ạ!", "end", true, null, ""]], onEnd: () => { const q = state(); q.done = true; if (!q.kotodama.includes("arigatou")) q.kotodama.push("arigatou"); save(q); }}
      };
    }
    return null;
  }
  const KOTODAMA = {arigatou: {ja: "ありがとう", vi: "cảm ơn", ep: "Tập 1"}};
  /* Dấu "!" trên đầu NPC cần gặp ở bước hiện tại */
  const marker = npc => { const q = state(); return npc === "mio" ? q.letter && !q.mio : npc === "kenta" ? q.letter && !q.kenta : npc === "hanae" ? q.letter && q.mio && q.kenta && !q.done : false; };
  return {state, set, tree, STEPS, NPC, KOTODAMA, marker, GREET};
})();
