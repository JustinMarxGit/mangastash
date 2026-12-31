// Library: the covers, and one series

/** The cover, or the title on plain paper when there is no picture. */
function cover(series, eager) {
  const box = el("div", { class: "jacket" });
  box.append(el("img", { src: `/api/ext/series/${series.id}/cover`, alt: "", loading: eager ? "eager" : "lazy", width: 200, height: 300, onerror: () => fill(box, el("span", {}, series.title)) }));
  return box;
}

function holds(series) {
  const unit = series.volumes ? "volume" : "chapter";
  if (series.coming) return `${plural(series.coming, unit)} on the way`;
  return (series.here && series.here < series.known ? `${series.here} of ` : "") + plural(series.known, unit);
}

async function libraryPage(id) {
  if (id) return seriesPage(id);
  const [{ series }, settings] = await Promise.all([api("GET", "series"), api("GET", "settings")]);
  const shelf = (title, list) => el("section", { hidden: !list.length }, el("h2", {}, title), el("ul", { class: "shelf" }, list.map((one, i) => el("li", { "data-title": `${one.title} ${one.author}`.toLowerCase() },
    el("a", { href: `#library/${one.id}` }, cover(one, i < 6), el("strong", {}, one.title), el("span", {}, holds(one)))))));
  const here = shelf("On your server", series.filter((one) => one.here));
  const rest = shelf("Ready to download", series.filter((one) => !one.here));
  const none = el("p", { hidden: true }, "Nothing here has that title or author.");
  const search = el("input", { type: "search", id: "f-search", oninput: () => {
    const wanted = search.value.trim().toLowerCase();
    let shown = 0;
    for (const item of page.querySelectorAll(".shelf li")) { item.hidden = !item.dataset.title.includes(wanted); shown += !item.hidden; }
    none.hidden = shown > 0;
  } });
  fill(page, el("h1", {}, "Library"),
    settings.state === "unset" && el("p", { class: "note" }, "MangaStash doesn't know where to keep your manga yet. ", el("a", { href: "#setup-1" }, "Set that up")),
    settings.state === "missing" && el("p", { class: "note bad" }, "Your library folder is offline, so nothing can be opened or added right now. ", el("a", { href: "#storage" }, "See what is wrong")),
    series.length > 12 && el("div", { class: "narrow" }, el("label", { for: "f-search" }, "Find a title or author"), search), none, here, rest,
    !series.length && el("p", {}, "MangaStash is still asking its sources what they have. Have a look again in a minute."));
}

async function seriesPage(id) {
  const list = el("ul", { class: "lines" });
  const all = el("div", { class: "row" });
  let seen = "";
  const draw = (data) => {
    const kept = JSON.stringify(data.chapters);
    if (kept === seen) return;
    seen = kept;
    const missing = data.chapters.filter((one) => ["remote", "failed"].includes(one.state) && one.source).length;
    fill(all, ...(missing ? [el("button", { class: "main", onclick: (event) => act(event.target, async () => draw(await api("POST", `series/${id}/download`))) }, missing === data.chapters.length ? `Download all ${missing}` : `Download the other ${missing}`)] : []));
    list.replaceChildren(...data.chapters.map((one) => el("li", { class: one.state === "ready" ? "here" : "" },
      el("div", { class: "what" }, chapterName(one), one.number && one.title && el("small", {}, one.title), one.state === "failed" && el("small", { class: "wrong" }, one.error)),
      one.state === "ready" ? el("span", { class: "when" }, "On your server")
        : one.state === "working" ? el("span", { class: "when" }, howFar(one))
        : one.state === "queued" ? [el("span", { class: "when" }, "Waiting"), el("button", { class: "quiet", "aria-label": `Don't download ${chapterName(one)}`, onclick: (event) => act(event.target, async () => { await api("POST", `downloads/${one.id}/dismiss`); await look(); }) }, "Remove")]
        : one.source ? el("button", { "aria-label": `Download ${chapterName(one)}`, onclick: (event) => act(event.target, async () => { await api("POST", `downloads/${one.id}/retry`); await look(); }) }, one.state === "failed" ? "Try again" : "Download")
        : el("span", { class: "when" }, "The file is gone"))));
  };
  const look = async () => draw(await api("GET", `series/${id}`));
  const data = await api("GET", `series/${id}`);
  document.title = `${data.series.title} - MangaStash`;
  fill(page, 
    el("p", {}, el("a", { class: "back", href: "#library" }, "Back to the library")),
    el("div", { class: "title" }, cover(data.series, true), el("div", {},
      el("h1", {}, data.series.title), data.series.author && el("p", {}, `By ${data.series.author}`),
      data.series.description && el("p", {}, data.series.description), all)),
    el("section", {}, el("h2", {}, data.chapters.some((one) => one.number) ? "Chapters" : "Volumes"), list));
  draw(data);
  await follow(look, 2000);
}
