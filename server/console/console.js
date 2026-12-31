"use strict";

const SOURCE = "https://github.com/JustinMarxGit/mangastash";
const APK = SOURCE + "/releases/latest/download/mangastash-extension.apk";

// The address above as a QR code. Made with: qrencode -t SVG -m 2 -l M --rle --svg-path ADDRESS
const APK_QR = "M0,0h7M8,0h1M15,0h3M19,0h3M23,0h1M25,0h1M28,0h2M31,0h2M34,0h7M0,1h1M6,1h1M8,1h1M12,1h1M18,1h1M23,1h1M25,1h1M28,1h1M30,1h1M34,1h1M40,1h1M0,2h1M2,2h3M6,2h1M11,2h2M14,2h1M17,2h1M19,2h1M23,2h2M28,2h1M32,2h1M34,2h1M36,2h3M40,2h1M0,3h1M2,3h3M6,3h1M8,3h1M12,3h2M16,3h1M21,3h1M23,3h2M26,3h2M29,3h3M34,3h1M36,3h3M40,3h1M0,4h1M2,4h3M6,4h1M9,4h1M11,4h6M19,4h1M21,4h2M24,4h1M26,4h4M31,4h1M34,4h1M36,4h3M40,4h1M0,5h1M6,5h1M10,5h1M12,5h2M19,5h3M28,5h5M34,5h1M40,5h1M0,6h7M8,6h1M10,6h1M12,6h1M14,6h1M16,6h1M18,6h1M20,6h1M22,6h1M24,6h1M26,6h1M28,6h1M30,6h1M32,6h1M34,6h7M8,7h4M13,7h1M16,7h5M22,7h1M26,7h1M28,7h3M32,7h1M0,8h1M2,8h2M5,8h3M10,8h2M14,8h1M16,8h4M28,8h4M34,8h1M37,8h1M39,8h2M1,9h1M7,9h2M11,9h1M13,9h1M15,9h2M18,9h4M23,9h2M28,9h5M34,9h3M38,9h1M40,9h1M1,10h4M6,10h1M8,10h4M13,10h3M17,10h2M20,10h1M22,10h3M26,10h1M28,10h1M30,10h1M33,10h2M36,10h1M38,10h2M0,11h1M2,11h2M7,11h3M12,11h1M14,11h3M18,11h3M24,11h3M32,11h1M39,11h2M3,12h1M6,12h1M11,12h2M14,12h1M17,12h1M20,12h1M22,12h6M29,12h1M31,12h1M35,12h1M37,12h2M0,13h1M4,13h1M12,13h1M16,13h3M20,13h1M23,13h2M29,13h1M31,13h1M33,13h2M38,13h1M40,13h1M0,14h1M3,14h1M5,14h6M13,14h2M16,14h2M19,14h3M23,14h1M25,14h2M29,14h4M34,14h2M37,14h4M0,15h1M2,15h2M7,15h1M10,15h1M14,15h2M21,15h3M31,15h2M34,15h1M37,15h1M39,15h1M0,16h2M4,16h1M6,16h2M9,16h2M15,16h1M18,16h1M20,16h3M25,16h3M30,16h3M36,16h2M39,16h2M1,17h2M9,17h3M15,17h2M20,17h6M27,17h1M29,17h1M32,17h2M35,17h1M37,17h1M39,17h1M1,18h3M5,18h2M11,18h1M14,18h3M18,18h1M22,18h1M27,18h3M36,18h2M0,19h1M5,19h1M7,19h2M10,19h3M16,19h3M21,19h1M23,19h1M27,19h3M35,19h1M37,19h3M1,20h1M6,20h3M11,20h3M16,20h1M19,20h2M24,20h2M27,20h1M29,20h3M34,20h1M36,20h1M38,20h1M40,20h1M1,21h1M9,21h1M11,21h2M14,21h4M19,21h2M23,21h1M25,21h2M28,21h9M38,21h3M0,22h2M3,22h1M5,22h2M10,22h1M16,22h1M18,22h1M21,22h1M23,22h3M28,22h2M33,22h1M38,22h2M2,23h1M5,23h1M7,23h1M9,23h1M11,23h1M13,23h1M19,23h1M22,23h4M27,23h2M30,23h3M34,23h2M39,23h2M1,24h1M3,24h2M6,24h1M8,24h1M10,24h1M12,24h1M15,24h1M20,24h1M22,24h8M31,24h1M33,24h1M35,24h1M37,24h2M40,24h1M0,25h2M4,25h2M7,25h1M10,25h1M13,25h1M15,25h1M17,25h1M19,25h1M21,25h2M24,25h1M26,25h7M34,25h1M37,25h2M40,25h1M0,26h2M3,26h1M5,26h5M11,26h3M15,26h1M17,26h1M19,26h2M24,26h1M28,26h5M34,26h2M37,26h1M39,26h2M0,27h1M2,27h1M4,27h2M8,27h2M11,27h2M19,27h1M21,27h1M23,27h1M26,27h2M31,27h2M34,27h4M0,28h2M6,28h2M9,28h2M12,28h1M14,28h3M20,28h3M24,28h2M27,28h1M30,28h4M35,28h3M39,28h2M1,29h2M4,29h2M9,29h1M11,29h1M15,29h3M19,29h2M22,29h1M27,29h1M29,29h1M32,29h1M35,29h1M37,29h2M0,30h1M2,30h2M6,30h1M9,30h1M11,30h1M16,30h1M18,30h2M21,30h1M25,30h3M29,30h1M32,30h4M3,31h1M8,31h2M11,31h1M13,31h1M15,31h1M17,31h1M19,31h1M22,31h2M29,31h1M32,31h1M34,31h1M37,31h4M1,32h4M6,32h2M9,32h1M16,32h2M20,32h2M26,32h1M28,32h3M32,32h6M39,32h1M8,33h4M13,33h3M17,33h7M25,33h1M28,33h1M30,33h1M32,33h1M36,33h2M39,33h2M0,34h7M8,34h2M15,34h1M18,34h1M23,34h3M29,34h1M31,34h2M34,34h1M36,34h1M38,34h2M0,35h1M6,35h1M8,35h1M10,35h4M17,35h1M24,35h1M30,35h1M32,35h1M36,35h1M39,35h2M0,36h1M2,36h3M6,36h1M10,36h1M12,36h2M15,36h2M21,36h1M23,36h2M26,36h1M28,36h2M32,36h5M38,36h1M40,36h1M0,37h1M2,37h3M6,37h1M8,37h4M13,37h1M17,37h1M19,37h1M22,37h1M26,37h6M36,37h4M0,38h1M2,38h3M6,38h1M8,38h1M10,38h1M13,38h4M19,38h2M30,38h1M32,38h1M35,38h1M37,38h1M39,38h2M0,39h1M6,39h1M9,39h1M11,39h1M15,39h4M20,39h3M24,39h1M26,39h2M30,39h1M32,39h1M34,39h1M36,39h2M39,39h1M0,40h7M8,40h1M13,40h1M16,40h3M21,40h2M25,40h1M30,40h5M39,40h1";

