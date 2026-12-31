// Downloads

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
  fill(page, el("h1", {}, "Downloads"), el("div", { class: "bench" }, book.stage, now), rest);
  let seen = "", timer = 0, gone = false, refresh = () => {};

  const line = (job, small, ...tail) => el("li", {}, el("div", { class: "what" }, `${job.series}, ${chapterName(job)}`, small), ...tail);
  const press = (label, path, done) => el("button", { class: "quiet", onclick: (event) => act(event.target, async () => { await api("POST", path); await refresh(); }, done) }, label);

  const draw = (data) => {
    const working = data.jobs.find((job) => job.state === "working");
    const latest = working || data.recent[0];
    book.show(latest?.series_id, latest?.series, working);
    const waiting = data.jobs.filter((job) => job.state === "queued");
    const failed = data.jobs.filter((job) => job.state === "failed");

    const kept = JSON.stringify([data.jobs, data.recent, data.library, data.phones, Math.floor(data.now / 60)]);
    if (kept === seen) return;
    seen = kept;

    if (working) {
      fill(now, 
        el("p", {}, working.series), el("h2", {}, chapterName(working)),
        working.number && working.title ? el("p", {}, working.title) : "",
        el("p", {}, howFar(working)), strip(working));
    } else if (data.library === "unset") {
      fill(now, el("h2", {}, "No library folder yet"), el("p", {}, "Downloads can start once MangaStash knows where to keep them."));
    } else if (data.library === "missing") {
      fill(now, el("h2", {}, "Your library is offline"), el("p", {}, `The library folder can't be found. If it is on a NAS, check that the NAS is on. ${waiting.length ? "Waiting chapters continue by themselves when it is back." : "Nothing has been deleted."}`), el("p", {}, el("a", { href: "#storage" }, "See what is wrong")));
    } else {
      fill(now, el("h2", {}, waiting.length ? "Starting" : data.recent.length ? "All caught up" : "Ready for the first chapter"), el("p", {}, waiting.length ? "The next chapter starts in a moment." : data.recent.length ? "Press Download on a chapter, in Mihon or in the Library here, and watch it arrive." : "This book fills up as its pages arrive."));
    }

    fill(rest, 
      ...(data.recent.length || working || waiting.length ? [] : [firstSteps(data)]),
      ...(failed.length ? [el("section", {}, el("div", { class: "head" }, el("h2", {}, `Didn't finish (${failed.length})`), failed.length > 1 && el("button", { onclick: (event) => act(event.target, async () => {
        for (const job of failed) await api("POST", `downloads/${job.id}/retry`);
        await refresh();
      }, "All back in the queue.") }, "Try all again")), el("ul", { class: "lines" }, failed.map((job) =>
        line(job, el("small", { class: "wrong" }, job.error), press("Try again", `downloads/${job.id}/retry`, "Back in the queue."), press("Remove", `downloads/${job.id}/dismiss`)))))] : []),
      ...(waiting.length ? [el("section", {}, el("div", { class: "head" }, el("h2", {}, `Waiting (${waiting.length})`), waiting.length > 1 && el("button", { onclick: (event) => act(event.target, async () => {
        for (const job of waiting) await api("POST", `downloads/${job.id}/dismiss`);
        await refresh();
      }, "The queue is empty.") }, "Remove all")), el("ul", { class: "lines" }, waiting.map((job) =>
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
