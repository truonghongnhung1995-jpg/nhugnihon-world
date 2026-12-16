/* Từ vựng N5 bổ sung (bản 1.16.0). Chọn từ danh sách N5 cộng đồng (Jonathan Waller, CC BY, qua kho Bluskyo/JLPT_Vocabulary),
   cách đọc đối chiếu JMdict (© EDRDG, CC BY-SA 4.0). Nghĩa tiếng Việt và câu ví dụ soạn cho app, CHƯA được người bản ngữ rà soát.
   Dòng: số|chữ|kana|loại|nghĩa|câu ví dụ có {漢字:かんじ}|nghĩa câu. Số là phần cố định của mã từ: chỉ thêm mới, không đánh số lại.
   Trợ từ は, へ, を viết tách bằng dấu cách để tạo romaji đúng. */
JP.n5x = (() => {
  const POS = {n: "Danh từ", i: "Tính từ い", na: "Tính từ な", v1: "Động từ nhóm 1", v2: "Động từ nhóm 2", v3: "Động từ nhóm 3", adv: "Phó từ", pn: "Đại từ", num: "Số từ", int: "Thán từ", exp: "Cụm diễn đạt", conj: "Liên từ", adn: "Liên thể từ"};
  const BASE = "あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso たta ちchi つtsu てte とto なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa をo んn がga ぎgi ぐgu げge ごgo ざza じji ずzu ぜze ぞzo だda ぢji づzu でde どdo ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo ぁa ぃi ぅu ぇe ぉo ゔvu";
  const T = {}; BASE.split(" ").forEach(x => { T[x[0]] = x.slice(1); });
  const Y = {ゃ: "a", ゅ: "u", ょ: "o"}, F = {ふぁ: "fa", ふぃ: "fi", ふぇ: "fe", ふぉ: "fo", てぃ: "ti", でぃ: "di", しぇ: "she", じぇ: "je", ちぇ: "che"};
  const hira = s => [...s].map(c => { const n = c.charCodeAt(0); return n >= 0x30A1 && n <= 0x30F6 ? String.fromCharCode(n - 0x60) : c; }).join("");
  function romaji(kana) {
    const s = hira(kana); let out = "", dbl = false;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === "っ") { dbl = true; continue; }
      if (c === "ー") { out += out.slice(-1); continue; }
      let r = F[s.slice(i, i + 2)];
      if (r) i++;
      else if (Y[s[i + 1]] && T[c] && T[c].endsWith("i")) { const stem = T[c].slice(0, -1); r = /^(sh|ch|j)$/.test(stem) ? stem + Y[s[i + 1]] : stem + "y" + Y[s[i + 1]]; i++; }
      else r = T[c];
      if (r === undefined) { out += c === "。" ? "." : c === "、" ? "," : c === "？" || c === "?" ? "?" : c === "！" ? "!" : c; continue; }
      if (dbl) { r = (r.startsWith("ch") ? "t" : r[0]) + r; dbl = false; }
      if (/n$/.test(out) && s[i - 1] === "ん" && /^[aiueoy]/.test(r)) out += "'";
      out += r;
    }
    return out;
  }
  /* では và こんにちは: chữ は đọc là wa */
  /* Tách trợ từ sau chữ Hán và sau dấu câu để romaji dễ đọc; các から, まで, です, か cũng viết rời */
  const spaced = raw => String(raw).replace(/\}(の|が|に(?!ま)|で(?!す|し)|と|も|や|から|まで)/g, "} $1 ");
  const sentence = raw => JP.u.yomi(spaced(raw)).replace(/こんにちは/g, "こんにちわ").replace(/では(?=[、 ]|$)/g, "でわ").replace(/([。、？])/g, "$1 ").replace(/(です|ます)か/g, "$1 か").replace(/(?<=[^\s])(です|でした)/g, " $1").trim().split(/\s+/).map(w => w === "は" ? "wa" : w === "へ" ? "e" : w === "を" ? "o" : romaji(w)).join(" ").replace(/ ([.,?])/g, "$1");
  const add = text => {
    const lines = text.trim().split("\n").map(l => l.trim()).filter(Boolean).map(l => {
      const [num, jp, kana, pos, vi, ex, exVi] = l.split("|");
      const shown = ex.replace(/ (は|へ|を)(?=[ 。、？]|$)/g, "$1");
      return ["n5x-" + num, jp, JP.u.isKata(jp) ? "" : kana, romaji(kana), vi, POS[pos] || pos, "N5", shown, sentence(ex), exVi, "Từ bổ sung theo danh sách N5 tham khảo. Chưa được người bản ngữ rà soát.", ""].join("|");
    });
    (JP.data.vocabN5 = JP.data.vocabN5 || []).push(lines.join("\n"));
  };
  return {add, romaji, sentence};
})();