const page = document.getElementById("page");
const tabs = document.getElementById("tabs");
const said = document.getElementById("said");
let me = null;
let leave = () => {};   // stops whatever the current page keeps running

/** Builds an element. Text is always set as text, so names from files can't become markup. */
function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (key === "class") node.className = value;
    else if (key in node && typeof value !== "string") node[key] = value;
    else if (value != null) node.setAttribute(key, value);
  }
  node.append(...kids.flat().filter((kid) => kid != null && kid !== false));
  return node;
}

/** Shows a short message. Good news leaves by itself; a problem stays until it is closed or something else is said. */
let quiet;
function say(text, problem) {
  clearTimeout(quiet);
  said.classList.toggle("problem", Boolean(problem));
  said.replaceChildren(text, ...(problem ? [el("button", { class: "quiet", onclick: () => said.replaceChildren() }, "Close")] : []));
  if (!problem) quiet = setTimeout(() => said.replaceChildren(), 5000);
}
const fail = (error) => say(error.message, true);

async function api(method, path, body) {
  let answer;
  try {
    answer = await fetch("/api/admin/" + path, {
      method,
      headers: { "X-MangaStash": "1", ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("The server isn't answering. Is it still running?");
  }
  const data = await answer.json().catch(() => ({}));
  if (answer.status === 401 && path !== "login" && path !== "password") { start(); throw new Error("You were signed out."); }
  if (!answer.ok) throw new Error(data.error || `The server answered ${answer.status}.`);
  return data;
}

/** Runs a button's work once, keeps it from being pressed twice, and reports a failure. */
async function act(button, work, done) {
  button.disabled = true;
  try { await work(); if (done) say(done); } catch (error) { fail(error); } finally { button.disabled = false; }
}

function field(label, name, props = {}, hint) {
  const id = props.id || "f-" + name;
  return el("div", { class: "grow" }, el("label", { for: id }, label),
    el("input", { id, name, "aria-describedby": hint ? id + "-hint" : null, ...props, id }),
    hint && el("p", { class: "hint", id: id + "-hint" }, hint));
}

/** A form that shows its own error and hands its values to `send`. */
function form(props, send, ...kids) {
  const wrong = el("p", { class: "wrong", role: "alert", hidden: true });
  return el("form", {
    ...props,
    onsubmit: async (event) => {
      event.preventDefault();
      const button = event.target.querySelector("button.main, button:not([type])");
      wrong.hidden = true;
      button.disabled = true;
      try { await send(Object.fromEntries(new FormData(event.target)), event.target); } catch (error) { wrong.textContent = error.message; wrong.hidden = false; } finally { button.disabled = false; }
    },
  }, ...kids, wrong);
}

function ago(then, now) {
  const minutes = Math.max(0, Math.floor((now - then) / 60));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h ago`;
  return new Date(then * 1000).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

/** A tick box that shows what was typed in the form's password fields. */
function reveal() {
  return el("label", { class: "tick" }, el("input", { type: "checkbox", onchange: (event) => {
    for (const input of event.target.form.querySelectorAll("[autocomplete$=password]")) input.type = event.target.checked ? "text" : "password";
  } }), "Show password");
}

/** Works over plain HTTP too, where browsers don't offer the clipboard directly. */
async function copy(text) {
  try { return await navigator.clipboard.writeText(text); } catch { /* not offered or not allowed: the old way still works */ }
  const box = el("textarea", { class: "offstage", readOnly: true }, text);
  document.body.append(box);
  box.select();
  const copied = document.execCommand("copy");
  box.remove();
  if (!copied) throw new Error("This browser won't copy. Select the text and copy it yourself.");
}

// A phone can't reach the server under the names the server has for itself
const onServer = /^(localhost|127\..*|\[::1\])$/.test(location.hostname);
const phoneAddress = () => (onServer
  ? ["Use the server's address on your network, like ", el("code", {}, `http://192.168.1.10:${location.port || 80}`), ". ", el("code", {}, location.host), " only works on the server itself."]
  : ["Server address: ", el("code", {}, location.origin)]);

/** One small page for each page that is in. */
function strip(job) {
  const row = el("div", { class: "strip", "aria-hidden": "true" });
  // A whole volume counts in percent: 25 little pages of 4 percent each
  const size = job.number ? 1 : 4;
  const done = Math.floor(job.done / size);
  for (let i = 0; i < Math.ceil(job.total / size); i++) row.append(el("i", { class: i < done ? "in" : i === done ? "next" : "" }));
  return row;
}

function howFar(job) {
  if (job.state === "queued") return "Waiting for its turn.";
  if (!job.total) return "Asking the source for its pages";
  if (job.number) return `Page ${Math.min(job.done + 1, job.total)} of ${job.total}`;
  return job.done < 80 ? `Downloading the volume, ${job.done}%` : `Taking out the pages, ${job.done}%`;
}

const chapterName = (job) => (job.number ? `Chapter ${job.number}` : job.title);

// Signing in

let typed = "";   // so a first sign-in needn't enter the default password twice; forgotten right after

function signIn(hello) {
  page.replaceChildren(
    el("h1", {}, "MangaStash"),
    hello.fresh && el("p", { class: "note" }, "First time here? Sign in as ", el("code", {}, "admin"), " with the password ", el("code", {}, "mangastash"), ". You'll choose your own password next."),
    form({}, async (values) => { await api("POST", "login", values); typed = values.password; await start(); },
      field("Username", "username", { autocomplete: "username", autocapitalize: "none", required: true }),
      field("Password", "password", { type: "password", autocomplete: "current-password", required: true }),
      reveal(),
      el("button", { class: "main" }, "Sign in")),
    el("details", {}, el("summary", {}, "Can't sign in?"),
      el("p", {}, "Ask an admin of this server to set a new password for you. If you are the only admin, run ", el("code", {}, "mangastash reset-admin"), " with the server's data folder on the server.")),
  );
  page.querySelector("input").focus();
}

function passwordForm(button, after, current) {
  return form({ class: "narrow" }, async (values, node) => {
    if (values.new !== values.again) throw new Error("The two new passwords are different.");
    await api("POST", "password", { current: values.current, new: values.new });
    node.reset();
    await after();
  },
  el("input", { name: "username", autocomplete: "username", value: me.user, hidden: true }),
  current ? el("input", { type: "hidden", name: "current", value: current }) : field("Current password", "current", { type: "password", autocomplete: "current-password", required: true }),
  field("New password", "new", { type: "password", autocomplete: "new-password", required: true, minlength: "10" }, "At least 10 characters. A few random words work well."),
  field("New password again", "again", { type: "password", autocomplete: "new-password", required: true }),
  reveal(),
  el("button", { class: "main" }, button));
}

function firstPassword() {
  page.replaceChildren(
    el("h1", {}, "Choose your password"),
    el("p", {}, "The password you just used comes with every MangaStash server, so anyone could guess it. Nothing else opens until you pick your own."),
    passwordForm("Save and continue", async () => { await start(); }, typed),
  );
  typed = "";
  page.querySelector("input:not([type=hidden]):not([hidden])").focus();
}

// Downloads

/** The volume being bound. It spins while pages come in, gets thicker with each one, and settles cover-first when done. */
function volume() {
  const image = el("img", { alt: "" });
  const spine = el("div", { class: "spine" });
  const book = el("div", { class: "volume" },
    el("div", { class: "cover" }, el("p", {}, "MangaStash"), image), el("div", { class: "back" }, el("span", {}, "MangaStash")),
    spine, el("div", { class: "pages" }), el("div", { class: "lid up" }), el("div", { class: "lid down" }));
  const stage = el("div", { class: "stage", "aria-hidden": "true" }, book);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let angle = -28, speed = 0, spinning = false, last = 0, frame = 0, thick = 0.6, goal = 0.6;

  const draw = () => {
    book.style.transform = `rotateX(-8deg) rotateY(${angle}deg)`;
    book.style.setProperty("--t", `${thick}rem`);
  };
  const tick = (time) => {
    const step = Math.min(0.05, (time - last) / 1000 || 0);
    last = time;
    thick += (goal - thick) * Math.min(1, step * 5);
    if (spinning && !still.matches) {
      speed += (150 - speed) * Math.min(1, step * 1.5);
      angle += speed * step;
    } else {
      // Come to rest showing the cover, never turning backwards
      let rest = -28;
      while (rest < angle - 1) rest += 360;
      speed = Math.max(60, speed * (1 - step * 0.6));
      angle = still.matches ? -28 : Math.min(rest, angle + Math.min(speed, (rest - angle) * 3) * step);
      if (rest - angle < 0.2 && Math.abs(goal - thick) < 0.01) { angle = -28; speed = 0; draw(); frame = 0; return; }
    }
    draw();
    frame = requestAnimationFrame(tick);
  };
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  let pages = 0, showing = 0, job = 0;
  draw();
  return {
    stage,
    show(series, title, now) {
      if (series && series !== showing) { showing = series; image.src = `/api/ext/series/${series}/cover`; spine.textContent = title; }
      image.hidden = !showing;
      spinning = Boolean(now);
      if (now) {
        if (job === now.id && now.done > pages && !still.matches) {
          const leaf = el("div", { class: "leaf", onanimationend: () => leaf.remove() });
          stage.append(leaf);
        }
        job = now.id;
        pages = now.done;
      }
      goal = now ? 0.6 + 2.2 * (now.total ? now.done / now.total : 0) : showing ? 2.8 : 0.6;
      wake();
    },
    stop() { cancelAnimationFrame(frame); },
  };
}

/** What is left to do on a new server. Gone once the first chapter has been downloaded. */
function firstSteps(data) {
  const step = (done, title, text) => el("li", { class: done ? "done" : "" }, el("div", {}, el("strong", {}, title), done ? el("span", { class: "tag" }, "Done") : el("p", {}, text)));
  return el("section", {}, el("h2", {}, "Finish setting up"), el("ol", { class: "steps" },
    step(data.library !== "unset", "Choose your library folder", "Where your manga is kept."),
    step(data.phones > 0, "Connect a phone", "Install the extension in Mihon and sign in."),
    step(false, "Download a chapter", "Watch the first one arrive on the server.")),
  el("p", {}, el("a", { class: "go", href: "#setup" }, "Continue the setup tour")));
}

async function downloadsPage() {
  const book = volume();
  const now = el("div", { class: "now" });
  const rest = el("div");
  page.replaceChildren(el("h1", {}, "Downloads"), el("div", { class: "bench" }, book.stage, now), rest);
  let seen = "", timer = 0, gone = false, refresh = () => {};

  const line = (job, small, ...tail) => el("li", {}, el("div", { class: "what" }, `${job.series}, ${chapterName(job)}`, small), ...tail);
  const press = (label, path, done) => el("button", { class: "quiet", onclick: (event) => act(event.target, async () => { await api("POST", path); await refresh(); }, done) }, label);

  const draw = (data) => {
    const working = data.jobs.find((job) => job.state === "working");
    const latest = working || data.recent[0];
    book.show(latest?.series_id, latest?.series, working);
    const waiting = data.jobs.filter((job) => job.state === "queued");
    const failed = data.jobs.filter((job) => job.state === "failed");
    document.getElementById("holding").textContent = `${data.chapters} ${data.chapters === 1 ? "chapter" : "chapters"} in ${data.series} series`;

    const kept = JSON.stringify([data.jobs, data.recent, data.library, data.phones, Math.floor(data.now / 60)]);
    if (kept === seen) return;
    seen = kept;

    if (working) {
      now.replaceChildren(
        el("p", { class: "lead" }, working.series), el("h2", {}, chapterName(working)),
        working.number && working.title ? el("p", {}, working.title) : "",
        el("p", {}, howFar(working)), strip(working));
    } else if (data.library === "unset") {
      now.replaceChildren(el("h2", {}, "No library folder yet"), el("p", {}, "Downloads can start once MangaStash knows where to keep them."));
    } else if (data.library === "missing") {
      now.replaceChildren(el("h2", {}, "Your library is offline"), el("p", {}, `The library folder can't be found. If it is a network share, check that it is switched on and mounted. ${waiting.length ? "Waiting chapters continue by themselves when it is back." : "Nothing has been deleted."}`), el("p", {}, el("a", { href: "#library" }, "Look at the folder")));
    } else {
      now.replaceChildren(el("h2", {}, waiting.length ? "Starting" : data.recent.length ? "All caught up" : "Ready for the first chapter"), el("p", {}, waiting.length ? "The next chapter starts in a moment." : data.recent.length ? "Press Download on a chapter in Mihon and you can watch it arrive here." : "This book fills up as its pages arrive."));
    }

    rest.replaceChildren(
      ...(data.recent.length || working || waiting.length ? [] : [firstSteps(data)]),
      ...(failed.length ? [el("section", {}, el("div", { class: "head" }, el("h2", {}, `Didn't finish (${failed.length})`), failed.length > 1 && el("button", { onclick: (event) => act(event.target, async () => {
        for (const job of failed) await api("POST", `downloads/${job.id}/retry`);
        await refresh();
      }, "All back in the queue.") }, "Try all again")), el("ul", { class: "lines" }, failed.map((job) =>
        line(job, el("small", { class: "wrong" }, job.error), press("Try again", `downloads/${job.id}/retry`, "Back in the queue."), press("Remove", `downloads/${job.id}/dismiss`)))))] : []),
      ...(waiting.length ? [el("section", {}, el("h2", {}, `Waiting (${waiting.length})`), el("ul", { class: "lines" }, waiting.map((job) =>
        line(job, job.number && el("small", {}, job.title), press("Remove", `downloads/${job.id}/dismiss`)))))] : []),
      ...(data.recent.length ? [el("section", {}, el("h2", {}, "Added lately"), el("ul", { class: "lines" }, data.recent.map((job) =>
        line(job, job.number && el("small", {}, job.title), el("span", { class: "when" }, `${job.total} pages, ${ago(job.updated_at, data.now)}`)))))] : []),
    );
  };
  refresh = async () => { const data = await api("GET", "downloads"); if (!gone) draw(data); };
  let lost = false;
  const loop = async () => {
    if (!document.hidden) try {
      await refresh();
      if (lost && !gone) say("The server is back.");
      lost = false;
    } catch (error) { if (!gone && !lost) fail(error); lost = true; }
    if (!gone) timer = setTimeout(loop, 1000);
  };
  leave = () => { gone = true; clearTimeout(timer); book.stop(); };
  await loop();
}

// The setup tour

const TOUR = ["Library", "People", "Phone", "First chapter", "Done"];

/** Asks again every second or so until the page is left. */
function follow(ask) {
  let gone = false, timer = 0;
  const loop = async () => {
    if (!document.hidden) try { await ask(() => gone); } catch { /* the next round tries again */ }
    if (!gone) timer = setTimeout(loop, 1200);
  };
  leave = () => { gone = true; clearTimeout(timer); };
  return loop();
}

async function tourPage() {
  const saved = await api("GET", "settings");
  let at = Number(location.hash.split("-")[1]);
  if (!(at >= 1 && at <= TOUR.length)) {
    // Carry on at the first thing that isn't done yet
    const data = await api("GET", "downloads");
    at = saved.state === "unset" ? 1 : !data.phones ? 2 : data.recent.length ? 5 : 4;
  }
  if (saved.state === "unset") at = 1;
  history.replaceState(null, "", `#setup-${at}`);
  const body = el("div", { class: "scene" });
  page.replaceChildren(
    el("ol", { class: "board", "aria-label": "Steps" }, TOUR.map((name, i) => el("li", { class: i + 1 < at ? "past" : "", "aria-current": i + 1 === at ? "step" : null },
      i + 1 < at ? el("a", { href: `#setup-${i + 1}` }, name) : name))),
    body,
    ...(at < 5 ? [el("p", { class: "aside" }, el("a", { href: saved.state === "unset" ? "#library" : "#downloads" }, "Leave the tour"), " You can pick it up again from Downloads or Account.")] : []));
  await [tourLibrary, tourPeople, tourPhone, tourChapter, tourDone][at - 1](body, saved);
}

const onward = (at, label, main = true) => el("a", { class: main ? "go" : "go plain", href: `#setup-${at}` }, label);

async function tourLibrary(body, saved) {
  const listing = async (path) => { try { return (await api("POST", "folders", { path })).folders; } catch { return null; } };
  const use = async (folder) => {
    await api("POST", "settings", { library: folder, outside: saved.outside });
    await show(true);
  };
  if (saved.state !== "unset" && !body.dataset.change) {
    const count = el("p", { role: "status" });
    body.replaceChildren(
      el("h1", {}, "Your library folder"),
      el("p", {}, "MangaStash keeps your manga in ", el("code", {}, saved.library), "."),
      saved.state === "missing" ? el("p", { class: "note bad" }, "That folder can't be found right now. If it is a network share, check that it is switched on. This page notices when it is back.") : "", count,
      el("p", {}, "Have manga already? Copy it into that folder as CBZ files, one folder for each series. It shows up in Mihon too, and MangaStash never changes your files."),
      el("div", { class: "row" }, onward(2, "Next: who reads"), el("button", { class: "quiet", onclick: async () => { leave(); body.dataset.change = "1"; await tourLibrary(body, saved); } }, "Use a different folder")));
    return follow(async (gone) => {
      const data = await api("GET", "settings");
      if (gone()) return;
      if (data.state !== saved.state) return show();
      count.textContent = data.looking ? "Looking for manga that is already there." : data.chapters ? `Already there: ${data.chapters} ${data.chapters === 1 ? "chapter" : "chapters"} in ${data.series} series.` : "The folder has no manga yet. You'll add the first chapter in this tour.";
    });
  }
  const [local, shares] = await Promise.all([listing("/srv/manga"), listing("/mnt/mangastash")]);
  const detail = el("div", { class: "detail" });
  const wrong = el("p", { class: "wrong", role: "alert", hidden: true });
  const press = (label, folder) => el("button", { type: "button", class: "main", onclick: async (event) => {
    const path = await folder();
    if (!path) return;
    wrong.hidden = true;
    event.target.disabled = true;
    try { await use(path); } catch (error) { wrong.textContent = error.message; wrong.hidden = false; event.target.disabled = false; }
  } }, label);
  const nas = (found) => detail.replaceChildren(...(found?.length ? [
    el("p", {}, "Pick the share, then the folder in it where your manga is or should go."),
    el("div", { class: "row" }, found.map((share) => press(`Open ${share}`, () => pickFolder(`/mnt/mangastash/${share}`))))] : [
    el("p", {}, "Connect the share to the server first:"),
    el("ol", { class: "todo" },
      el("li", {}, "Open the console of the MangaStash container. In Proxmox, click the container, then Console, and sign in as root."),
      el("li", {}, "Type ", el("code", {}, "mangastash-setup"), " and press Enter. It asks for the share's address and login."),
      el("li", {}, "Come back here and check again.")),
    el("div", { class: "row" }, el("button", { type: "button", onclick: (event) => act(event.target, async () => { const now = await listing("/mnt/mangastash"); nas(now); if (!now?.length) throw new Error("No share is connected yet."); }) }, "Check again"))]), wrong);
  const ways = {
    server: ["On this server", "The simplest way to start.", () => detail.replaceChildren(
      el("p", {}, "Manga goes in ", el("code", {}, "/srv/manga"), ", on the server's own disk. Volumes can be 400 MB each, so check that it has room."), press("Use this folder", () => "/srv/manga"), wrong)],
    nas: ["On a NAS", "A shared folder on your network, the one Jellyfin reads.", () => nas(shares)],
    other: ["Somewhere else", "Any other folder the server can open.", () => detail.replaceChildren(
      el("p", {}, "Walk through the server's folders and pick one, or make a new one."), press("Browse folders", () => pickFolder("/")), wrong)],
  };
  if (!local) delete ways.server;
  body.replaceChildren(
    el("h1", {}, saved.state === "unset" ? "Welcome. Where should your manga live?" : "Where should your manga live?"),
    el("p", { class: "lead" }, saved.state === "unset" ? "Five short steps, and you'll be reading on your phone. Manga that is already in the folder is found and left as it is." : "Your files stay where they are. MangaStash only looks in the new folder from now on."),
    el("div", { class: "ways", role: "radiogroup", "aria-label": "Where your manga lives" }, Object.entries(ways).map(([key, [title, text, open]]) => el("label", { class: "way" },
      el("input", { type: "radio", name: "way", value: key, onchange: () => { wrong.hidden = true; open(); } }), el("strong", {}, title), el("span", {}, text)))),
    detail);
}

async function tourPeople(body) {
  const data = await api("GET", "users");
  const others = data.users.filter((user) => user.username.toLowerCase() !== me.user.toLowerCase()).map((user) => user.username);
  const list = el("p", { hidden: !others.length });
  const next = el("p");
  const draw = () => {
    list.hidden = !others.length;
    list.textContent = `Can sign in: ${[me.user, ...others].join(", ")}.`;
    next.replaceChildren(onward(3, others.length ? "Next: your phone" : "Just me for now"));
  };
  const card = el("div");
  draw();
  body.replaceChildren(
    el("h1", {}, "Who is going to read?"),
    el("p", { class: "lead" }, "You can use your own login on your phone. Give everyone else a login of their own, so you can sign out one phone without touching the others."),
    list, card,
    el("details", {}, el("summary", {}, "Add someone"),
      form({ class: "narrow" }, async (values, node) => {
        await api("POST", "users", { ...values, role: "member" });
        node.reset();
        others.push(values.username.trim());
        draw();
        card.replaceChildren(handOver(values.username.trim(), values.password));
        card.firstChild.focus();
      },
      field("Username", "username", { required: true, autocomplete: "off", autocapitalize: "none" }),
      el("div", { class: "row" }, newPassword("f-password", "Password")),
      el("button", {}, "Add person"))),
    next);
}

/** The extension's address, to scan with the phone's camera. Always dark on white, or cameras can't read it. */
function qr() {
  const make = (tag, props) => { const node = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const [key, value] of Object.entries(props)) node.setAttribute(key, value); return node; };
  const picture = make("svg", { viewBox: "0 0 45 45", class: "qr", role: "img", "aria-label": "QR code for the extension's download" });
  picture.append(make("path", { fill: "#fff", d: "M0,0h45v45H0z" }), make("path", { stroke: "#15171c", transform: "translate(2,2.5)", d: APK_QR }));
  return picture;
}

async function tourPhone(body) {
  const state = el("p", { class: "wait", role: "status" }, "Waiting for a phone to sign in.");
  const next = el("p", {}, onward(4, "Skip this for now", false));
  body.replaceChildren(
    el("h1", {}, "Connect your phone"),
    el("p", { class: "lead" }, "You read in Mihon, a free manga app for Android. MangaStash adds itself to it."),
    el("ol", { class: "steps" },
      el("li", {}, el("div", {}, el("strong", {}, "Install Mihon"), el("p", {}, "Get it from ", el("a", { href: "https://mihon.app", target: "_blank", rel: "noreferrer" }, "mihon.app"), " if the phone doesn't have it yet."))),
      el("li", {}, el("div", { class: "beside" }, el("div", {}, el("strong", {}, "Install the MangaStash extension"), el("p", {}, "Scan the code with the phone's camera, then open the downloaded file. Android may ask you to allow installs from your browser. Reading this on the phone itself? ", el("a", { href: APK }, "Download it here"), ".")), qr())),
      el("li", {}, el("div", {}, el("strong", {}, "Trust it"), el("p", {}, "In Mihon, tap Browse, then Extensions. Find MangaStash and tap Trust."))),
      el("li", {}, el("div", {}, el("strong", {}, "Sign in"), el("p", {}, "Tap MangaStash in that list, then the cog beside it, and enter:"),
        el("dl", {}, el("dt", {}, "Server address"), el("dd", {}, ...(onServer ? phoneAddress() : [el("code", {}, location.origin)])), el("dt", {}, "Username"), el("dd", {}, el("code", {}, me.user)), el("dt", {}, "Password"), el("dd", {}, "the one you chose for this console"))),
      ),
      el("li", {}, el("div", {}, el("strong", {}, "Open it"), el("p", {}, "Under Browse, then Sources, tap MangaStash. The phone signs in and this page notices."), state))),
    el("p", { class: "hint" }, "The phone has to reach this server: use the same network, or your VPN."), next);
  let known = "";
  return follow(async (gone) => {
    const phones = (await api("GET", "users")).devices.filter((device) => device.kind === "app").map((device) => device.name);
    if (gone() || phones.join() === known) return;
    known = phones.join();
    state.classList.toggle("found", phones.length > 0);
    state.textContent = phones.length ? `Connected: ${phones.join(", ")}.` : "Waiting for a phone to sign in.";
    next.replaceChildren(phones.length ? onward(4, "Next: first chapter") : onward(4, "Skip this for now", false));
  });
}

async function tourChapter(body) {
  const live = el("div", { class: "now" });
  const next = el("p", {}, onward(5, "Skip this for now", false));
  body.replaceChildren(
    el("h1", {}, "Download your first chapter"),
    el("ol", { class: "steps" },
      el("li", {}, el("div", {}, el("strong", {}, "Open Pepper&Carrot"), el("p", {}, "It is in MangaStash in Mihon, under Browse, then Sources. Its chapters are small, so it makes a quick test."))),
      el("li", {}, el("div", {}, el("strong", {}, "Press the download arrow beside a chapter"), el("p", {}, "The server fetches it, keeps it in your library and passes it on to the phone.")))),
    live, next);
  let seen = "";
  return follow(async (gone) => {
    const data = await api("GET", "downloads");
    const kept = JSON.stringify([data.jobs, data.recent, data.library]);
    if (gone() || kept === seen) return;
    seen = kept;
    const working = data.jobs.find((job) => job.state === "working") || data.jobs.find((job) => job.state === "queued");
    const failed = data.jobs.find((job) => job.state === "failed");
    const got = data.recent[0];
    live.replaceChildren(...(data.library === "missing" ? [el("p", { class: "note bad" }, "The library folder is offline, so downloads wait until it is back.")]
      : working ? [el("h2", {}, `${working.series}, ${chapterName(working)}`), el("p", { role: "status" }, howFar(working)), strip(working)]
      : got ? [el("p", { class: "wait found", role: "status" }, `It works. ${got.series}, ${chapterName(got)} is in your library.`)]
      : failed ? [el("p", { class: "note bad", role: "status" }, `${failed.series}, ${chapterName(failed)} didn't finish: ${failed.error} Press download again to retry.`)]
      : [el("p", { class: "wait", role: "status" }, "Waiting for a download to start.")]));
    next.replaceChildren(got ? onward(5, "Finish") : onward(5, "Skip this for now", false));
  });
}

async function tourDone(body, saved) {
  const data = await api("GET", "downloads");
  const line = (done, yes, no, step) => el("li", { class: done ? "done" : "" }, el("div", {}, done ? yes : [no, " ", el("a", { href: `#setup-${step}` }, "Do it now")]));
  const ready = data.phones > 0 && data.recent.length > 0;
  body.replaceChildren(
    el("h1", {}, ready ? "Your server is ready" : "Almost there"),
    el("ol", { class: "steps" },
      line(true, ["Manga is kept in ", el("code", {}, saved.library)]),
      line(data.phones > 0, `${data.phones} ${data.phones === 1 ? "phone" : "phones"} connected`, "No phone is connected yet.", 3),
      line(data.recent.length > 0, "The first chapter has arrived", "No chapter has been downloaded yet.", 4)),
    el("section", {}, el("h2", {}, "Good to know"),
      el("ul", { class: "lines" },
        el("li", {}, el("div", { class: "what" }, el("strong", {}, "Your own manga"), el("small", {}, "Copy CBZ files into the library folder, one folder for each series, then press Look for new files on the Library page."))),
        el("li", {}, el("div", { class: "what" }, el("strong", {}, "Jellyfin"), el("small", {}, `Add a library of the type Books in Jellyfin and point it at the same folder. Jellyfin may know that folder by another path.`))),
        el("li", {}, el("div", { class: "what" }, el("strong", {}, "Away from home"), el("small", {}, "Use a VPN such as NetBird or WireGuard. Don't open this server to the internet."))),
        el("li", {}, el("div", { class: "what" }, el("strong", {}, "Updates"), el("small", {}, "Run ", el("code", {}, "mangastash-update"), " in the container's console."))))),
    el("p", {}, el("a", { class: "go", href: "#downloads" }, "Go to Downloads")));
}

// Library

/** Lets the admin walk through the server's folders and pick one. */
function pickFolder(from) {
  return new Promise((resolve) => {
    const list = el("div", { class: "pick" });
    const where = el("code");
    const wrong = el("p", { class: "wrong", role: "alert", hidden: true });
    const name = el("input", { "aria-label": "Name of the new folder", placeholder: "New folder name" });
    let here = "/";
    const show = (data) => {
      here = data.path;
      where.textContent = here;
      wrong.hidden = true;
      const open = (label, path) => el("button", { type: "button", onclick: () => go("folders", path) }, label);
      list.replaceChildren(
        ...(here === "/" ? [] : [open("Up one folder", here.slice(0, here.lastIndexOf("/")) || "/")]),
        ...data.folders.map((folder) => open(folder, (here === "/" ? "" : here) + "/" + folder)));
      if (!data.folders.length) list.append(el("p", { class: "hint" }, "No folders in here."));
    };
    const go = async (path, folder) => {
      try { show(await api("POST", path, { path: folder })); return true; } catch (error) { wrong.textContent = error.message; wrong.hidden = false; return false; }
    };
    let picked = null;
    const dialog = el("dialog", { "aria-label": "Pick a folder on the server", onclose: () => { dialog.remove(); resolve(picked); } },
      el("h2", {}, "Folders on the server"), el("p", {}, where), list, wrong,
      el("div", { class: "row" }, el("div", { class: "grow" }, name),
        el("button", { type: "button", onclick: async () => {
          const wanted = name.value.trim();
          if (wanted && !wanted.includes("/") && await go("folders/new", (here === "/" ? "" : here) + "/" + wanted)) name.value = "";
        } }, "Make folder")),
      el("div", { class: "row" },
        el("button", { type: "button", class: "main", onclick: () => { picked = here; dialog.close(); } }, "Use this folder"),
        el("button", { type: "button", class: "quiet", onclick: () => dialog.close() }, "Cancel")));
    document.body.append(dialog);
    dialog.showModal();
    go("folders", from || "/").then((ok) => ok || go("folders", "/"));
  });
}

async function libraryPage() {
  const saved = await api("GET", "settings");
  const folder = (label, name, value, hint) => {
    const box = field(label, name, { value, spellcheck: "false", required: name === "library", "aria-describedby": `${name}-hint` });
    const input = box.querySelector("input");
    return el("div", {}, el("div", { class: "row" }, box, el("button", { type: "button", "aria-label": `Browse for: ${label}`, onclick: async () => { input.value = (await pickFolder(input.value)) ?? input.value; } }, "Browse")), el("p", { class: "hint", id: `${name}-hint` }, hint));
  };
  // Follows a look through the library to its end and says what came of it
  let gone = false;
  leave = () => { gone = true; };
  const holds = (data) => `${data.chapters} ${data.chapters === 1 ? "chapter" : "chapters"} in ${data.series} series.`;
  const found = el("p", { role: "status" });
  const look = el("button", { onclick: () => watch(true) }, "Look for new files");
  const watch = async (ask) => {
    look.disabled = true;
    try {
      if (ask) await api("POST", "scan");
      let data = await api("GET", "settings");
      while (data.looking && !gone) {
        found.textContent = "Looking. A chapter that is downloading finishes first.";
        await new Promise((next) => setTimeout(next, 700));
        data = await api("GET", "settings");
      }
      const more = data.chapters - saved.chapters;
      found.textContent = data.state === "missing" ? "The library folder is offline." : (more > 0 ? `Found ${more} new. ` : ask ? "Nothing new. " : "") + `The library has ${holds(data)}`;
      saved.chapters = data.chapters;
    } catch (error) { if (!gone) found.textContent = error.message; }
    look.disabled = false;
  };
  page.replaceChildren(
    el("h1", {}, "Library"),
    saved.state === "unset" ? el("p", { class: "lead" }, "Choose where your manga lives. Chapters already in that folder are found and kept as they are.")
      : saved.state === "missing" ? el("p", { class: "note bad" }, "This folder can't be found right now. If it is a network share, mount it on the server again. Nothing is downloaded or forgotten until it is back.")
      : el("p", { class: "lead" }, "MangaStash adds chapters here. It never renames, replaces or deletes what is already there."),
    form({}, async (values) => {
      const first = saved.state === "unset";
      await api("POST", "settings", values);
      if (first) location.hash = "#downloads"; else await show();
      say("Folders saved.");
    },
    folder("Library folder", "library", saved.library, "The folder Jellyfin reads, for example /media/manga. Each series gets its own folder inside it."),
    folder("Folder for other formats (optional)", "outside", saved.outside, "Somewhere Jellyfin doesn't look, for files it can't open. Nothing goes here yet: it is for importing your own files, which is still being built."),
    el("button", { class: "main" }, "Save folders")),
    el("section", {}, el("h2", {}, "Added files yourself?"), el("p", {}, "MangaStash looks through the library every six hours. You can also have it look now."),
      el("div", { class: "row" }, look, found)),
    el("section", {}, el("h2", {}, "Using a NAS?"), el("p", {}, "Connect the share on the server first: run ", el("code", {}, "mangastash-setup"), " in the container's console. Then browse to it under ", el("code", {}, "/mnt/mangastash"), ". Keeping manga on the server itself? Use ", el("code", {}, "/srv/manga"), ".")),
  );
  if (saved.state === "unset") look.disabled = true; else watch(false);
}

// People

const freshPassword = () => {
  const letters = "abcdefghjkmnpqrstuvwxyz23456789";
  const picks = crypto.getRandomValues(new Uint32Array(16));
  return Array.from(picks, (pick, i) => (i && i % 4 === 0 ? "-" : "") + letters[pick % letters.length]).join("");
};

/** What someone needs to type into Mihon. The password can't be looked up later, so it is shown once here. */
function handOver(username, password) {
  const text = `MangaStash${onServer ? "" : `\nServer address: ${location.origin}`}\nUsername: ${username}\nPassword: ${password}`;
  const card = el("div", { class: "note", tabIndex: -1 },
    el("h2", {}, `Login for ${username}`),
    el("p", {}, "Pass this on now. The password isn't shown again."),
    el("dl", {}, el("dt", {}, "Server address"), el("dd", {}, ...(onServer ? phoneAddress() : [el("code", {}, location.origin)])), el("dt", {}, "Username"), el("dd", {}, el("code", {}, username)), el("dt", {}, "Password"), el("dd", {}, el("code", {}, password))),
    el("p", {}, "They enter these in Mihon, in the MangaStash extension's settings."),
    el("div", { class: "row" }, el("button", { class: "main", onclick: (event) => act(event.target, () => copy(text), "Copied.") }, onServer ? "Copy login" : "Copy all three"), el("button", { class: "quiet", onclick: () => card.remove() }, "Done")));
  return card;
}

/** A password field with a button that fills it in. */
function newPassword(id, label) {
  const box = field(label, "password", { id, required: true, minlength: "10", autocomplete: "off", autocapitalize: "none", spellcheck: "false" }, "At least 10 characters.");
  return [box, el("button", { type: "button", onclick: () => { box.querySelector("input").value = freshPassword(); } }, "Make one up")];
}

async function peoplePage() {
  const list = el("ul", { class: "lines" });
  const card = el("div");
  const hand = (username, password) => { card.replaceChildren(handOver(username, password)); card.firstChild.focus(); card.scrollIntoView({ block: "center" }); };
  const draw = (data) => {
    const opened = new Set([...list.querySelectorAll("details[open]")].map((node) => node.dataset.id));
    const change = (user, body) => async () => { draw(await api("POST", `users/${user.id}`, { password: "", role: "", active: "", ...body })); };
    list.replaceChildren(...data.users.map((user) => {
      const own = user.username.toLowerCase() === me.user.toLowerCase();
      const devices = data.devices.filter((device) => device.user_id === user.id);
      const phones = devices.filter((device) => device.kind === "app").length;
      const press = (label, work, done) => el("button", { onclick: (event) => act(event.target, work, done) }, label);
      return el("li", {},
        el("div", { class: "what" }, el("strong", {}, user.username),
          user.role === "admin" && el("span", { class: "badge" }, "Admin"), user.disabled && el("span", { class: "badge off" }, "Blocked"),
          el("small", {}, phones ? `${phones} ${phones === 1 ? "phone" : "phones"} signed in` : "No phones signed in")),
        el("details", { "data-id": String(user.id), open: opened.has(String(user.id)) }, el("summary", {}, `Manage ${user.username}`),
          own ? el("p", { class: "hint" }, "This is you. Change your password under Account.") : [
            form({ class: "row" }, async (values) => { await change(user, { password: values.password })(); hand(user.username, values.password); },
              newPassword(`f-p${user.id}`, `New password for ${user.username}`), el("button", { class: "main" }, "Set password")),
            el("p", { class: "hint" }, "Their phones have to sign in again after a new password. Blocking signs them out and keeps the account. Nothing here touches the library."),
            el("div", { class: "acts" },
              press(user.role === "admin" ? "Make member" : "Make admin", change(user, { role: user.role === "admin" ? "member" : "admin" }), user.role === "admin" ? `${user.username} is a member now.` : `${user.username} is an admin now.`),
              press(user.disabled ? "Unblock" : "Block", change(user, { active: user.disabled ? "yes" : "no" }), user.disabled ? `${user.username} can sign in again.` : `${user.username} is blocked and signed out.`),
              press("Remove", async () => { if (confirm(`Remove ${user.username}? Their phones are signed out. Nothing in the library is deleted.`)) draw(await api("DELETE", `users/${user.id}`)); }))],
          devices.length ? el("ul", { class: "lines" }, devices.map((device) => el("li", {},
            el("div", { class: "what" }, device.name, el("small", {}, `${device.kind === "app" ? "Mihon" : "This console"}, signed in ${ago(device.created_at, Date.now() / 1000)}`)),
            el("button", { class: "quiet", "aria-label": `Sign out ${device.name}`, onclick: (event) => act(event.target, async () => draw(await api("DELETE", `devices/${device.id}`)), "Signed out.") }, "Sign out")))) : null));
    }));
  };
  const data = await api("GET", "users");
  page.replaceChildren(
    el("h1", {}, "People"),
    el("p", { class: "lead" }, "Everyone who may use this server from Mihon. Admins can also open this console."),
    card, list,
    el("section", {}, el("h2", {}, "Add someone"),
      form({ class: "narrow" }, async (values, node) => {
        draw(await api("POST", "users", values));
        node.reset();
        hand(values.username.trim(), values.password);
      },
      field("Username", "username", { required: true, autocomplete: "off", autocapitalize: "none" }),
      el("div", { class: "row" }, newPassword("f-password", "Password")),
      el("div", {}, el("label", { for: "f-role" }, "Role"), el("select", { id: "f-role", name: "role" }, el("option", { value: "member" }, "Member: reads and downloads"), el("option", { value: "admin" }, "Admin: also runs this console"))),
      el("button", { class: "main" }, "Add person"))),
    el("section", {}, el("h2", {}, "On their phone"), el("p", {}, "Install ", el("a", { href: APK }, "the MangaStash extension"), ". In Mihon, go to Browse, then Extensions, trust it, open its settings and enter the username, the password and the server's address. ", ...phoneAddress())),
  );
  draw(data);
}

// Account

function accountPage() {
  page.replaceChildren(
    el("h1", {}, "Account"),
    el("p", { class: "lead" }, `Signed in as ${me.user}.`),
    el("section", {}, el("h2", {}, "Change your password"), el("p", {}, "Your phones are signed out too. Enter the new password in the extension's settings afterwards."),
      passwordForm("Change password", async () => say("Password changed."))),
    ...(me.role === "admin" ? [el("section", {}, el("h2", {}, "Setup tour"), el("p", {}, "Walks through the library folder, people, phones and a first download. Going through it again changes nothing by itself."), el("p", {}, el("a", { href: "#setup-1" }, "Take the setup tour")))] : []),
    el("section", {}, el("h2", {}, "Sign out"), el("button", { onclick: (event) => act(event.target, async () => { await api("POST", "logout"); await start(); }) }, "Sign out of this browser")),
    el("section", {}, el("h2", {}, "About"), el("p", {}, "MangaStash __VERSION__ is free and open source, under the AGPL 3.0. ", el("a", { href: SOURCE }, "Get the source code"))),
  );
}

// Moving around

const PAGES = { downloads: ["Downloads", downloadsPage], library: ["Library", libraryPage], people: ["People", peoplePage], account: ["Account", accountPage], setup: ["Setup", tourPage] };

async function show(focus) {
  leave();
  leave = () => {};
  const allowed = me.role === "admin" ? Object.keys(PAGES) : ["account"];
  const wanted = location.hash.slice(1).split("-")[0];
  const name = allowed.includes(wanted) ? wanted : allowed[0];
  document.title = `${PAGES[name][0]} - MangaStash`;
  document.body.classList.toggle("touring", name === "setup");
  tabs.replaceChildren(...allowed.filter((key) => key !== "setup").map((key) => el("a", { href: "#" + key, "aria-current": key === name ? "page" : null }, PAGES[key][0])));
  try { await PAGES[name][1](); } catch (error) { if (me) page.replaceChildren(el("h1", {}, PAGES[name][0]), el("p", { class: "note bad" }, error.message)); }
  if (focus) page.focus();
}

async function start() {
  leave();
  leave = () => {};
  let hello;
  try { hello = await api("GET", "hello"); } catch (error) { page.replaceChildren(el("h1", {}, "MangaStash"), el("p", {}, error.message), el("button", { onclick: start }, "Try again")); return; }
  me = hello.user && !hello.must_change ? hello : null;
  document.body.classList.toggle("alone", !me);
  tabs.hidden = document.getElementById("top").hidden = !me;
  if (!hello.user) return signIn(hello);
  if (hello.must_change) { me = hello; firstPassword(); return; }
  typed = "";
  if (hello.role === "admin" && !location.hash) {
    const settings = await api("GET", "settings");
    if (settings.state === "unset") history.replaceState(null, "", "#setup-1");
  }
  await show();
}

addEventListener("hashchange", () => { said.replaceChildren(); if (me && !me.must_change) show(true); });
start();
