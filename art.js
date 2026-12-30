// 운동퀘스트 illustrations — one recurring runner (headband + bun), flat fills with royal-blue outlines.
// Every limb is drawn twice: a wide ink stroke, then a narrower colour stroke, which gives the outlined-tube look.
(function (root) {
  "use strict";
  const K = { ink: "#1E2342", skin: "#f4cfb0", skinD: "#e2b38f", shirt: "#CEE085", shirtD: "#A7B862", shorts: "#4558BA",
    shoe: "#ffffff", band: "#4558BA", sky: "#E3E7F7", bone: "#ECEEF2", paper: "#F9FAFC", blush: "#ff8c6b", gold: "#CEE085" };
  let uid = 0;
  const pt = (p) => p[0].toFixed(1) + " " + p[1].toFixed(1);
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  function tube(pts, color, w) {
    const d = "M" + pts.map(pt).join(" L");
    return '<path d="' + d + '" fill="none" stroke="' + K.ink + '" stroke-width="' + (w + 6) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function leg(hip, knee, foot, back) {
    const sk = back ? K.skinD : K.skin;
    const shoeX = foot[0] + 5;
    return tube([hip, knee, foot], sk, 11) + tube([hip, lerp(hip, knee, 0.5)], K.shorts, 15) +
      '<ellipse cx="' + shoeX + '" cy="' + (foot[1] + 2) + '" rx="10" ry="6" fill="' + (back ? "#D8DCE6" : K.shoe) + '" stroke="' + K.ink + '" stroke-width="3"/>';
  }
  const arm = (sh, el, ha, back) => tube([sh, el, ha], back ? K.skinD : K.skin, 9);
  function torso(neck, hip, mid) {
    return tube(mid ? [neck, mid, hip] : [neck, hip], K.shirt, 26) + tube([lerp(hip, mid || neck, 0.02), hip], K.shorts, 26);
  }
  function head(h, mood, dir) {
    dir = dir || 1;
    const [x, y] = h, id = "rqh" + uid++;
    const e = x + 7 * dir;
    let face = "";
    if (mood === "sleep") face = '<path d="M' + (e - 4) + " " + (y + 1) + " q4 3 8 0" + '" fill="none" stroke="' + K.ink + '" stroke-width="2.5" stroke-linecap="round"/>';
    else face = '<circle cx="' + e + '" cy="' + (y + 1) + '" r="2.4" fill="' + K.ink + '"/>';
    if (mood === "open") face += '<ellipse cx="' + (x + 9 * dir) + '" cy="' + (y + 9) + '" rx="3" ry="3.6" fill="' + K.ink + '"/>';
    else if (mood === "grit") face += '<path d="M' + (x + 4 * dir) + " " + (y + 9) + " h" + 9 * dir + '" stroke="' + K.ink + '" stroke-width="2.5" stroke-linecap="round"/>';
    else if (mood !== "sleep") face += '<path d="M' + (x + 4 * dir) + " " + (y + 7) + " q" + 4 * dir + " 5 " + 9 * dir + ' 0" fill="none" stroke="' + K.ink + '" stroke-width="2.5" stroke-linecap="round"/>';
    return '<circle cx="' + (x - 13 * dir) + '" cy="' + (y - 13) + '" r="8" fill="' + K.ink + '"/>' + // bun
      '<clipPath id="' + id + '"><circle cx="' + x + '" cy="' + y + '" r="16"/></clipPath>' +
      '<circle cx="' + x + '" cy="' + y + '" r="16" fill="' + K.skin + '"/>' +
      '<g clip-path="url(#' + id + ')"><rect x="' + (x - 20) + '" y="' + (y - 20) + '" width="40" height="11" fill="' + K.ink + '"/>' +
      '<rect x="' + (x - 20) + '" y="' + (y - 10) + '" width="40" height="6" fill="' + K.band + '"/>' +
      '<rect x="' + (x - 20 + (dir < 0 ? 26 : 0)) + '" y="' + (y - 4) + '" width="14" height="14" fill="' + K.ink + '"/></g>' + // hair at the back
      '<circle cx="' + x + '" cy="' + y + '" r="16" fill="none" stroke="' + K.ink + '" stroke-width="3"/>' +
      '<circle cx="' + (x + 3 * dir) + '" cy="' + (y + 6) + '" r="3.6" fill="' + K.blush + '" opacity=".55"/>' + face;
  }
  // P: head, neck, hip, arms [shoulder, elbow, hand] x2 (back, front), legs [knee, foot] x2 (back, front)
  function figure(P, mood, dir) {
    return leg(P.hip, P.bl[0], P.bl[1], true) + arm(P.neck, P.ba[0], P.ba[1], true) + torso(P.neck, P.hip, P.mid) +
      leg(P.hip, P.fl[0], P.fl[1], false) + arm(P.neck, P.fa[0], P.fa[1], false) + head(P.head, mood, dir);
  }
  const shadow = (x, w) => '<ellipse cx="' + x + '" cy="184" rx="' + w + '" ry="6" fill="' + K.ink + '" opacity=".12"/>';
  const lines = (x, y) => [0, 12, 24].map((d, i) => '<path d="M' + (x - i * 4) + " " + (y + d) + " h-" + (22 - i * 4) + '" stroke="' + K.ink + '" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>').join("");
  const drop = (x, y, s) => '<path transform="translate(' + x + " " + y + ") scale(" + (s || 1) + ')" d="M0 -9 C5 -2 7 2 7 5 A7 7 0 0 1 -7 5 C-7 2 -5 -2 0 -9Z" fill="' + K.sky + '" stroke="' + K.ink + '" stroke-width="2.5"/>';
  const star = (x, y, r, c) => {
    const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; p.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
    return '<path d="M' + p.map(pt).join(" L") + 'Z" fill="' + (c || K.gold) + '" stroke="' + K.ink + '" stroke-width="2.5" stroke-linejoin="round"/>';
  };

  const POSES = {
    run: { head: [118, 40], neck: [108, 64], hip: [96, 112], ba: [[86, 86], [72, 72]], fa: [[128, 86], [142, 68]],
      bl: [[80, 144], [54, 156]], fl: [[124, 132], [118, 168]] },
    walk: { head: [106, 36], neck: [102, 60], hip: [100, 112], ba: [[92, 86], [84, 106]], fa: [[112, 86], [122, 104]],
      bl: [[94, 146], [80, 176]], fl: [[112, 146], [120, 176]] },
    fast: { head: [112, 38], neck: [106, 62], hip: [100, 112], ba: [[88, 84], [76, 96]], fa: [[122, 82], [130, 64]],
      bl: [[92, 146], [72, 176]], fl: [[116, 144], [128, 176]] },
    stretch: { head: [116, 46], neck: [106, 66], hip: [100, 116], ba: [[96, 38], [118, 18]], fa: [[118, 48], [136, 30]],
      bl: [[90, 148], [80, 176]], fl: [[110, 148], [120, 176]] },
    cheer: { head: [100, 36], neck: [100, 60], hip: [100, 108], ba: [[80, 42], [70, 20]], fa: [[120, 42], [130, 20]],
      bl: [[86, 134], [80, 158]], fl: [[116, 132], [124, 154]] },
    tired: { head: [146, 96], neck: [126, 84], hip: [88, 104], ba: [[124, 108], [112, 128]], fa: [[132, 108], [120, 130]],
      bl: [[96, 138], [86, 176]], fl: [[112, 138], [104, 176]] },
  };

  function sleepBag() {
    return '<rect x="34" y="132" width="140" height="40" rx="20" fill="' + K.sky + '" stroke="' + K.ink + '" stroke-width="3.5"/>' +
      '<path d="M84 134 v36 M112 134 v36 M140 134 v36" stroke="' + K.ink + '" stroke-width="2.5" opacity=".45"/>' +
      '<path d="M60 132 q-14 4 -18 16" fill="none" stroke="' + K.ink + '" stroke-width="3"/>' +
      '<rect x="22" y="146" width="34" height="22" rx="9" fill="' + K.paper + '" stroke="' + K.ink + '" stroke-width="3"/>' + // pillow
      head([46, 136], "sleep", 1) +
      '<text x="78" y="108" font-family="Space Grotesk, sans-serif" font-weight="600" font-size="22" fill="' + K.paper + '">z</text>' +
      '<text x="92" y="88" font-family="Space Grotesk, sans-serif" font-weight="600" font-size="28" fill="' + K.paper + '">z</text>' +
      '<text x="112" y="62" font-family="Space Grotesk, sans-serif" font-weight="600" font-size="34" fill="' + K.paper + '">Z</text>' +
      '<path d="M156 30 a18 18 0 1 0 14 30 a14 14 0 1 1 -14 -30z" fill="' + K.gold + '" stroke="' + K.ink + '" stroke-width="3"/>';
  }

  const SCENES = {
    run: () => shadow(100, 44) + lines(58, 74) + figure(POSES.run, "grit") + drop(150, 34, 0.8),
    walk: () => shadow(100, 36) + figure(POSES.walk, "smile"),
    fast: () => shadow(100, 40) + lines(64, 80) + figure(POSES.fast, "smile"),
    stretch: () => shadow(100, 34) + figure(POSES.stretch, "smile") + '<path d="M150 70 q10 10 0 22" fill="none" stroke="' + K.ink + '" stroke-width="3" stroke-linecap="round" opacity=".5"/>',
    cheer: () => shadow(100, 26) + figure(POSES.cheer, "open") + star(44, 40, 13) + star(160, 52, 10, K.blush) + star(150, 16, 7, K.sky) + star(52, 92, 7, K.sky),
    tired: () => shadow(104, 46) + figure(POSES.tired, "open") + drop(168, 74, 0.9) + drop(178, 96, 0.7) + drop(160, 56, 0.6),
    rest: () => shadow(100, 72) + sleepBag(),
  };

  // ---------- 틈새 운동: two frames per exercise (A = start/rest, B = effort) ----------
  const wallR = '<rect x="164" y="10" width="30" height="176" fill="#E3E6EE" stroke="' + K.ink + '" stroke-width="3"/><path d="M164 50h30M164 92h30M164 134h30M179 10v40M179 92v42" stroke="' + K.ink + '" stroke-width="2" opacity=".35"/>';
  const wallL = '<rect x="6" y="10" width="30" height="176" fill="#E3E6EE" stroke="' + K.ink + '" stroke-width="3"/><path d="M6 50h30M6 92h30M6 134h30M21 10v40M21 92v42" stroke="' + K.ink + '" stroke-width="2" opacity=".35"/>';
  const mat = '<rect x="14" y="180" width="172" height="8" rx="4" fill="' + K.sky + '" stroke="' + K.ink + '" stroke-width="2.5"/>';
  const chairSvg = (seatX, backX) => '<path d="M' + backX + ' 88 V184 M' + (seatX + 4) + ' 134 V184 M' + (seatX + 40) + ' 134 V184" stroke="' + K.ink + '" stroke-width="5" stroke-linecap="round"/>' +
    '<rect x="' + seatX + '" y="128" width="44" height="9" rx="4" fill="#E3E6EE" stroke="' + K.ink + '" stroke-width="3"/>';
  const chairL = chairSvg(62, 62);    // seat to the right of its back: sit facing right
  const chairR = chairSvg(146, 146);  // stands on the right as a support
  const STAND = { head: [100, 36], neck: [100, 60], hip: [100, 110], ba: [[96, 84], [94, 108]], fa: [[104, 84], [106, 108]], bl: [[98, 146], [94, 178]], fl: [[102, 146], [106, 178]] };
  const EX = {
    squat: [
      { p: { head: [100, 36], neck: [100, 60], hip: [100, 110], ba: [[120, 66], [140, 68]], fa: [[122, 64], [142, 62]], bl: [[98, 146], [92, 178]], fl: [[104, 146], [108, 178]] }, m: "smile" },
      { p: { head: [114, 66], neck: [104, 90], hip: [80, 132], ba: [[126, 92], [148, 90]], fa: [[128, 90], [150, 86]], bl: [[112, 140], [96, 178]], fl: [[118, 138], [106, 178]] }, m: "grit" }],
    wallpush: [
      { p: { head: [134, 44], neck: [122, 66], hip: [96, 120], ba: [[140, 70], [160, 72]], fa: [[141, 67], [160, 68]], bl: [[84, 150], [70, 178]], fl: [[86, 150], [76, 178]] }, m: "smile", bg: wallR },
      { p: { head: [142, 58], neck: [132, 78], hip: [102, 122], ba: [[140, 100], [160, 74]], fa: [[144, 98], [160, 70]], bl: [[88, 151], [70, 178]], fl: [[90, 151], [76, 178]] }, m: "grit", bg: wallR }],
    calf: [{ p: STAND, m: "smile" }, { p: STAND, m: "grit", up: 9 }],
    lunge: [
      { p: { head: [100, 36], neck: [100, 60], hip: [100, 110], ba: [[86, 86], [94, 108]], fa: [[114, 86], [106, 108]], bl: [[98, 146], [94, 178]], fl: [[102, 146], [106, 178]] }, m: "smile" },
      { p: { head: [100, 56], neck: [100, 80], hip: [100, 130], ba: [[86, 106], [94, 128]], fa: [[114, 106], [106, 128]], bl: [[84, 166], [60, 178]], fl: [[130, 136], [130, 178]] }, m: "grit" }],
    bridge: [
      { p: { head: [38, 162], neck: [60, 166], hip: [108, 168], ba: [[82, 175], [104, 177]], fa: [[84, 173], [106, 175]], bl: [[132, 138], [148, 178]], fl: [[136, 136], [152, 178]] }, m: "smile", bg: mat },
      { p: { head: [38, 162], neck: [60, 164], hip: [110, 138], ba: [[82, 175], [104, 177]], fa: [[84, 173], [106, 175]], bl: [[138, 124], [148, 178]], fl: [[142, 122], [152, 178]] }, m: "grit", bg: mat }],
    birddog: [
      { p: { head: [154, 102], neck: [136, 116], hip: [80, 120], ba: [[134, 146], [134, 176]], fa: [[138, 146], [138, 176]], bl: [[78, 170], [48, 176]], fl: [[82, 170], [52, 176]] }, m: "smile", bg: mat },
      { p: { head: [154, 102], neck: [136, 116], hip: [80, 120], ba: [[134, 146], [134, 176]], fa: [[160, 112], [184, 106]], bl: [[50, 118], [20, 116]], fl: [[82, 170], [52, 176]] }, m: "grit", bg: mat }],
    knee: [
      { p: { head: [100, 36], neck: [100, 60], hip: [100, 110], ba: [[90, 84], [96, 102]], fa: [[112, 80], [118, 62]], bl: [[98, 146], [94, 178]], fl: [[126, 112], [122, 144]] }, m: "smile" },
      { p: { head: [100, 36], neck: [100, 60], hip: [100, 110], ba: [[110, 80], [116, 62]], fa: [[92, 84], [98, 102]], bl: [[124, 114], [120, 146]], fl: [[102, 146], [106, 178]] }, m: "smile" }],
    plank: [
      { p: { head: [166, 128], neck: [146, 140], hip: [98, 150], ba: [[144, 176], [166, 176]], fa: [[148, 176], [170, 176]], bl: [[68, 162], [36, 172]], fl: [[70, 164], [40, 174]] }, m: "grit", bg: mat },
      { p: { head: [166, 126], neck: [146, 138], hip: [98, 147], ba: [[144, 176], [166, 176]], fa: [[148, 176], [170, 176]], bl: [[68, 161], [36, 172]], fl: [[70, 163], [40, 174]] }, m: "grit", bg: mat }],
    chair: [
      { p: { head: [88, 50], neck: [86, 74], hip: [84, 122], ba: [[100, 94], [114, 102]], fa: [[102, 92], [118, 98]], bl: [[118, 124], [116, 176]], fl: [[122, 122], [122, 176]] }, m: "smile", bg: chairL },
      { p: { head: [114, 38], neck: [112, 62], hip: [112, 112], ba: [[130, 70], [146, 74]], fa: [[132, 68], [148, 70]], bl: [[112, 146], [110, 178]], fl: [[116, 146], [120, 178]] }, m: "grit", bg: chairL }],
    row: [
      { p: { head: [100, 36], neck: [100, 60], hip: [100, 110], ba: [[120, 68], [140, 70]], fa: [[122, 66], [142, 66]], bl: [[98, 146], [94, 178]], fl: [[102, 146], [106, 178]] }, m: "smile" },
      { p: { head: [103, 35], neck: [101, 60], hip: [100, 110], ba: [[82, 78], [98, 90]], fa: [[80, 74], [100, 86]], bl: [[98, 146], [94, 178]], fl: [[102, 146], [106, 178]] }, m: "grit" }],
    kickback: [
      { p: { head: [104, 36], neck: [104, 60], hip: [100, 110], ba: [[120, 82], [142, 96]], fa: [[122, 80], [144, 94]], bl: [[98, 146], [96, 178]], fl: [[102, 146], [106, 178]] }, m: "smile", bg: chairR },
      { p: { head: [112, 38], neck: [108, 62], hip: [100, 110], ba: [[122, 84], [142, 96]], fa: [[124, 82], [144, 94]], bl: [[80, 138], [56, 156]], fl: [[102, 146], [106, 178]] }, m: "grit", bg: chairR }],
    deadbug: [
      { p: { head: [38, 162], neck: [60, 166], hip: [108, 168], ba: [[62, 140], [60, 114]], fa: [[68, 138], [68, 112]], bl: [[110, 134], [140, 134]], fl: [[114, 132], [144, 132]] }, m: "smile", bg: mat },
      { p: { head: [38, 162], neck: [60, 166], hip: [108, 168], ba: [[62, 140], [60, 114]], fa: [[42, 146], [18, 138]], bl: [[140, 160], [172, 156]], fl: [[114, 132], [144, 132]] }, m: "grit", bg: mat }],
    kneeplank: [
      { p: { head: [166, 128], neck: [146, 140], hip: [98, 154], ba: [[144, 176], [166, 176]], fa: [[148, 176], [170, 176]], bl: [[66, 172], [38, 150]], fl: [[70, 174], [42, 152]] }, m: "grit", bg: mat },
      { p: { head: [166, 126], neck: [146, 138], hip: [98, 151], ba: [[144, 176], [166, 176]], fa: [[148, 176], [170, 176]], bl: [[66, 172], [38, 148]], fl: [[70, 174], [42, 150]] }, m: "grit", bg: mat }],
    wallsit: [
      { p: { head: [56, 56], neck: [52, 80], hip: [56, 130], ba: [[70, 104], [90, 112]], fa: [[74, 102], [94, 108]], bl: [[100, 130], [100, 178]], fl: [[104, 128], [106, 178]] }, m: "grit", bg: wallL },
      { p: { head: [56, 56], neck: [52, 80], hip: [56, 130], ba: [[70, 104], [90, 112]], fa: [[74, 102], [94, 108]], bl: [[100, 130], [100, 178]], fl: [[104, 128], [106, 178]] }, m: "open", bg: wallL }],
  };
  // ---------- 스트레칭 poses (catcow has two frames, the rest hold still) ----------
  const ST = {
    calf: [{ p: { head: [130, 48], neck: [120, 70], hip: [98, 118], ba: [[140, 76], [160, 78]], fa: [[142, 72], [160, 72]], bl: [[76, 150], [52, 178]], fl: [[124, 146], [130, 178]] }, m: "smile", bg: wallR }],
    hamstring: [{ p: { head: [114, 96], neck: [98, 114], hip: [70, 160], mid: [80, 132], ba: [[122, 140], [148, 162]], fa: [[124, 136], [150, 158]], bl: [[98, 148], [106, 172]], fl: [[112, 166], [156, 170]] }, m: "smile", bg: mat }],
    quad: [{ p: { head: [102, 36], neck: [102, 60], hip: [100, 110], ba: [[88, 92], [74, 124]], fa: [[118, 82], [132, 96]], bl: [[96, 146], [70, 128]], fl: [[102, 146], [104, 178]] }, m: "smile" }],
    glute: [{ p: { head: [108, 58], neck: [96, 80], hip: [84, 122], ba: [[110, 100], [118, 116]], fa: [[112, 98], [124, 112]], bl: [[118, 126], [116, 176]], fl: [[114, 108], [132, 122]] }, m: "smile", bg: chairL }],
    neck: [{ p: { head: [108, 42], neck: [100, 62], hip: [100, 112], ba: [[94, 86], [92, 110]], fa: [[120, 56], [114, 32]], bl: [[98, 146], [94, 178]], fl: [[102, 146], [106, 178]] }, m: "sleep" }],
    chest: [{ p: { head: [106, 34], neck: [103, 60], hip: [100, 112], ba: [[84, 82], [76, 108]], fa: [[86, 80], [80, 106]], bl: [[98, 146], [94, 178]], fl: [[102, 146], [106, 178]] }, m: "smile" }],
    hipflexor: [{ p: { head: [102, 56], neck: [102, 80], hip: [100, 132], ba: [[88, 104], [96, 126]], fa: [[116, 104], [106, 126]], bl: [[84, 172], [50, 176]], fl: [[130, 138], [130, 176]] }, m: "smile", bg: mat }],
    catcow: [
      { p: { head: [158, 100], neck: [138, 116], hip: [80, 118], mid: [108, 130], ba: [[136, 146], [136, 176]], fa: [[140, 146], [140, 176]], bl: [[78, 170], [48, 176]], fl: [[82, 170], [52, 176]] }, m: "smile", bg: mat },
      { p: { head: [152, 140], neck: [136, 122], hip: [80, 124], mid: [108, 100], ba: [[136, 148], [136, 176]], fa: [[140, 148], [140, 176]], bl: [[78, 170], [48, 176]], fl: [[82, 170], [52, 176]] }, m: "sleep", bg: mat }],
    // 네발 → 엉덩이를 뒤꿈치 쪽으로 (손은 그대로)
    hiprock: [
      { p: { head: [158, 100], neck: [138, 116], hip: [80, 118], mid: [108, 120], ba: [[136, 146], [136, 176]], fa: [[140, 146], [140, 176]], bl: [[78, 170], [48, 176]], fl: [[82, 170], [52, 176]] }, m: "smile", bg: mat },
      { p: { head: [150, 138], neck: [130, 140], hip: [56, 150], mid: [92, 146], ba: [[136, 160], [140, 176]], fa: [[140, 160], [144, 176]], bl: [[80, 172], [44, 176]], fl: [[84, 172], [48, 176]] }, m: "sleep", bg: mat }],
    // 네발 → 엉덩이를 옆 바닥으로 (옆으로 앉듯)
    hipdrop: [
      { p: { head: [158, 100], neck: [138, 116], hip: [80, 118], mid: [108, 120], ba: [[136, 146], [136, 176]], fa: [[140, 146], [140, 176]], bl: [[78, 170], [48, 176]], fl: [[82, 170], [52, 176]] }, m: "smile", bg: mat },
      { p: { head: [150, 112], neck: [134, 126], hip: [74, 164], mid: [102, 146], ba: [[136, 152], [138, 176]], fa: [[140, 152], [142, 176]], bl: [[100, 174], [62, 176]], fl: [[104, 174], [66, 176]] }, m: "grit", bg: mat }],
    child: [{ p: { head: [136, 162], neck: [118, 158], hip: [70, 152], mid: [96, 142], ba: [[146, 172], [174, 174]], fa: [[148, 170], [176, 172]], bl: [[98, 172], [62, 174]], fl: [[100, 174], [64, 176]] }, m: "sleep", bg: mat }],
    kneehug: [{ p: { head: [38, 162], neck: [60, 166], hip: [108, 168], ba: [[76, 150], [94, 138]], fa: [[78, 146], [96, 134]], bl: [[140, 170], [172, 172]], fl: [[90, 138], [114, 128]] }, m: "sleep", bg: mat }],
    deskbend: [{ p: { head: [132, 108], neck: [112, 100], hip: [66, 110], ba: [[128, 98], [144, 92]], fa: [[130, 95], [146, 89]], bl: [[66, 146], [64, 178]], fl: [[70, 146], [72, 178]] }, m: "sleep", bg: chairR }],
    seattwist: [{ p: { head: [88, 50], neck: [86, 74], hip: [84, 122], ba: [[104, 98], [116, 114]], fa: [[70, 96], [64, 114]], bl: [[118, 124], [116, 176]], fl: [[122, 122], [122, 176]] }, m: "smile", dir: -1, bg: chairL }],
    hipstand: [{ p: { head: [106, 36], neck: [105, 60], hip: [102, 112], ba: [[90, 84], [98, 106]], fa: [[120, 84], [110, 106]], bl: [[84, 146], [60, 174]], fl: [[122, 144], [128, 178]] }, m: "smile" }],
    twist: [{ p: { head: [38, 162], neck: [60, 166], hip: [108, 168], ba: [[82, 175], [104, 177]], fa: [[70, 142], [78, 118]], bl: [[134, 148], [150, 174]], fl: [[130, 152], [146, 176]] }, m: "sleep", bg: mat }],
    chintuck: [{ p: { head: [92, 52], neck: [86, 78], hip: [84, 122], ba: [[104, 100], [116, 116]], fa: [[106, 94], [102, 70]], bl: [[118, 126], [116, 176]], fl: [[122, 124], [122, 176]] }, m: "smile", bg: chairL },
      { p: { head: [82, 50], neck: [84, 76], hip: [84, 122], ba: [[104, 100], [116, 116]], fa: [[106, 94], [96, 66]], bl: [[118, 126], [116, 176]], fl: [[122, 124], [122, 176]] }, m: "smile", bg: chairL }],
    neckback: [{ p: { head: [88, 50], neck: [86, 76], hip: [84, 122], ba: [[100, 100], [96, 82]], fa: [[104, 98], [100, 80]], bl: [[118, 126], [116, 176]], fl: [[122, 124], [122, 176]] }, m: "smile", bg: chairL },
      { p: { head: [74, 54], neck: [84, 76], hip: [84, 122], ba: [[100, 100], [96, 82]], fa: [[104, 98], [100, 80]], bl: [[118, 126], [116, 176]], fl: [[122, 124], [122, 176]] }, m: "sleep", bg: chairL }],
    shoulderx: [{ p: { head: [102, 36], neck: [100, 60], hip: [100, 110], ba: [[116, 90], [124, 70]], fa: [[124, 66], [148, 64]], bl: [[98, 146], [94, 178]], fl: [[102, 146], [106, 178]] }, m: "smile" }],
    triceps: [{ p: { head: [104, 38], neck: [100, 62], hip: [100, 112], ba: [[84, 40], [102, 24]], fa: [[108, 24], [92, 50]], bl: [[98, 146], [94, 178]], fl: [[102, 146], [106, 178]] }, m: "smile" }],
    scapula: [{ p: { head: [104, 36], neck: [104, 60], hip: [100, 110], ba: [[84, 82], [90, 58]], fa: [[86, 80], [94, 56]], bl: [[98, 146], [94, 178]], fl: [[102, 146], [106, 178]] }, m: "grit" },
      { p: { head: [104, 36], neck: [102, 60], hip: [100, 110], ba: [[110, 84], [116, 62]], fa: [[112, 82], [120, 60]], bl: [[98, 146], [94, 178]], fl: [[102, 146], [106, 178]] }, m: "smile" }],
    upperback: [{ p: { head: [118, 56], neck: [108, 70], mid: [94, 88], hip: [100, 114], ba: [[130, 78], [152, 78]], fa: [[132, 76], [154, 76]], bl: [[98, 148], [94, 178]], fl: [[102, 148], [106, 178]] }, m: "sleep" }],
    sidebend: [{ p: { head: [126, 46], neck: [114, 66], mid: [104, 90], hip: [100, 112], ba: [[84, 94], [92, 110]], fa: [[120, 36], [142, 30]], bl: [[92, 146], [84, 178]], fl: [[108, 146], [116, 178]] }, m: "smile" }],
    cobra: [{ p: { head: [142, 102], neck: [126, 122], mid: [104, 150], hip: [80, 168], ba: [[128, 150], [130, 174]], fa: [[132, 150], [134, 174]], bl: [[54, 172], [26, 174]], fl: [[56, 174], [28, 176]] }, m: "smile", bg: mat }],
    sphinx: [{ p: { head: [144, 124], neck: [126, 140], mid: [104, 158], hip: [80, 170], ba: [[126, 172], [152, 174]], fa: [[130, 172], [156, 174]], bl: [[54, 174], [26, 176]], fl: [[56, 175], [28, 177]] }, m: "smile", bg: mat }],
    forwardfold: [{ p: { head: [120, 146], neck: [116, 122], mid: [104, 104], hip: [88, 100], ba: [[114, 150], [110, 172]], fa: [[118, 148], [114, 170]], bl: [[90, 140], [90, 178]], fl: [[94, 140], [98, 178]] }, m: "sleep" }],
    butterfly: [{ p: { head: [98, 96], neck: [90, 120], hip: [80, 166], ba: [[98, 142], [100, 168]], fa: [[102, 140], [104, 166]], bl: [[114, 146], [96, 172]], fl: [[120, 150], [100, 174]] }, m: "smile", bg: mat }],
    figure4: [{ p: { head: [38, 162], neck: [60, 166], hip: [104, 168], ba: [[84, 150], [120, 136]], fa: [[88, 148], [124, 134]], bl: [[128, 126], [148, 172]], fl: [[142, 150], [126, 128]] }, m: "sleep", bg: mat }],
  };
  // ---------- 헬스장 기구: machine props + two frames per move (A = start, B = effort) ----------
  const PADC = K.gold;
  const box = (x, y, w, h, fill, rx) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx == null ? 4 : rx) + '" fill="' + fill + '" stroke="' + K.ink + '" stroke-width="3"/>';
  const bar = (pts, w) => '<path d="M' + pts.map(pt).join(" L") + '" fill="none" stroke="' + K.ink + '" stroke-width="' + (w || 5) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const plate = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + K.ink + '"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.62).toFixed(1) + '" fill="#4558BA"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.2).toFixed(1) + '" fill="' + K.sky + '"/>';
  const tower = (x) => box(x, 14, 28, 170, "#E3E6EE", 3) + bar([[x + 14, 24], [x + 14, 112]], 3) + [0, 1, 2, 3, 4].map((i) => box(x + 5, 120 + i * 11, 18, 8, K.sky, 2)).join("");
  function seat(x, y, w, back) {
    const c = x + w / 2;
    return bar([[c, y + 8], [c, 182]], 6) + bar([[c - 24, 183], [c + 24, 183]], 6) + (back ? box(back[0], back[1], 11, back[2] - back[1], PADC, 5) : "") + box(x, y, w, 10, PADC, 5);
  }
  const SEATED = seat(52, 130, 50, [44, 64, 132]);
  const SIT = { head: [80, 52], neck: [78, 76], hip: [76, 124], bl: [[112, 128], [114, 176]], fl: [[116, 126], [118, 176]] };
  const sit = (arms, legs) => ({ ...SIT, ...arms, ...(legs || {}) });
  const UP = { head: [104, 38], neck: [102, 62], hip: [98, 112], bl: [[96, 146], [92, 178]], fl: [[102, 146], [106, 178]] };
  const rack = bar([[30, 30], [30, 184]], 6) + bar([[170, 30], [170, 184]], 6) + bar([[30, 60], [44, 60]], 5) + bar([[170, 60], [156, 60]], 5);
  const GX = {
    legpress: [
      { p: { head: [43, 68], neck: [54, 90], hip: [76, 132], ba: [[70, 108], [84, 130]], fa: [[72, 106], [88, 128]], bl: [[104, 92], [126, 118]], fl: [[108, 90], [130, 116]] }, m: "smile",
        bg: bar([[24, 184], [192, 184]], 6) + bar([[72, 150], [72, 182]], 6) + bar([[110, 172], [192, 150]], 5) + tube([[34, 84], [58, 140]], PADC, 12) + tube([[60, 144], [94, 148]], PADC, 12), fg: box(142, 88, 12, 62, K.sky) },
      { p: { head: [43, 68], neck: [54, 90], hip: [76, 132], ba: [[70, 108], [84, 130]], fa: [[72, 106], [88, 128]], bl: [[112, 122], [150, 110]], fl: [[116, 120], [154, 108]] }, m: "grit",
        bg: bar([[24, 184], [192, 184]], 6) + bar([[72, 150], [72, 182]], 6) + bar([[110, 172], [192, 150]], 5) + tube([[34, 84], [58, 140]], PADC, 12) + tube([[60, 144], [94, 148]], PADC, 12), fg: box(166, 80, 12, 62, K.sky) }],
    legext: [
      { p: sit({ ba: [[86, 102], [92, 128]], fa: [[90, 100], [98, 126]] }), m: "smile", bg: tower(8) + SEATED + bar([[118, 134], [128, 160]], 5), fg: box(122, 152, 14, 20, PADC, 6) },
      { p: sit({ ba: [[86, 102], [92, 128]], fa: [[90, 100], [98, 126]] }, { bl: [[112, 128], [154, 116]], fl: [[116, 126], [158, 114]] }), m: "grit", bg: tower(8) + SEATED + bar([[118, 134], [148, 110]], 5), fg: box(140, 96, 20, 12, PADC, 6) }],
    legcurl: [
      { p: sit({ ba: [[86, 102], [92, 128]], fa: [[90, 100], [98, 126]] }, { bl: [[112, 128], [154, 120]], fl: [[116, 126], [158, 118]] }), m: "smile", bg: tower(8) + SEATED + bar([[118, 134], [146, 134]], 5), fg: box(96, 100, 30, 12, PADC, 6) + box(140, 128, 20, 12, PADC, 6) },
      { p: sit({ ba: [[86, 102], [92, 128]], fa: [[90, 100], [98, 126]] }, { bl: [[112, 128], [100, 170]], fl: [[116, 126], [104, 168]] }), m: "grit", bg: tower(8) + SEATED + bar([[118, 134], [96, 156]], 5), fg: box(96, 100, 30, 12, PADC, 6) + box(86, 148, 12, 20, PADC, 6) }],
    abduction: [
      { p: { head: [100, 50], neck: [100, 74], hip: [100, 124], ba: [[84, 100], [70, 124]], fa: [[116, 100], [130, 124]], bl: [[90, 136], [88, 178]], fl: [[110, 136], [112, 178]] }, m: "smile",
        bg: box(72, 58, 56, 76, PADC, 10) + seat(56, 130, 88), fg: box(68, 124, 12, 22, PADC, 5) + box(120, 124, 12, 22, PADC, 5) },
      { p: { head: [100, 50], neck: [100, 74], hip: [100, 124], ba: [[84, 100], [70, 124]], fa: [[116, 100], [130, 124]], bl: [[66, 134], [70, 178]], fl: [[134, 134], [130, 178]] }, m: "grit",
        bg: box(72, 58, 56, 76, PADC, 10) + seat(56, 130, 88), fg: box(44, 122, 12, 22, PADC, 5) + box(144, 122, 12, 22, PADC, 5) }],
    latpull: [
      { p: { head: [92, 52], neck: [90, 76], hip: [92, 124], ba: [[102, 50], [108, 22]], fa: [[104, 48], [112, 20]], bl: [[126, 124], [126, 176]], fl: [[130, 122], [130, 176]] }, m: "smile",
        bg: tower(162) + bar([[176, 6], [112, 6]], 5) + seat(68, 130, 48) + bar([[162, 105], [140, 105]], 4), fg: box(108, 100, 34, 10, PADC, 5) + bar([[112, 18], [112, 6]], 3) + bar([[80, 18], [142, 18]], 7) },
      { p: { head: [92, 52], neck: [90, 76], hip: [92, 124], ba: [[78, 100], [104, 82]], fa: [[82, 98], [108, 80]], bl: [[126, 124], [126, 176]], fl: [[130, 122], [130, 176]] }, m: "grit",
        bg: tower(162) + bar([[176, 6], [112, 6]], 5) + seat(68, 130, 48) + bar([[162, 105], [140, 105]], 4) + bar([[112, 80], [112, 6]], 3), fg: box(108, 100, 34, 10, PADC, 5) + bar([[80, 80], [142, 80]], 7) }],
    seatedrow: [
      { p: { head: [76, 68], neck: [72, 92], hip: [68, 140], ba: [[98, 104], [126, 110]], fa: [[100, 102], [130, 108]], bl: [[104, 120], [136, 146]], fl: [[108, 118], [140, 144]] }, m: "smile",
        bg: tower(170) + seat(44, 146, 48) + bar([[154, 122], [162, 168]], 8) + bar([[162, 168], [162, 184]], 6), fg: bar([[136, 109], [172, 109]], 3) + box(128, 100, 8, 18, PADC, 3) },
      { p: { head: [76, 68], neck: [72, 92], hip: [68, 140], ba: [[48, 110], [88, 118]], fa: [[52, 108], [92, 116]], bl: [[104, 120], [136, 146]], fl: [[108, 118], [140, 144]] }, m: "grit",
        bg: tower(170) + seat(44, 146, 48) + bar([[154, 122], [162, 168]], 8) + bar([[162, 168], [162, 184]], 6), fg: bar([[98, 117], [172, 109]], 3) + box(90, 108, 8, 18, PADC, 3) }],
    chestpress: [
      { p: sit({ ba: [[60, 96], [96, 84]], fa: [[64, 94], [100, 82]] }), m: "smile", bg: tower(8) + bar([[104, 80], [112, 36], [36, 28]], 5) + SEATED, fg: box(97, 72, 9, 22, PADC, 4) },
      { p: sit({ ba: [[106, 80], [134, 78]], fa: [[108, 78], [138, 76]] }), m: "grit", bg: tower(8) + bar([[140, 74], [130, 32], [36, 28]], 5) + SEATED, fg: box(135, 66, 9, 22, PADC, 4) }],
    shoulderpress: [
      { p: sit({ ba: [[92, 98], [96, 62]], fa: [[96, 96], [100, 60]] }), m: "smile", bg: tower(8) + SEATED, fg: box(88, 52, 22, 8, PADC, 3) },
      { p: sit({ ba: [[88, 48], [92, 16]], fa: [[92, 46], [96, 14]] }), m: "grit", bg: tower(8) + SEATED, fg: box(84, 6, 22, 8, PADC, 3) }],
    pushdown: [
      { p: { ...UP, ba: [[104, 92], [126, 74]], fa: [[108, 90], [130, 72]] }, m: "smile", bg: tower(166) + bar([[180, 14], [146, 14]], 5), fg: bar([[132, 72], [146, 16]], 3) + bar([[122, 72], [140, 72]], 6) },
      { p: { ...UP, ba: [[104, 92], [118, 118]], fa: [[108, 90], [122, 116]] }, m: "grit", bg: tower(166) + bar([[180, 14], [146, 14]], 5), fg: bar([[124, 116], [146, 16]], 3) + bar([[112, 118], [132, 114]], 6) }],
    bbsquat: [
      { p: { head: [100, 36], neck: [100, 60], hip: [100, 110], ba: [[86, 74], [98, 58]], fa: [[88, 72], [102, 56]], bl: [[98, 146], [92, 178]], fl: [[104, 146], [108, 178]] }, m: "smile", bg: rack + plate(100, 58, 24) },
      { p: { head: [114, 66], neck: [104, 90], hip: [80, 132], ba: [[92, 104], [104, 88]], fa: [[94, 102], [108, 86]], bl: [[112, 140], [96, 178]], fl: [[118, 138], [106, 178]] }, m: "grit", bg: rack + plate(104, 88, 24) }],
    rdl: [
      { p: { head: [102, 38], neck: [100, 62], hip: [100, 112], ba: [[100, 88], [104, 118]], fa: [[102, 88], [106, 118]], bl: [[98, 146], [94, 178]], fl: [[102, 146], [106, 178]] }, m: "smile", fg: plate(105, 124, 22) },
      { p: { head: [148, 76], neck: [128, 86], hip: [78, 110], ba: [[128, 112], [128, 140]], fa: [[130, 112], [130, 140]], bl: [[86, 144], [90, 178]], fl: [[90, 144], [96, 178]] }, m: "grit", fg: plate(130, 148, 22) }],
    bench: [
      { p: { head: [38, 116], neck: [60, 122], hip: [118, 124], ba: [[78, 110], [72, 92]], fa: [[82, 108], [76, 90]], bl: [[146, 126], [152, 180]], fl: [[150, 124], [158, 180]] }, m: "smile",
        bg: bar([[52, 144], [52, 182]], 6) + bar([[128, 144], [128, 182]], 6) + box(36, 134, 104, 10, PADC, 5), fg: plate(74, 86, 18) },
      { p: { head: [38, 116], neck: [60, 122], hip: [118, 124], ba: [[62, 96], [62, 64]], fa: [[64, 94], [66, 62]], bl: [[146, 126], [152, 180]], fl: [[150, 124], [158, 180]] }, m: "grit",
        bg: bar([[52, 144], [52, 182]], 6) + bar([[128, 144], [128, 182]], 6) + box(36, 134, 104, 10, PADC, 5), fg: plate(64, 58, 18) }],
    reardelt: [
      { p: sit({ ba: [[112, 82], [140, 80]], fa: [[116, 80], [144, 78]] }), m: "smile", bg: tower(170) + seat(52, 130, 50) + bar([[107, 104], [170, 104]], 4) + bar([[176, 14], [104, 14], [104, 30]], 5) + box(96, 84, 11, 42, PADC, 5), fg: bar([[104, 30], [142, 72]], 3) + box(138, 70, 8, 20, PADC, 3) },
      { p: sit({ ba: [[62, 82], [40, 84]], fa: [[66, 80], [44, 82]] }), m: "grit", bg: tower(170) + seat(52, 130, 50) + bar([[107, 104], [170, 104]], 4) + bar([[176, 14], [104, 14], [104, 30]], 5) + box(96, 84, 11, 42, PADC, 5), fg: bar([[104, 30], [42, 74]], 3) + box(36, 74, 8, 20, PADC, 3) }],
    crunch: [
      { p: sit({ ba: [[94, 92], [86, 74]], fa: [[98, 90], [90, 72]] }), m: "smile", bg: tower(150) + SEATED + bar([[150, 40], [96, 40], [88, 66]], 4), fg: box(82, 64, 12, 10, PADC, 4) },
      { p: sit({ head: [108, 82], neck: [98, 96], mid: [86, 110], ba: [[110, 112], [104, 98]], fa: [[114, 110], [108, 96]] }), m: "grit", bg: tower(150) + SEATED + bar([[150, 40], [112, 52], [104, 92]], 4), fg: box(98, 90, 12, 10, PADC, 4) }],
    assist: [
      { p: { head: [100, 62], neck: [100, 86], hip: [100, 134], ba: [[103, 58], [105, 30]], fa: [[106, 58], [108, 30]], bl: [[102, 164], [74, 168]], fl: [[106, 164], [78, 168]] }, m: "smile",
        bg: tower(166) + bar([[176, 14], [60, 14]], 5) + bar([[104, 14], [104, 28]], 4) + box(94, 26, 22, 7, PADC, 3) + bar([[118, 173], [166, 160]], 5), fg: box(66, 168, 52, 10, PADC, 5) },
      { p: { head: [98, 22], neck: [98, 46], hip: [100, 94], ba: [[118, 52], [104, 30]], fa: [[122, 50], [108, 30]], bl: [[102, 124], [74, 128]], fl: [[106, 124], [78, 128]] }, m: "grit",
        bg: tower(166) + bar([[176, 14], [60, 14]], 5) + bar([[104, 14], [104, 28]], 4) + box(94, 26, 22, 7, PADC, 3) + bar([[118, 133], [166, 150]], 5), fg: box(66, 128, 52, 10, PADC, 5) }],
  };
  // Machines that have a painted picture (img/gym/<id>-0.webp start pose, -1 end pose). Others still use the drawn figure.
  const GYM_IMG = new Set(["legpress", "legext", "legcurl", "abduction", "latpull", "seatedrow", "chestpress", "shoulderpress", "reardelt", "assist", "crunch", "pushdown", "bbsquat", "rdl", "bench"]);
  function gym(id, frame, opts) {
    if (GYM_IMG.has(id)) return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="gimg"><image href="img/gym/' + id + "-" + (frame ? 1 : 0) + '.webp" width="200" height="200"/></svg>';
    const f = (GX[id] || GX.legpress)[frame ? 1 : 0];
    return poseSvg(f, opts || {}, f.fg);
  }

  function poseSvg(f, opts, extra) {
    const fig = figure(f.p, f.m, f.dir);
    const body = (f.bg || "") + (f.bg === mat ? "" : shadow(f.p.hip[0], 34)) +
      (f.up ? '<g transform="translate(0 -' + f.up + ')">' + fig + "</g>" : fig) + (extra || "");
    const disc = opts.disc ? '<circle cx="100" cy="100" r="96" fill="' + opts.disc + '"/>' : "";
    return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + disc +
      (opts.flip ? '<g transform="translate(200 0) scale(-1 1)">' + body + "</g>" : body) + "</svg>";
  }
  ST.headknee = ST.hamstring; ST.neckw = ST.neckback; ST.chinroll = ST.neckback; // drawn fallback; the painted picture is used instead
  // Moves with a painted picture: img/yoga/<id>-0 (start) and -1 (end). A still hold (child) always shows its end pose.
  const ST_IMG = { hiprock: 2, hipdrop: 2, catcow: 2, child: 1, headknee: 2, scapula: 2, neckw: 2, chinroll: 2,
    // Plain holds: one painted picture of the held pose (file <id>-1.webp).
    calf: 1, hamstring: 1, quad: 1, glute: 1, neck: 1, chest: 1, hipflexor: 1, kneehug: 1, deskbend: 1, seattwist: 1, hipstand: 1, twist: 1, chintuck: 1, neckback: 1, shoulderx: 1, triceps: 1, upperback: 1, sidebend: 1, cobra: 1, sphinx: 1, forwardfold: 1, butterfly: 1, figure4: 1 };
  function pic(dir, id, f, opts) {
    const img = '<image href="img/' + dir + "/" + id + "-" + f + '.webp" width="200" height="200"/>';
    return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="gimg">' +
      (opts && opts.flip ? '<g transform="translate(200 0) scale(-1 1)">' + img + "</g>" : img) + "</svg>";
  }
  // Treadmill course pictures: img/tm/<course id>-1.webp
  const tm = (id) => pic("tm", id, 1);
  function st(id, frame, opts) {
    if (ST_IMG[id]) return pic("yoga", id, ST_IMG[id] === 1 ? 1 : frame ? 1 : 0, opts);
    const fr = ST[id] || ST.calf;
    return poseSvg(fr[frame && fr.length > 1 ? 1 : 0], opts || {});
  }
  function ex(id, frame, opts) {
    opts = opts || {};
    const f = (EX[id] || EX.squat)[frame ? 1 : 0];
    const fig = figure(f.p, f.m);
    const body = (f.bg || "") + (f.bg === mat ? "" : shadow(f.p.hip[0], 34)) +
      (f.up ? '<g transform="translate(0 -' + f.up + ')">' + fig + "</g>" : fig) +
      (frame && !f.bg && id !== "knee" ? drop(150, 30, 0.7) : "");
    const disc = opts.disc ? '<circle cx="100" cy="100" r="96" fill="' + opts.disc + '"/>' : "";
    return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + disc + body + "</svg>";
  }
  // opts.disc: draw a filled circle behind (for dark backgrounds). opts.flip: face left.
  // Walk/run scenes with a painted picture: img/run/<name>-1.webp
  const RUN_IMG = new Set(["run", "walk", "fast", "stretch", "tired", "cheer"]);
  function svg(name, opts) {
    opts = opts || {};
    if (RUN_IMG.has(name) && !opts.drawn) return pic("run", name, 1);
    const body = (SCENES[name] || SCENES.walk)();
    const disc = opts.disc ? '<circle cx="100" cy="100" r="96" fill="' + opts.disc + '"/>' : "";
    const g = opts.flip ? '<g transform="translate(200 0) scale(-1 1)">' + body + "</g>" : body;
    return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + disc + g + "</svg>";
  }
  const API = { svg, ex, st, gym, tm, SCENES: Object.keys(SCENES), EXERCISES: Object.keys(EX), STRETCHES: Object.keys(ST), GYM: Object.keys(GX) };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.RQART = API;
})(this);
