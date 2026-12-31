"use strict";

const SOURCE = "https://github.com/JustinMarxGit/mangastash";
const APK = SOURCE + "/releases/latest/download/mangastash-extension.apk";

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
      const button = event.target.querySelector("button.main");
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
  const step = (done, title, ...text) => el("li", { class: done ? "done" : "" }, el("div", {}, el("strong", {}, title), done ? el("span", { class: "tag" }, "Done") : el("p", {}, ...text)));
  return el("section", {}, el("h2", {}, "Getting started"), el("ol", { class: "steps" },
    step(data.library !== "unset", "Choose your library folder", "Where your manga is kept. ", el("a", { href: "#library" }, "Choose the folder")),
    step(data.phones > 0, "Connect a phone", "On the phone, install ", el("a", { href: APK }, "the MangaStash extension"), ". In Mihon, go to Browse, then Extensions, trust it and open its settings. Enter your username, your password and the server's address. ", ...phoneAddress(), el("br"), "Someone else's phone? ", el("a", { href: "#people" }, "Give them their own login")),
    step(false, "Download a chapter", "Open a series in Mihon and press Download on a chapter. You can watch it arrive here.")));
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
      const strip = el("div", { class: "strip", "aria-hidden": "true" });
      for (let i = 0; i < working.total; i++) strip.append(el("i", { class: i < working.done ? "in" : i === working.done ? "next" : "" }));
      now.replaceChildren(
        el("p", { class: "lead" }, working.series), el("h2", {}, chapterName(working)),
        working.number && working.title ? el("p", {}, working.title) : "",
        el("p", {}, working.total ? `Page ${Math.min(working.done + 1, working.total)} of ${working.total}` : "Asking the source for its pages"), strip);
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
    el("section", {}, el("h2", {}, "Sign out"), el("button", { onclick: (event) => act(event.target, async () => { await api("POST", "logout"); await start(); }) }, "Sign out of this browser")),
    el("section", {}, el("h2", {}, "About"), el("p", {}, "MangaStash __VERSION__ is free and open source, under the AGPL 3.0. ", el("a", { href: SOURCE }, "Get the source code"))),
  );
}

// Moving around

const PAGES = { downloads: ["Downloads", downloadsPage], library: ["Library", libraryPage], people: ["People", peoplePage], account: ["Account", accountPage] };

async function show(focus) {
  leave();
  leave = () => {};
  const allowed = me.role === "admin" ? Object.keys(PAGES) : ["account"];
  const name = allowed.includes(location.hash.slice(1)) ? location.hash.slice(1) : allowed[0];
  document.title = `${PAGES[name][0]} - MangaStash`;
  tabs.replaceChildren(...allowed.map((key) => el("a", { href: "#" + key, "aria-current": key === name ? "page" : null }, PAGES[key][0])));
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
    if (settings.state === "unset") history.replaceState(null, "", "#library");
  }
  await show();
}

addEventListener("hashchange", () => { said.replaceChildren(); if (me && !me.must_change) show(true); });
start();
