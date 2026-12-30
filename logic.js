// 경가튼튼 (formerly 운동퀘스트, 헬스퀘스트, 런퀘스트) — pure game logic (no DOM). Loaded by index.html and by test.js under node.
(function (root) {
  "use strict";
  const KEY = "runquest-v1";
  const GOAL_MIN = 20; // daily active-minute goal (WHO 150 min/week ÷ 7)

  // segment = [type, seconds]; types: warm, walk, fast, run, cool
  const M = (m) => Math.round(m * 60);
  const seg = (t, m) => [t, M(m)];
  const W = (m) => seg("warm", m), C = (m) => seg("cool", m), K = (m) => seg("walk", m),
    F = (m) => seg("fast", m), R = (m) => seg("run", m);
  // n reps of `on`, separated by `rest`, no rest after the last one
  const reps = (n, on, rest) => { const o = []; for (let i = 0; i < n; i++) { o.push(on); if (i < n - 1) o.push(rest); } return o; };
  const wrap = (core) => [W(5), ...core, C(5)];

  const WORLDS = [
    { n: 1, name: "걷기 습관", emoji: "🌱", stages: [
      ["가볍게 걷기", wrap([K(5)])],
      ["조금 더 걷기", wrap([K(10)])],
      ["빠르게 섞어 걷기", wrap(reps(4, F(2), K(2)))],
      ["빠른 걸음 3번", wrap(reps(3, F(3), K(2)))],
    ]},
    { n: 2, name: "1분 달리기", emoji: "🔥", stages: [
      ["1분 뛰기 5번", wrap(reps(5, R(1), K(2)))],
      ["1분 뛰기 6번", wrap(reps(6, R(1), K(2)))],
      ["1분 30초 뛰기 5번", wrap(reps(5, R(1.5), K(2)))],
      ["2분 뛰기 5번", wrap(reps(5, R(2), K(2)))],
    ]},
    { n: 3, name: "3~6분 달리기", emoji: "⚡", stages: [
      ["3분 뛰기 4번", wrap(reps(4, R(3), K(2)))],
      ["4분 뛰기 3번", wrap(reps(3, R(4), K(2)))],
      ["5분 뛰기 3번", wrap(reps(3, R(5), K(3)))],
      ["6분 뛰기 3번", wrap(reps(3, R(6), K(3)))],
    ]},
    { n: 4, name: "8~12분 달리기", emoji: "🌊", stages: [
      ["8분 뛰기 2번", wrap(reps(2, R(8), K(3)))],
      ["10분 뛰기 2번", wrap(reps(2, R(10), K(3)))],
      ["15분 뛰고 5분 더", wrap([R(15), K(3), R(5)])],
      ["12분 뛰기 2번", wrap(reps(2, R(12), K(3)))],
    ]},
    { n: 5, name: "15~22분 달리기", emoji: "🏔️", stages: [
      ["15분 쉬지 않고", wrap([R(15)])],
      ["18분 쉬지 않고", wrap([R(18)])],
      ["20분 쉬지 않고", wrap([R(20)])],
      ["22분 쉬지 않고", wrap([R(22)])],
    ]},
    { n: 6, name: "30분 달리기", emoji: "👑", stages: [
      ["25분 쉬지 않고", wrap([R(25)])],
      ["27분 쉬지 않고", wrap([R(27)])],
      ["28분 쉬지 않고", wrap([R(28)])],
      ["30분 쉬지 않고", wrap([R(30)])],
    ]},
  ];

  const STAGES = [];
  WORLDS.forEach((w) => w.stages.forEach(([title, segs], i) => {
    const boss = i === 3;
    STAGES.push({ idx: STAGES.length, world: w.n, worldName: w.name, emoji: w.emoji, boss,
      id: boss ? w.n + "-보스" : w.n + "-" + (i + 1), short: boss ? "보스" : w.n + "-" + (i + 1), title, segs });
  }));
  const totalSec = (s) => s.segs.reduce((a, x) => a + x[1], 0);
  const runSec = (s) => s.segs.filter((x) => x[0] === "run").reduce((a, x) => a + x[1], 0);
  const runCount = (s) => s.segs.filter((x) => x[0] === "run").length;
  const xpFor = (s) => Math.round(totalSec(s) / 60) * 10 + (s.boss ? 200 : 0);
  // (WORLDS / STAGES are the old 24-stage map: kept only to move old progress onto the ladder and to show old records.)

  // ---------- 달리기 8단계 사다리 (lighter than the old map: no day lock, 3-minute warm-up / cool-down) ----------
  const LADDER = [
    ["1분 뛰기 5번", reps(5, R(1), K(2))],
    ["2분 뛰기 5번", reps(5, R(2), K(2))],
    ["3분 뛰기 4번", reps(4, R(3), K(2))],
    ["5분 뛰기 3번", reps(3, R(5), K(2))],
    ["8분 뛰기 2번", reps(2, R(8), K(3))],
    ["10분 뛰기 2번", reps(2, R(10), K(3))],
    ["15분 이어 달리기", [R(15)]],
    ["20분 이어 달리기", [R(20)]],
  ].map(([title, core], i) => ({ idx: i, lv: i + 1, id: (i + 1) + "단계", title, segs: [W(3), ...core, C(3)] }));
  const WALKS = [10, 20, 30];
  const longestRun = (segs) => Math.max(0, ...segs.filter((x) => x[0] === "run").map((x) => x[1]));
  // ---------- 러닝머신 코스 ----------
  // segment = [type, seconds, speed slot, incline %]. The km/h of each slot is the user's own (state.tm), so one course fits everyone.
  const TM_SPEED = { walk: 5.0, fast: 6.0, run: 8.0, sprint: 10.5 };
  const TM_SLOTS = [["walk", "걷기"], ["fast", "빠르게 걷기"], ["run", "뛰기"], ["sprint", "전력 달리기"]];
  const TM_MIN = 2, TM_MAX = 16;
  const tmSpeed = (state, slot) => { const v = state && state.tm && state.tm[slot]; return typeof v === "number" ? v : TM_SPEED[slot]; };
  function setTmSpeed(state, slot, v) {
    state.tm = { ...TM_SPEED, ...(state.tm || {}) };
    state.tm[slot] = Math.round(Math.min(TM_MAX, Math.max(TM_MIN, v)) * 10) / 10;
    return state.tm[slot];
  }
  const T = (type, m, slot, inc) => [type, M(m), slot, inc];
  const tmWarm = (m) => T("warm", m, "walk", 1), tmCool = (m) => T("cool", m, "walk", 0);
  const TREADMILL = [
    { id: "brisk", name: "빠르게 걷기", level: "처음", desc: "숨은 차지만 말은 할 수 있게. 러닝머신 첫날 추천.",
      segs: [tmWarm(3), T("fast", 24, "fast", 1), tmCool(3)] },
    { id: "hill", name: "경사 걷기", level: "처음", desc: "뛰지 않고 경사만 올려요. 무릎 부담은 적고 엉덩이·허벅지 뒤가 일해요.",
      segs: [tmWarm(3), T("walk", 2, "walk", 5), T("fast", 17, "walk", 10), tmCool(3)] },
    { id: "pyramid", name: "경사 피라미드", level: "보통", desc: "2분마다 경사가 올라갔다 내려와요. 가장 힘든 구간이 가운데라 끝까지 하기 쉬워요.",
      segs: [tmWarm(3), ...[2, 4, 6, 8, 10, 8, 6, 4, 2].map((inc) => T(inc >= 6 ? "fast" : "walk", 2, "walk", inc)), tmCool(3)] },
    { id: "interval", name: "걷기·뛰기 인터벌", level: "보통", desc: "1분 뛰고 2분 걷기를 6번. 달리기를 시작하는 가장 쉬운 방법이에요.",
      segs: [tmWarm(3), ...reps(6, T("run", 1, "run", 1), T("walk", 2, "walk", 1)), tmCool(3)] },
    { id: "steady", name: "편하게 오래 뛰기", level: "도전", desc: "대화가 겨우 되는 속도로 19분. 경사 1이 바깥에서 뛰는 느낌과 비슷해요.",
      segs: [tmWarm(3), T("run", 19, "run", 1), tmCool(3)] },
    { id: "hiit", name: "30초 전력 인터벌", level: "도전", desc: "30초 빠르게, 1분 30초 걷기를 8번. 짧고 강해요. 일주일에 1~2번만.",
      segs: [tmWarm(5), ...reps(8, T("run", 0.5, "sprint", 1), T("walk", 1.5, "walk", 1)), tmCool(4)] },
  ];
  const TM_MAP = Object.fromEntries(TREADMILL.map((c) => [c.id, c]));
  const TM_XP_PER_MIN = 8;
  // Spoken / shown name of one treadmill segment
  function tmName(sg) {
    if (sg[0] === "warm") return "준비 걷기";
    if (sg[0] === "cool") return "마무리 걷기";
    if (sg[2] === "sprint") return "전력 질주";
    if (sg[2] === "run") return "뛰기";
    if (sg[3] >= 5) return "경사 걷기";
    return sg[2] === "fast" ? "빠르게 걷기" : "걷기";
  }
  const fmtKmh = (v) => v.toFixed(1);
  // "속도 6.0 · 경사 3"
  const tmSetting = (state, sg) => "속도 " + fmtKmh(tmSpeed(state, sg[2])) + " · 경사 " + sg[3];
  // 로 / 으로 after a number read aloud in Korean (영·삼·육·십 end in a consonant other than ㄹ)
  const ro = (num) => (/[036]$/.test(String(num)) ? "으로" : "로");
  function tmAnnounce(state, segs, i) {
    const sg = segs[i], prev = segs[i - 1], L = fmtSay(sg[1]), sp = fmtKmh(tmSpeed(state, sg[2]));
    const spCh = !prev || tmSpeed(state, prev[2]) !== tmSpeed(state, sg[2]), incCh = !prev || prev[3] !== sg[3];
    const parts = [spCh ? "속도 " + sp : "", incCh ? "경사 " + sg[3] : ""].filter(Boolean);
    const change = !parts.length ? "그대로 가요." : parts.join(", ") + ro(incCh ? sg[3] : sp) + (prev ? " 바꿔요." : " 맞춰요.");
    const r = runNo(segs, i), runLike = sg[0] === "run";
    return (runLike && r.all > 1 ? r.all + "번 중 " + r.n + "번째 " : "") + tmName(sg) + " " + L + ". " + change + (sg[0] === "cool" ? " 거의 다 왔어요." : "");
  }

  // Clock sheet for the treadmill's own timer: one row per change of speed or incline. [startSec, name, slot, incline]
  function tmSchedule(segs) {
    const rows = []; let t = 0;
    segs.forEach((sg) => {
      const last = rows[rows.length - 1];
      if (!last || last[2] !== sg[2] || last[3] !== sg[3] || sg[0] === "cool") rows.push([t, tmName(sg), sg[2], sg[3]]);
      t += sg[1];
    });
    rows.push([t, "끝", null, null]);
    return rows;
  }
  const tmLabel = (plan) => { const id = String(plan || "").split(":")[1]; return TM_MAP[id] ? TM_MAP[id].name : "자유 운동"; };
  // Logged after the workout from the treadmill's own screen. plan: "tm:<course>" or "tm:free". km / kcal are optional.
  function addTreadmill(state, plan, min, km, kcal, today) {
    min = Math.max(1, Math.min(180, Math.round(min)));
    const before = level(state.xp).lv, prev = lastTreadmill(state, plan);
    const e = { day: today, kind: "tm", plan, sec: min * 60, done: true, xp: min * TM_XP_PER_MIN };
    if (km > 0) e.km = Math.round(km * 100) / 100;
    if (kcal > 0) e.kcal = Math.round(kcal);
    state.xp += e.xp; state.log.push(e);
    return { xp: e.xp, levelUp: level(state.xp).lv > before, prev, entry: e,
      kmMore: prev && prev.km && e.km ? Math.round((e.km - prev.km) * 100) / 100 : null };
  }
  const lastTreadmill = (state, plan) => [...state.log].reverse().find((e) => e.kind === "tm" && e.plan === plan) || null;

  // "run:3" = ladder step 4, "walk:20" = a 20-minute walk, "tm:hill" = a treadmill course
  function planOf(key) {
    const [kind, v] = String(key).split(":"), n = +v;
    if (kind === "tm" && TM_MAP[v]) { const c = TM_MAP[v], sec = c.segs.reduce((a, x) => a + x[1], 0);
      return { key, kind: "tm", id: v, title: "러닝머신 · " + c.name, short: c.name, segs: c.segs, xp: Math.round(sec / 60) * TM_XP_PER_MIN }; }
    if (kind === "walk" && WALKS.includes(n)) return { key, kind, title: n + "분 걷기", segs: [K(n)], xp: n * 5 };
    const st = LADDER[n] || LADDER[0];
    return { key: "run:" + st.idx, kind: "run", idx: st.idx, title: "달리기 " + st.id + " · " + st.title, short: st.id, segs: st.segs, xp: Math.round(totalSec(st) / 60) * 10 + (st.idx === LADDER.length - 1 ? 100 : 0) };
  }
  // Old map progress → ladder: unlock every step whose longest run was already done on the map.
  function migrate(state) {
    if (state.runTop == null) {
      const last = state.cleared > 0 ? STAGES[Math.min(state.cleared, STAGES.length) - 1] : null;
      const L = last ? longestRun(last.segs) : 0;
      state.runTop = Math.min(LADDER.length - 1, LADDER.filter((x) => longestRun(x.segs) <= L).length);
      state.runNext = state.runTop;
    }
    return state;
  }
  // Record a walk or a run. A finished run opens the next step (the "힘들었다" answer brings it back to the same step).
  function finishPlan(state, key, sec, completed, today) {
    const p = planOf(key), before = level(state.xp).lv, out = { xp: 0, newTop: false, levelUp: false, allClear: false };
    if (completed) {
      out.xp = p.xp;
      if (p.kind === "run") {
        const nx = Math.min(p.idx + 1, LADDER.length - 1);
        if (nx > state.runTop) { state.runTop = nx; out.newTop = true; }
        if (p.idx === LADDER.length - 1) { out.allClear = !state.runAll; state.runAll = true; }
        state.runNext = nx;
      }
    } else out.xp = Math.floor(sec / 60) * (p.kind === "run" ? 5 : 3);
    state.xp += out.xp;
    state.log.push({ day: today, kind: p.kind, plan: p.key, sec: Math.round(sec), done: !!completed, xp: out.xp });
    out.levelUp = level(state.xp).lv > before;
    return out;
  }
  function ratePlan(state, key, rating) {
    const p = planOf(key), last = state.log[state.log.length - 1];
    if (last && last.plan === p.key) last.rating = rating;
    if (p.kind === "run") state.runNext = rating === "hard" ? p.idx : Math.min(p.idx + 1, state.runTop);
  }

  // ---------- dates (local calendar days) ----------
  const pad = (n) => String(n).padStart(2, "0");
  const dayKey = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parseDay = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const d = parseDay(k); d.setDate(d.getDate() + n); return dayKey(d); };
  const mondayOf = (k) => { const d = parseDay(k); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return dayKey(d); };

  // ---------- state ----------
  function fresh() {
    return { v: 1, started: false, cleared: 0, lastClearDay: null, repeatIdx: null, xp: 0,
      log: [], voice: true, safetyOk: false, runTop: 0, runNext: 0, mode: "stretch", smode: "gym" };
  }
  function start(state) {
    return { ...fresh(), started: true, safetyOk: true, voice: state.voice };
  }
  function addManual(state, minutes, today) {
    state.log.push({ day: today, kind: "manual", sec: minutes * 60, done: true, xp: minutes });
    state.xp += minutes;
  }
  // ---------- 틈새 운동 (snack workouts) ----------
  // kind "reps": the app counts one rep every `tempo` seconds; "time": a countdown.
  // say: [first half of a rep, second half] — the first half shows art frame B, the second frame A.
  // retired: taken out of 홈트 (2026-12-30) but kept so old records and badges still show their names.
  const SNACKS = [
    { id: "chair", retired: true, name: "의자에서 일어나기", short: "의자 일어나기", kind: "reps", n: 10, step: 5, tempo: 3, say: ["일어나요", "앉아요"], tip: "의자 끝에 앉아 손을 쓰지 않고 일어났다가 천천히 앉아요. 스쿼트가 어려울 때 좋아요." },
    { id: "squat", name: "스쿼트", kind: "reps", n: 10, step: 5, tempo: 2, say: ["앉아요", "일어나요"], tip: "엉덩이를 뒤로 빼며 의자에 앉듯이. 무릎은 발끝 방향으로." },
    { id: "wallpush", name: "벽 푸시업", kind: "reps", n: 10, step: 5, tempo: 2, say: ["가까이", "밀어요"], tip: "벽에서 한 걸음 반 떨어져 손을 어깨 높이에. 몸은 일자로." },
    { id: "row", retired: true, name: "등 조이기", kind: "reps", n: 12, step: 2, tempo: 2.5, say: ["당겨요", "뻗어요"], tip: "팔을 앞으로 뻗었다가 팔꿈치를 뒤로 당겨 날개뼈를 모아요. 어깨는 내리고 가슴을 펴요." },
    { id: "calf", retired: true, name: "까치발 들기", short: "까치발", kind: "reps", n: 20, step: 5, tempo: 1.5, say: ["올려요", "내려요"], tip: "발뒤꿈치를 천천히 올렸다 내려요. 벽을 살짝 짚어도 좋아요." },
    { id: "kickback", name: "뒤로 다리 들기", kind: "reps", n: 12, step: 2, tempo: 2.5, say: ["들어요", "내려요"], tip: "의자를 잡고 서서 한 다리를 뒤로 들어요. 허리는 꺾지 않고, 좌우를 번갈아." },
    { id: "bridge", name: "글루트 브릿지", kind: "reps", n: 15, step: 5, tempo: 2.5, say: ["들어요", "내려요"], tip: "누워서 무릎을 세우고, 엉덩이를 들어 어깨부터 무릎까지 일자로." },
    { id: "birddog", name: "버드독", kind: "reps", n: 10, step: 2, tempo: 3, say: ["뻗어요", "돌아와요"], tip: "네발 자세에서 반대쪽 팔과 다리를 뻗고 잠깐 멈춰요. 좌우 번갈아." },
    { id: "deadbug", name: "데드버그", kind: "reps", n: 10, step: 2, tempo: 3.5, say: ["뻗어요", "돌아와요"], tip: "누워서 팔과 무릎을 들고, 반대쪽 팔과 다리를 천천히 뻗어요. 허리는 바닥에 붙여요." },
    { id: "knee", retired: true, name: "제자리 무릎 들기", kind: "time", n: 30, step: 10, tempo: 1.2, tip: "조용히 걷듯 무릎을 번갈아 높이 들어요. 뛰지 않아요." },
    { id: "kneeplank", name: "무릎 플랭크", kind: "time", n: 20, step: 10, tempo: 0, tip: "무릎을 바닥에 대고 팔꿈치로 버텨요. 머리부터 무릎까지 일자로, 숨은 참지 않아요." },
    { id: "wallsit", retired: true, name: "벽에 기대 앉기", kind: "time", n: 30, step: 10, tempo: 0, tip: "등을 벽에 붙이고 무릎이 90도가 되게 앉아요." },
    { id: "lunge", level: "hard", name: "번갈아 런지", kind: "reps", n: 12, step: 2, tempo: 2.5, say: ["내딛어요", "돌아와요"], tip: "한 발 앞으로 내딛고 뒷무릎을 바닥 가까이. 다리를 바꿔 가며." },
    { id: "plank", level: "hard", name: "플랭크", kind: "time", n: 30, step: 10, tempo: 0, tip: "팔꿈치는 어깨 아래, 머리부터 발끝까지 일자로. 숨은 참지 않아요." },
  ];
  const SNACK = Object.fromEntries(SNACKS.map((x) => [x.id, x]));
  const SNACK_XP = 10;
  // Rep speed per exercise: the base tempo is "보통"; slow / fast scale it.
  const SPEEDS = { slow: { label: "느리게", f: 1.4 }, normal: { label: "보통", f: 1 }, fast: { label: "빠르게", f: 0.75 } };
  const snackSpeed = (state, id) => (state.snackSpeed && SPEEDS[state.snackSpeed[id]] ? state.snackSpeed[id] : "normal");
  function setSnackSpeed(state, id, sp) { if (SPEEDS[sp]) state.snackSpeed = { ...(state.snackSpeed || {}), [id]: sp }; return snackSpeed(state, id); }
  const tempoOf = (state, id, sp) => Math.round(SNACK[id].tempo * SPEEDS[sp || snackSpeed(state, id)].f * 10) / 10;
  const snackN = (state, id) => (state.snackPrefs && state.snackPrefs[id]) || SNACK[id].n;
  function setSnackN(state, id, n) {
    const x = SNACK[id], lo = x.kind === "time" ? 10 : Math.min(5, x.step * 2), hi = x.kind === "time" ? 120 : 30;
    state.snackPrefs = { ...(state.snackPrefs || {}), [id]: Math.max(lo, Math.min(hi, n)) };
    return state.snackPrefs[id];
  }
  const snackLabel = (id, n) => SNACK[id].name + " " + (SNACK[id].kind === "time" ? n + "초" : n + "개");
  // done = how many reps (or seconds) were actually finished; a set counts once it is at least half done
  // ---------- 오늘의 근력 퀘스트: one leg move + one upper/back move + one core move, rotating by date ----------
  const QUEST_XP = 50, BADGE_XP = 30;
  const Q_LEGS = ["squat", "kickback"], Q_UPPER = ["wallpush", "birddog"], Q_CORE = ["kneeplank", "bridge", "deadbug"];
  const HARD_AFTER = 3; // badges needed before 런지 / 플랭크 show up in the daily quest
  const hardUnlocked = (state) => allBadges(state) >= HARD_AFTER;
  const dayNum = (k) => Math.round(parseDay(k).getTime() / 864e5);
  const fullSetOn = (state, day, id) => state.log.some((e) => e.day === day && e.kind === "snack" && e.snack === id && e.full);
  function strengthQuest(state, day) {
    const d = dayNum(day);
    const hard = hardUnlocked(state), legs = hard ? [...Q_LEGS, "lunge"] : Q_LEGS, core = hard ? [...Q_CORE, "plank"] : Q_CORE;
    return [legs[d % legs.length], Q_UPPER[d % Q_UPPER.length], core[d % core.length]].map((id) => ({ id, n: snackN(state, id), done: fullSetOn(state, day, id) }));
  }
  const questCleared = (state, day) => !!(state.qClears && state.qClears[day]);

  // ---------- 누적 배지: lifetime reps (or seconds) per exercise ----------
  const BADGE_STEPS = { reps: [50, 100, 300, 500, 1000], time: [60, 300, 600, 1800] };
  const snackTotal = (state, id) => state.log.reduce((a, e) => a + (e.kind === "snack" && e.snack === id ? e.n || 0 : 0), 0);
  function badgeLabel(id, step) {
    const x = SNACK[id];
    return x.name + " " + (x.kind === "time" ? (step >= 60 ? step / 60 + "분" : step + "초") : step.toLocaleString("ko-KR") + "개");
  }
  function badgesFor(state, id) {
    const steps = BADGE_STEPS[SNACK[id].kind], total = snackTotal(state, id);
    return { id, total, earned: steps.filter((v) => total >= v), next: steps.find((v) => total < v) || null };
  }
  const allBadges = (state) => SNACKS.reduce((a, x) => a + badgesFor(state, x.id).earned.length, 0);

  function addSnack(state, id, done, sec, today) {
    const target = snackN(state, id), full = done >= target;
    const xp = done * 2 >= target ? SNACK_XP : 0;
    const before = badgesFor(state, id).earned.length;
    state.xp += xp;
    state.log.push({ day: today, kind: "snack", snack: id, n: done, full, sec: Math.round(sec), done: full, xp });
    const out = { xp, full, questClear: false, badges: [] };
    // new badges
    badgesFor(state, id).earned.slice(before).forEach((step) => { out.badges.push(step); out.xp += BADGE_XP; state.xp += BADGE_XP; });
    // daily strength quest
    const q = strengthQuest(state, today);
    out.quest = q;
    if (q.every((it) => it.done) && !questCleared(state, today)) {
      state.qClears = { ...(state.qClears || {}), [today]: true };
      out.questClear = true; out.xp += QUEST_XP; state.xp += QUEST_XP;
    }
    return out;
  }
  // After a full set: "easy" adds reps next time, "hard" takes some away. Returns the new target, or null if unchanged.
  function rateSnack(state, id, rating) {
    const last = [...state.log].reverse().find((e) => e.kind === "snack" && e.snack === id);
    if (last) last.rating = rating;
    const x = SNACK[id], cur = snackN(state, id), d = x.kind === "time" ? 10 : 2;
    if (rating === "easy") return setSnackN(state, id, cur + d) !== cur ? snackN(state, id) : null;
    if (rating === "hard") return setSnackN(state, id, cur - d) !== cur ? snackN(state, id) : null;
    return null;
  }
  const snacksOn = (state, day, id) => state.log.filter((e) => e.day === day && e.kind === "snack" && e.xp > 0 && (!id || e.snack === id)).length;
  // Native Korean counting words for the voice: 하나, 둘 ... 스물, 서른
  function koNum(n) {
    const u = ["", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉"], t = ["", "열", "스물", "서른"];
    if (n <= 0 || n >= 40) return String(n);
    return t[Math.floor(n / 10)] + u[n % 10];
  }

  // ---------- 스트레칭: follow-along routines; each move is a 5-second "get ready" plus a hold ----------
  const STRETCH = {
    calf: { part: "legs", name: "종아리 늘리기", sec: 20, sides: true, tip: "벽을 짚고 한 발을 뒤로. 뒤꿈치를 바닥에 붙여요." , how: ["벽을 두 손으로 짚고 서요", "한 발을 크게 뒤로 빼요", "뒤꿈치를 바닥에 붙인 채 앞 무릎을 굽혀요"], feel: "뒷다리 종아리가 당기면 OK" },
    hamstring: { part: "legs", name: "허벅지 뒤 늘리기", sec: 20, sides: true, tip: "앉아서 한 다리를 펴고 발끝 쪽으로 천천히 숙여요. 등은 길게." , how: ["바닥에 앉아 한 다리를 앞으로 쭉 펴요", "다른 발바닥은 펴진 다리 안쪽에 대요", "등을 길게 편 채 발끝 쪽으로 숙여요"], feel: "허벅지 뒤가 당기면 OK · 등은 말지 않기" },
    quad: { part: "legs", name: "허벅지 앞 늘리기", sec: 20, sides: true, tip: "서서 한 발을 뒤로 잡아 엉덩이 쪽으로. 벽을 짚어도 좋아요." , how: ["벽이나 의자를 한 손으로 짚어요", "반대 손으로 같은 쪽 발등을 잡아요", "뒤꿈치를 엉덩이 쪽으로, 무릎은 아래로"], feel: "허벅지 앞이 당기면 OK" },
    glute: { part: "legs", name: "엉덩이 늘리기", sec: 20, sides: true, tip: "의자에 앉아 한 발목을 반대쪽 무릎에 올리고 살짝 숙여요." , how: ["의자에 앉아 한 발목을 반대 무릎 위에", "등을 편 채 가슴을 앞으로 숙여요", "올린 무릎을 손으로 살짝 눌러요"], feel: "올린 다리 엉덩이가 당기면 OK" },
    neck: { part: "neck", name: "목 옆 늘리기", short: "목 옆", sec: 20, sides: true, tip: "한 손으로 머리를 옆으로 살며시 당겨요. 어깨는 내리고." , how: ["바로 앉거나 서서 어깨를 내려요", "한 손을 머리 반대편 옆에 얹어요", "귀를 어깨 쪽으로 살며시 당겨요"], feel: "반대쪽 목 옆이 늘어나면 OK · 세게 당기지 않기" },
    chest: { part: "neck", name: "가슴 펴기", short: "가슴 펴기", sec: 30, sides: false, tip: "등 뒤로 깍지를 끼고 가슴을 활짝. 어깨를 뒤로 모아요." , how: ["서서 등 뒤로 두 손 깍지를 껴요", "어깨를 뒤로 모으고 팔을 아래로 쭉", "가슴을 앞으로 내밀고 턱은 살짝 당겨요"], feel: "가슴 앞이 활짝 열리면 OK" },
    hipflexor: { part: "legs", name: "골반 앞쪽 늘리기", sec: 20, sides: true, tip: "한 무릎을 꿇고 골반을 앞으로 밀어요. 허리는 꺾지 않아요." , how: ["한 무릎을 바닥에 대고 다른 발은 앞에", "배에 힘을 주고 골반을 앞으로 밀어요", "허리는 꺾지 말고 상체는 곧게"], feel: "꿇은 다리 골반 앞쪽이 당기면 OK" },
    catcow: { part: "back", name: "고양이-소 자세", sec: 30, sides: false, tip: "네발 자세에서 숨에 맞춰 등을 둥글게 말았다가 내려요." , how: ["네발 자세로, 손은 어깨·무릎은 골반 아래", "들이쉬며 배를 내리고 고개를 들어요", "내쉬며 등을 둥글게 말고 배꼽을 봐요"], feel: "3초씩 천천히 번갈아 · 등 전체가 풀리면 OK" },
    child: { part: "back", name: "아기 자세", sec: 40, sides: false, tip: "무릎 꿇고 엉덩이를 뒤꿈치 쪽으로, 팔은 앞으로 길게. 숨을 편하게." , how: ["무릎을 꿇고 엉덩이를 뒤꿈치에 앉혀요", "상체를 숙여 이마를 바닥에 대요", "팔은 앞으로 길게 뻗고 숨을 편하게"], feel: "등과 허리가 길게 늘어나면 OK" },
    kneehug: { part: "back", name: "무릎 당기기", sec: 20, sides: true, tip: "누워서 한 무릎을 가슴으로 끌어안아요." , how: ["바닥에 등을 대고 누워요", "한 무릎을 두 손으로 감싸 가슴 쪽으로", "다른 다리는 바닥에 길게 펴 둬요"], feel: "엉덩이와 허리 아래가 풀리면 OK" },
    deskbend: { part: "back", name: "책상 짚고 등 펴기", short: "등 펴기", sec: 30, sides: false, tip: "책상이나 의자 등받이를 짚고 엉덩이를 뒤로 빼며 등을 길게 펴요." , how: ["책상이나 의자 등받이를 두 손으로 짚어요", "뒤로 걸어가 팔과 등이 일자가 되게", "엉덩이를 뒤로 빼며 가슴을 아래로 눌러요"], feel: "등과 겨드랑이가 늘어나면 OK" },
    seattwist: { part: "back", name: "앉아서 몸통 돌리기", short: "몸통 돌리기", sec: 20, sides: true, tip: "의자에 앉아 등받이를 잡고 몸통을 천천히 돌려요. 시선도 뒤로." , how: ["의자에 바로 앉아 두 발을 바닥에", "한 손은 등받이, 다른 손은 반대 무릎에", "내쉬며 몸통과 시선을 뒤로 돌려요"], feel: "옆구리와 등이 시원하면 OK" },
    hipstand: { part: "legs", name: "서서 골반 앞쪽 늘리기", short: "골반 앞쪽", sec: 20, sides: true, tip: "한 발을 뒤로 빼고 골반을 앞으로 밀어요. 책상을 짚어도 좋아요." , how: ["책상을 짚고 한 발을 크게 뒤로 빼요", "뒷발 뒤꿈치는 들고 배에 힘을 줘요", "골반을 앞으로 밀어 넣어요"], feel: "뒷다리 골반 앞쪽이 당기면 OK" },
    twist: { part: "back", name: "누워서 허리 비틀기", short: "허리 비틀기", sec: 25, sides: true, tip: "누워서 두 무릎을 한쪽으로 넘기고 시선은 반대로." , how: ["누워서 두 무릎을 세우고 팔은 양옆으로", "두 무릎을 모은 채 한쪽으로 넘겨요", "고개는 반대로, 어깨는 바닥에 붙여요"], feel: "허리와 옆구리가 풀리면 OK" },
    chintuck: { part: "neck", name: "턱 당기기", short: "턱 당기기", sec: 20, sides: false, tip: "허리를 펴고 바르게 앉아요 시선은 앞, 턱을 뒤로 쭉 당겨요 뒷목이 길어진 채로 멈춰요", how: ["허리를 펴고 바르게 앉아요", "시선은 앞, 턱을 뒤로 쭉 당겨요", "뒷목이 길어진 채로 멈춰요"], feel: "뒷목 아래가 늘어나면 OK · 거북목에 좋아요" },
    neckback: { part: "neck", name: "가슴 펴고 목 젖히기", short: "목 젖히기", sec: 20, sides: false, tip: "앉아서 두 손을 쇄골 위에 얹어요 날개뼈를 모아 가슴을 활짝 열어요 턱을 살짝 들며 천천히 위를 봐요", how: ["앉아서 두 손을 쇄골 위에 얹어요", "날개뼈를 모아 가슴을 활짝 열어요", "턱을 살짝 들며 천천히 위를 봐요"], feel: "목 앞쪽이 늘어나면 OK · 어지러우면 멈춰요" },
    shoulderx: { part: "neck", name: "팔 당겨 어깨 늘리기", short: "어깨 뒤", sec: 20, sides: true, tip: "한 팔을 가슴 앞으로 쭉 뻗어요 다른 팔로 팔꿈치 위를 감싸요 몸 쪽으로 살며시 당겨요", how: ["한 팔을 가슴 앞으로 쭉 뻗어요", "다른 팔로 팔꿈치 위를 감싸요", "몸 쪽으로 살며시 당겨요"], feel: "뻗은 팔 어깨 뒤가 늘어나면 OK" },
    triceps: { part: "neck", name: "팔 뒤 늘리기", short: "팔 뒤", sec: 20, sides: true, tip: "한 팔을 들어 팔꿈치를 굽혀요 손을 등 뒤 날개뼈 쪽으로 내려요 다른 손으로 팔꿈치를 살짝 눌러요", how: ["한 팔을 들어 팔꿈치를 굽혀요", "손을 등 뒤 날개뼈 쪽으로 내려요", "다른 손으로 팔꿈치를 살짝 눌러요"], feel: "위팔 뒤쪽이 늘어나면 OK" },
    scapula: { part: "neck", fold: true, name: "날개뼈 모으기", short: "날개뼈", sec: 20, sides: false, tip: "팔꿈치를 굽혀 W 모양을 만들어요 팔꿈치를 뒤로 당겨 날개뼈를 모아요 가슴은 펴고 어깨는 내려요", how: ["팔꿈치를 굽혀 W 모양을 만들어요", "팔꿈치를 뒤로 당겨 날개뼈를 모아요", "가슴은 펴고 어깨는 내려요"], feel: "등 가운데에 힘이 들어가면 OK · 굽은 어깨에 좋아요" },
    upperback: { part: "neck", name: "등 위쪽 둥글게", short: "등 위쪽", sec: 20, sides: false, tip: "두 손을 깍지 껴 앞으로 쭉 뻗어요 등을 둥글게 말아 손과 멀어져요 고개를 숙여 배꼽을 봐요", how: ["두 손을 깍지 껴 앞으로 쭉 뻗어요", "등을 둥글게 말아 손과 멀어져요", "고개를 숙여 배꼽을 봐요"], feel: "날개뼈 사이가 늘어나면 OK" },
    sidebend: { part: "back", name: "옆구리 늘리기", short: "옆구리", sec: 20, sides: true, tip: "다리를 어깨너비로 벌리고 서요 한 팔을 머리 위로 쭉 올려요 올린 팔 반대쪽으로 상체를 기울여요", how: ["다리를 어깨너비로 벌리고 서요", "한 팔을 머리 위로 쭉 올려요", "올린 팔 반대쪽으로 상체를 기울여요"], feel: "올린 팔 쪽 옆구리가 늘어나면 OK" },
    cobra: { part: "back", name: "엎드려 상체 들기", short: "상체 들기", sec: 30, sides: false, tip: "엎드려 손을 어깨 옆 바닥에 짚어요 골반은 바닥에 붙인 채 팔을 펴요 배와 허리를 늘이며 숨을 편하게", how: ["엎드려 손을 어깨 옆 바닥에 짚어요", "골반은 바닥에 붙인 채 팔을 펴요", "배와 허리를 늘이며 숨을 편하게"], feel: "허리가 편해지면 OK · 아프면 팔꿈치 자세로" },
    sphinx: { part: "back", name: "엎드려 팔꿈치 세우기", short: "팔꿈치 세우기", sec: 30, sides: false, tip: "엎드려 팔꿈치를 어깨 아래에 둬요 골반은 붙이고 상체를 살짝 들어요 어깨는 귀에서 멀리, 목은 길게", how: ["엎드려 팔꿈치를 어깨 아래에 둬요", "골반은 붙이고 상체를 살짝 들어요", "어깨는 귀에서 멀리, 목은 길게"], feel: "허리와 배 앞이 편하게 늘어나면 OK" },
    forwardfold: { part: "legs", name: "서서 앞으로 숙이기", short: "앞으로 숙이기", sec: 20, sides: false, tip: "다리를 골반 너비로 벌리고 서요 무릎을 살짝 굽힌 채 앞으로 숙여요 팔과 머리는 힘을 빼고 늘어뜨려요", how: ["다리를 골반 너비로 벌리고 서요", "무릎을 살짝 굽힌 채 앞으로 숙여요", "팔과 머리는 힘을 빼고 늘어뜨려요"], feel: "허벅지 뒤와 등이 늘어나면 OK · 일어날 땐 천천히" },
    butterfly: { part: "legs", name: "나비 자세", short: "나비 자세", sec: 30, sides: false, tip: "앉아서 두 발바닥을 맞대요 발을 몸 쪽으로 당겨 손으로 잡아요 등을 펴고 무릎을 바닥 쪽으로 내려요", how: ["앉아서 두 발바닥을 맞대요", "발을 몸 쪽으로 당겨 손으로 잡아요", "등을 펴고 무릎을 바닥 쪽으로 내려요"], feel: "허벅지 안쪽이 늘어나면 OK" },
    figure4: { part: "legs", name: "누워서 엉덩이 늘리기", short: "누워서 엉덩이", sec: 25, sides: true, tip: "누워서 두 무릎을 세워요 한 발목을 반대쪽 무릎 위에 올려요 아래 다리 허벅지를 잡아 가슴 쪽으로", how: ["누워서 두 무릎을 세워요", "한 발목을 반대쪽 무릎 위에 올려요", "아래 다리 허벅지를 잡아 가슴 쪽으로"], feel: "올린 다리 엉덩이가 당기면 OK" },
    // Moving yoga: slow repeats instead of a still hold (the voice says "천천히 반복").
    hiprock: { part: "legs", yoga: true, name: "골반 앞뒤 흔들기", short: "앞뒤 흔들기", sec: 40, sides: false, tip: "네발 자세에서 무릎을 넓게 벌려요 엉덩이를 뒤꿈치 쪽으로 천천히 보내요 다시 네발로 돌아와요, 2초에 한 번씩", how: ["네발 자세, 무릎은 골반보다 넓게", "엉덩이를 뒤꿈치 쪽으로 보내요", "네발로 돌아와 천천히 반복"], feel: "엉덩이 안쪽과 허벅지 안쪽이 시원해요" },
    hipdrop: { part: "legs", yoga: true, name: "골반 옆으로 내리기", short: "옆으로 내리기", sec: 30, sides: true, tip: "네발 자세에서 엉덩이를 한쪽 바닥으로 천천히 내려요 손은 바닥에 그대로 두고 다시 네발로 올라와 반복해요", how: ["네발 자세, 손은 어깨 아래", "엉덩이를 한쪽 옆 바닥으로 내려요", "네발로 올라와 천천히 반복"], feel: "옆구리와 엉덩이 옆쪽이 늘어나요" },
    // Seated yoga hold (head-to-knee): start sitting tall, fold during the hold — fold: true shows the folded picture while holding.
    headknee: { part: "legs", fold: true, name: "한 다리 앞으로 숙이기", short: "한 다리 숙이기", sec: 30, sides: true, tip: "앉아서 한 다리를 펴고 다른 발바닥은 허벅지 안쪽에 붙여요 마시며 등을 펴고 내쉬며 가슴을 앞으로 기울여요 발가락은 천장, 고개는 떨구지 않아요", how: ["한 다리 펴고 발바닥은 허벅지 안쪽", "마시며 등을 길게 펴요", "내쉬며 가슴을 다리 쪽으로"], feel: "허벅지 뒤가 늘어나요 · 당기면 무릎 살짝 굽혀요" },
    // W arms + chin lift: a short hold done 3 times (reps), resting a few seconds between.
    neckw: { part: "neck", fold: true, reps: 3, name: "날개뼈 모으고 목 젖히기", short: "W 목 젖히기", sec: 10, sides: false, tip: "허리를 세워 앉아요 어깨를 올렸다 뒤로 내리며 팔꿈치 90도로 옆으로 벌려요 턱을 위로 들듯 목을 젖혀 10초", how: ["허리 세우고 팔을 W로 벌려요", "어깨를 뒤로 내려 날개뼈를 모아요", "턱을 위로 들듯 목을 젖혀요"], feel: "목·등 뒤가 뻐근하면 OK · 팔이 저리면 덜 젖혀요" },
    // Prone head roll over a block; cue: [words for frame 0, words for frame 1], frames change every second.
    chinroll: { part: "neck", yoga: true, cue: ["이마 내리기", "턱 올려 앞 보기"], name: "엎드려 턱 굴리기", short: "턱 굴리기", sec: 60, sides: false, tip: "매트에 엎드려 얼굴 아래 요가 블록(없으면 두툼한 책·접은 수건)을 둬요 이마를 대고 숙였다가 머리를 앞으로 굴려 턱을 올리고 앞을 봐요 천천히 30번", how: ["엎드려 블록에 이마를 대요", "머리를 굴려 턱을 블록에 올려요", "다시 이마로, 천천히 반복해요"], feel: "목 앞뒤가 시원하면 OK · 어지러우면 멈춰요" },
  };
  // 요가 칸의 루틴 (스트레칭과 같은 따라 하기 화면을 써요)
  const YOGA_ROUTINES = [
    { id: "pelvis", name: "골반 균형 요가", desc: "네발 자세로 골반을 앞뒤·옆으로 풀어요 · 매트 위에서, 아침·밤 언제든", items: ["catcow", "hiprock", "hipdrop", "headknee", "child"] },
    { id: "neckopen", name: "목·등 펴기 요가", desc: "구부정하게 오래 앉아 있었을 때 · 의자에서 시작해 매트에 엎드려 마무리", items: ["scapula", "neckw", "chinroll"] },
  ];
  const ROUTINES = [
    { id: "afterrun", name: "운동 후 스트레칭", desc: "헬스·달리기 뒤 다리를 풀어 줘요", items: ["calf", "hamstring", "quad", "glute"] },
    { id: "desk", name: "오래 앉은 뒤 스트레칭", desc: "매트 없이 서거나 의자에 앉아서 · 사무실용", items: ["neck", "chest", "deskbend", "seattwist", "hipstand"] },
    { id: "bed", name: "자기 전 스트레칭", desc: "바닥에서 편하게 마무리", items: ["catcow", "child", "kneehug", "twist"] },
  ];
  const ROUTINE = Object.fromEntries(ROUTINES.concat(YOGA_ROUTINES).map((x) => [x.id, x]));
  // One move on its own: rid "one:<id>" (both sides if it has sides). Smaller reward than a full routine.
  const STRETCH_PARTS = [["neck", "목 · 어깨"], ["back", "등 · 허리"], ["legs", "다리 · 엉덩이"]];
  const STRETCH_ONE_XP = 5;
  const isOne = (rid) => String(rid).startsWith("one:");
  function routineOf(rid) {
    if (isOne(rid)) { const id = rid.slice(4), x = STRETCH[id]; return x ? { id: rid, name: x.name, desc: "", items: [id], one: true } : null; }
    return ROUTINE[rid] || null;
  }
  // A new move gets a longer get-ready (the voice reads its 1-2-3 steps); the other side only needs a short one.
  const PREP = 5, PREP_NEW = 12, STRETCH_XP = 20;
  // One step per side: { id, side: "" | "왼쪽" | "오른쪽", sec, prep, at, first } where `at` is when its get-ready count starts.
  function routineSteps(rid) {
    const out = []; let t = 0;
    routineOf(rid).items.forEach((id) => {
      const x = STRETCH[id];
      if (x.reps) { // same hold again: a short rest in between
        for (let k = 1; k <= x.reps; k++) { const prep = k === 1 ? PREP_NEW : PREP; out.push({ id, side: "", rep: k, reps: x.reps, sec: x.sec, prep, at: t, first: k === 1 }); t += prep + x.sec; }
        return;
      }
      (x.sides ? ["왼쪽", "오른쪽"] : [""]).forEach((side) => {
        const first = side !== "오른쪽", prep = first ? PREP_NEW : PREP;
        out.push({ id, side, sec: x.sec, prep, at: t, first }); t += prep + x.sec;
      });
    });
    return out;
  }
  const routineTotal = (steps) => { const l = steps[steps.length - 1]; return l.at + l.prep + l.sec; };
  function routinePos(steps, el) {
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i], hold = st.at + st.prep, end = hold + st.sec;
      if (el < hold) return { i, phase: "prep", left: hold - el, done: false };
      if (el < end) return { i, phase: "hold", left: end - el, into: el - hold, done: false };
    }
    return { i: steps.length, done: true, left: 0 };
  }
  // A finished routine earns XP; a stopped one still adds its time to today's movement.
  function addStretch(state, rid, sec, complete, today) {
    const xp = complete ? (isOne(rid) ? STRETCH_ONE_XP : STRETCH_XP) : 0;
    state.xp += xp;
    state.log.push({ day: today, kind: "stretch", routine: rid, sec: Math.round(sec), done: !!complete, xp });
    return { xp };
  }
  const stretchesOn = (state, day, rid) => state.log.filter((e) => e.day === day && e.kind === "stretch" && e.done && (!rid || e.routine === rid)).length;

  // ---------- 헬스장 기구 운동: weight × reps per set, rest timer between sets ----------
  // kg = suggested first weight (light on purpose), inc = smallest jump on that machine / bar.
  const GYM = [
    { id: "legpress", part: "legs", name: "레그프레스", kg: 40, inc: 5, tip: "등과 엉덩이를 등받이에 붙이고 발은 어깨너비로. 다리를 펼 때 무릎을 끝까지 잠그지 않아요.", how: {"set": ["등받이 각도를 편하게 맞춰요", "발판에 발을 어깨너비로 올려요", "무게를 맞추고 안전 손잡이를 풀어요"], "move": ["발판을 밀어 다리를 펴요", "무릎은 끝까지 잠그지 않아요", "무릎이 가슴 쪽에 올 때까지 천천히"], "breath": ["밀 때 내쉬고, 내릴 때 들이쉬어요", "끝나면 안전 손잡이를 다시 걸어요"]} },
    { id: "legext", part: "legs", name: "레그 익스텐션", kg: 15, inc: 5, tip: "무릎 옆을 기계 회전축에 맞추고, 발목 패드를 천천히 들어 올렸다 내려요.", how: {"set": ["무릎 뒤가 의자 끝에 닿게 등받이 조절", "무릎 옆을 회전축 표시에 맞춰요", "발목 패드를 발목 바로 위에 맞춰요"], "move": ["손잡이를 잡고 엉덩이를 붙여요", "다리를 쭉 펴고 1초 멈춰요", "무게판이 닿기 전까지 천천히 내려요"], "breath": ["들 때 내쉬고, 내릴 때 들이쉬어요", "반동으로 차올리지 않아요"]} },
    { id: "legcurl", part: "legs", name: "레그 컬", kg: 15, inc: 5, tip: "허벅지 패드로 다리를 고정하고, 발목 패드를 엉덩이 쪽으로 당겼다가 천천히 돌아와요.", how: {"set": ["무릎 옆을 회전축 표시에 맞춰요", "발목 패드를 종아리 아래쪽에 맞춰요", "허벅지 패드를 내려 다리를 고정해요"], "move": ["뒤꿈치를 엉덩이 쪽으로 당겨요", "끝에서 1초 멈춰요", "천천히 펴며 돌아와요"], "breath": ["당길 때 내쉬고, 펼 때 들이쉬어요", "엉덩이가 들리면 무게를 줄여요"]} },
    { id: "abduction", part: "legs", name: "힙 어브덕션", kg: 20, inc: 5, tip: "등을 등받이에 붙이고 무릎으로 패드를 밀어 벌렸다가 천천히 모아요.", how: {"set": ["다리 패드 시작 위치를 맞춰요", "무릎 바깥이 패드에 닿게 앉아요", "등을 등받이에 붙여요"], "move": ["무릎으로 패드를 밀어 벌려요", "끝에서 1초 멈춰요", "천천히 모으며 돌아와요"], "breath": ["벌릴 때 내쉬고, 모을 때 들이쉬어요", "같은 기계로 안쪽(어덕션)도 돼요"]} },
    { id: "latpull", part: "pull", name: "랫풀다운", kg: 20, inc: 5, tip: "바를 어깨보다 넓게 잡고 가슴 위쪽으로 당겨요. 몸을 뒤로 크게 젖히지 않아요.", how: {"set": ["무릎 패드가 허벅지를 누르게 맞춰요", "일어서서 바를 어깨보다 넓게 잡아요", "바를 잡은 채 앉아 무릎을 패드 밑에"], "move": ["가슴을 펴고 바를 쇄골 쪽으로 당겨요", "팔꿈치를 옆구리로 내리는 느낌", "팔이 펴질 때까지 천천히 올려요"], "breath": ["당길 때 내쉬고, 올릴 때 들이쉬어요", "목 뒤로 당기지 않아요"]} },
    { id: "seatedrow", part: "pull", name: "시티드 로우", kg: 20, inc: 5, tip: "가슴을 펴고 손잡이를 배꼽 쪽으로 당기며 날개뼈를 모아요.", how: {"set": ["가슴 패드를 팔 길이에 맞춰요", "발판에 발을 올리고 무릎은 살짝", "손잡이를 잡고 허리를 세워요"], "move": ["손잡이를 배꼽 쪽으로 당겨요", "날개뼈를 모으며 1초 멈춰요", "팔을 펴며 천천히 보내요"], "breath": ["당길 때 내쉬고, 보낼 때 들이쉬어요", "몸을 뒤로 젖히며 당기지 않아요"]} },
    { id: "chestpress", part: "push", name: "체스트 프레스", kg: 15, inc: 5, tip: "손잡이를 가슴 높이에 맞추고 앞으로 밀어요. 어깨가 귀 쪽으로 들리지 않게.", how: {"set": ["손잡이가 가슴 가운데 높이로 의자 조절", "발판 레버가 있으면 밟아 손잡이를 앞으로", "등과 머리를 등받이에 붙여요"], "move": ["손잡이를 앞으로 밀어요", "팔꿈치는 끝까지 잠그지 않아요", "가슴이 늘어날 때까지 천천히 돌아와요"], "breath": ["밀 때 내쉬고, 돌아올 때 들이쉬어요", "날개뼈를 모아 어깨가 들리지 않게"]} },
    { id: "shoulderpress", part: "push", name: "숄더 프레스", kg: 10, inc: 5, tip: "손잡이를 귀 옆 높이에서 머리 위로 밀어 올려요. 허리는 등받이에 붙여요.", how: {"set": ["손잡이가 어깨 높이에 오게 의자 조절", "허리를 등받이에 붙여요", "손잡이를 편한 방향으로 잡아요"], "move": ["손잡이를 머리 위로 밀어 올려요", "팔은 끝까지 잠그지 않아요", "귀 높이까지 천천히 내려요"], "breath": ["밀 때 내쉬고, 내릴 때 들이쉬어요", "허리가 꺾이면 무게를 줄여요"]} },
    { id: "reardelt", part: "pull", name: "리어 델트", kg: 10, inc: 5, tip: "펙덱 기계에 가슴 패드를 마주 보고 앉아요. 팔을 쭉 편 채 뒤로 넓게 벌렸다가 천천히 돌아와요. 어깨는 으쓱하지 않게.", how: {"set": ["손잡이를 뒤쪽(리어용) 위치로 돌려요", "가슴 패드를 마주 보고 앉아요", "손잡이가 어깨 높이에 오게 의자 조절"], "move": ["팔을 살짝 굽힌 채 손잡이를 잡아요", "팔을 뒤로 넓게 벌려요", "천천히 앞으로 모아요"], "breath": ["벌릴 때 내쉬고, 모을 때 들이쉬어요", "어깨가 귀 쪽으로 들리지 않게"]} },
    { id: "assist", part: "pull", assist: true, name: "어시스트 풀업", kg: 35, inc: 5, tip: "무릎을 받침에 올리고 손잡이를 잡아 턱이 손잡이 위로 올라갈 때까지 당겨요. 보조 무게가 클수록 쉬워요. 0kg이면 혼자 턱걸이!", how: {"set": ["보조 무게를 넉넉히 맞춰요(클수록 쉬움)", "계단을 밟고 올라가 손잡이를 잡아요", "무릎을 받침에 하나씩 올려요"], "move": ["가슴을 펴고 턱이 손잡이 위까지", "팔꿈치를 아래로 당기는 느낌", "팔이 펴질 때까지 천천히 내려가요"], "breath": ["올라갈 때 내쉬고, 내려갈 때 들이쉬어요", "끝나면 계단을 밟고 천천히 내려와요"]} },
    { id: "crunch", part: "core", name: "크런치 머신", short: "크런치", kg: 15, inc: 5, tip: "등을 등받이에 대고 손잡이를 잡은 채 배를 웅크리듯 상체를 둥글게 말아요. 팔이 아니라 배로 당겨요.", how: {"set": ["손잡이가 어깨 옆에 오게 의자 조절", "발을 발판 아래에 걸어요", "손잡이를 가볍게 잡아요"], "move": ["배꼽을 보며 상체를 둥글게 말아요", "끝에서 배에 힘을 1초", "천천히 펴며 돌아와요"], "breath": ["숙일 때 내쉬고, 펼 때 들이쉬어요", "팔로 당기지 말고 배로 숙여요"]} },
    { id: "pushdown", part: "push", name: "케이블 푸시다운", short: "푸시다운", kg: 10, inc: 2.5, tip: "팔꿈치를 옆구리에 붙인 채 손만 아래로 밀어 팔 뒤쪽을 써요.", how: {"set": ["케이블 도르래를 맨 위로 올려요", "로프나 짧은 바를 걸어요", "핀으로 무게를 맞추고 한 발 물러서요"], "move": ["팔꿈치를 옆구리에 붙여요", "손만 아래로 밀어 팔을 쭉 펴요", "팔꿈치가 90도가 될 때까지 천천히"], "breath": ["밀 때 내쉬고, 올릴 때 들이쉬어요", "몸으로 누르지 말고 팔 뒤쪽으로"]} },
    { id: "bbsquat", part: "bar", level: "hard", name: "바벨 스쿼트", kg: 20, inc: 2.5, tip: "봉을 어깨 위에 얹고 엉덩이를 뒤로 빼며 앉아요. 처음엔 빈 봉(20kg)으로, 안전바를 꼭 맞춰요.", how: {"set": ["봉 거치대를 쇄골 높이에 맞춰요", "안전바를 앉은 엉덩이보다 조금 아래로", "봉 아래로 들어가 어깨 위에 얹어요"], "move": ["봉을 들고 두 걸음 뒤로 나와요", "엉덩이를 뒤로 빼며 앉아요", "발바닥 전체로 밀며 일어나요"], "breath": ["앉기 전 숨을 들이쉬고 배에 힘", "일어나며 내쉬어요 · 처음엔 빈 봉으로"]} },
    { id: "rdl", part: "bar", level: "hard", name: "루마니안 데드리프트", short: "루마니안 데드", kg: 20, inc: 2.5, tip: "무릎을 살짝 굽힌 채 엉덩이를 뒤로 빼며 봉을 허벅지 따라 내려요. 등은 곧게 펴요.", how: {"set": ["봉을 거치대에서 허벅지 높이로 들어요", "발은 골반 너비, 봉은 어깨너비로", "무릎을 살짝 굽혀 고정해요"], "move": ["엉덩이를 뒤로 빼며 봉을 내려요", "봉은 허벅지·정강이에 붙여서", "허벅지 뒤가 당기면 밀며 일어나요"], "breath": ["내려갈 때 들이쉬고, 일어나며 내쉬어요", "등이 둥글게 말리면 멈춰요"]} },
    { id: "bench", part: "bar", level: "hard", name: "벤치프레스", kg: 20, inc: 2.5, tip: "날개뼈를 모아 벤치에 붙이고 봉을 가슴 아래쪽까지 내렸다 밀어요. 처음엔 안전바나 도와줄 사람과 함께.", how: {"set": ["눈이 봉 바로 아래 오게 누워요", "안전바를 가슴보다 조금 아래로", "봉은 어깨보다 조금 넓게 잡아요"], "move": ["봉을 들어 어깨 위로 옮겨요", "가슴 아래쪽까지 천천히 내려요", "가슴을 편 채 위로 밀어요"], "breath": ["내릴 때 들이쉬고, 밀 때 내쉬어요", "처음엔 도와줄 사람과 함께해요"]} },
  ];
  const GYM_MAP = Object.fromEntries(GYM.map((x) => [x.id, x]));
  const GYM_PARTS = [["legs", "하체"], ["pull", "등 · 어깨 뒤"], ["push", "가슴 · 어깨 · 팔"], ["core", "복근"], ["bar", "바벨 도전"]];
  const GYM_SETS = 3, GYM_LO = 8, GYM_HI = 12, REST_SEC = 90;
  const GYM_SET_XP = 5, GYM_DONE_XP = 10, PR_XP = 20;
  // 오늘의 헬스 루틴: full body every time (legs · push · pull · core), A → B in turn, one step each time a routine is finished
  // (not by date: gym days are irregular). Full body suits 2-3 gym days a week better than a body-part split.
  const GYM_SLOTS = ["legs", "push", "pull", "core"];
  const GYM_SLOT_NAME = { legs: "하체", push: "가슴·어깨", pull: "등", core: "복근" };
  const GYM_ROUTINES = [
    { id: "A", items: ["legpress", "chestpress", "latpull", "crunch"] },
    { id: "B", items: ["legcurl", "shoulderpress", "seatedrow", "crunch"] },
  ];
  const BAR_SWAP = { A: { legpress: "bbsquat" }, B: { legcurl: "rdl" } };
  // Machines that can stand in for each other (busy machine, or one the gym doesn't have). Barbell moves only once unlocked.
  const SLOT_OF = { bbsquat: "legs", rdl: "legs", bench: "push" };
  const slotOf = (id) => SLOT_OF[id] || GYM_MAP[id].part;
  const BAR_AFTER = 6; // finished routines before the barbell moves join
  const gymSets = (state, id, day) => state.log.filter((e) => e.kind === "gymset" && (!id || e.gym === id) && (!day || e.day === day));
  const gymClears = (state, before) => Object.keys(state.gClears || {}).filter((d) => !before || d < before).length;
  const barUnlocked = (state, day) => gymClears(state, day) >= BAR_AFTER;
  const gymCleared = (state, day) => !!(state.gClears && state.gClears[day]);
  // Order: routine's machine → barbell version once unlocked → "always use this one" choice → today's swap.
  // Which routine is suggested: the one after the last finished routine (old saves stored true, so fall back to counting).
  function gymNext(state, day) {
    const c = state.gClears || {}, days = Object.keys(c).filter((d) => d < day).sort(), last = days.length ? c[days[days.length - 1]] : null;
    const i = GYM_ROUTINES.findIndex((r) => r.id === last);
    return GYM_ROUTINES[i >= 0 ? (i + 1) % GYM_ROUTINES.length : days.length % GYM_ROUTINES.length].id;
  }
  // Today's routine: the one finished today, else the one picked today, else the suggestion.
  function gymRoutineId(state, day) {
    const done = state.gClears && state.gClears[day], pick = state.gPick && state.gPick.day === day ? state.gPick.id : null;
    const has = (id) => GYM_ROUTINES.some((r) => r.id === id);
    return has(done) ? done : has(pick) ? pick : gymNext(state, day);
  }
  // Pick a routine for today (not once it is finished)
  function pickGym(state, day, id) {
    if (gymCleared(state, day) || !GYM_ROUTINES.some((r) => r.id === id)) return false;
    state.gPick = { day, id };
    return true;
  }
  function gymRoutine(state, day) {
    const rid = gymRoutineId(state, day), r = GYM_ROUTINES.find((x) => x.id === rid), bar = barUnlocked(state, day), sw = bar ? BAR_SWAP[r.id] || {} : {};
    const pref = state.gPref || {}, today = state.gSwap && state.gSwap.day === day ? state.gSwap.map : {};
    const items = r.items.map((id0, k) => {
      const key = r.id + ":" + k;
      const ok = (id) => id && GYM_MAP[id] && (bar || !GYM_MAP[id].level) ? id : null;
      const base = sw[id0] || id0, id = ok(today[key]) || ok(pref[key]) || base, n = gymSets(state, id, day).length;
      return { id, key, slot: slotOf(id0), base, swapped: id !== base, sets: n, done: n >= GYM_SETS };
    });
    return { id: r.id, items };
  }
  // Other machines for one routine spot: same body part, not already in today's routine.
  function gymAlts(state, day, key) {
    const r = gymRoutine(state, day), it = r.items.find((x) => x.key === key);
    if (!it) return [];
    const taken = new Set(r.items.map((x) => x.id)), bar = barUnlocked(state, day);
    return GYM.filter((x) => slotOf(x.id) === it.slot && !taken.has(x.id) && (bar || !x.level)).map((x) => x.id);
  }
  // Swap a routine spot for today; keep = also next time. Choosing the routine's own machine undoes both.
  function swapGym(state, day, key, id, keep) {
    const map = state.gSwap && state.gSwap.day === day ? { ...state.gSwap.map } : {};
    const it = gymRoutine({ ...state, gSwap: null, gPref: {} }, day).items.find((x) => x.key === key);
    if (!it || !GYM_MAP[id]) return false;
    const pref = { ...(state.gPref || {}) };
    if (id === it.base) { delete map[key]; delete pref[key]; }
    else { map[key] = id; if (keep) pref[key] = id; else if (pref[key] && pref[key] !== id) delete pref[key]; }
    state.gSwap = { day, map }; state.gPref = pref;
    return true;
  }
  // 어시스트 풀업: the machine pushes you up, so LESS weight is harder (0kg = a real pull-up).
  const isAssist = (id) => !!(GYM_MAP[id] && GYM_MAP[id].assist);
  const better = (id, a, b) => (isAssist(id) ? a < b : a > b);
  // Best weight for 5+ reps (personal record: heaviest, or least help on the assist machine), optionally before a given log index
  function gymBest(state, id, upto) {
    let best = null;
    state.log.forEach((e, i) => { if ((upto == null || i < upto) && e.kind === "gymset" && e.gym === id && e.reps >= 5 && (best == null || better(id, e.kg, best))) best = e.kg; });
    return best;
  }
  function gymLast(state, id, today) {
    const prev = state.log.filter((e) => e.kind === "gymset" && e.gym === id && e.day < today);
    if (!prev.length) return null;
    const day = prev[prev.length - 1].day;
    return { day, sets: prev.filter((e) => e.day === day) };
  }
  // What to put on the machine today. Double progression: once every set reaches 12 reps, add the smallest jump and go back to 8.
  function gymSuggest(state, id, today) {
    const x = GYM_MAP[id], now = gymSets(state, id, today);
    if (now.length) { const l = now[now.length - 1]; return { kg: l.kg, reps: l.reps, why: "again" }; }
    const last = gymLast(state, id, today);
    if (!last) return { kg: x.kg, reps: GYM_HI, why: "first" };
    const as = isAssist(id), dir = as ? -1 : 1; // "up" means less help on the assist machine
    const top = (as ? Math.min : Math.max)(...last.sets.map((s) => s.kg)), atTop = last.sets.filter((s) => s.kg === top);
    const r = (state.gymRate || {})[id], rated = r && r.day === last.day ? r.rating : null;
    const allHi = atTop.length >= GYM_SETS && atTop.every((s) => s.reps >= GYM_HI);
    if (rated !== "hard" && (allHi || (rated === "easy" && atTop.every((s) => s.reps >= 10))) && !(as && top <= 0)) return { kg: Math.max(0, top + dir * x.inc), reps: GYM_LO, why: "up", last };
    if (rated === "hard" && atTop.some((s) => s.reps < GYM_LO) && (as || top - x.inc > 0)) return { kg: top - dir * x.inc, reps: 10, why: "down", last };
    return { kg: top, reps: Math.max(GYM_LO, Math.min(GYM_HI, Math.max(...atTop.map((s) => s.reps)) + 1)), why: "same", last };
  }
  const VOL_STEPS = [1000, 5000, 10000, 30000, 100000]; // kg lifted in total: 1톤 … 100톤
  const gymVolume = (state) => state.log.reduce((a, e) => a + (e.kind === "gymset" && !isAssist(e.gym) ? e.kg * e.reps : 0), 0); // assist kg is help, not load
  const tons = (kg) => (kg >= 1000 ? Math.round(kg / 100) / 10 + "톤" : Math.round(kg) + "kg");
  function addGymSet(state, id, kg, reps, sec, today) {
    const before = level(state.xp).lv, prevBest = gymBest(state, id), vol0 = gymVolume(state);
    const out = { xp: GYM_SET_XP, set: 0, exDone: false, pr: false, badges: [], questClear: false };
    state.log.push({ day: today, kind: "gymset", gym: id, kg, reps, sec: Math.round(sec), done: true, xp: 0 });
    out.set = gymSets(state, id, today).length;
    if (out.set === GYM_SETS) { out.exDone = true; out.xp += GYM_DONE_XP; }
    if (reps >= 5 && prevBest != null && better(id, kg, prevBest)) { out.pr = true; out.xp += PR_XP; }
    const vol = gymVolume(state);
    VOL_STEPS.forEach((v) => { if (vol0 < v && vol >= v) { out.badges.push(v); out.xp += BADGE_XP; } });
    out.routine = gymRoutine(state, today);
    if (out.routine.items.every((it) => it.done) && !gymCleared(state, today)) {
      state.gClears = { ...(state.gClears || {}), [today]: out.routine.id };
      out.questClear = true; out.xp += QUEST_XP;
    }
    state.log[state.log.length - 1].xp = out.xp;
    state.xp += out.xp;
    out.levelUp = level(state.xp).lv > before;
    return out;
  }
  // Undo the last set of this exercise (typo in weight or reps). Bonuses it gave go away with it.
  // Quick record: n sets of the same weight × reps typed in after doing them (about 2 minutes a set with rest).
  const QUICK_SET_SEC = 120;
  function addGymSets(state, id, kg, reps, n, today) {
    const out = { xp: 0, pr: false, badges: [], questClear: false, levelUp: false, exDone: false, sets: 0 };
    n = Math.max(1, Math.min(10, Math.round(n)));
    for (let i = 0; i < n; i++) {
      const o = addGymSet(state, id, kg, reps, QUICK_SET_SEC, today);
      out.xp += o.xp; out.pr = out.pr || o.pr; out.badges.push(...o.badges);
      out.questClear = out.questClear || o.questClear; out.levelUp = out.levelUp || o.levelUp; out.exDone = out.exDone || o.exDone; out.sets = o.set;
    }
    return out;
  }
  function undoGymSet(state, id, today) {
    for (let i = state.log.length - 1; i >= 0; i--) {
      const e = state.log[i];
      if (e.day === today && e.kind === "gymset" && e.gym === id) {
        state.xp -= e.xp; state.log.splice(i, 1);
        if (gymCleared(state, today) && !gymRoutine(state, today).items.every((it) => it.done)) delete state.gClears[today];
        return true;
      }
    }
    return false;
  }
  function rateGym(state, id, rating, today) {
    state.gymRate = { ...(state.gymRate || {}), [id]: { day: today, rating } };
    return gymSuggest(state, id, addDays(today, 1));
  }
  // Inner ring on the home card: the gym routine on gym days (or when the gym tab is the one in use), the bodyweight quest otherwise.
  function strengthToday(state, day) {
    const body = state.log.some((e) => e.day === day && e.kind === "snack");
    const gym = gymSets(state, null, day).length > 0 || gymCleared(state, day) || (!body && state.smode !== "body");
    const clear = questCleared(state, day) || gymCleared(state, day);
    if (gym && !questCleared(state, day)) { const r = gymRoutine(state, day); return { kind: "gym", got: r.items.filter((x) => x.done).length, of: r.items.length, clear }; }
    const q = strengthQuest(state, day);
    return { kind: "body", got: q.filter((x) => x.done).length, of: q.length, clear };
  }

  function undoManual(state, today) {
    for (let i = state.log.length - 1; i >= 0; i--) {
      const e = state.log[i];
      if (e.day === today && e.kind === "manual") { state.xp -= e.xp; state.log.splice(i, 1); return true; }
    }
    return false;
  }

  // ---------- numbers ----------
  const minutesOn = (state, day) => Math.floor(state.log.filter((e) => e.day === day).reduce((a, e) => a + e.sec, 0) / 60);
  function level(xp) { // each level needs 100 more XP than the last: 300, 400, 500 ...
    let lv = 1, need = 300, rest = xp;
    while (rest >= need) { rest -= need; lv += 1; need += 100; }
    return { lv, into: rest, need };
  }
  // A day is active once its total movement reaches 5 minutes (snack sets add up)
  function activeDays(state, from, to) {
    const sum = {};
    state.log.forEach((e) => { if (e.day >= from && e.day <= to) sum[e.day] = (sum[e.day] || 0) + e.sec; });
    const set = new Set(Object.keys(sum).filter((d) => sum[d] >= 300));
    // a cleared strength quest also makes the day count, even though three sets take under two minutes
    [state.qClears, state.gClears].forEach((c) => Object.keys(c || {}).forEach((d) => { if (d >= from && d <= to) set.add(d); }));
    return set;
  }
  function week(state, today) {
    const mon = mondayOf(today);
    const act = activeDays(state, mon, addDays(mon, 6));
    const days = Array.from({ length: 7 }, (_, i) => { const k = addDays(mon, i); return { day: k, min: minutesOn(state, k), future: k > today, active: act.has(k) }; });
    return { mon, days, active: act.size };
  }
  // Weeks in a row with 3+ active days. The current week counts once it hits 3, and never breaks the streak while in progress.
  function streakWeeks(state, today) {
    let mon = mondayOf(today), n = 0;
    if (activeDays(state, mon, addDays(mon, 6)).size >= 3) n++;
    for (;;) {
      mon = addDays(mon, -7);
      if (activeDays(state, mon, addDays(mon, 6)).size >= 3) n++; else break;
    }
    return n;
  }

  // ---------- timer ----------
  // Where are we `elapsed` seconds into a stage?
  function segmentAt(segs, elapsed) {
    let t = 0;
    for (let i = 0; i < segs.length; i++) {
      const len = segs[i][1];
      if (elapsed < t + len) return { i, type: segs[i][0], len, left: t + len - elapsed, into: elapsed - t, done: false };
      t += len;
    }
    return { i: segs.length, done: true, left: 0 };
  }
  // True once every working segment is finished and only the cool-down walk is left (or the stage is over).
  function reachedCooldown(segs, elapsed) { const p = segmentAt(segs, elapsed); return p.done || p.i >= segs.length - 1; }

  // ---------- backup ----------
  // app id stays "runquest" so old and new backup files both load
  const exportData = (state, now) => JSON.stringify({ app: "runquest", exported: now || "", state });
  function importData(text) {
    let o;
    try { o = JSON.parse(text); } catch (e) { throw new Error("파일을 읽을 수 없어요."); }
    const st = o && o.app === "runquest" ? o.state : o;
    if (!st || st.v !== 1 || !Array.isArray(st.log) || typeof st.cleared !== "number" || typeof st.xp !== "number")
      throw new Error("경가튼튼 백업 파일이 아니에요.");
    return migrate({ ...fresh(), runTop: null, ...st });
  }

  const NAMES = { warm: "준비 걷기", walk: "걷기", fast: "빠르게 걷기", run: "뛰기", cool: "마무리 걷기" };
  function fmtSay(sec) {
    const m = Math.floor(sec / 60), s = sec % 60;
    return (m ? m + "분" : "") + (m && s ? " " : "") + (s ? s + "초" : "");
  }
  function clock(sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ":" + pad(sec % 60); }
  // Which run is this (1-based) and how many in total
  function runNo(segs, i) {
    let n = 0, all = 0;
    segs.forEach((x, j) => { if (x[0] === "run") { all++; if (j <= i) n++; } });
    return { n, all };
  }
  function announce(segs, i) {
    const [type, len] = segs[i], L = fmtSay(len);
    if (type === "warm") return "준비 걷기 " + L + ". 편하게 걸으면서 몸을 풀어요.";
    if (type === "cool") return "마무리 걷기 " + L + ". 거의 다 왔어요. 천천히 숨을 골라요.";
    if (type === "fast") return "빠르게 걷기 " + L + ". 팔을 힘차게 흔들어요.";
    if (type === "walk") {
      const r = runNo(segs, i);
      return "걷기 " + L + "." + (r.all && r.n < r.all ? " 숨 고르세요. 다음 뛰기까지 " + L + "." : "");
    }
    const r = runNo(segs, i);
    return (r.all > 1 ? r.all + "번 중 " + r.n + "번째 " : "") + "뛰기 " + L + ". 시작!" + (r.n === r.all && r.all > 1 ? " 마지막이에요." : "");
  }

  function load(storage) {
    // runTop: null so a state saved before the ladder existed gets its progress moved over
    try { const raw = storage && storage.getItem(KEY); if (raw) return migrate({ ...fresh(), runTop: null, ...JSON.parse(raw) }); } catch (e) {}
    return fresh();
  }
  function save(storage, state) { try { storage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  const API = { KEY, GOAL_MIN, WORLDS, STAGES, NAMES, totalSec, runSec, runCount, xpFor, dayKey, addDays, mondayOf,
    LADDER, WALKS, planOf, TM_SPEED, TM_SLOTS, TM_MIN, TM_MAX, TREADMILL, TM_MAP, TM_XP_PER_MIN, tmSpeed, setTmSpeed, tmName, tmSetting, tmAnnounce, fmtKmh, tmSchedule, tmLabel, addTreadmill, lastTreadmill, migrate, finishPlan, ratePlan, longestRun,
    GYM, GYM_MAP, GYM_PARTS, isAssist, GYM_SETS, GYM_LO, GYM_HI, REST_SEC, GYM_SET_XP, GYM_DONE_XP, PR_XP, GYM_ROUTINES, gymNext, gymRoutineId, pickGym, GYM_SLOTS, GYM_SLOT_NAME, slotOf, gymAlts, swapGym, BAR_AFTER, VOL_STEPS,
    gymSets, gymClears, barUnlocked, gymCleared, gymRoutine, gymBest, gymLast, gymSuggest, gymVolume, tons, addGymSet, addGymSets, QUICK_SET_SEC, undoGymSet, rateGym, strengthToday,
    STRETCH, ROUTINES, YOGA_ROUTINES, ROUTINE, STRETCH_PARTS, STRETCH_ONE_XP, routineOf, isOne, PREP, PREP_NEW, STRETCH_XP, routineSteps, routineTotal, routinePos, addStretch, stretchesOn, hardUnlocked, HARD_AFTER,
    SNACKS, SNACK, SNACK_XP, QUEST_XP, BADGE_XP, BADGE_STEPS, strengthQuest, questCleared, snackTotal, badgeLabel, badgesFor, allBadges, rateSnack, SPEEDS, snackSpeed, setSnackSpeed, tempoOf, snackN, setSnackN, snackLabel, addSnack, snacksOn, koNum, activeDays,
    reachedCooldown, exportData, importData,
    fresh, start, addManual, undoManual, minutesOn, level, week,
    streakWeeks, segmentAt, fmtSay, clock, runNo, announce, load, save };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.RQ = API;
})(this);
