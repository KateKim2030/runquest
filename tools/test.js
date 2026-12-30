// node tools/test.js — checks the game rules in logic.js
const RQ = require("../logic.js");
let pass = 0, fail = 0;
const ok = (c, msg) => { if (c) pass++; else { fail++; console.log("FAIL:", msg); } };

ok(RQ.STAGES.length === 24, "24 stages");
ok(RQ.STAGES.every((s) => s.segs[0][0] === "warm" && s.segs[s.segs.length - 1][0] === "cool"), "every stage has warm-up and cool-down");
ok(RQ.STAGES[23].id === "6-보스" && RQ.runSec(RQ.STAGES[23]) === 1800, "final boss is 30 min run");
ok(RQ.STAGES.every((s) => RQ.totalSec(s) <= 41 * 60), "no stage longer than 41 min");

// running ladder
ok(RQ.LADDER.length === 8 && RQ.LADDER.every((x) => x.segs[0][0] === "warm" && x.segs[x.segs.length - 1][0] === "cool"), "8 steps with warm-up and cool-down");
ok(RQ.LADDER.every((x) => RQ.totalSec(x) <= 30 * 60) && RQ.longestRun(RQ.LADDER[7].segs) === 1200, "no step over 30 min, last is 20 min nonstop");
let S = RQ.start(RQ.fresh());
const D1 = "2026-11-11", D2 = "2026-11-12", D3 = "2026-11-13";
ok(S.runTop === 0 && S.runNext === 0 && S.mode === "stretch" && S.smode === "gym", "new user: step 1, yoga tab first, gym first in 헬스");
let r = RQ.finishPlan(S, "run:0", 7 * 60 + 30, false, D1);
ok(!r.newTop && S.runTop === 0 && r.xp === 35, "stopped run: no new step, xp 7*5");
ok(RQ.minutesOn(S, D1) === 7, "stopped minutes count toward today");
r = RQ.finishPlan(S, "run:0", RQ.totalSec(RQ.LADDER[0]), true, D1);
ok(r.newTop && S.runTop === 1 && S.runNext === 1 && r.xp === 190, "clear step 1 opens step 2 the same day, +190xp: " + r.xp);
RQ.ratePlan(S, "run:0", "hard");
ok(S.runNext === 0 && S.runTop === 1, "hard -> suggest the same step again, step 2 stays open");
RQ.finishPlan(S, "run:0", RQ.totalSec(RQ.LADDER[0]), true, D2); RQ.ratePlan(S, "run:0", "ok");
ok(S.runNext === 1, "ok -> next step");
r = RQ.finishPlan(S, "walk:20", 1200, true, "2026-11-14");
ok(r.xp === 100 && S.log[S.log.length - 1].kind === "walk" && RQ.minutesOn(S, "2026-11-14") === 20, "20-minute walk +100xp, counts 20 min");
const L = RQ.fresh(); L.runTop = 7;
r = RQ.finishPlan(L, "run:7", RQ.totalSec(RQ.LADDER[7]), true, D1);
ok(r.allClear && L.runAll && L.runTop === 7 && r.xp === 360, "step 8 clear = all clear bonus: " + r.xp);
ok(!RQ.finishPlan(L, "run:7", 1560, true, D2).allClear, "all clear only once");
// old 24-stage progress moves onto the ladder
const mig = (cleared) => RQ.migrate({ ...RQ.fresh(), runTop: null, cleared }).runTop;
ok(mig(0) === 0 && mig(4) === 0 && mig(5) === 1 && mig(8) === 2 && mig(12) === 4 && mig(24) === 7, "old map -> ladder: " + [0, 4, 5, 8, 12, 24].map(mig));
ok(RQ.load({ getItem: () => JSON.stringify({ v: 1, cleared: 6, xp: 500, log: [] }) }).runTop === 1, "load migrates an old save");

// manual minutes and undo
RQ.addManual(S, 10, D3);
ok(RQ.minutesOn(S, D3) === 10, "+10분");
ok(RQ.undoManual(S, D3) && RQ.minutesOn(S, D3) === 0, "undo +10분");

