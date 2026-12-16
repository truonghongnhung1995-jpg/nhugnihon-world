/* Âm thanh Hiragana Forest: nhạc nền, tiếng rừng, hiệu ứng được tổng hợp bằng Web Audio (không tải tệp).
   Giọng đọc tiếng Nhật: tệp thu âm nếu app có, nếu không thì giọng máy của thiết bị. Đang đọc thì nhạc tự nhỏ lại. */
JP.forestAudio = (() => {
  const S = JP.S;
  const DEF = {music: 0.45, sfx: 0.7, voice: 1};
  const vol = () => Object.assign({}, DEF, S.settings.forestVol || {});
  const setVol = (k, v) => { S.setSetting("forestVol", Object.assign(vol(), {[k]: v})); apply(); };
  let ctx = null, buses = null, timer = null, step = 0, next = 0, duck = 1, speakId = 0;
  const st = {ducked: false, lastSpoken: "", events: 0};

  function apply() { if (!buses) return; const v = vol(), t = ctx.currentTime; buses.music.gain.setTargetAtTime(v.music * 0.5 * duck, t, 0.08); buses.sfx.gain.setTargetAtTime(v.sfx * 0.6 * (duck < 1 && mood !== "forest" ? 0.35 : 1), t, 0.02); }
  /* Gọi sau một thao tác của người chơi (trình duyệt chỉ cho phát âm khi đó) */
  function unlock() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    if (!ctx) { try { ctx = new AC(); } catch (e) { return false; } buses = {music: ctx.createGain(), sfx: ctx.createGain()}; buses.music.connect(ctx.destination); buses.sfx.connect(ctx.destination); apply(); }
    if (ctx.state === "suspended") ctx.resume();
    if (!timer) { next = ctx.currentTime + 0.1; timer = setInterval(schedule, 120); }
    return true;
  }
  function tone(bus, freq, at, dur, o = {}) {
    const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = o.type || "sine"; osc.frequency.setValueAtTime(freq, at);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, at + dur);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(o.gain || 0.2, at + (o.attack || 0.012)); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(g); g.connect(bus); osc.start(at); osc.stop(at + dur + 0.05);
  }
  /* Nhạc rừng: giai điệu ngũ cung nhẹ trên nền hợp âm, thỉnh thoảng có tiếng chim */
  const N = {D3: 146.8, G3: 196, A3: 220, B3: 246.9, D4: 293.7, E4: 329.6, Fs4: 370, A4: 440, B4: 493.9, D5: 587.3, E5: 659.3, Fs5: 740};
  const CHORDS = [[N.D3, N.A3, N.D4], [N.G3, N.B3, N.D4], [N.A3, N.E4, N.A4], [N.G3, N.D4, N.B4]];
  const TUNE = [N.D5, 0, N.A4, N.B4, N.D5, 0, N.E5, 0, N.D5, N.B4, N.A4, 0, N.Fs4, 0, N.A4, 0, N.B4, 0, N.D5, N.E5, N.Fs5, 0, N.E5, N.D5, N.B4, 0, N.A4, 0, N.E4, N.Fs4, N.A4, 0];
  /* Chủ đề biển đảo: giọng Đô trưởng, nhịp nảy kiểu đàn gỗ nhiệt đới, bè trầm bước và tiếng lắc hạt;
     sóng vỗ từng đợt, thỉnh thoảng hải âu gọi. Khác hẳn điệu ngũ cung êm của rừng. */
  const C5 = 523.3, D5 = 587.3, E5 = 659.3, F5 = 698.5, G5 = 784, A5 = 880, G4 = 392, A4c = 440;
  const SEA = [E5, 0, G5, E5, 0, C5, D5, 0, E5, 0, 0, G4, C5, 0, D5, 0, F5, 0, A5, F5, 0, D5, E5, 0, D5, 0, G4, 0, B(), 0, D5, 0, E5, 0, G5, E5, 0, C5, D5, 0, E5, 0, G5, A5, G5, 0, E5, 0, F5, E5, 0, D5, 0, A4c, D5, 0, C5, 0, E5, G4, C5, 0, 0, 0];
  function B() { return 493.9; }
  const BASS = [[130.8, 196], [130.8, 196], [174.6, 261.6], [196, 293.7], [130.8, 196], [130.8, 196], [174.6, 261.6], [196, 130.8]];
  const marimba = (f, at, gain) => { tone(buses.music, f, at, 0.34, {gain, attack: 0.006}); tone(buses.music, f * 4, at, 0.07, {gain: gain * 0.28, attack: 0.003}); };
  function seaBeat(i, at) {
    const bar = Math.floor(i / 8) % BASS.length, b = i % 8;
    if (b === 0 || b === 3 || b === 6) tone(buses.music, BASS[bar][b === 3 ? 1 : 0], at, 0.3, {type: "triangle", gain: 0.13, attack: 0.01});
    if (b === 2 || b === 6) [C5 / 2, E5 / 2, G5 / 2].forEach(f => tone(buses.music, f * (bar % 4 === 2 ? 1.335 : bar % 4 === 3 ? 1.5 : 1), at, 0.16, {type: "triangle", gain: 0.035}));
    if (b % 2 === 1) tone(buses.music, 5200 + (b % 4) * 300, at, 0.035, {type: "square", gain: 0.008});
    if (SEA[i]) marimba(SEA[i], at + (b % 2 ? 0.025 : 0), 0.1);
    if (i === 40) [0, 0.3, 0.52].forEach((d, k) => tone(buses.music, 1650 - k * 90, at + d, 0.2, {to: 1050, type: "triangle", gain: 0.032}));
    if (i % 32 === 0) tone(buses.music, 82, at, 2.2, {to: 110, type: "sine", gain: 0.035, attack: 1});
  }
  /* Chủ đề đền núi: tiếng dây gảy trên thang âm ngũ cung Nhật (Rê, Mi giáng, Sol, La, Si giáng), trống trầm thưa,
     chuông gió thỉnh thoảng. Tổng hợp tại máy, không dùng bản thu của ai. */
  const J = [293.7, 311.1, 392, 440, 466.2, 587.3, 622.3, 784, 880];
  const KOTO = [3, 0, 4, 3, 2, 0, 0, 0, 5, 4, 3, 0, 2, 1, 0, 0, 3, 0, 5, 7, 6, 5, 3, 0, 4, 3, 2, 0, 0, 0, 0, 0, 7, 0, 5, 4, 5, 0, 3, 0, 2, 3, 4, 3, 2, 1, 0, 0];
  const pluck = (f, at, gain) => { tone(buses.music, f, at, 0.9, {type: "triangle", gain, attack: 0.004}); tone(buses.music, f * 2.005, at, 0.35, {gain: gain * 0.35, attack: 0.003}); tone(buses.music, f * 3.01, at, 0.12, {type: "square", gain: gain * 0.07, attack: 0.002}); };
  function mountainBeat(i, at) {
    const n = KOTO[i]; if (n) pluck(J[n], at, 0.1);
    if (i % 8 === 0) pluck(J[[0, 2, 0, 3, 0, 2][Math.floor(i / 8)]] / 2, at, 0.09);
    if (i % 16 === 0) tone(buses.music, 73.4, at, 0.5, {to: 55, gain: 0.16, attack: 0.008});
    if (i % 16 === 14) tone(buses.music, 110, at, 0.16, {to: 80, gain: 0.07});
    if (i === 6 || i === 30) [0, 0.09, 0.21].forEach((d, k) => tone(buses.music, 2350 + k * 310, at + d, 1.1, {gain: 0.018, attack: 0.004}));
    if (i % 24 === 0) tone(buses.music, 146.8, at, 3.4, {type: "sine", gain: 0.04, attack: 1.2});
  }
  let mood = "forest";
  const theme = name => { mood = name === "sea" || name === "mountain" ? name : "forest"; };
  function schedule() {
    if (!ctx || ctx.state !== "running") return;
    while (next < ctx.currentTime + 0.4) {
      if (mood === "sea") { seaBeat(step % SEA.length, next); step++; next += 0.21; continue; }
      if (mood === "mountain") { mountainBeat(step % KOTO.length, next); step++; next += 0.29; continue; }
      const i = step % TUNE.length;
      if (i % 8 === 0) CHORDS[Math.floor(i / 8)].forEach(f => tone(buses.music, f, next, 2.5, {type: "triangle", gain: 0.07, attack: 0.5}));
      if (TUNE[i]) tone(buses.music, TUNE[i], next, 0.55, {gain: 0.11});
      if (step % 23 === 11) { const f = 1800 + (step % 5) * 260; [0, 0.11, 0.2].forEach((d, k) => tone(buses.music, f + k * 150, next + d, 0.08, {to: f * 1.35, gain: 0.05})); }
      step++; next += 0.3;
    }
  }
  const SFX = {
    jump: t => tone(buses.sfx, 330, t, 0.16, {type: "triangle", to: 620, gain: 0.18}),
    land: t => tone(buses.sfx, 140, t, 0.09, {to: 70, gain: 0.22}),
    bounce: t => { tone(buses.sfx, 220, t, 0.3, {type: "triangle", to: 880, gain: 0.22}); },
    coin: t => { tone(buses.sfx, 988, t, 0.09, {type: "square", gain: 0.07}); tone(buses.sfx, 1319, t + 0.07, 0.18, {type: "square", gain: 0.07}); },
    stone: t => [523, 659, 784, 1047].forEach((f, i) => tone(buses.sfx, f, t + i * 0.09, 0.5, {gain: 0.16})),
    wrong: t => { tone(buses.sfx, 330, t, 0.18, {gain: 0.12}); tone(buses.sfx, 294, t + 0.15, 0.25, {gain: 0.12}); },
    chest: t => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(buses.sfx, f, t + i * 0.07, 0.4, {type: "triangle", gain: 0.13})),
    lantern: t => [659, 988].forEach((f, i) => tone(buses.sfx, f, t + i * 0.1, 0.5, {gain: 0.13})),
    bridge: t => { [262, 330, 392, 523, 659].forEach((f, i) => tone(buses.sfx, f, t + i * 0.12, 0.9, {gain: 0.13, attack: 0.05})); tone(buses.sfx, 600, t, 1.1, {to: 2400, gain: 0.05}); },
    step: t => mood === "mountain" ? (tone(buses.sfx, 420 + (st.events % 3) * 60, t, 0.035, {to: 190, type: "square", gain: 0.025}), tone(buses.sfx, 120, t, 0.06, {to: 70, gain: 0.07})) : tone(buses.sfx, 170 + (st.events % 3) * 22, t, 0.05, {to: 90, type: "triangle", gain: 0.06}),
    grab: t => [240, 320].forEach((f, i) => tone(buses.sfx, f, t + i * 0.06, 0.09, {to: f * 0.6, type: "triangle", gain: 0.12})),
    bamboo: t => [900, 700, 1100].forEach((f, i) => tone(buses.sfx, f, t + i * 0.05, 0.06, {to: f * 0.7, type: "square", gain: 0.03})),
    windlift: t => { tone(buses.sfx, 220, t, 0.9, {to: 880, gain: 0.05, attack: 0.35}); tone(buses.sfx, 330, t + 0.1, 0.8, {to: 1200, gain: 0.03, attack: 0.3}); },
    chime: t => [1046, 1568, 2093].forEach((f, i) => tone(buses.sfx, f, t + i * 0.12, 1.1, {gain: 0.08, attack: 0.004})),
    tablet: t => { [294, 441, 587, 884].forEach((f, i) => tone(buses.sfx, f, t + i * 0.08, 1.2, {gain: 0.12, attack: 0.006})); tone(buses.sfx, 147, t, 1.4, {gain: 0.1}); },
    gate: t => { tone(buses.sfx, 98, t, 2.2, {to: 92, gain: 0.22, attack: 0.008}); tone(buses.sfx, 147, t, 1.8, {gain: 0.12}); [587, 784, 880, 1175, 1568].forEach((f, i) => tone(buses.sfx, f, t + 0.35 + i * 0.13, 1, {type: "triangle", gain: 0.1})); },
    crystal: t => [1319, 1760, 2093].forEach((f, i) => tone(buses.sfx, f, t + i * 0.06, 0.28, {gain: 0.1})),
    item: t => [784, 988, 1175, 1568].forEach((f, i) => tone(buses.sfx, f, t + i * 0.08, 0.45, {type: "triangle", gain: 0.12})),
    secret: t => [440, 554, 659, 880, 1109].forEach((f, i) => tone(buses.sfx, f, t + i * 0.13, 0.7, {gain: 0.1, attack: 0.04})),
    switch: t => { tone(buses.sfx, 180, t, 0.12, {to: 90, type: "square", gain: 0.12}); [392, 523, 784].forEach((f, i) => tone(buses.sfx, f, t + 0.14 + i * 0.1, 0.5, {gain: 0.11})); },
    flutter: t => [1568, 2093].forEach((f, i) => tone(buses.sfx, f, t + i * 0.07, 0.16, {gain: 0.06})),
    talk: t => [520, 660, 590].forEach((f, i) => tone(buses.sfx, f, t + i * 0.07, 0.07, {type: "triangle", gain: 0.09})),
    quest: t => [659, 784, 988, 1319].forEach((f, i) => tone(buses.sfx, f, t + i * 0.1, 0.5, {gain: 0.13})),
    open: t => { tone(buses.sfx, 110, t, 0.3, {to: 220, type: "sawtooth", gain: 0.07}); },
    raft: t => tone(buses.sfx, 95, t, 0.18, {to: 75, type: "triangle", gain: 0.09}),
    tide: t => { tone(buses.sfx, 180, t, 1.1, {to: 520, gain: 0.07, attack: 0.3}); tone(buses.sfx, 90, t, 1.2, {to: 150, type: "triangle", gain: 0.08}); },
    ruins: t => [196, 247, 294, 392].forEach((f, i) => tone(buses.sfx, f, t + i * 0.11, 0.7, {type: "triangle", gain: 0.13})),
    door: t => tone(buses.sfx, 70, t, 0.9, {to: 45, type: "sawtooth", gain: 0.09}),
    lighthouse: t => { [262, 392, 523, 659, 784, 1047].forEach((f, i) => tone(buses.sfx, f, t + i * 0.14, 1.2, {gain: 0.13, attack: 0.08})); tone(buses.sfx, 400, t, 1.6, {to: 3000, gain: 0.04}); },
    splash: t => tone(buses.sfx, 500, t, 0.35, {to: 90, type: "sawtooth", gain: 0.09}),
    win: t => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(buses.sfx, f, t + i * 0.13, 0.5, {type: "triangle", gain: 0.16}))
  };
  /* Tiếng nước và tiếng mưa: tiếng ồn lọc, lớn nhỏ theo chỗ đứng */
  let amb = null;
  function ambience(water, rain) {
    if (!ctx || ctx.state !== "running") return;
    if (!amb) {
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < d.length; i++) { last = (last + 0.08 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3; }
      amb = [["lowpass", 900], ["highpass", 2600]].map(([type, f]) => { const src = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = buf; src.loop = true; flt.type = type; flt.frequency.value = f; g.gain.value = 0; src.connect(flt); flt.connect(g); g.connect(buses.music); src.start(); return g; });
    }
    amb[0].gain.setTargetAtTime(Math.max(0, Math.min(1, water)) * 0.3, ctx.currentTime, 0.4); amb[1].gain.setTargetAtTime(rain ? 0.12 : 0, ctx.currentTime, 0.6);
  }
  const sfx = name => { st.events++; if (ctx && ctx.state === "running" && SFX[name]) SFX[name](ctx.currentTime); };
  function setDuck(on) { st.ducked = on; duck = on ? 0.18 : 1; apply(); }
  /* Đọc tiếng Nhật, nhạc nền nhỏ lại cho tới khi đọc xong. report(true) khi âm thật sự bắt đầu phát,
     report(false) khi không phát được; mỗi lần gọi báo đúng một lần */
  function say(text, report, rate = 0.85) {
    let told = false; const tell = ok => { if (!told) { told = true; if (report) report(ok); } };
    st.lastSpoken = text; const v = vol().voice; if (!v) { tell(false); return false; }
    const mine = ++speakId, done = () => { if (mine === speakId) setDuck(false); };
    const rec = JP.speech.recorded(text);
    if (rec) { setDuck(true); const a = new Audio(rec.file); a.volume = v; a.onended = done; a.onerror = () => { tell(false); done(); }; a.onplaying = () => tell(true); a.play().catch(() => { tell(false); done(); }); setTimeout(() => { tell(false); done(); }, 4000); return true; }
    if (!("speechSynthesis" in window) || !JP.speech.status().ok) { tell(false); return false; }
    const list = JP.speech.voices(), picked = list.find(x => x.voiceURI === S.settings.voice) || list.slice().sort((a, b) => JP.speech.score(b) - JP.speech.score(a))[0];
    const utter = new SpeechSynthesisUtterance(text); utter.lang = "ja-JP"; if (picked) utter.voice = picked; utter.volume = v; utter.rate = rate; utter.onstart = () => tell(true); utter.onend = () => { tell(true); done(); }; utter.onerror = () => { if (mine === speakId) tell(false); done(); };
    setDuck(true); speechSynthesis.cancel(); speechSynthesis.speak(utter); setTimeout(() => { if (mine === speakId) tell(false); }, 3500); setTimeout(done, 6000); return true;
  }
  /* Ghi rõ đang nghe bản thu người bản ngữ hay giọng máy */
  const source = text => JP.speech.recorded(text) ? "bản thu người đọc" : JP.speech.status().ok ? "giọng máy" : "";
  const voiceOk = () => vol().voice > 0 && JP.speech.status().ok;
  const pause = () => { if (ctx && ctx.state === "running") ctx.suspend(); if ("speechSynthesis" in window) speechSynthesis.cancel(); };
  function stop() { clearInterval(timer); timer = null; amb = null; if ("speechSynthesis" in window) speechSynthesis.cancel(); if (ctx) { ctx.close().catch(() => {}); ctx = null; buses = null; } duck = 1; st.ducked = false; }
  return {unlock, sfx, say, ambience, theme, source, voiceOk, vol, setVol, pause, stop, state: st, running: () => !!ctx};
})();
