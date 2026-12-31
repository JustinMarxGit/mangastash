// Signing in

let typed = "";   // so a first sign-in needn't enter the default password twice; forgotten right after

function signIn(hello) {
  fill(page, 
    el("h1", {}, "Sign in"),
    hello.fresh && el("p", { class: "note" }, "First time here? Sign in as ", el("code", {}, "admin"), " with the password ", el("code", {}, "mangastash"), ". You'll choose your own password next."),
    form({}, async (values) => { await api("POST", "login", values); typed = values.password; await start(); },
      field("Username", "username", { autocomplete: "username", autocapitalize: "none", required: true }),
      field("Password", "password", { type: "password", autocomplete: "current-password", required: true }),
      reveal(),
      el("button", { class: "main" }, "Sign in")),
    el("details", {}, el("summary", {}, "Can't sign in?"),
      el("p", {}, "Ask an admin of this server to set a new password for you. If you are the only admin, open the console of the MangaStash container and run ", el("code", {}, "mangastash-setup --reset-admin"), ". That puts the first login back.")),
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
  fill(page, 
    el("h1", {}, "Choose your password"),
    el("p", {}, "The password you just used comes with every MangaStash server, so anyone could guess it. Nothing else opens until you pick your own."),
    passwordForm("Save and continue", async () => { await start(); }, typed),
  );
  typed = "";
  page.querySelector("input:not([type=hidden]):not([hidden])").focus();
}

// Account

function accountPage() {
  fill(page, 
    el("h1", {}, "Your account"),
    el("p", {}, `You are signed in as ${me.user}.`),
    el("section", {}, el("h2", {}, "Change your password"), el("p", {}, "Your phones are signed out too. Enter the new password in the extension's settings afterwards."),
      passwordForm("Change password", async () => say("Password changed."))),
    el("section", {}, el("h2", {}, "Leaving?"), el("button", { onclick: (event) => act(event.target, async () => { await api("POST", "logout"); await start(); }) }, "Sign out of this browser")),
    el("section", {}, el("h2", {}, "About MangaStash"), el("p", {}, `Version ${VERSION}. Free and open source, under the AGPL 3.0. `, el("a", { href: SOURCE }, "Get the source code"))),
  );
}