// weeks: 2026-11-09 is Monday
ok(RQ.mondayOf("2026-11-15") === "2026-11-09" && RQ.mondayOf("2026-11-09") === "2026-11-09", "monday");
const W = RQ.fresh();
["2026-11-02", "2026-11-04", "2026-11-06", "2026-11-10"].forEach((d) => RQ.addManual(W, 20, d));
ok(RQ.streakWeeks(W, "2026-11-11") === 1, "last week 3 days → 1 week streak, this week in progress");
["2026-11-12", "2026-11-13"].forEach((d) => RQ.addManual(W, 20, d));
ok(RQ.streakWeeks(W, "2026-11-13") === 2 && RQ.week(W, "2026-11-13").active === 3, "this week hits 3 → 2 weeks");

// timer positions
const segs = RQ.STAGES[4].segs;
ok(RQ.segmentAt(segs, 0).type === "warm" && RQ.segmentAt(segs, 300).type === "run", "segment at 5:00 is run");
ok(RQ.segmentAt(segs, 359.5).type === "run" && RQ.segmentAt(segs, 360).type === "walk", "run ends at 6:00");
ok(RQ.segmentAt(segs, 23 * 60).done, "done at end");
ok(RQ.announce(segs, 1) === "5번 중 1번째 뛰기 1분. 시작!", "announce: " + RQ.announce(segs, 1));
ok(/마지막/.test(RQ.announce(segs, 9)), "last run announced");
ok(RQ.clock(65.2) === "1:06" && RQ.fmtSay(90) === "1분 30초", "formatting");

// level curve
ok(RQ.level(0).lv === 1 && RQ.level(300).lv === 2 && RQ.level(699).lv === 2 && RQ.level(700).lv === 3, "levels 300/400");

// snack workouts
const N = RQ.start(RQ.fresh());
ok(RQ.SNACKS.length === 14 && RQ.snackN(N, "squat") === 10, "14 snacks, squat 10");
ok(RQ.setSnackN(N, "squat", 15) === 15 && RQ.snackN(N, "squat") === 15 && RQ.setSnackN(N, "squat", 99) === 30, "squat count adjustable, max 30");
RQ.setSnackN(N, "squat", 10);
let sr = RQ.addSnack(N, "squat", 10, 31, "2026-11-11");
ok(sr.xp === 10 && sr.full && RQ.snacksOn(N, "2026-11-11") === 1, "full squat set +10xp");
sr = RQ.addSnack(N, "squat", 3, 9, "2026-11-11");
ok(sr.xp === 0 && RQ.snacksOn(N, "2026-11-11") === 1, "3 of 10 does not count as a set");
ok(RQ.addSnack(N, "plank", 20, 20, "2026-11-11").xp === 10, "plank 20 of 30 sec counts");
ok(RQ.koNum(1) === "하나" && RQ.koNum(10) === "열" && RQ.koNum(15) === "열다섯" && RQ.koNum(20) === "스물" && RQ.koNum(30) === "서른", "korean counting");
const AD = RQ.fresh();
for (let i = 0; i < 10; i++) RQ.addSnack(AD, "squat", 10, 31, "2026-11-11");
ok(RQ.activeDays(AD, "2026-11-11", "2026-11-11").size === 1, "10 snack sets (5 min+) make an active day");

// rep speed
const SP = RQ.fresh();
ok(RQ.tempoOf(SP, "squat") === 2 && RQ.snackSpeed(SP, "squat") === "normal", "squat 2s per rep by default");
RQ.setSnackSpeed(SP, "squat", "fast");
ok(RQ.tempoOf(SP, "squat") === 1.5 && RQ.tempoOf(SP, "squat", "slow") === 2.8, "fast 1.5s, slow 2.8s");
ok(RQ.setSnackSpeed(SP, "squat", "zzz") === "fast", "unknown speed ignored");

