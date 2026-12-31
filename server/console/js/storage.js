// Storage: where manga is kept, and the network shares it can be kept on

const SHARES = "/mnt/mangastash/";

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


/** How full a disk is. */
function room(disk) {
  if (!disk?.total) return null;
  const used = disk.total - disk.free;
  const full = Math.round((100 * used) / disk.total), bar = el("i");
  bar.style.width = `${full}%`;
  return el("div", { class: "room" }, el("div", { class: "meter", role: "meter", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": full, "aria-valuetext": `${full}% used`, "aria-label": "Disk space in use" }, bar), el("span", {}, `${size(disk.free)} free of ${size(disk.total)}`));
}

/** The short name a share gets on the server, made from its folder's name. */
function shareName(folder, taken) {
  const plain = folder.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 24) || "nas";
  let name = plain, n = 2;
  while (taken.includes(name)) name = plain + n++;
  return name;
}

/** Connects a share: find the NAS, pick one of its folders, done. `after` gets the share's name and what the server said. */
function nasForm(shares, after) {
  const box = el("div", { class: "scene" });
  const line = progressLine();
  let kind = "smb", known = {};

  const second = (found) => {
    const list = found.length ? el("div", { class: "options", role: "radiogroup", "aria-label": "Shared folders" }, found.map((folder, i) => el("label", { class: "tick" }, el("input", { type: "radio", name: "folder", value: folder, checked: i === 0 }), folder))) : null;
    const typed = el("div", {}, el("label", { for: "f-typed" }, found.length ? "Or type another one" : "Name of the shared folder"),
      el("input", { id: "f-typed", name: "typed", autocomplete: "off", autocapitalize: "none", spellcheck: "false", required: !found.length, "aria-describedby": "f-typed-hint" }),
      el("p", { class: "hint", id: "f-typed-hint" }, kind === "smb" ? "As the NAS calls it, like media. A folder inside it works too: media/manga." : "The full path on the NAS, like /mnt/pool/media."));
    const step = form({ class: "narrow" }, async (values) => {
      const folder = (values.typed || values.folder || "").trim().replaceAll("\\", "/").replace(kind === "smb" ? /^\/+|\/+$/g : /\/+$/g, "");
      if (!folder) throw new Error("Pick a folder first.");
      if (kind === "nfs" && !folder.startsWith("/")) throw new Error("Start the folder with a /, like /mnt/pool/media.");
      const name = shareName(folder.split("/").pop(), shares.map((share) => share.name));
      line.tell(`Connecting to ${folder}`);
      try {
        const job = kind === "smb" ? await run("share-smb", [name, `//${known.address}/${folder}`, known.user, known.password], line.tell) : await run("share-nfs", [name, `${known.address}:${folder}`], line.tell);
        line.clear();
        await after(name, job);
      } catch (error) { line.clear(); throw error; }
    },
    list, typed, el("div", { class: "row" }, el("button", { class: "main" }, "Connect this folder"), el("button", { type: "button", class: "quiet", onclick: first }, "Back")));
    fill(box, el("p", {}, found.length ? `${known.address} shares these folders. Which one has your manga, or should get it?` : `Which folder on ${known.address}?`), step, line);
    (list || typed).querySelector("input").focus();
  };

  const first = () => {
    line.clear();
    const login = el("div", { class: "scene" },
      field("Username on the NAS", "user", { autocomplete: "off", autocapitalize: "none", spellcheck: "false", value: known.user || "" }, "Someone who may read and save files there. Leave it empty if the share needs no login."),
      field("Password", "password", { type: "password", autocomplete: "off", value: known.password || "" }));
    const read = (node) => {
      const values = Object.fromEntries(new FormData(node));
      known = { address: values.address.trim().replace(/^(smb:|nfs:)?[/\\]+/i, "").replace(/[/\\:].*$/, ""), user: kind === "smb" ? values.user.trim() : "", password: kind === "smb" ? values.password : "" };
      if (!known.address) throw new Error("Enter the address of your NAS.");
    };
    const step = form({ class: "narrow" }, async (_, node) => {
      read(node);
      line.tell(`Asking ${known.address} for its shared folders`);
      try { second((await run("share-find", [kind, known.address, known.user, known.password], line.tell)).items); } finally { line.clear(); }
    },
    field("Address of your NAS", "address", { required: true, autocomplete: "off", autocapitalize: "none", spellcheck: "false", value: known.address || "" }, "Its number on your network is safest, like 192.168.1.10. You type the same one in a browser to manage it."),
    login,
    el("div", { class: "row" }, el("button", { class: "main" }, "Show its folders"),
      el("button", { type: "button", class: "quiet", onclick: (event) => { try { read(event.target.form); second([]); } catch (error) { fail(error); } } }, "Type the folder's name instead")));
    const kinds = choose("kind", "What kind of share", { smb: ["Windows share (SMB)", "What nearly every NAS uses. Pick this one if you aren't sure."], nfs: ["NFS", "Only if you set up an NFS export on the NAS yourself."] }, kind, (picked) => { kind = picked; login.hidden = kind === "nfs"; });
    login.hidden = kind === "nfs";
    fill(box, el("p", { class: "asks" }, "How does your NAS share its folders?"), kinds, step, line);
  };
  first();
  return box;
}

const shareAddress = (share) => (share.kind === "smb" ? share.address.replace(/^\/\//, "") : share.address);

async function storagePage(part) {
  const saved = await api("GET", "settings");
  // Without its helper the server can still use any folder, but not connect shares
  let server = null, trouble = "";
  try { server = await api("GET", "server"); } catch (error) { trouble = error.message; }
  if (part === "nas" && server) return addShare(server, saved);

  const line = progressLine();
  const keep = async (folder) => {
    if (!folder || folder === saved.library) return;
    await api("POST", "settings", { library: folder, outside: saved.outside });
    await show(true);
    say("Your manga is kept there from now on.");
  };
  const count = el("p", { role: "status" });
  const look = el("button", { onclick: () => looking(true) }, "Look for new files");
  let gone = false;
  const before = leave;
  leave = () => { gone = true; before(); };
  const looking = async (ask) => {
    look.disabled = true;
    try {
      if (ask) await api("POST", "scan");
      let data = await api("GET", "settings");
      while (data.looking && !gone) {
        count.textContent = "Looking through the folder. A chapter that is downloading finishes first.";
        await pause(700);
        data = await api("GET", "settings");
      }
      const more = data.chapters - saved.chapters;
      const total = data.chapters ? `${plural(data.chapters, "chapter")} in ${plural(data.series, "series", "series")} here.` : "No manga here yet.";
      count.textContent = data.state === "missing" ? "The folder is offline." : (more > 0 ? `Found ${more} new. ` : ask ? "Nothing new. " : "") + total;
      saved.chapters = data.chapters;
    } catch (error) { if (!gone) count.textContent = error.message; }
    look.disabled = false;
  };

  const shares = server?.shares || [];
  const inside = (share) => (saved.library + "/").startsWith(SHARES + share.name + "/");
  const work = (action, values, doing) => async () => {
    line.tell(doing);
    try {
      const job = await run(action, values, line.tell);
      await show();
      if (job.state === "careful") fail(new Error(job.message)); else say(job.message);
    } catch (error) { line.clear(); throw error; }
  };
  const press = (label, job, quiet) => el("button", { class: quiet ? "quiet" : "", onclick: (event) => act(event.target, job) }, label);
  const row = (share) => el("li", {},
    el("div", { class: "what" }, el("strong", {}, share.name), share.state === "offline" && el("span", { class: "badge off" }, "Offline"),
      el("small", {}, `${shareAddress(share)}${inside(share) ? ". Your library is on it." : ""}`)),
    share.state === "offline" && press("Connect again", work("share-connect", [share.name], "Connecting")),
    el("details", {}, el("summary", {}, `Change ${share.name}`),
      share.kind === "smb" && form({ class: "narrow" }, async (values) => { await work("share-login", [share.name, values.user.trim(), values.password], "Trying the new login")(); },
        field("New username on the NAS", "user", { id: `f-u-${share.name}`, autocomplete: "off", autocapitalize: "none" }, "Empty for a share without a login."), field("New password", "password", { id: `f-w-${share.name}`, type: "password", autocomplete: "off" }), el("button", {}, "Use this login")),
      inside(share) ? el("p", { class: "hint" }, "Your library is on this share, so it can't be disconnected. Choose another library folder first.")
        : el("p", {}, press("Disconnect", async () => { if (confirm(`Disconnect ${share.name}? Its files stay on the NAS.`)) await work("share-remove", [share.name], "Disconnecting")(); }))));

  fill(page, el("h1", {}, "Storage"),
    el("section", {}, el("h2", {}, "Library folder"),
      saved.state === "unset" ? el("p", {}, "Choose where your manga lives. Chapters already in that folder are found and kept as they are.")
        : el("p", { class: "path" }, el("code", {}, saved.library)),
      saved.state === "missing" && el("p", { class: "note bad" }, "This folder can't be found right now. If it is on a NAS, check that the NAS is on. Nothing is downloaded or forgotten until it is back."),
      saved.state === "ready" && room(server?.library), count,
      el("div", { class: "row" }, el("button", { class: saved.state === "unset" ? "main" : "", onclick: (event) => act(event.target, async () => keep(await pickFolder(saved.library || "/srv/manga"))) }, saved.state === "unset" ? "Choose a folder" : "Change folder"), saved.state !== "unset" && look),
      el("p", { class: "hint" }, "Have manga already? Put it here as CBZ files, one folder for each series. MangaStash never renames, replaces or deletes them. Point Jellyfin at the same folder, as a library of the type Books.")),
    el("section", {}, el("h2", {}, "Your NAS"),
      trouble ? el("p", { class: "note" }, trouble, " Mount the share yourself, then choose its folder above.") : [
        shares.length ? el("ul", { class: "lines" }, shares.map(row)) : el("p", {}, "Keep your manga on a NAS, and Jellyfin and your computers can use the same files."), line,
        el("p", {}, el("a", { class: shares.length ? "go second" : "go", href: "#storage/nas" }, shares.length ? "Connect another folder" : "Connect a NAS"))]),
    server && el("section", {}, el("h2", {}, "The server's own disk"), room(server.disk), el("p", { class: "hint" }, "Volumes are unpacked here before they go to the library. One needs about 1 GB for a moment.")));
  if (saved.state !== "unset") looking(false);
}

function addShare(server, saved) {
  const use = (name, main) => el("button", { class: main ? "main" : "", onclick: (event) => act(event.target, async () => {
    const folder = await pickFolder(SHARES + name);
    if (!folder) return;
    await api("POST", "settings", { library: folder, outside: saved.outside });
    location.hash = "#storage";
    say("Your manga is kept on the NAS from now on.");
  }) }, "Choose the library folder on it");
  const body = nasForm(server.shares, async (name, job) => {
    fill(body, el("p", { class: job.state === "careful" ? "note bad" : "note", role: "status" }, job.message),
      job.state === "careful" ? "" : el("p", {}, saved.state === "unset" ? "Now choose the folder in it where your manga is, or should go." : `Your library is still in ${saved.library}. You can move over to the NAS now, or later. Files don't move by themselves.`),
      el("div", { class: "row" }, job.state !== "careful" && use(name, true), el("a", { class: "go second", href: "#storage" }, "Back to Storage")));
  });
  fill(page, el("p", {}, el("a", { class: "back", href: "#storage" }, "Back to Storage")), el("h1", {}, "Connect a NAS"), body);
}
