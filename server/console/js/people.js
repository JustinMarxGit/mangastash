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
  const hand = (username, password) => { fill(card, handOver(username, password)); card.firstChild.focus(); card.scrollIntoView({ block: "center" }); };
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
          own ? el("p", { class: "hint" }, "This is you. ", el("a", { href: "#account" }, "Change your password")) : [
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
  fill(page, 
    el("h1", {}, "People"),
    el("p", {}, "Everyone here can read from this server in Mihon. Admins can open this console too."),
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
