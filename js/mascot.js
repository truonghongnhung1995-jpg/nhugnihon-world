/* Linh vật Nhugnihon: heo "Mochi" (tạo hình A đã duyệt 2026-12-03). Vẽ bằng SVG ngay trong app, không tải ảnh, dùng được offline.
   Quy chuẩn: thân, tai, mặt, hoa anh đào cố định; mỗi tư thế chỉ đổi mắt, miệng, tay, phụ kiện. */
JP.mascot = (() => {
  const C = {body: "#F5C5D2", light: "#FDE3EA", deep: "#EFA9BD", line: "#A9607A", eye: "#302A43", blush: "#EE7F9F", lav: "#9B89DC", lavd: "#6C58B8", lavl: "#E4DCF8", cream: "#FFF8EF", gold: "#E9B94C", sun: "#F6D56B", mint: "#9FD6B8", yel: "#F8E8B6"};
  const BODY = "M120 54C173 54 204 92 204 139C204 188 170 209 120 209C70 209 36 188 36 139C36 92 67 54 120 54Z";
  const CY = 122, TOP = 54, CHEST = 176, HALF = 82, SH = [[50, 148], [190, 148]], JP_FONT = "'Noto Sans JP','Yu Gothic',sans-serif";
  let uid = 0;
  const p = (d, fill, sw = 2.6, stroke = C.line) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const el = (x, y, rx, ry, fill, more = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
  const edge = (sw = 2.6) => `stroke="${C.line}" stroke-width="${sw}"`;
  const star = (x, y, r, fill) => p(`M${x} ${y - r}Q${x + r * .22} ${y - r * .22} ${x + r} ${y}Q${x + r * .22} ${y + r * .22} ${x} ${y + r}Q${x - r * .22} ${y + r * .22} ${x - r} ${y}Q${x - r * .22} ${y - r * .22} ${x} ${y - r}Z`, fill, 0, "none");
  const heart = (x, y, s, fill) => p(`M${x} ${y + s}C${x - s * 1.7} ${y - s * .1} ${x - s * .8} ${y - s * 1.3} ${x} ${y - s * .35}C${x + s * .8} ${y - s * 1.3} ${x + s * 1.7} ${y - s * .1} ${x} ${y + s}Z`, fill, 1.8);

  function ears() {
    const x = 72, y = 72;
    const one = p(`M${x - 24} ${y + 22}C${x - 34} ${y - 12} ${x - 20} ${y - 32} ${x - 11} ${y - 29}C${x + 5} ${y - 23} ${x + 19} ${y - 9} ${x + 23} ${y + 5}Z`, C.body)
      + p(`M${x - 17} ${y + 8}C${x - 22} ${y - 10} ${x - 16} ${y - 20} ${x - 10} ${y - 19}C${x} ${y - 15} ${x + 9} ${y - 6} ${x + 13} ${y + 2}Z`, C.deep, 0, "none");
    return one + `<g transform="translate(240 0) scale(-1 1)">${one}</g>`;
  }
  function eyes(kind) {
    const y = CY - 5, xs = [90, 150];
    const dot = (x, dx = 0, dy = 0, big = 1) => el(x, y, 6.4 * big, 8.2 * big, C.eye) + el(x + 2.2 + dx, y - 3.2 + dy, 2.4 * big, 2.8 * big, "#fff") + (big > 1 ? el(x - 2.6, y + 3.4, 1.4, 1.4, "#fff") : "");
    const arc = (x, up) => p(up ? `M${x - 8} ${y + 3}Q${x} ${y - 9} ${x + 8} ${y + 3}` : `M${x - 8} ${y - 1}Q${x} ${y + 7} ${x + 8} ${y - 1}`, "none", 3.6, C.eye);
    const open = f => `<g class="pig-blink">${xs.map(f).join("")}</g>`;
    if (kind === "happy") return xs.map(x => arc(x, true)).join("");
    if (kind === "sleep") return xs.map(x => arc(x, false)).join("");
    if (kind === "wink") return `<g class="pig-blink">${dot(90)}</g>` + arc(150, true);
    if (kind === "think") return open(x => dot(x, .6, -2)) + p(`M80 ${y - 17}L99 ${y - 17}`, "none", 2.8, C.eye) + p(`M141 ${y - 21}Q151 ${y - 26} 161 ${y - 19}`, "none", 2.8, C.eye);
    if (kind === "kind") return open(x => dot(x)) + p(`M80 ${y - 14}Q89 ${y - 18} 98 ${y - 20}`, "none", 2.8, C.eye) + p(`M142 ${y - 20}Q151 ${y - 18} 160 ${y - 14}`, "none", 2.8, C.eye);
    if (kind === "read") return open(x => dot(x, -1, 5));
    if (kind === "wow") return open(x => dot(x, 0, 0, 1.22)) + p(`M80 ${y - 20}Q89 ${y - 27} 98 ${y - 21}`, "none", 2.8, C.eye) + p(`M142 ${y - 21}Q151 ${y - 27} 160 ${y - 20}`, "none", 2.8, C.eye);
    if (kind === "sad") return open(x => dot(x, 0, 3, 1.1)) + p(`M80 ${y - 12}Q89 ${y - 15} 99 ${y - 22}`, "none", 2.8, C.eye) + p(`M141 ${y - 22}Q151 ${y - 15} 160 ${y - 12}`, "none", 2.8, C.eye) + el(104, y + 16, 3, 5, "#9fd8f2", 'opacity=".9"');
    if (kind === "shy") return open(x => dot(x, -2, 4, 0.9));
    if (kind === "shine") return open(x => dot(x, 0, 0, 1.16));
    return open(x => dot(x));
  }
  function face(eye, mouth) {
    const y = CY;
    const m = {
      smile: p(`M111 ${y + 33}Q120 ${y + 40} 129 ${y + 33}`, "none", 3, C.eye),
      open: p(`M109 ${y + 32}Q120 ${y + 30} 131 ${y + 32}Q129 ${y + 47} 120 ${y + 47}Q111 ${y + 47} 109 ${y + 32}Z`, "#8E3F59", 2.4, C.eye) + el(120, y + 43, 6, 3, "#F59AB0"),
      o: el(120, y + 37, 4.2, 4.8, "#8E3F59", `stroke="${C.eye}" stroke-width="2"`),
      soft: p(`M113 ${y + 35}Q120 ${y + 39} 127 ${y + 35}`, "none", 2.8, C.eye),
      frown: p(`M110 ${y + 40}Q120 ${y + 31} 130 ${y + 40}`, "none", 3, C.eye),
      calm: p(`M114 ${y + 35}Q117 ${y + 39} 120 ${y + 35}Q123 ${y + 39} 126 ${y + 35}`, "none", 2.4, C.eye)
    }[mouth];
    return el(72, y + 15, 12, 7.5, C.blush, 'opacity=".5"') + el(168, y + 15, 12, 7.5, C.blush, 'opacity=".5"') + eyes(eye)
      + el(120, y + 13, 22, 14.5, C.deep, edge()) + el(112.5, y + 13, 3.4, 5, "#A9506D") + el(127.5, y + 13, 3.4, 5, "#A9506D")
      + el(111, y + 4, 7, 2.6, "#fff", 'opacity=".45"') + m;
  }
  function sakura() {
    return `<g transform="translate(172 80)">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0 0C-11 -6 -10 -19 -3 -18L0 -14L3 -18C10 -19 11 -6 0 0Z" fill="${C.lav}" stroke="${C.lavd}" stroke-width="1.6" stroke-linejoin="round"/>`).join("")}<circle r="4.2" fill="${C.yel}" stroke="${C.lavd}" stroke-width="1.4"/></g>`;
  }
  /* tay: đoạn bo tròn từ vai đến móng; d = độ lệch của móng so với vai */
  function arm(i, d, cls = "") {
    const [sx, sy] = SH[i], hx = sx + d[0], hy = sy + d[1];
    const path = `M${sx} ${sy}Q${(sx + hx) / 2 + (hx < sx ? -5 : 5)} ${(sy + hy) / 2 + 4} ${hx} ${hy}`;
    return `<g class="${cls}" style="transform-origin:${sx}px ${sy}px">${p(path, "none", 23, C.line)}${p(path, "none", 18, C.body)}${el(hx, hy, 7.4, 7, C.deep)}</g>`;
  }
  const arms = (L, R, cls) => arm(0, L) + arm(1, R, cls);
  const rest = () => arms([-9, 25], [9, 25]);
  const hold = (spread, dy) => arms([120 - spread - SH[0][0], CHEST + dy - SH[0][1]], [120 + spread - SH[1][0], CHEST + dy - SH[1][1]]);
  const book = () => {
    const y = CHEST - 8;
    return p(`M120 ${y + 6}Q98 ${y - 8} 74 ${y}L76 ${y + 36}Q99 ${y + 28} 120 ${y + 42}Q141 ${y + 28} 164 ${y + 36}L166 ${y}Q142 ${y - 8} 120 ${y + 6}Z`, C.lav, 2.6, C.lavd)
      + p(`M120 ${y + 4}Q100 ${y - 8} 79 ${y - 2}L81 ${y + 29}Q101 ${y + 22} 120 ${y + 35}Q139 ${y + 22} 159 ${y + 29}L161 ${y - 2}Q140 ${y - 8} 120 ${y + 4}Z`, C.cream, 2, C.lavd) + p(`M120 ${y + 5}L120 ${y + 34}`, "none", 2, C.lavd)
      + `<text x="100" y="${y + 19}" font-size="17" text-anchor="middle" fill="${C.eye}" font-family="${JP_FONT}">あ</text>` + p(`M130 ${y + 8}L150 ${y + 6}M130 ${y + 16}L150 ${y + 14}`, "none", 2.2, C.lav);
  };
  const phones = () => {
    const y = CY - 6, band = `M${120 - HALF} ${y}C${120 - HALF} ${TOP - 20} ${120 + HALF} ${TOP - 20} ${120 + HALF} ${y}`;
    return p(band, "none", 9, C.lavd) + p(band, "none", 4, C.lav) + [120 - HALF, 120 + HALF].map(x => el(x, y + 6, 13, 21, C.lav, `stroke="${C.lavd}" stroke-width="2.8"`) + el(x, y + 6, 6, 12, C.lavl)).join("");
  };
  const note = (x, y) => p(`M${x} ${y}L${x} ${y - 20}L${x + 13} ${y - 24}L${x + 13} ${y - 5}`, "none", 2.8, C.lavd) + el(x - 4, y, 5, 4, C.lavd) + el(x + 9, y - 5, 5, 4, C.lavd);
  const pencil = (x, y) => `<g transform="translate(${x} ${y}) rotate(35)">${p("M-8 -38L8 -38L8 18L0 34L-8 18Z", C.sun, 2.4)}${p("M-8 18L8 18L0 34Z", "#F3D9B8", 2)}${p("M-3 28L3 28L0 34Z", C.eye, 0, "none")}${p("M-8 -38Q0 -48 8 -38L8 -30L-8 -30Z", C.body, 2.4)}</g>`;
  const flash = (x, y, rot, ch) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-19" y="-25" width="38" height="48" rx="6" fill="#fff" stroke="${C.lavd}" stroke-width="2.4"/><text y="8" font-size="24" text-anchor="middle" fill="${C.eye}" font-family="${JP_FONT}">${ch}</text></g>`;
  const crown = () => p(`M96 62L91 30L108 44L120 23L132 44L149 30L144 62Q120 69 96 62Z`, C.sun, 2.6, "#B98A2A") + [[91, 30], [120, 23], [149, 30]].map(([x, y]) => el(x, y, 4, 4, C.lav)).join("");
  const medal = () => { const y = CHEST + 6; return p(`M108 ${y - 14}L120 ${y + 4}L132 ${y - 14}`, "none", 6, C.lavd) + el(120, y + 11, 13, 13, C.sun, 'stroke="#B98A2A" stroke-width="2.4"') + star(120, y + 11, 8, "#fff"); };
  const confetti = () => [[26, 44, C.lav, 20], [52, 16, C.gold, -30], [192, 22, C.mint, 40], [218, 56, C.blush, -15], [22, 104, C.gold, 60], [222, 112, C.lav, 10], [96, 10, C.blush, 25], [150, 8, C.lavd, -50]]
    .map(([x, y, c, r]) => `<rect x="${x}" y="${y}" width="7" height="12" rx="2" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join("");
  const mark = (x, y, size, fill) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${fill}">?</text>`;

  /* tư thế: [tên đọc cho trình đọc màn hình, mắt, miệng, phần vẽ thêm] */
  const POSES = {
    wave: ["đang vẫy tay chào", "open", "open", () => ({arm: arms([-9, 25], [30, -40], "pig-wave"), front: p("M214 82Q224 90 224 102M224 70Q238 82 238 98", "none", 3, C.lav)})],
    study: ["đang đọc sách", "read", "smile", () => ({arm: book() + hold(46, 12)})],
    listen: ["đang đeo tai nghe", "happy", "soft", () => ({arm: rest(), front: phones() + note(26, 56) + note(204, 44)})],
    write: ["đang cầm bút", "open", "soft", () => ({arm: arms([-9, 25], [10, 4]) + pencil(208, 146) + el(200, 152, 8, 7.6, C.deep), front: p("M34 224Q50 214 66 224T98 222", "none", 3, C.lav)})],
    think: ["đang suy nghĩ", "think", "o", () => ({arm: arm(0, [-9, 25]) + arm(1, [-43, 26]), front: mark(205, 62, 46, C.lav) + mark(178, 30, 24, "#E79AB2")})],
    correct: ["vui vẻ", "happy", "open", () => ({arm: arms([-30, -22], [30, -22]), front: star(30, 60, 15, C.gold) + star(212, 52, 19, C.gold) + star(202, 96, 8, C.lav)})],
    retry: ["đang động viên bạn", "kind", "soft", () => ({arm: arms([-9, 25], [22, -26]), front: heart(210, 76, 13, C.blush) + heart(30, 60, 7, C.body)})],
    done: ["đang ăn mừng", "happy", "open", () => ({arm: arms([-26, -44], [26, -44]), front: confetti(), lift: -9})],
    review: ["đang cầm thẻ ôn", "shine", "smile", () => ({arm: flash(94, CHEST + 8, -11, "ア") + flash(146, CHEST + 8, 11, "山") + hold(55, 22)})],
    rest: ["đang ngủ", "sleep", "calm", () => ({arm: arms([8, 24], [-8, 24]), back: el(120, 214, 98, 15, C.lavl, `stroke="${C.lav}" stroke-width="2.4"`), front: `<g fill="${C.lavd}" font-weight="800"><text x="184" y="58" font-size="19">z</text><text x="200" y="40" font-size="25">z</text><text x="218" y="20" font-size="31">Z</text></g>`, tilt: -6})],
    cheer: ["đang cổ vũ", "wink", "open", () => ({arm: p("M216 124L220 54", "none", 5, C.lavd) + p("M220 54L180 64L218 82Z", C.lav, 2.4, C.lavd) + star(207, 66, 7, "#fff") + arms([-24, -18], [26, -36]), front: p("M28 78L14 70M32 62L24 48M46 56L44 40", "none", 3.4, C.gold)})],
    stand: ["đứng", "open", "smile", () => ({arm: rest()})],
    joy: ["rất vui", "happy", "open", () => ({arm: arms([-9, 25], [9, 25]), front: star(30, 64, 13, C.gold) + star(212, 58, 10, C.lav)})],
    wow: ["ngạc nhiên", "wow", "o", () => ({arm: arms([-24, -10], [24, -10]), front: mark(205, 62, 40, C.gold).replace("?", "!")})],
    sad: ["buồn", "sad", "frown", () => ({arm: rest()})],
    shy: ["xấu hổ", "shy", "soft", () => ({arm: arms([-4, -22], [4, -22]), front: el(72, 150, 12, 8, C.blush, 'opacity=".45"') + el(168, 150, 12, 8, C.blush, 'opacity=".45"')})],
    sleepy: ["buồn ngủ", "sleep", "calm", () => ({arm: rest(), front: `<text x="196" y="62" font-size="30" font-weight="800" fill="${C.lav}">z</text><text x="212" y="36" font-size="22" font-weight="800" fill="${C.lav}">z</text>`})],
    wink: ["nháy mắt", "wink", "smile", () => ({arm: arms([-9, 25], [34, -30]), front: star(214, 70, 9, C.gold)})],
    love: ["yêu thích", "shine", "smile", () => ({arm: arms([-4, -20], [4, -20]), front: heart(206, 62, 13, C.blush) + heart(36, 76, 8, C.body) + heart(214, 100, 6, C.blush)})],
    award: ["đội vương miện", "shine", "smile", () => ({arm: medal() + arms([-14, 14], [14, 14]), front: crown() + star(30, 70, 12, C.gold) + star(214, 150, 10, C.gold)})]
  };

  /* opts: size (px), head (chỉ mặt, dùng khi nhỏ hơn 48px), still (không nhún, không vẫy) */
  function svg(pose, opts = {}) {
    const [label, eye, mouth, make] = POSES[pose] || POSES.wave;
    const size = opts.size || 120, id = "pig" + (++uid);
    const defs = `<defs><radialGradient id="${id}" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="${C.light}"/><stop offset=".62" stop-color="${C.body}"/><stop offset="1" stop-color="#EDB2C4"/></radialGradient></defs>`;
    const fill = `url(#${id})`, shine = el(82, 86, 19, 11, "#fff", 'opacity=".5" transform="rotate(-32 82 86)"');
    if (opts.head) return `<svg class="pig" width="${size}" height="${size}" viewBox="28 32 184 184" aria-hidden="true">${defs}${ears()}${p(BODY, fill)}${shine}${face("open", "smile")}${sakura()}</svg>`;
    const x = make();
    const core = [91, 149].map(a => el(a, 207, 17, 11, C.deep, edge())).join("") + p("M196 178q21 2 19-11q-2-10-10-4q-4 6 5 9", "none", 3.4) + ears() + p(BODY, fill)
      + el(120, 184, 38, 17, C.light, 'opacity=".75"') + shine + face(eye, mouth) + sakura() + (x.arm || "");
    return `<svg class="pig${opts.still ? " pig-still" : ""}" data-pose="${pose}" width="${size}" height="${size}" viewBox="-4 -14 250 250" role="img" aria-label="Heo Nhugnihon ${label}">${defs}${x.back || ""}`
      + (x.lift ? el(120, 228, 52, 6, C.eye, 'opacity=".08"') : el(120, 221, 76, 8, C.eye, 'opacity=".09"'))
      + `<g class="pig-bob"><g transform="translate(0 ${x.lift || 0}) rotate(${x.tilt || 0} 120 190)">${core}${x.front || ""}</g></g></svg>`;
  }
  /* ----- Cách đặt heo dùng chung: mỗi màn hình nhiều nhất một chú ----- */
  const side = (pose, size = 64) => `<span class="ph-pig" style="width:${size}px">${svg(pose, {size, still: true})}</span>`;
  const empty = (pose, html, cls = "empty") => `<div class="${cls} with-pig">${svg(pose, {size: 104})}<div>${html}</div></div>`;
  function result(good, total, perfect) { return !total ? "rest" : !good ? "retry" : perfect ? "award" : "done"; }

  /* Hình nhỏ theo chủ đề Nhật Bản cho từng chặng của lộ trình (cùng bảng màu với heo) */
  const EMBLEMS = [
    /* cổng torii */ p("M8 14Q24 8 40 14L39 19Q24 14 9 19Z", "#E79AB2", 1.8) + p("M12 24H36", "none", 3.4, "#E79AB2") + p("M15 19V40M33 19V40", "none", 4, "#E79AB2"),
    /* hoa anh đào */ [0, 72, 144, 216, 288].map(a => `<path transform="translate(24 24) rotate(${a})" d="M0 0C-9 -5 -8 -16 -2.5 -15L0 -12L2.5 -15C8 -16 9 -5 0 0Z" fill="#F5C5D2" stroke="#A9607A" stroke-width="1.4"/>`).join("") + el(24, 24, 3.4, 3.4, "#F6D56B"),
    /* đèn lồng */ p("M24 5V11", "none", 2.4, C.lavd) + el(24, 25, 13, 14, C.lav, `stroke="${C.lavd}" stroke-width="1.8"`) + p("M17 12H31M17 38H31", "none", 3.4, C.lavd) + p("M24 38V45", "none", 2, C.gold) + p("M12 25H36", "none", 1.4, "#fff"),
    /* quạt giấy */ p("M24 40L7 18Q24 3 41 18Z", C.lavl, 1.8, C.lavd) + p("M24 40L15 12M24 40V10M24 40L33 12", "none", 1.4, C.lavd) + el(24, 40, 3, 3, C.gold),
    /* núi Phú Sĩ */ el(36, 11, 5, 5, "#F6D56B") + p("M4 40L18 15Q24 10 30 15L44 40Z", C.lav, 1.8, C.lavd) + p("M18 15Q24 10 30 15L33 21L29 19L26 23L23 19L19 22L15 21Z", "#fff", 1.4, C.lavd),
    /* sóng biển */ el(24, 24, 19, 19, "#C6E0F7", 'stroke="#2F6696" stroke-width="1.6"') + p("M8 26Q14 18 20 26T32 26T41 24M10 33Q16 27 22 33T34 33", "none", 2.2, "#2F6696")
  ];
  const emblem = i => `<svg class="emblem" viewBox="0 0 48 48" aria-hidden="true">${EMBLEMS[((i % EMBLEMS.length) + EMBLEMS.length) % EMBLEMS.length]}</svg>`;

  return {svg, side, empty, result, emblem, poses: Object.keys(POSES)};
})();
