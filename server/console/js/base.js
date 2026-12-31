"use strict";

const SOURCE = "https://github.com/JustinMarxGit/mangastash";
const APK = SOURCE + "/releases/latest/download/mangastash-extension.apk";
const VERSION = "__VERSION__";

// The extension's address as a QR code. Made with: qrencode -t SVG -m 2 -l M --rle --svg-path ADDRESS
const APK_QR = "M0,0h7M8,0h1M15,0h3M19,0h3M23,0h1M25,0h1M28,0h2M31,0h2M34,0h7M0,1h1M6,1h1M8,1h1M12,1h1M18,1h1M23,1h1M25,1h1M28,1h1M30,1h1M34,1h1M40,1h1M0,2h1M2,2h3M6,2h1M11,2h2M14,2h1M17,2h1M19,2h1M23,2h2M28,2h1M32,2h1M34,2h1M36,2h3M40,2h1M0,3h1M2,3h3M6,3h1M8,3h1M12,3h2M16,3h1M21,3h1M23,3h2M26,3h2M29,3h3M34,3h1M36,3h3M40,3h1M0,4h1M2,4h3M6,4h1M9,4h1M11,4h6M19,4h1M21,4h2M24,4h1M26,4h4M31,4h1M34,4h1M36,4h3M40,4h1M0,5h1M6,5h1M10,5h1M12,5h2M19,5h3M28,5h5M34,5h1M40,5h1M0,6h7M8,6h1M10,6h1M12,6h1M14,6h1M16,6h1M18,6h1M20,6h1M22,6h1M24,6h1M26,6h1M28,6h1M30,6h1M32,6h1M34,6h7M8,7h4M13,7h1M16,7h5M22,7h1M26,7h1M28,7h3M32,7h1M0,8h1M2,8h2M5,8h3M10,8h2M14,8h1M16,8h4M28,8h4M34,8h1M37,8h1M39,8h2M1,9h1M7,9h2M11,9h1M13,9h1M15,9h2M18,9h4M23,9h2M28,9h5M34,9h3M38,9h1M40,9h1M1,10h4M6,10h1M8,10h4M13,10h3M17,10h2M20,10h1M22,10h3M26,10h1M28,10h1M30,10h1M33,10h2M36,10h1M38,10h2M0,11h1M2,11h2M7,11h3M12,11h1M14,11h3M18,11h3M24,11h3M32,11h1M39,11h2M3,12h1M6,12h1M11,12h2M14,12h1M17,12h1M20,12h1M22,12h6M29,12h1M31,12h1M35,12h1M37,12h2M0,13h1M4,13h1M12,13h1M16,13h3M20,13h1M23,13h2M29,13h1M31,13h1M33,13h2M38,13h1M40,13h1M0,14h1M3,14h1M5,14h6M13,14h2M16,14h2M19,14h3M23,14h1M25,14h2M29,14h4M34,14h2M37,14h4M0,15h1M2,15h2M7,15h1M10,15h1M14,15h2M21,15h3M31,15h2M34,15h1M37,15h1M39,15h1M0,16h2M4,16h1M6,16h2M9,16h2M15,16h1M18,16h1M20,16h3M25,16h3M30,16h3M36,16h2M39,16h2M1,17h2M9,17h3M15,17h2M20,17h6M27,17h1M29,17h1M32,17h2M35,17h1M37,17h1M39,17h1M1,18h3M5,18h2M11,18h1M14,18h3M18,18h1M22,18h1M27,18h3M36,18h2M0,19h1M5,19h1M7,19h2M10,19h3M16,19h3M21,19h1M23,19h1M27,19h3M35,19h1M37,19h3M1,20h1M6,20h3M11,20h3M16,20h1M19,20h2M24,20h2M27,20h1M29,20h3M34,20h1M36,20h1M38,20h1M40,20h1M1,21h1M9,21h1M11,21h2M14,21h4M19,21h2M23,21h1M25,21h2M28,21h9M38,21h3M0,22h2M3,22h1M5,22h2M10,22h1M16,22h1M18,22h1M21,22h1M23,22h3M28,22h2M33,22h1M38,22h2M2,23h1M5,23h1M7,23h1M9,23h1M11,23h1M13,23h1M19,23h1M22,23h4M27,23h2M30,23h3M34,23h2M39,23h2M1,24h1M3,24h2M6,24h1M8,24h1M10,24h1M12,24h1M15,24h1M20,24h1M22,24h8M31,24h1M33,24h1M35,24h1M37,24h2M40,24h1M0,25h2M4,25h2M7,25h1M10,25h1M13,25h1M15,25h1M17,25h1M19,25h1M21,25h2M24,25h1M26,25h7M34,25h1M37,25h2M40,25h1M0,26h2M3,26h1M5,26h5M11,26h3M15,26h1M17,26h1M19,26h2M24,26h1M28,26h5M34,26h2M37,26h1M39,26h2M0,27h1M2,27h1M4,27h2M8,27h2M11,27h2M19,27h1M21,27h1M23,27h1M26,27h2M31,27h2M34,27h4M0,28h2M6,28h2M9,28h2M12,28h1M14,28h3M20,28h3M24,28h2M27,28h1M30,28h4M35,28h3M39,28h2M1,29h2M4,29h2M9,29h1M11,29h1M15,29h3M19,29h2M22,29h1M27,29h1M29,29h1M32,29h1M35,29h1M37,29h2M0,30h1M2,30h2M6,30h1M9,30h1M11,30h1M16,30h1M18,30h2M21,30h1M25,30h3M29,30h1M32,30h4M3,31h1M8,31h2M11,31h1M13,31h1M15,31h1M17,31h1M19,31h1M22,31h2M29,31h1M32,31h1M34,31h1M37,31h4M1,32h4M6,32h2M9,32h1M16,32h2M20,32h2M26,32h1M28,32h3M32,32h6M39,32h1M8,33h4M13,33h3M17,33h7M25,33h1M28,33h1M30,33h1M32,33h1M36,33h2M39,33h2M0,34h7M8,34h2M15,34h1M18,34h1M23,34h3M29,34h1M31,34h2M34,34h1M36,34h1M38,34h2M0,35h1M6,35h1M8,35h1M10,35h4M17,35h1M24,35h1M30,35h1M32,35h1M36,35h1M39,35h2M0,36h1M2,36h3M6,36h1M10,36h1M12,36h2M15,36h2M21,36h1M23,36h2M26,36h1M28,36h2M32,36h5M38,36h1M40,36h1M0,37h1M2,37h3M6,37h1M8,37h4M13,37h1M17,37h1M19,37h1M22,37h1M26,37h6M36,37h4M0,38h1M2,38h3M6,38h1M8,38h1M10,38h1M13,38h4M19,38h2M30,38h1M32,38h1M35,38h1M37,38h1M39,38h2M0,39h1M6,39h1M9,39h1M11,39h1M15,39h4M20,39h3M24,39h1M26,39h2M30,39h1M32,39h1M34,39h1M36,39h2M39,39h1M0,40h7M8,40h1M13,40h1M16,40h3M21,40h2M25,40h1M30,40h5M39,40h1";