// strength quest, badges, level-up
const Q = RQ.fresh(), QD = "2026-11-12";
const quest = RQ.strengthQuest(Q, QD);
ok(quest.length === 3 && new Set(quest.map((q) => q.id)).size === 3, "quest has 3 different moves: " + quest.map((q) => q.id));
ok(RQ.strengthQuest(Q, "2026-11-13").map((q) => q.id).join() !== quest.map((q) => q.id).join(), "quest changes the next day");
let qr = RQ.addSnack(Q, quest[0].id, quest[0].n, 20, QD);
ok(!qr.questClear && RQ.strengthQuest(Q, QD)[0].done, "first quest move checked");
RQ.addSnack(Q, quest[1].id, quest[1].n, 20, QD);
qr = RQ.addSnack(Q, quest[2].id, quest[2].n, 30, QD);
ok(qr.questClear && qr.xp === RQ.SNACK_XP + RQ.QUEST_XP && RQ.questCleared(Q, QD), "3 of 3 -> quest clear +50");
ok(!RQ.addSnack(Q, quest[2].id, quest[2].n, 30, QD).questClear, "quest bonus only once a day");
const B = RQ.fresh();
for (let i = 0; i < 4; i++) RQ.addSnack(B, "squat", 10, 20, "2026-11-12");
let br = RQ.addSnack(B, "squat", 10, 20, "2026-11-12");
ok(br.badges.length === 1 && br.badges[0] === 50 && RQ.badgesFor(B, "squat").next === 100, "50 squats -> first badge");
ok(RQ.badgeLabel("plank", 300) === "플랭크 5분" && RQ.badgeLabel("squat", 1000) === "스쿼트 1,000개", "badge labels");
ok(RQ.rateSnack(B, "squat", "easy") === 12 && RQ.snackN(B, "squat") === 12, "easy -> 12 next time");
ok(RQ.rateSnack(B, "squat", "ok") === null && RQ.rateSnack(B, "squat", "hard") === 10, "ok keeps, hard -> 10");
ok(RQ.rateSnack(B, "plank", "easy") === 40, "plank easy -> 40s");

// review fixes: cool-down clear, quest days count, backup
const cs = RQ.STAGES[4].segs; // 2-1: warm 5, (run 1 + walk 2) x4 + run 1, cool 5 = 23 min
ok(!RQ.reachedCooldown(cs, 17 * 60 + 59) && RQ.reachedCooldown(cs, 18 * 60 + 1) && RQ.reachedCooldown(cs, 23 * 60), "cool-down starts at 18:00 in 2-1");
const QA = RQ.fresh(); QA.qClears = { "2026-11-10": true, "2026-11-11": true, "2026-11-12": true };
ok(RQ.week(QA, "2026-11-12").active === 3 && RQ.week(QA, "2026-11-12").days[1].active && RQ.streakWeeks(QA, "2026-11-12") === 1, "strength quest days count toward the week");
const EX = RQ.start(RQ.fresh()); RQ.addSnack(EX, "squat", 10, 20, "2026-11-12"); EX.mode = "strength";
const back = RQ.importData(RQ.exportData(EX, "2026-11-12T00:00:00Z"));
ok(back.runTop === 0 && back.log.length === 1 && back.mode === "strength" && back.xp === EX.xp, "backup round trip");
let threw = 0; ["nope", "{}", '{"v":1}', '{"app":"runquest","state":{"v":2,"log":[],"cleared":0,"xp":0}}'].forEach((x) => { try { RQ.importData(x); } catch (e) { threw++; } });
ok(threw === 4, "bad backup files are rejected");

// beginner-first exercise list and quest
ok(RQ.SNACKS.filter((x) => !x.retired)[0].id === "squat" && RQ.SNACKS.slice(-2).every((x) => x.level === "hard"), "easy moves first, 도전 moves last");
const HQ = RQ.fresh();
const seen = new Set();
for (let i = 0; i < 60; i++) RQ.strengthQuest(HQ, RQ.addDays("2026-11-12", i)).forEach((q) => seen.add(q.id));
ok(!seen.has("lunge") && !seen.has("plank") && seen.has("squat") && seen.has("kneeplank") && seen.has("birddog") && !["chair", "row", "calf", "knee", "wallsit"].some((id) => seen.has(id)), "beginner quest never asks for lunge, plank or removed moves");
for (let i = 0; i < 30; i++) RQ.addSnack(HQ, "squat", 10, 20, "2026-11-01"); // 300 squats = 3 badges
const seen2 = new Set();
for (let i = 0; i < 60; i++) RQ.strengthQuest(HQ, RQ.addDays("2026-11-12", i)).forEach((q) => seen2.add(q.id));
ok(RQ.hardUnlocked(HQ) && seen2.has("lunge") && seen2.has("plank"), "after 3 badges the 도전 moves join the quest");
for (let i = 0; i < 60; i++) { const q = RQ.strengthQuest(HQ, RQ.addDays("2026-11-12", i)); if (new Set(q.map((x) => x.id)).size !== 3) fail++; }

