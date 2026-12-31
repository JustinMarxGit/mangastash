// Server: updates, restarts and the log

const newer = (a, b) => {
  const [x, y] = [a, b].map((text) => text.split(".").map(Number));
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};
const updateReady = (server) => Boolean(server?.latest?.version && newer(server.latest.version, server.version));

/** Release notes are Markdown. This knows the few marks they use; everything else stays text. */
function notes(text) {
  const inline = (line) => line.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https:\/\/[^)\s]+\))/).map((part) => {
    if (part.startsWith("**")) return el("strong", {}, part.slice(2, -2));
    if (part.startsWith("`")) return el("code", {}, part.slice(1, -1));
    const link = part.match(/^\[([^\]]+)\]\((https:.+)\)$/);
    return link ? el("a", { href: link[2], target: "_blank", rel: "noreferrer" }, link[1]) : part;
  });
  const out = [];
  for (const block of text.replace(/```[\s\S]*?```/g, "").split(/\n\s*\n/)) {
    const lines = block.trim().split("\n").filter(Boolean);
    if (!lines.length) continue;
    if (lines.every((line) => /^[-*] /.test(line))) out.push(el("ul", {}, lines.map((line) => el("li", {}, inline(line.slice(2))))));
    else out.push(el("p", {}, inline(lines.join(" ").replace(/^#+ /, ""))));
  }
  return out;
}

/** Has the server look for a new version, and waits for what it finds. */
async function checkNow() {
  const before = (await api("GET", "server")).latest?.checked || 0;
  await api("POST", "server", { action: "check", values: [] });
  for (let i = 0; i < 60; i++) {
    await pause(500);
    const server = await api("GET", "server");
    if ((server.latest?.checked || 0) > before) return server;
  }
  throw new Error("No answer yet. Try again in a minute.");
}

const longAgo = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  return hours < 1 ? plural(Math.max(1, Math.floor(seconds / 60)), "minute") : hours < 48 ? plural(hours, "hour") : plural(Math.floor(hours / 24), "day");
};

async function serverPage() {
  let server;
  try { server = await api("GET", "server"); } catch (error) {
    fill(page, el("h1", {}, "Server"), el("p", {}, `MangaStash ${VERSION}`), el("p", { class: "note" }, error.message));
    return;
  }
  const updates = el("section", { class: "version" });
  const upkeep = progressLine(), moving = progressLine();
  const lock = (on) => { for (const button of page.querySelectorAll("[data-job]")) button.disabled = on; };
  const job = (line, work) => async () => {
    lock(true);
    try { await work(line); } catch (error) { line.bad(error.message); } finally { lock(false); }
  };
  const button = (label, work, props = {}) => el("button", { "data-job": "", ...props, onclick: work }, label);

  const drawUpdates = (now, asked) => {
    const line = progressLine();
    const latest = now.latest;
    const check = button("Check for updates", async (event) => act(event.target, async () => drawUpdates(await checkNow(), true)));
    const finish = async (work) => {
      const done = await work;
      sessionStorage.setItem("said", done.message);
      location.reload();   // the new version brings its own console
    };
    fill(updates, el("h2", {}, updateReady(now) ? `MangaStash ${latest.version} is ready` : `MangaStash ${now.version}`),
      ...(updateReady(now) ? [
        el("p", {}, `You have ${now.version}. Your settings, people, phones and library are kept, and if the new version doesn't start, the old one comes back by itself.`),
        latest.notes && el("details", { open: true, class: "news" }, el("summary", {}, `What is new in ${latest.version}`), notes(latest.notes)),
        el("div", { class: "row" }, button(`Update to ${latest.version}`, job(line, async () => { line.tell("Starting"); await finish(run("update", [], line.tell)); }), { class: "main" })), line]
      : [el("p", { role: "status" }, latest?.error ? latest.error : latest ? `This is the newest version. Checked ${ago(latest.checked, Date.now() / 1000)}.` : "Not checked for updates yet."), el("div", { class: "row" }, check)]).filter(Boolean));
    if (asked && !updateReady(now) && !latest?.error) say("You have the newest version.");
    return { line, finish };
  };

  const restart = job(upkeep, async (line) => { line.tell("Restarting"); line.good((await run("restart", [], line.tell)).message); });
  const reboot = job(upkeep, async (line) => {
    if (!confirm("Restart the whole container? MangaStash is away for about a minute, and a chapter that is downloading starts again afterwards.")) return;
    const before = (await api("GET", "server")).up;
    await api("POST", "server", { action: "reboot", values: [] });
    line.tell("The container is restarting");
    for (let i = 0; i < 200; i++) {
      await pause(1500);
      try { if ((await api("GET", "server")).up < before) return line.good("The container has restarted."); } catch (error) { if (!error.away && !error.missing) throw error; }
    }
    line.bad("The container hasn't come back yet. Look at it in Proxmox.");
  });
  const packages = job(upkeep, async (line) => { line.tell("Asking Debian what is new"); line.good((await run("packages", [], line.tell)).message); });

  const port = form({ class: "row" }, async (values) => {
    const direct = location.port === String(server.port);
    lock(true);
    try {
      const { job: id } = await api("POST", "server", { action: "port", values: [values.port.trim()] });
      moving.tell(`Moving to port ${values.port}`);
      if (!direct) { moving.good((await watch(id, moving.tell)).message); return; }
      // This page's own address stops working, which is how it shows that the move is under way
      for (;;) {
        await pause(700);
        const now = (await api("GET", "server")).job;
        if (now.state === "failed") throw new Error(now.message);
      }
    } catch (error) {
      if (!error.away) { moving.clear(); throw error; }
      const there = `${location.protocol}//${location.hostname}:${values.port.trim()}/#server`;
      moving.good("");
      moving.replaceChildren("MangaStash is moving to ", el("a", { href: there }, there.replace("/#server", "")), ". That page opens by itself. If it doesn't within a minute, the move failed and this address works again.");
      await pause(5000);
      location.href = there;
    } finally { lock(false); }
  },
  field("Port", "port", { inputmode: "numeric", pattern: "[0-9]{4,5}", required: true, value: String(server.port) }), el("button", { "data-job": "" }, "Change port"));

  const logs = el("pre", { tabIndex: 0, "aria-label": "Log" });
  const readLog = async () => { logs.textContent = (await api("GET", "log")).log || "The log is empty."; logs.scrollTop = logs.scrollHeight; };
  const at = server.addresses[0] ? `http://${server.addresses[0]}:${server.port}` : location.origin;

  fill(page, el("h1", {}, "Server"), updates,
    el("section", {}, el("h2", {}, "Something stuck?"),
      el("p", {}, `The server has been on for ${longAgo(server.up)} and uses ${size(server.memory.total - server.memory.free)} of its ${size(server.memory.total)} memory.`),
      el("div", { class: "row" }, button("Restart MangaStash", restart), button("Restart the container", reboot)),
      el("p", { class: "hint" }, "Restarting MangaStash takes a few seconds, or up to two minutes while a chapter is downloading."), upkeep),
    el("section", {}, el("h2", {}, "Debian underneath"), el("p", {}, "MangaStash runs on Debian. Installing its security updates once a month is a good habit."),
      el("div", { class: "row" }, button("Install Debian updates", packages))),
    el("section", {}, el("h2", {}, "Address"), el("p", {}, "Phones and browsers on your network find this server at ", el("code", {}, at), "."), port,
      el("p", { class: "hint" }, "After a change, everyone has to enter the new address in Mihon, in the extension's settings."), moving),
    el("section", {}, el("h2", {}, "Log"), el("p", {}, "What MangaStash has been doing, newest last. Copy it when you ask for help."),
      el("details", { ontoggle: (event) => { if (event.target.open) readLog().catch(fail); } }, el("summary", {}, "Show the log"), logs,
        el("div", { class: "row" }, el("button", { onclick: (event) => act(event.target, readLog) }, "Refresh"), el("button", { onclick: (event) => act(event.target, () => copy(logs.textContent), "Copied.") }, "Copy")))));

  const { line, finish } = drawUpdates(server);
  // Started from another tab, or before this page was opened again
  if (server.job?.state === "running") {
    const own = server.job.action === "update" ? line : upkeep;
    own.tell(server.job.message);
    if (server.job.action === "update") updates.append(line);
    job(own, async () => { const work = watch(server.job.id, own.tell); if (server.job.action === "update") await finish(work); else own.good((await work).message); })();
  }
}
