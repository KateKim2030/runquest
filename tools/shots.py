"""Phone screenshots of app states via headless Edge (one 375px iframe per state).
Needs the app served at http://localhost:8766 (python -m http.server 8766 in the app folder).
Usage: python tools/shots.py <app dir> <out.png> [height] [name filter, e.g. "stretch"]"""
import json, pathlib, subprocess, sys, time

app = pathlib.Path(sys.argv[1])
out = pathlib.Path(sys.argv[2]).resolve()
H = int(sys.argv[3]) if len(sys.argv) > 3 else 780
sd = app / "shots"; sd.mkdir(exist_ok=True)
T = time.strftime("%Y-%m-%d")

def st(**kw):
    s = {"v": 1, "started": True, "cleared": 0, "xp": 0, "log": [], "voice": False, "safetyOk": True,
         "runTop": 0, "runNext": 0, "mode": "strength", "smode": "gym"}
    s.update(kw); return s

def gl(day, gym, kg, reps):
    return [{"day": day, "kind": "gymset", "gym": gym, "kg": kg, "reps": r, "sec": 120, "done": True, "xp": 5} for r in reps]

Y = "2026-12-05"
hist = gl(Y, "legpress", 40, [12, 12, 12]) + gl(Y, "chestpress", 15, [12, 10, 9]) + gl(Y, "latpull", 25, [10, 10, 8])
today_g = gl(T, "legpress", 45, [8, 8])
STATES = {
    "1_intro": (None, ""),
    "2_home_gym": (st(xp=320, log=hist), ""),
    "3_gym_list": (st(log=hist), "scrollTo(0,700)"),
    "4_gym_list2": (st(log=hist), "scrollTo(0,1500)"),
    "5_gym_first": (st(), 'startGym("legext")'),
    "5b_gym_reardelt": (st(), 'startGym("reardelt")'),
    "5c_gym_crunch": (st(), 'startGym("crunch");G.restEnd=0;document.getElementById("gy-b").classList.remove("off");document.getElementById("gy-a").classList.add("off")'),
    "5d_gym_assist": (st(log=gl(Y, "assist", 35, [12, 12, 12])), 'startGym("assist")'),
    "5e_gym_newlist": (st(), "scrollTo(0,1350)"),
    "5f_howto_set": (st(), 'startGym("legpress");G.guide="set";gyDraw()'),
    "5g_howto_move": (st(), 'startGym("latpull");G.guide="move";gyDraw()'),
    "5h_howto_breath_rest": (st(log=gl(T, "chestpress", 15, [12])), 'startGym("chestpress");G.restLen=90;G.restEnd=Date.now()+64e3;G.guide="breath";gyDraw()'),
    "6_gym_up": (st(log=hist), 'startGym("legpress")'),
    "7_gym_rest": (st(log=hist), 'startGym("chestpress");gySet();G.restEnd=Date.now()+72e3;gyTick()'),
    "8_gym_done": (st(log=hist + today_g, xp=200), 'startGym("legpress");gySet()'),
    "9_ring": (st(log=hist + today_g), "render()"),
    "10_body": (st(smode="body"), ""),
    "11_cardio": (st(mode="cardio", runTop=2, runNext=2), ""),
    "12_cardio_low": (st(mode="cardio", runTop=2, runNext=1), "scrollTo(0,9999)"),
    "13_plan_sheet": (st(mode="cardio", runTop=2, runNext=2), 'openPlan("run:2")'),
    "14_run": (st(mode="cardio"), 'startRun("run:2");R.startAt-=200e3;tick()'),
    "15_walk": (st(mode="cardio"), 'startRun("walk:20");R.startAt-=610e3;tick()'),
    "16_run_clear": (st(mode="cardio", runTop=2, runNext=2, xp=200), 'startRun("run:2");R.startAt-=(24*60+1)*1e3;tick()'),
    "17_stretch": (st(mode="stretch"), ""),
    "17b_stretch_guide": (st(mode="stretch"), 'openStretchGuide("afterrun")'),
    "17c_stretch_guide_desk": (st(mode="stretch"), 'openStretchGuide("desk","seattwist")'),
    "17d_stretch_prep": (st(mode="stretch"), 'startStretch("afterrun");STR.startAt-=4e3;strTick()'),
    "17f_stretch_one_list": (st(mode="stretch"), "scrollTo(0,1650)"),
    "17g_stretch_one_list2": (st(mode="stretch"), "scrollTo(0,2350)"),
    "17h_stretch_one_sheet": (st(mode="stretch"), 'openStretchGuide("one:figure4")'),
    "17i_stretch_one_run": (st(mode="stretch"), 'startStretch("one:chintuck");STR.startAt-=15e3;strTick()'),
    "17e_stretch_hold": (st(mode="stretch"), 'startStretch("bed");STR.startAt-=20e3;strTick()'),
    "18_log": (st(xp=900, log=hist + today_g + [{"day": T, "kind": "run", "plan": "run:1", "sec": 1440, "done": True, "xp": 240, "rating": "ok"}], gClears={Y: True}), 'go("log")'),
    "19_log_badges": (st(xp=900, log=hist + today_g), 'go("log");scrollTo(0,560)'),
}
if len(sys.argv) > 4: STATES = {k: v for k, v in STATES.items() if any(f in k for f in sys.argv[4].split("|"))}
for name, (state, act) in STATES.items():
    # The app's state comes from the page itself (not shared localStorage), so iframes can't race each other.
    init = "RQ.fresh()" if state is None else "Object.assign(RQ.fresh()," + json.dumps(state) + ")"
    js = ("fetch('../index.html').then(r=>r.text()).then(h=>{"
          "h=h.replace('<head>','<head><base href=\"../\">')"
          ".replace('let S = RQ.load(localStorage);','let S = ' + " + json.dumps(init) + " + ';')"
          ".replace('localStorage.getItem(RUNKEY)','null')"
          ".replace('</body>','<script>setTimeout(()=>{' + " + json.dumps(act) + " + '},300)<\\/script></body>');"
          "document.open();document.write(h);document.close();});")
    (sd / f"{name}.html").write_text("<script>" + js + "</script>", encoding="utf-8")

frames = "".join(f'<iframe src="{n}.html" width="375" height="{H}" style="border:0;margin:6px"></iframe>' for n in STATES)
(sd / "wrap.html").write_text(f'<!doctype html><body style="margin:0;background:#666;white-space:nowrap">{frames}</body>', encoding="utf-8")
edge = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
out.unlink(missing_ok=True)
prof = out.parent / f"edge_profile_{time.time_ns()}"
subprocess.run([edge, "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={prof}", "--virtual-time-budget=5000",
                "--hide-scrollbars", f"--window-size={len(STATES) * 387 + 12},{H + 12}", f"--screenshot={out}",
                "http://localhost:8766/shots/wrap.html"], capture_output=True, timeout=120)
for _ in range(20):
    if out.exists(): break
    time.sleep(0.5)
print("ok" if out.exists() else "failed", out)