// stretching routines
ok(RQ.ROUTINES.length === 3 && RQ.ROUTINES.every((r) => r.items.every((id) => RQ.STRETCH[id])), "3 routines, all moves defined");
const rs = RQ.routineSteps("afterrun");
ok(rs.length === 8 && rs[0].side === "왼쪽" && rs[1].side === "오른쪽" && rs[0].prep === 12 && rs[1].prep === 5 && RQ.routineTotal(rs) === 228, "afterrun = 4 moves x 2 sides, 3:48 (longer get-ready on a new move)");
ok(RQ.ROUTINES.every((r) => { const tt = RQ.routineTotal(RQ.routineSteps(r.id)); return tt >= 180 && tt <= 270; }), "every routine is 3 to 4.5 minutes");
ok(Object.values(RQ.STRETCH).every((x) => x.how && x.how.length === 3 && x.how.every((h) => h.length <= 24) && x.feel), "every stretch has 3 short how-to steps and a feel line");
const FLOOR = ["hamstring", "hipflexor", "catcow", "child", "kneehug", "twist"]; // need a mat or kneeling
ok(RQ.ROUTINE.desk.items.every((id) => !FLOOR.includes(id)) && RQ.ROUTINE.desk.items.length === 5, "office routine has no floor moves");
let rp = RQ.routinePos(rs, 2);
ok(rp.i === 0 && rp.phase === "prep" && rp.left === 10, "starts with a get-ready count (12s on a new move)");
rp = RQ.routinePos(rs, 12 + 12);
ok(rp.i === 0 && rp.phase === "hold" && rp.left === 8, "then the hold");
ok(RQ.routinePos(rs, 33).i === 1 && RQ.routinePos(rs, 33).phase === "prep" && RQ.routinePos(rs, 228).done, "moves on to the other side, ends at total");
const SS = RQ.fresh();
ok(Object.values(RQ.STRETCH).length === 31 && Object.values(RQ.STRETCH).every((x) => RQ.STRETCH_PARTS.some((p) => p[0] === x.part)), "31 stretches, each in a body-part group");
const one = RQ.routineSteps("one:figure4");
ok(one.length === 2 && one[0].prep === 12 && RQ.routineTotal(one) === 12 + 25 + 5 + 25 && RQ.routineOf("one:cobra").items.join() === "cobra" && !RQ.routineOf("one:nope"), "one move on its own, both sides");
ok(RQ.addStretch(RQ.fresh(), "one:cobra", 42, true, "2026-11-12").xp === 5, "a single move gives +5xp");
ok(RQ.addStretch(SS, "afterrun", 228, true, "2026-11-12").xp === 20 && RQ.addStretch(SS, "desk", 60, false, "2026-11-12").xp === 0, "finished routine +20xp, stopped 0");
ok(RQ.stretchesOn(SS, "2026-11-12") === 1 && RQ.minutesOn(SS, "2026-11-12") === 4, "stretch time counts toward today");

