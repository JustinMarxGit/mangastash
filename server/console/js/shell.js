// The frame around the pages: the coloured bands, what is going on right now, and moving about

const PAGES = { library: ["Library", libraryPage], downloads: ["Downloads", downloadsPage], storage: ["Storage", storagePage], people: ["People", peoplePage], server: ["Server", serverPage], account: ["Account", accountPage], setup: ["Setup", tourPage] };
const BANDS = ["library", "downloads", "storage", "people", "server"];

async function show(focus) {
  leave();
  leave = () => {};
  const admin = me.role === "admin";
  const [wanted, part] = location.hash.slice(1).split(/[/-]/);
  const allowed = admin ? Object.keys(PAGES) : ["account"];
  const name = allowed.includes(wanted) ? wanted : allowed[0];
  document.title = `${PAGES[name][0]} - MangaStash`;
  document.body.dataset.page = name;
  bands.replaceChildren(...(admin ? BANDS : []).map((key) => el("a", { href: "#" + key, class: "band " + key, "aria-current": key === name ? "page" : null }, PAGES[key][0])));
  const account = document.getElementById("who");
  account.textContent = me.user;
  account.toggleAttribute("aria-current", name === "account");
  try { await PAGES[name][1](part); } catch (error) { if (me) fill(page, el("h1", {}, PAGES[name][0]), el("p", { class: "note bad" }, error.message), el("button", { onclick: () => show() }, "Try again")); }
  if (focus) { page.focus({ preventScroll: true }); scrollTo(0, 0); }
}

/** The few lines under the bands. Empty when there is nothing to tell. */
const news = document.getElementById("news");
let shown = "", server = null, askedAt = 0;
async function tellNews() {
  if (document.hidden || !me || me.must_change || me.role !== "admin") return;
  try {
    const data = await api("GET", "downloads");
    if (Date.now() - askedAt > 60000) {
      askedAt = Date.now();
      server = await api("GET", "server").catch(() => null);
      // Once a day, and only while someone has the console open
      if (server && !(Date.now() / 1000 - (server.latest?.checked || 0) < 86400)) checkNow().then((now) => { server = now; }).catch(() => {});
    }
    const working = data.jobs.find((job) => job.state === "working");
    const failed = data.jobs.filter((job) => job.state === "failed").length;
    const lines = [
      working && ["#downloads", `Getting ${working.series}, ${chapterName(working)}${working.total ? `: ${Math.floor((100 * working.done) / working.total)}%` : ""}`],
      failed && ["#downloads", `${plural(failed, "download")} didn't finish`],
      data.library === "missing" && ["#storage", "Your library is offline"],
      updateReady(server) && ["#server", `MangaStash ${server.latest.version} is ready`],
    ].filter(Boolean);
    const now = JSON.stringify(lines);
    if (now === shown) return;
    shown = now;
    fill(news, ...lines.map(([href, text]) => el("a", { href }, text)));
  } catch { /* the page itself says when the server is away */ }
}
setInterval(tellNews, 3000);

async function start() {
  leave();
  leave = () => {};
  let hello;
  try { hello = await api("GET", "hello"); } catch (error) { document.body.classList.add("alone"); fill(page, el("h1", {}, "MangaStash"), el("p", {}, error.message), el("button", { onclick: start }, "Try again")); return; }
  me = hello.user && !hello.must_change ? hello : null;
  document.body.classList.toggle("alone", !me);
  document.getElementById("edge").hidden = !me;
  if (!hello.user) return signIn(hello);
  if (hello.must_change) { me = hello; firstPassword(); return; }
  typed = "";
  if (hello.role === "admin" && !location.hash) {
    const settings = await api("GET", "settings");
    if (settings.state === "unset") history.replaceState(null, "", "#setup-1");
  }
  await show();
  tellNews();
  const left = sessionStorage.getItem("said");
  if (left) { sessionStorage.removeItem("said"); say(left); }
}

addEventListener("hashchange", () => { said.replaceChildren(); if (me && !me.must_change) show(true); });
start();
