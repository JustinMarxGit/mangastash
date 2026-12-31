// The setup tour

const TOUR = ["Library", "People", "Phone", "First chapter", "Done"];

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
  fill(page, 
    el("ol", { class: "board", "aria-label": "Steps" }, TOUR.map((name, i) => el("li", { class: i + 1 < at ? "past" : "", "aria-current": i + 1 === at ? "step" : null },
      i + 1 < at ? el("a", { href: `#setup-${i + 1}` }, name) : name))),
    body,
    ...(at < 5 ? [el("p", { class: "aside" }, el("a", { href: "#library" }, "Leave the tour"), ". You can pick it up again from Downloads.")] : []));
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
    fill(body, 
      el("h1", {}, "Your library folder"),
      el("p", {}, "MangaStash keeps your manga in ", el("code", {}, saved.library), "."),
      saved.state === "missing" ? el("p", { class: "note bad" }, "That folder can't be found right now. If it is on a NAS, check that the NAS is on. This page notices when it is back.") : "", count,
      el("p", {}, "Have manga already? Copy it into that folder as CBZ files, one folder for each series. It shows up in Mihon too, and MangaStash never changes your files."),
      el("div", { class: "row" }, onward(2, "Next: who reads"), el("button", { class: "quiet", onclick: async () => { leave(); body.dataset.change = "1"; await tourLibrary(body, saved); } }, "Use a different folder")));
    return follow(async (gone) => {
      const data = await api("GET", "settings");
      if (gone()) return;
      if (data.state !== saved.state) return show();
      count.textContent = data.looking ? "Looking for manga that is already there." : data.chapters ? `Already there: ${data.chapters} ${data.chapters === 1 ? "chapter" : "chapters"} in ${data.series} series.` : "The folder has no manga yet. You'll add the first chapter in this tour.";
    });
  }
  const local = await listing("/srv/manga");
  const detail = el("div", { class: "detail" });
  const wrong = el("p", { class: "wrong", role: "alert", hidden: true });
  const press = (label, folder) => el("button", { type: "button", class: "main", onclick: async (event) => {
    const path = await folder();
    if (!path) return;
    wrong.hidden = true;
    event.target.disabled = true;
    try { await use(path); } catch (error) { wrong.textContent = error.message; wrong.hidden = false; event.target.disabled = false; }
  } }, label);
  let shares = [], trouble = "";
  try { shares = (await api("GET", "server")).shares; } catch (error) { trouble = error.message; }
  const open = (name) => press(`Choose a folder on ${name}`, () => pickFolder(SHARES + name));
  const nas = (adding) => {
    if (trouble) return fill(detail, el("p", { class: "note" }, trouble, " Mount the share yourself and pick its folder under Somewhere else."));
    if (shares.length && !adding) return fill(detail, el("p", {}, "Pick the folder where your manga is, or should go."), el("div", { class: "row" }, shares.map((share) => open(share.name))), wrong, el("p", {}, el("button", { type: "button", class: "quiet", onclick: () => nas(true) }, "Connect another one")));
    fill(detail, nasForm(shares, async (name, job) => {
      shares = (await api("GET", "server")).shares;
      fill(detail, el("p", { class: job.state === "careful" ? "note bad" : "note", role: "status" }, job.message), job.state === "careful" ? el("p", {}, "Fix that on the NAS, then choose the folder.") : el("p", {}, "Now choose the folder in it where your manga is, or should go."), el("div", { class: "row" }, open(name)), wrong);
    }));
  };
  const ways = {
    server: ["On this server", "The simplest way to start.", () => fill(detail, 
      el("p", {}, "Manga goes in ", el("code", {}, "/srv/manga"), ", on the server's own disk. Volumes can be 400 MB each, so check that it has room."), press("Use this folder", () => "/srv/manga"), wrong)],
    nas: ["On a NAS", "A shared folder on your network, which Jellyfin can read too.", () => nas()],
    other: ["Somewhere else", "Any other folder the server can open.", () => fill(detail, 
      el("p", {}, "Walk through the server's folders and pick one, or make a new one."), press("Browse folders", () => pickFolder("/")), wrong)],
  };
  if (!local) delete ways.server;
  fill(body, 
    el("h1", {}, saved.state === "unset" ? "Welcome. Where should your manga live?" : "Where should your manga live?"),
    el("p", { class: "intro" }, saved.state === "unset" ? "Five short steps, and you'll be reading on your phone. Manga that is already in the folder is found and left as it is." : "Your files stay where they are. MangaStash only looks in the new folder from now on."),
    choose("way", "Where your manga lives", ways, "", (key) => { wrong.hidden = true; ways[key][2](); }),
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
    fill(next, onward(3, others.length ? "Next: your phone" : "Just me for now"));
  };
  const card = el("div");
  draw();
  fill(body, 
    el("h1", {}, "Who is going to read?"),
    el("p", { class: "intro" }, "You can use your own login on your phone. Give everyone else a login of their own, so you can sign out one phone without touching the others."),
    list, card,
    el("details", {}, el("summary", {}, "Add someone"),
      form({ class: "narrow" }, async (values, node) => {
        await api("POST", "users", { ...values, role: "member" });
        node.reset();
        others.push(values.username.trim());
        draw();
        fill(card, handOver(values.username.trim(), values.password));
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
  fill(body, 
    el("h1", {}, "Connect your phone"),
    el("p", { class: "intro" }, "You read in Mihon, a free manga app for Android. MangaStash adds itself to it."),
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
    fill(next, phones.length ? onward(4, "Next: first chapter") : onward(4, "Skip this for now", false));
  });
}

async function tourChapter(body) {
  const live = el("div", { class: "now" });
  const next = el("p", {}, onward(5, "Skip this for now", false));
  fill(body, 
    el("h1", {}, "Download your first chapter"),
    el("ol", { class: "steps" },
      el("li", {}, el("div", {}, el("strong", {}, "Open Pepper&Carrot"), el("p", {}, "It is in MangaStash in Mihon, under Browse, then Sources. Its chapters are small, so it makes a quick test. No phone yet? Start one from the Library here."))),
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
    fill(live, ...(data.library === "missing" ? [el("p", { class: "note bad" }, "The library folder is offline, so downloads wait until it is back.")]
      : working ? [el("h2", {}, `${working.series}, ${chapterName(working)}`), el("p", { role: "status" }, howFar(working)), strip(working)]
      : got ? [el("p", { class: "wait found", role: "status" }, `It works. ${got.series}, ${chapterName(got)} is in your library.`)]
      : failed ? [el("p", { class: "note bad", role: "status" }, `${failed.series}, ${chapterName(failed)} didn't finish: ${failed.error} Press download again to retry.`)]
      : [el("p", { class: "wait", role: "status" }, "Waiting for a download to start.")]));
    fill(next, got ? onward(5, "Finish") : onward(5, "Skip this for now", false));
  });
}

async function tourDone(body, saved) {
  const data = await api("GET", "downloads");
  const line = (done, yes, no, step) => el("li", { class: done ? "done" : "" }, el("div", {}, done ? yes : [no, " ", el("a", { href: `#setup-${step}` }, "Do it now")]));
  const ready = data.phones > 0 && data.recent.length > 0;
  fill(body, 
    el("h1", {}, ready ? "Your server is ready" : "Almost there"),
    el("ol", { class: "steps" },
      line(true, ["Manga is kept in ", el("code", {}, saved.library)]),
      line(data.phones > 0, `${data.phones} ${data.phones === 1 ? "phone" : "phones"} connected`, "No phone is connected yet.", 3),
      line(data.recent.length > 0, "The first chapter has arrived", "No chapter has been downloaded yet.", 4)),
    el("section", {}, el("h2", {}, "Good to know"),
      el("ul", { class: "lines" },
        el("li", {}, el("div", { class: "what" }, el("strong", {}, "Your own manga"), el("small", {}, "Copy CBZ files into the library folder, one folder for each series. Then press Look for new files under Storage."))),
        el("li", {}, el("div", { class: "what" }, el("strong", {}, "Jellyfin"), el("small", {}, "Add a library of the type Books in Jellyfin and point it at the same folder. Jellyfin may know that folder by another path."))),
        el("li", {}, el("div", { class: "what" }, el("strong", {}, "Away from home"), el("small", {}, "Use a VPN such as NetBird or WireGuard. Don't open this server to the internet."))),
        el("li", {}, el("div", { class: "what" }, el("strong", {}, "Updates"), el("small", {}, "They are one button under Server. The menu tells you when there is one."))))),
    el("p", {}, el("a", { class: "go", href: "#library" }, "Open the library")));
}