// gym machines
const G = RQ.fresh(), GD = "2026-12-08";
ok(RQ.GYM.length === 15 && RQ.GYM.filter((x) => x.level === "hard").length === 3 && RQ.GYM.every((x) => x.kg > 0 && x.inc > 0), "15 gym moves, 3 barbell 도전");
let gr = RQ.gymRoutine(G, GD);
ok(gr.id === "A" && gr.items.map((x) => x.id).join() === "legpress,chestpress,latpull,crunch", "first gym day = full-body routine A");
ok(RQ.gymSuggest(G, "legpress", GD).kg === 40 && RQ.gymSuggest(G, "legpress", GD).why === "first", "first time: light start weight");
let gs = RQ.addGymSet(G, "legpress", 40, 12, 60, GD);
ok(gs.set === 1 && gs.xp === 5 && !gs.exDone && RQ.minutesOn(G, GD) === 1, "one set +5xp, time counts");
RQ.addGymSet(G, "legpress", 40, 12, 120, GD); gs = RQ.addGymSet(G, "legpress", 40, 12, 120, GD);
ok(gs.exDone && gs.xp === 15 + 30 && gs.badges[0] === 1000 && RQ.gymRoutine(G, GD).items[0].done, "3rd set finishes the move +10 (and 1.4 tons = first badge)");
ok(RQ.gymSuggest(G, "legpress", GD).kg === 40, "same day: keep the weight");
let sg = RQ.gymSuggest(G, "legpress", "2026-12-10");
ok(sg.kg === 45 && sg.reps === 8 && sg.why === "up", "3x12 -> next time +5kg, 8 reps");
gs = RQ.addGymSet(G, "legpress", 45, 8, 60, "2026-12-10");
ok(gs.pr && gs.xp === 25, "heavier than before = personal record +20");
ok(!RQ.addGymSet(G, "chestpress", 15, 12, 60, "2026-12-10").pr, "first time on a machine is not a record");
const G2 = RQ.fresh();
[[40, 12], [40, 10], [40, 9]].forEach(([k, n]) => RQ.addGymSet(G2, "legpress", k, n, 90, GD));
sg = RQ.gymSuggest(G2, "legpress", "2026-12-10");
ok(sg.kg === 40 && sg.reps === 12 && sg.why === "same", "not all 12 -> same weight, aim one more rep");
RQ.rateGym(G2, "legpress", "easy", GD);
ok(RQ.gymSuggest(G2, "legpress", "2026-12-10").kg === 40, "easy but a set under 10 reps -> stay");
const G3 = RQ.fresh();
[[40, 12], [40, 11], [40, 10]].forEach(([k, n]) => RQ.addGymSet(G3, "legpress", k, n, 90, GD));
ok(RQ.rateGym(G3, "legpress", "easy", GD).kg === 45, "easy with 10+ reps -> +5kg");
const G4 = RQ.fresh();
[[40, 8], [40, 6], [40, 5]].forEach(([k, n]) => RQ.addGymSet(G4, "legpress", k, n, 90, GD));
ok(RQ.rateGym(G4, "legpress", "hard", GD).kg === 35, "hard and under 8 reps -> -5kg");
// routine clear, rotation, undo
const R1 = RQ.fresh();
let last;
RQ.gymRoutine(R1, GD).items.forEach((it) => { for (let i = 0; i < 3; i++) last = RQ.addGymSet(R1, it.id, 20, 10, 90, GD); });
ok(last.questClear && RQ.gymCleared(R1, GD) && RQ.week(R1, GD).active === 1, "4 moves x 3 sets = routine clear, day counts");
ok(RQ.strengthToday(R1, GD).kind === "gym" && RQ.strengthToday(R1, GD).clear && RQ.strengthToday(R1, GD).got === 4, "home ring shows the gym routine");
ok(RQ.gymRoutine(R1, GD).id === "A" && RQ.gymRoutine(R1, "2026-12-09").id === "B", "next gym day = routine B");
ok(RQ.undoGymSet(R1, RQ.gymRoutine(R1, GD).items[3].id, GD) && !RQ.gymCleared(R1, GD), "undoing a set takes the clear back");
ok(RQ.strengthToday(RQ.fresh(), GD).kind === "gym", "gym tab in use -> gym routine ring");
ok(RQ.strengthToday({ ...RQ.fresh(), smode: "body" }, GD).kind === "body", "bodyweight tab in use -> bodyweight quest ring");
const R6 = RQ.fresh(); R6.gClears = {}; for (let i = 0; i < 6; i++) R6.gClears["2026-11-0" + (i + 1)] = true;
ok(RQ.barUnlocked(R6, GD) && RQ.gymRoutine(R6, GD).items.map((x) => x.id).join() === "bbsquat,chestpress,latpull,crunch", "after 6 routines the barbell joins routine A");
const R6c = { ...R6, gClears: { ...R6.gClears, "2026-11-07": true } };
ok(RQ.gymRoutine(R6c, GD).id === "B" && RQ.gymRoutine(R6c, GD).items.map((x) => x.id).join() === "rdl,shoulderpress,seatedrow,crunch", "routine B with barbell: rdl");
ok(RQ.GYM_ROUTINES.every((r) => r.items.length === 4 && r.items.map(RQ.slotOf).join() === RQ.GYM_SLOTS.join()), "every routine is full body: legs, push, pull, core");
ok(!RQ.gymRoutine(RQ.fresh(), GD).items.some((x) => RQ.GYM_MAP[x.id].level), "beginners never get barbell moves");
ok(RQ.GYM.every((x) => x.how && ["set", "move", "breath"].every((k) => x.how[k].length >= 2 && x.how[k].every((h) => h.length <= 26))), "every machine has short setup / move / breathing steps");
// assist pull-up: less help = progress
const AS = RQ.fresh();
ok(RQ.isAssist("assist") && !RQ.isAssist("latpull") && RQ.gymSuggest(AS, "assist", GD).kg === 35, "assist starts with plenty of help");
[0, 1, 2].forEach(() => RQ.addGymSet(AS, "assist", 35, 12, 60, GD));
ok(RQ.gymSuggest(AS, "assist", "2026-12-10").kg === 30 && RQ.gymSuggest(AS, "assist", "2026-12-10").why === "up", "3x12 on assist -> 5kg less help");
ok(RQ.addGymSet(AS, "assist", 30, 8, 60, "2026-12-10").pr && RQ.gymBest(AS, "assist") === 30, "less help = personal record");
ok(RQ.gymVolume(AS) === 0, "assist weight is not counted as lifted");
const AS2 = RQ.fresh(); [0, 1, 2].forEach(() => RQ.addGymSet(AS2, "assist", 30, 6, 60, GD));
ok(RQ.rateGym(AS2, "assist", "hard", GD).kg === 35, "hard on assist -> more help");
const AS0 = RQ.fresh(); [0, 1, 2].forEach(() => RQ.addGymSet(AS0, "assist", 0, 12, 60, GD));
ok(RQ.gymSuggest(AS0, "assist", "2026-12-10").kg === 0, "0kg help stays 0 (real pull-ups)");
// volume badges
const V = RQ.fresh();
gs = RQ.addGymSet(V, "legpress", 100, 10, 60, GD);
ok(gs.badges.join() === "1000" && RQ.tons(RQ.gymVolume(V)) === "1톤", "1 ton lifted -> badge");

