/* Nhân vật Sakura-machi đã duyệt (2026-12-17): SVG theo phong cách linh vật Mochi, có biểu cảm.
   JP.worldSprites.svg(id, expr) -> chuỗi SVG; .img(id, expr) -> Image đã cache; .EXPR = danh sách biểu cảm. */
JP.worldSprites = (() => {
  const L = "#8a5560", INK = "#302A43", st = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const EXPR = {normal: "Bình thường", happy: "Vui", wow: "Ngạc nhiên", sleepy: "Buồn ngủ", shy: "Xấu hổ", sad: "Buồn", think: "Suy nghĩ", wink: "Nháy mắt"};
  const MOCHI = {normal: "stand", happy: "joy", wow: "wow", sleepy: "sleepy", shy: "shy", sad: "sad", think: "think", wink: "wink", love: "love", cheer: "cheer", read: "study", wave: "wave", correct: "correct", rest: "rest"};
  const dot = (x, y, k = 1, dx = 0, dy = 0) => `<ellipse cx="${x}" cy="${y + dy}" rx="${6.4 * k}" ry="${8.2 * k}" fill="${INK}"/><ellipse cx="${x + 2.2 + dx}" cy="${y - 3.2 + dy}" rx="2.4" ry="2.8" fill="#fff"/><ellipse cx="${x - 2.4}" cy="${y + 3.4 + dy}" rx="1.3" ry="1.3" fill="#fff"/>`;
  const arc = (x, y, up) => `<path d="${up ? `M${x - 9} ${y + 3}Q${x} ${y - 9} ${x + 9} ${y + 3}` : `M${x - 8} ${y - 1}Q${x} ${y + 7} ${x + 8} ${y - 1}`}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`;
  const brow = (d, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>`;
  /* mắt, mày, miệng, hiệu ứng theo biểu cảm; y = cao độ mắt, my = cao độ miệng, bc = màu mày, big = miệng to */
  function face(ex, y, my, bc, big, glasses) {
    const X = [96, 144]; let eyes = "", brows = "", mouth = "", fx = "";
    const smile = `<path d="M108 ${my}Q120 ${my + 12} 132 ${my}" fill="${big ? "#fff" : "none"}" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
    const open = `<path d="M106 ${my - 2}Q120 ${my - 5} 134 ${my - 2}Q130 ${my + 20} 120 ${my + 20}Q110 ${my + 20} 106 ${my - 2}Z" fill="#B3424A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="120" cy="${my + 15}" rx="6" ry="3.4" fill="#F59AB0"/>`;
    if (ex === "happy") { eyes = X.map(x => arc(x, y, true)).join(""); mouth = open; fx = `<path d="M200 70l4-10 4 10 10 4-10 4-4 10-4-10-10-4z" fill="#FFD34D" stroke="#C99A22" stroke-width="2"/>`; }
    else if (ex === "wow") { eyes = X.map(x => dot(x, y, 1.22)).join(""); brows = brow(`M82 ${y - 20}Q92 ${y - 27} 102 ${y - 21}`, bc) + brow(`M138 ${y - 21}Q148 ${y - 27} 158 ${y - 20}`, bc); mouth = `<ellipse cx="120" cy="${my + 5}" rx="6" ry="8" fill="#B3424A" stroke="${INK}" stroke-width="3"/>`; fx = `<text x="206" y="64" font-size="40" font-weight="800" fill="#FFB300" text-anchor="middle">!</text>`; }
    else if (ex === "sleepy") { eyes = X.map(x => arc(x, y, false)).join(""); mouth = `<path d="M113 ${my + 2}Q116 ${my + 7} 120 ${my + 2}Q124 ${my + 7} 127 ${my + 2}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`; fx = `<text x="196" y="62" font-size="30" font-weight="800" fill="#9B89DC">z</text><text x="214" y="36" font-size="22" font-weight="800" fill="#9B89DC">z</text>`; }
    else if (ex === "shy") { eyes = X.map(x => dot(x, y, .9, -2, 4)).join(""); mouth = `<path d="M112 ${my + 2}Q120 ${my + 8} 128 ${my + 2}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`; fx = [78, 162].map(x => `<ellipse cx="${x}" cy="${my - 3}" rx="16" ry="10" fill="#EE5F8A" opacity=".5"/>`).join("") + `<path d="M186 78q4 10 0 14q-4-4 0-14z" fill="#9fd8f2" stroke="#5fb3de" stroke-width="1.6"/>`; }
    else if (ex === "sad") { eyes = X.map(x => dot(x, y, 1.1, 0, 3)).join(""); brows = brow(`M80 ${y - 10}Q90 ${y - 14} 102 ${y - 22}`, bc) + brow(`M138 ${y - 22}Q150 ${y - 14} 160 ${y - 10}`, bc); mouth = `<path d="M110 ${my + 8}Q120 ${my - 3} 130 ${my + 8}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`; fx = `<path d="M88 ${y + 14}q-5 12 0 16q6-4 0-16z" fill="#9fd8f2" stroke="#5fb3de" stroke-width="1.6"/>`; }
    else if (ex === "think") { eyes = X.map(x => dot(x, y, 1, 2, -2)).join(""); brows = brow(`M82 ${y - 17}L102 ${y - 17}`, bc) + brow(`M138 ${y - 22}Q148 ${y - 28} 158 ${y - 20}`, bc); mouth = `<ellipse cx="124" cy="${my + 4}" rx="4" ry="4.6" fill="#B3424A" stroke="${INK}" stroke-width="2.4"/>`; fx = `<text x="204" y="62" font-size="38" font-weight="800" fill="#9B89DC" text-anchor="middle">?</text>`; }
    else if (ex === "wink") { eyes = dot(X[0], y) + arc(X[1], y, true); mouth = open; fx = `<path d="M204 80l3-8 3 8 8 3-8 3-3 8-3-8-8-3z" fill="#FFD34D" stroke="#C99A22" stroke-width="1.6"/>`; }
    else { eyes = X.map(x => dot(x, y)).join(""); mouth = smile; }
    return {back: "", front: eyes + brows + mouth + fx};
  }
  const sh = `<ellipse cx="120" cy="246" rx="74" ry="9" fill="${INK}" opacity=".12"/>`;
  const wrap = (inner, defs) => `<svg viewBox="0 0 240 260" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${sh}${inner}</svg>`;
  const sk = (a, b) => `<radialGradient id="sk" cx="38%" cy="30%" r="85%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const cheeks = (y, c) => [80, 160].map(x => `<ellipse cx="${x}" cy="${y}" rx="13" ry="8" fill="${c}" opacity=".55"/>`).join("");
  function mio(ex) {
    const f = face(ex, 118, 140, "#3b2a35", false);
    return wrap(`<path d="M140 168h50a10 10 0 0 1 10 10v44a10 10 0 0 1-10 10h-44z" fill="#D93A3A" ${st}/><path d="M150 186h40" stroke="#FFD34D" stroke-width="4"/>
<ellipse cx="96" cy="238" rx="17" ry="10" fill="#E5483F" ${st}/><ellipse cx="144" cy="238" rx="17" ry="10" fill="#E5483F" ${st}/>
<path d="M80 176Q120 164 160 176L170 232Q120 244 70 232Z" fill="#FFD34D" ${st}/><path d="M120 170V236" stroke="${L}" stroke-width="2.4"/><circle cx="112" cy="196" r="3.4" fill="#E5483F"/><circle cx="112" cy="214" r="3.4" fill="#E5483F"/>
<ellipse cx="72" cy="202" rx="12" ry="16" fill="#FFD34D" ${st}/><ellipse cx="168" cy="202" rx="12" ry="16" fill="#FFD34D" ${st}/><circle cx="70" cy="220" r="8" fill="url(#sk)" ${st}/><circle cx="170" cy="220" r="8" fill="url(#sk)" ${st}/>
<ellipse cx="48" cy="104" rx="20" ry="40" fill="#3b2a35" ${st} transform="rotate(14 48 104)"/><ellipse cx="192" cy="104" rx="20" ry="40" fill="#3b2a35" ${st} transform="rotate(-14 192 104)"/>
<ellipse cx="120" cy="112" rx="66" ry="60" fill="url(#sk)" ${st}/>
<path d="M54 108Q50 40 120 40Q190 40 186 108Q176 74 150 70Q130 90 100 70Q66 76 54 108Z" fill="#3b2a35" ${st}/><path d="M92 58Q110 50 130 54" stroke="#6b5260" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
<g fill="#E5483F" ${st}><path d="M44 66l-18-8 4 20zM44 66l14-14 2 20z"/><circle cx="44" cy="66" r="6"/><path d="M196 66l18-8-4 20zM196 66l-14-14-2 20z"/><circle cx="196" cy="66" r="6"/></g>
${cheeks(137, "#EE7F9F")}${f.front}`, sk("#FFE9D9", "#FFCFB5"));
  }
  function hanae(ex) {
    const f = face(ex === "sleepy" ? "sleepy" : ex, 120, 142, "#b8b0c4", false);
    const eyesOnly = ex === "normal" || ex === "wink"; /* bà đeo kính: mắt cười hiền khi bình thường */
    let front = f.front;
    if (ex === "normal") front = front.replace(/<ellipse cx="(96|144)"[^>]*\/>(<ellipse[^>]*\/>){2}/g, "");
    return wrap(`<path d="M170 120l22 124" stroke="#8a5a38" stroke-width="7" stroke-linecap="round"/><circle cx="170" cy="120" r="8" fill="#b9854f" ${st}/>
<ellipse cx="96" cy="238" rx="16" ry="9" fill="#6b4a58" ${st}/><ellipse cx="144" cy="238" rx="16" ry="9" fill="#6b4a58" ${st}/>
<path d="M76 172Q120 160 164 172L174 236Q120 250 66 236Z" fill="#BCA6E6" ${st}/><path d="M120 166L96 236M120 166L144 236" stroke="#8f78c8" stroke-width="2.4" fill="none"/>
<path d="M82 194Q120 204 158 194L158 216Q120 226 82 216Z" fill="#F2A9C2" ${st}/><circle cx="120" cy="206" r="7" fill="#FFD34D" ${st}/>
<path d="M66 190Q48 200 54 232Q70 238 82 224Z" fill="#CDB9F0" ${st}/><path d="M174 190Q192 200 186 232Q170 238 158 224Z" fill="#CDB9F0" ${st}/><circle cx="64" cy="236" r="8" fill="url(#sk)" ${st}/>
<circle cx="120" cy="40" r="23" fill="#F4F1F8" ${st}/><path d="M104 36Q120 26 136 36" stroke="#cfc8da" stroke-width="3" fill="none"/>
<ellipse cx="120" cy="112" rx="64" ry="58" fill="url(#sk)" ${st}/>
<path d="M56 106Q52 48 120 50Q188 48 184 106Q178 80 150 74Q128 92 96 74Q64 82 56 106Z" fill="#F4F1F8" ${st}/><path d="M80 70Q100 60 122 64" stroke="#d7d0e2" stroke-width="3.2" fill="none" stroke-linecap="round"/>
<g transform="translate(150 28)"><g fill="#FF8FB0" stroke="${L}" stroke-width="2.2">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-9" rx="6" ry="8" transform="rotate(${a})"/>`).join("")}</g><circle r="4" fill="#FFD34D"/></g>
<g fill="none" stroke="#7a5a50" stroke-width="3"><circle cx="96" cy="120" r="16" fill="#fff" fill-opacity=".25"/><circle cx="144" cy="120" r="16" fill="#fff" fill-opacity=".25"/><path d="M112 118Q120 112 128 118"/></g>
${ex === "normal" ? arc(96, 120, true).replace('stroke-width="3.6"', 'stroke-width="3"') + arc(144, 120, true).replace('stroke-width="3.6"', 'stroke-width="3"') + `<path d="M104 142Q120 158 136 142" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` : ""}
${cheeks(140, "#F29A9A")}${ex === "normal" ? "" : front}`, sk("#FBE6D2", "#F6CDB2"));
  }
  function kenta(ex) {
    const f = face(ex, 122, 142, "#2f2630", true);
    const mouth = ex === "normal" ? `<path d="M98 140Q120 168 142 140Z" fill="#B3424A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M106 142h28v6h-28z" fill="#fff"/>` : "";
    const base = ex === "normal" ? f.front.replace(/<path d="M108 \d+Q120 \d+ 132 \d+"[^>]*\/>$/, "") : f.front;
    const hands = ex === "wow" || ex === "happy" || ex === "wink";
    return wrap(`<path d="M70 196L${hands ? "40 150" : "58 222"}" stroke="#6CBF84" stroke-width="22" stroke-linecap="round"/><circle cx="${hands ? 38 : 56}" cy="${hands ? 142 : 236}" r="11" fill="url(#sk)" ${st}/>
<ellipse cx="100" cy="240" rx="18" ry="10" fill="#4a5a8c" ${st}/><ellipse cx="144" cy="240" rx="18" ry="10" fill="#4a5a8c" ${st}/>
<path d="M78 176Q120 164 162 176L172 232Q120 244 68 232Z" fill="#6CBF84" ${st}/>${[0, 1, 2, 3].map(i => `<path d="M70 ${188 + i * 12}Q120 ${180 + i * 12} 170 ${188 + i * 12}" stroke="#fff" stroke-width="5" fill="none" opacity=".85"/>`).join("")}
<path d="M92 190h56v46q-28 8-56 0z" fill="#FFF3DE" ${st}/><path d="M104 190v-10M136 190v-10" stroke="${L}" stroke-width="3"/><rect x="108" y="206" width="24" height="14" rx="4" fill="#fff" stroke="${L}" stroke-width="2.2"/>
<path d="M170 196L${hands ? "194 168" : "184 222"}" stroke="#6CBF84" stroke-width="22" stroke-linecap="round"/><circle cx="${hands ? 198 : 184}" cy="${hands ? 160 : 236}" r="11" fill="url(#sk)" ${st}/>
<ellipse cx="120" cy="112" rx="64" ry="58" fill="url(#sk)" ${st}/>
<path d="M58 98Q60 52 120 50Q180 52 182 98Q170 76 150 72Q128 86 96 72Q70 76 58 98Z" fill="#2f2630" ${st}/>
<path d="M54 92Q54 36 120 34Q186 36 186 92Q120 74 54 92Z" fill="#E5483F" ${st}/><path d="M142 86Q196 80 214 96Q196 104 150 98Z" fill="#C93A33" ${st}/><circle cx="120" cy="36" r="6" fill="#fff" ${st}/>
${ex === "normal" ? `<path d="M82 104q10-8 20-2M138 102q10-6 20 2" stroke="#2f2630" stroke-width="3.4" fill="none" stroke-linecap="round"/>` : ""}${cheeks(142, "#F0877F")}${base}${mouth}`, sk("#FFE2C6", "#F4C29E"));
  }
  const HAT = `<g><path d="M40 74Q92 56 120 10Q148 56 200 74Q120 98 40 74Z" fill="#F6E3A6" stroke="#B98E3E" stroke-width="3.2" stroke-linejoin="round"/><path d="M66 70Q106 58 120 22M174 70Q134 58 120 22M92 80Q112 62 120 38M148 80Q128 62 120 38M56 74Q120 92 184 74" fill="none" stroke="#C9A24E" stroke-width="2" stroke-linecap="round"/><path d="M102 40L110 26" stroke="#fff" stroke-width="3.6" stroke-linecap="round" opacity=".75"/></g>`;
  const BAG = `<g><path d="M190 158Q140 200 62 206" fill="none" stroke="#7a4a2a" stroke-width="5" stroke-linecap="round"/><path d="M150 172h52a8 8 0 0 1 8 8v36a8 8 0 0 1-8 8h-52a8 8 0 0 1-8-8v-36a8 8 0 0 1 8-8z" fill="#C98A52" stroke="#7a4a2a" stroke-width="3"/><path d="M144 182h64" stroke="#7a4a2a" stroke-width="3"/><circle cx="176" cy="198" r="9" fill="#fff" stroke="#D94A3A" stroke-width="2.4"/><path d="M170 194h12M176 194v10" stroke="#D94A3A" stroke-width="2.4"/></g>`;
  function mochi(ex) {
    let s = JP.mascot.svg(MOCHI[ex] || "stand", {size: 240, still: true});
    const i = s.lastIndexOf("</g></g></svg>"); s = s.slice(0, i) + BAG + HAT + s.slice(i);
    return s.replace(/<svg /, '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ width="\d+" height="\d+"/, "").replace(/<style[\s\S]*?<\/style>/g, "");
  }
  const svg = (id, ex = "normal") => (id === "mochi" ? mochi(ex) : id === "mio" ? mio(ex) : id === "hanae" ? hanae(ex) : kenta(ex));
  const cache = {};
  /* Image đã cache; box là khung chứa thân (mochi: viewBox -4 -14 250 250, npc: 0 0 240 260) */
  function img(id, ex = "normal") {
    const k = id + ":" + ex; if (cache[k]) return cache[k];
    const im = new Image(); im.onload = () => { im.ok = true; }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg(id, ex)); return (cache[k] = im);
  }
  return {svg, img, EXPR, MOCHI};
})();