const page = document.getElementById("page");
const bands = document.getElementById("bands");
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
  fill(node, ...kids);
  return node;
}

/** Puts `kids` in `node` instead of what was there. Lists are opened up, and false or nothing is left out. */
const fill = (node, ...kids) => node.replaceChildren(...kids.flat().filter((kid) => kid != null && kid !== false && kid !== ""));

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
    throw Object.assign(new Error("The server isn't answering. Is it still running?"), { away: true });
  }
  const data = await answer.json().catch(() => ({}));
  if (answer.status === 401 && path !== "login" && path !== "password") { start(); throw new Error("You were signed out."); }
  if (!answer.ok) throw Object.assign(new Error(data.error || `The server answered ${answer.status}.`), { missing: data.missing });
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

const chapterName = (job) => (job.number ? `Chapter ${job.number}` : job.title);
const plural = (count, one, many = one + "s") => `${count} ${count === 1 ? one : many}`;
const pause = (ms) => new Promise((next) => setTimeout(next, ms));

function size(bytes) {
  const units = ["MB", "GB", "TB"];
  let value = bytes / 1e6, i = 0;
  while (value >= 1000 && i < 2) { value /= 1000; i++; }
  return `${value >= 100 || i === 0 ? Math.round(value) : value.toFixed(1)} ${units[i]}`;
}

/** Asks again every `every` ms until the page is left. */
function follow(ask, every = 1200) {
  let gone = false, timer = 0;
  const before = leave;
  const loop = async () => {
    if (!document.hidden) try { await ask(() => gone); } catch { /* the next round tries again */ }
    if (!gone) timer = setTimeout(loop, every);
  };
  leave = () => { gone = true; clearTimeout(timer); before(); };
  return loop();
}

/** The buttons of a choice between a few things, as radio cards. `choices` is {key: [title, text]}. */
function choose(name, label, choices, picked, chosen) {
  return el("div", { class: "ways", role: "radiogroup", "aria-label": label }, Object.entries(choices).map(([key, [title, text]]) => el("label", { class: "way" },
    el("input", { type: "radio", name, value: key, checked: key === picked, onchange: () => chosen(key) }), el("strong", {}, title), text && el("span", {}, text))));
}

// Work the server does as root. It answers at once and carries on, so the console asks how it is going

/** Starts `action`, reports each step to `tell`, and gives back the finished job. A failed one is thrown. */
async function run(action, values = [], tell = () => {}) {
  const { job } = await api("POST", "server", { action, values });
  return watch(job, tell);
}

async function watch(id, tell = () => {}) {
  let away = 0;
  for (;;) {
    await pause(700);
    let job;
    try { job = (await api("GET", "server")).job; away = 0; } catch (error) {
      // Restarting, for an update. A chapter that is downloading may hold that up for two minutes
      if (!error.away || ++away > 400) throw error;
      tell("MangaStash is restarting");
      continue;
    }
    if (job?.id !== id) throw new Error("The server lost track of that. Check whether it worked.");
    if (job.state === "failed") throw new Error(job.message);
    if (job.state !== "running") return job;
    tell(job.message);
  }
}

/** A line that says what is going on, for work that takes a while. */
function progressLine() {
  const line = el("p", { class: "busy", role: "status", hidden: true });
  return Object.assign(line, {
    tell: (text) => { line.hidden = false; line.className = "busy"; line.textContent = text; },
    good: (text) => { line.hidden = false; line.className = "note"; line.textContent = text; },
    bad: (text) => { line.hidden = false; line.className = "note bad"; line.textContent = text; },
    clear: () => { line.hidden = true; },
  });
}