// ---------- treadmill courses ----------
RQ.TREADMILL.forEach((c) => { const p = RQ.planOf("tm:" + c.id); const m = RQ.totalSec(p) / 60;
  ok(p.kind === "tm" && m >= 20 && m <= 31 && p.segs[0][0] === "warm" && p.segs[p.segs.length - 1][0] === "cool" && p.segs.every((x) => x.length === 4 && RQ.TM_SPEED[x[2]] && x[3] >= 0 && x[3] <= 12), "treadmill course " + c.id + " is well formed"); });
ok(RQ.planOf("tm:nope").kind === "run", "unknown treadmill course falls back");
const TS = RQ.fresh();
ok(RQ.tmSpeed(TS, "run") === 8 && RQ.setTmSpeed(TS, "run", 8.5) === 8.5 && RQ.tmSpeed(TS, "run") === 8.5 && RQ.tmSpeed(TS, "walk") === 5, "treadmill speed is per user");
ok(RQ.setTmSpeed(TS, "walk", 99) === RQ.TM_MAX && RQ.setTmSpeed(TS, "walk", 0) === RQ.TM_MIN, "treadmill speed is clamped");
const py = RQ.planOf("tm:pyramid").segs;
ok(RQ.tmAnnounce(RQ.fresh(), py, 0) === "준비 걷기 3분. 속도 5.0, 경사 1로 맞춰요.", "treadmill first cue sets speed and incline");
ok(RQ.tmAnnounce(RQ.fresh(), py, 3) === "경사 걷기 2분. 경사 6으로 바꿔요.", "treadmill cue says only what changes, with 으로");
const tmOut = RQ.finishPlan(TS, "tm:hill", 1500, true, "2026-12-27");
ok(tmOut.xp === RQ.planOf("tm:hill").xp && TS.log[TS.log.length - 1].kind === "tm" && RQ.minutesOn(TS, "2026-12-27") === 25 && TS.runTop === 0, "finished treadmill course: XP, minutes, ladder untouched");

const sch = RQ.tmSchedule(RQ.planOf("tm:pyramid").segs);
ok(sch[0][0] === 0 && sch[1][0] === 180 && sch[1][3] === 2 && sch[sch.length - 1][1] === "끝" && sch[sch.length - 1][0] === 24 * 60 && sch.length === 12, "pyramid clock sheet: a row per incline change");
const schB = RQ.tmSchedule(RQ.planOf("tm:brisk").segs);
ok(schB.length === 4 && schB[1][0] === 180 && schB[2][1] === "마무리 걷기", "brisk clock sheet: warm, brisk, cool, end");
const TR = RQ.fresh();
const tr1 = RQ.addTreadmill(TR, "tm:hill", 25, 2.1, 180, "2026-12-27");
ok(tr1.xp === 25 * RQ.TM_XP_PER_MIN && TR.log[0].km === 2.1 && TR.log[0].kcal === 180 && RQ.minutesOn(TR, "2026-12-27") === 25 && tr1.kmMore === null, "treadmill record after the workout");
const tr2 = RQ.addTreadmill(TR, "tm:hill", 25, 2.35, 0, "2026-12-29");
ok(tr2.kmMore === 0.25 && TR.log[1].kcal === undefined && RQ.tmLabel("tm:hill") === "경사 걷기" && RQ.tmLabel("tm:free") === "자유 운동", "treadmill record compares with last time");

// swapping a busy machine
const SW = RQ.fresh(), SD = "2026-12-28";
const altsP = RQ.gymAlts(SW, SD, "A:1");
ok(altsP.includes("shoulderpress") && altsP.includes("pushdown") && !altsP.includes("chestpress") && !altsP.includes("bench") && RQ.gymAlts(SW, SD, "A:3").length === 0, "alternatives: same body part, no barbell yet, core has none");
ok(RQ.swapGym(SW, SD, "A:1", "shoulderpress", false) && RQ.gymRoutine(SW, SD).items[1].id === "shoulderpress" && RQ.gymRoutine(SW, SD).items[1].swapped, "swap for today");
ok(RQ.gymRoutine(SW, "2026-12-29").items[1].id === "chestpress", "a today-only swap is gone the next day");
RQ.swapGym(SW, SD, "A:2", "assist", true);
ok(RQ.gymRoutine(SW, "2026-12-30").items[2].id === "assist", "keep = next time too");
RQ.swapGym(SW, SD, "A:2", "latpull", false);
ok(RQ.gymRoutine(SW, "2026-12-30").items[2].id === "latpull" && !RQ.gymRoutine(SW, SD).items[2].swapped, "picking the routine's machine undoes the swap");
RQ.gymRoutine(SW, SD).items.forEach((it) => { for (let i = 0; i < 3; i++) RQ.addGymSet(SW, it.id, 20, 10, 90, SD); });
ok(RQ.gymCleared(SW, SD), "a routine with a swapped machine still clears");

// picking the routine each day
const PK = RQ.fresh(), P1 = "2026-12-28", P2 = "2026-12-30", P3 = "2027-01-01";
ok(RQ.gymNext(PK, P1) === "A" && RQ.pickGym(PK, P1, "B") && RQ.gymRoutine(PK, P1).id === "B" && RQ.gymRoutine(PK, P2).id === "A", "pick B today; the pick is for today only");
RQ.gymRoutine(PK, P1).items.forEach((it) => { for (let i = 0; i < 3; i++) RQ.addGymSet(PK, it.id, 20, 10, 90, P1); });
ok(PK.gClears[P1] === "B" && RQ.gymNext(PK, P2) === "A" && !RQ.pickGym(PK, P1, "A") && RQ.gymRoutine(PK, P1).id === "B", "after finishing B the next suggestion is A; a finished day can't switch");
RQ.pickGym(PK, P2, "B"); RQ.gymRoutine(PK, P2).items.forEach((it) => { for (let i = 0; i < 3; i++) RQ.addGymSet(PK, it.id, 20, 10, 90, P2); });
ok(RQ.gymNext(PK, P3) === "A", "B twice in a row -> A is suggested");
ok(RQ.gymNext({ ...RQ.fresh(), gClears: { "2026-11-01": true } }, P1) === "B", "old saves (true) still rotate by count");

// quick record: weight x reps x sets in one go
const QK = RQ.fresh(), QKD = "2026-12-28";
const q1 = RQ.addGymSets(QK, "legpress", 40, 12, 3, QKD);
ok(q1.sets === 3 && q1.exDone && RQ.gymSets(QK, "legpress", QKD).length === 3 && RQ.minutesOn(QK, QKD) === 6 && q1.xp === 3 * RQ.GYM_SET_XP + RQ.GYM_DONE_XP + RQ.BADGE_XP && q1.badges[0] === 1000, "3 sets typed in at once: done, 6 minutes, XP");
RQ.gymRoutine(QK, QKD).items.slice(1).forEach((it) => RQ.addGymSets(QK, it.id, 20, 10, 3, QKD));
ok(RQ.gymCleared(QK, QKD) && RQ.gymSuggest(QK, "legpress", "2026-12-30").kg === 45, "quick records clear the routine and feed the next weight");
ok(RQ.addGymSets(RQ.fresh(), "crunch", 15, 10, 99, QKD).sets === 10, "at most 10 sets at once");

{ // every machine has its painted start/end picture, and the art uses it
  const fs = require("fs"), path = require("path"), ART = require("../art.js");
  const missing = RQ.GYM.filter((g) => [0, 1].some((f) => !fs.existsSync(path.join(__dirname, "..", "img", "gym", g.id + "-" + f + ".webp"))));
  ok(missing.length === 0, "gym pictures missing: " + missing.map((g) => g.id).join(","));
  ok(RQ.GYM.every((g) => ART.gym(g.id, 1).includes('href="img/gym/' + g.id + '-1.webp"')), "gym art points at the picture");
}
{ // yoga: the pelvis routine uses the same follow-along engine, its new moves repeat slowly and have two pictures
  const y = RQ.YOGA_ROUTINES[0], ART = require("../art.js");
  ok(y && RQ.routineOf(y.id) === y && y.items.every((id) => RQ.STRETCH[id]), "yoga routine resolves and every move exists");
  ok(["hiprock", "hipdrop"].every((id) => RQ.STRETCH[id].yoga && ART.STRETCHES.includes(id) && ART.st(id, 0) !== ART.st(id, 1)), "moving yoga moves have start and end pictures");
  const fs = require("fs"), path = require("path");
  ok(["hiprock", "hipdrop", "catcow", "headknee", "scapula", "neckw", "chinroll"].every((id) => [0, 1].every((f) => fs.existsSync(path.join(__dirname, "..", "img", "yoga", id + "-" + f + ".webp")))), "yoga pictures exist");
  const missing = Object.keys(RQ.STRETCH).filter((id) => !fs.existsSync(path.join(__dirname, "..", "img", "yoga", id + "-1.webp")) || !ART.st(id, 0).includes("img/yoga/" + id + "-"));
  ok(RQ.TREADMILL.every((c) => fs.existsSync(path.join(__dirname, "..", "img", "tm", c.id + "-1.webp")) && ART.tm(c.id).includes("img/tm/" + c.id + "-1.webp")), "every treadmill course has a picture");
  ok(["run", "walk", "fast", "stretch", "tired", "cheer"].every((k) => fs.existsSync(path.join(__dirname, "..", "img", "run", k + "-1.webp")) && ART.svg(k).includes("img/run/" + k + "-1.webp")), "every walk/run scene has a picture");
  ok(missing.length === 0, "every stretch has a painted picture" + (missing.length ? " (missing: " + missing.join(",") + ")" : ""));
  const st = RQ.routineSteps(y.id); ok(st.length === 7 && st.filter((x) => x.id === "hipdrop").map((x) => x.side).join() === "왼쪽,오른쪽", "hip drop runs both sides");
}
console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
