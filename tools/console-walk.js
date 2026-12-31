// Clicks through the whole console in a browser, against the real server and tools/fake-control.py.
//   node tools/console-walk.js OUT PORT setup|run     with LIB set to an empty folder. The two parts need a server each.
const { chromium } = require(process.env.PLAYWRIGHT || process.env.HOME + "/.npm/_npx/65bab3c2f52548dc/node_modules/playwright");
const assert = require("assert");
const [,, root, port, part] = process.argv, U = `http://127.0.0.1:${port}/`;
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 860 } }); const p = await c.newPage(); p.setDefaultTimeout(9000);
  const errs = []; p.on("console", (m) => m.type() === "error" && errs.push(m.text())); p.on("pageerror", (e) => errs.push("PAGE " + e));
  const shot = (n) => p.screenshot({ path: `${root}/${n}.png`, fullPage: true });
  const see = (text) => p.waitForSelector(`text=${text}`), go = (hash) => p.goto(U + "#" + hash), said = (text) => p.waitForSelector(`#said:has-text("${text}")`);
  const button = (name) => p.getByRole("button", { name, exact: true });
  const phone = async (path, opt) => (await fetch(U + "api/ext/" + path, opt)).json();
  p.on("dialog", (d) => d.accept());

  const signIn = async (password) => { await p.goto(U); await p.fill("#f-username", "admin"); await p.fill("#f-password", password); await button("Sign in").click(); };
  await signIn("wrong-password"); await see("Wrong username or password");
  await p.fill("#f-password", "mangastash"); await button("Sign in").click(); await p.waitForSelector("#f-new");
  await p.fill("#f-new", "mangastash"); await p.fill("#f-again", "mangastash"); await button("Save and continue").click(); await p.waitForSelector(".wrong:not([hidden])");
  await p.fill("#f-new", "seven wise turnips"); await p.fill("#f-again", "seven wise turnips"); await button("Save and continue").click();

  if (part === "setup") {
    await see("Where should your manga live?"); assert(p.url().endsWith("#setup-1"));
    // A NAS that isn't there, a wrong password, then the right one
    await p.check("input[value=nas]");
    await p.fill("#f-address", "192.168.1.99"); await button("Show its folders").click(); await see("Nothing answered at 192.168.1.99");
    await p.fill("#f-address", "\\\\192.168.1.10\\stuff"); await p.fill("#f-user", "me"); await p.fill("#f-password", "wrong"); await button("Show its folders").click(); await see("didn't accept that username");
    assert.equal(await p.inputValue("#f-user"), "me", "typed values stay after an error");
    await p.fill("#f-password", "right"); await button("Show its folders").click(); await see("192.168.1.10 shares these folders"); await shot("nas-folders");
    await button("Back").click(); assert.equal(await p.inputValue("#f-address"), "192.168.1.10"); await button("Show its folders").click();
    await p.check("input[value='Data Store']"); await button("Connect this folder").click(); await see("It is in /mnt/mangastash/datastore"); await shot("nas-connected");
    // This computer has no /mnt/mangastash, so the test's own folder stands in for the share
    await p.route("**/api/admin/folders", (r) => { const path = r.request().postDataJSON().path; return path.startsWith("/mnt/mangastash") ? r.continue({ postData: JSON.stringify({ path: process.env.LIB }) }) : r.continue(); });
    await button("Choose a folder on datastore").click(); await p.waitForSelector("dialog code:has-text('/')"); await p.waitForTimeout(300); await button("Use this folder").click();
    await see("The folder has no manga yet"); await p.click("text=Next: who reads");
    await p.click("summary:has-text('Add someone')"); await p.fill("#f-username", "friend"); await button("Make one up").click(); const pw = await p.inputValue("#f-password"); await button("Add person").click(); await see("Login for friend"); await shot("people-tour");
    await go("setup-3"); await see("Waiting for a phone"); await p.reload(); await see("Waiting for a phone");
    const { token } = await phone("login", { method: "POST", body: JSON.stringify({ username: "friend", password: pw, device: "Pixel 9" }) });
    await see("Connected: Pixel 9"); await p.click("text=Next: first chapter"); await see("Waiting for a download to start");
    const h = { Authorization: "Bearer " + token }; const list = (await phone("library", { headers: h })).series; const carrot = list.find((s) => s.title.startsWith("Pepper")).id;
    const { chapters } = await phone(`series/${carrot}`, { headers: h }); await phone(`chapters/${chapters.find((x) => x.number === "1").id}/prepare`, { method: "POST", headers: h, body: "{}" });
    await p.waitForSelector("text=It works", { timeout: 60000 }); await p.click("text=Finish"); await see("Your server is ready"); await shot("tour-done"); await p.click("text=Open the library"); await see("On your server");
    // Storage
    await go("storage"); await see("datastore"); await see("free of 8.0 TB"); await button("Look for new files").click(); await see("Nothing new");
    await p.click("summary:has-text('Change datastore')"); await p.fill("#f-u-datastore", "x"); await p.fill("#f-w-datastore", "y"); await button("Use this login").click(); await see("The old login is still in place");
    await p.click("text=Connect another folder"); await p.check("input[value=nfs]"); assert(!(await p.isVisible("#f-user")), "NFS has no login"); await p.fill("#f-address", "192.168.1.10"); await button("Type the folder's name instead").click();
    await p.fill("#f-typed", "pool/media"); await button("Connect this folder").click(); await see("Start the folder with a /"); await p.fill("#f-typed", "/mnt/pool/media"); await button("Connect this folder").click(); await see("It is in /mnt/mangastash/media"); await shot("nas-second");
    await p.click("main a.go:has-text('Back to Storage')"); await p.click("summary:has-text('Change media')"); await button("Disconnect").last().click(); await said("Removed media");
  } else {
    await see("Where should your manga live?");
    await p.evaluate((library) => api("POST", "settings", { library, outside: "" }), process.env.LIB);
    // Library
    await go("library"); await p.waitForFunction(async () => (await api("GET", "series")).series.length > 1, null, { polling: 500, timeout: 20000 }); await p.reload(); await p.click(".shelf a:has-text('Pepper')"); await see("Chapter 39");
    await p.getByRole("button", { name: "Download Chapter 1", exact: true }).click(); await p.getByRole("button", { name: "Download Chapter 2", exact: true }).click(); await p.getByRole("button", { name: "Download Chapter 3", exact: true }).click(); await p.getByRole("button", { name: "Download Chapter 5", exact: true }).click();
    await p.getByRole("button", { name: "Don't download Chapter 5" }).click(); await p.getByRole("button", { name: "Download Chapter 5", exact: true }).waitFor(); await p.waitForSelector("#news a:has-text('Getting Pepper')");
    await go("downloads"); await p.waitForSelector(".strip"); await p.waitForFunction(() => document.querySelectorAll(".strip .in").length >= 2);
    // Server: an update waits, its notes show, the button says how it is going
    await p.waitForSelector("#news a:has-text('9.9.9 is ready')", { timeout: 20000 }); await p.click("#news a:has-text('9.9.9 is ready')"); await see("Import folder."); await button("Update to 9.9.9").click(); await see("Installing"); assert(await button("Restart MangaStash").isDisabled(), "nothing else starts during an update"); await said("now on 9.9.9");
    await see("Something stuck?"); await button("Restart MangaStash").click(); await p.waitForSelector(".note:has-text('Done.')"); await button("Install Debian updates").click(); await p.waitForSelector(".note:has-text('Installed 4 Debian updates')");
    await p.click("summary:has-text('Show the log')"); await p.waitForSelector("pre:has-text('listens on port')");
    // People and account
    await go("people"); await p.fill("#f-username", "reader"); await button("Make one up").last().click(); await button("Add person").click(); await see("Login for reader"); await button("Done").click(); await p.click("summary:has-text('Manage reader')"); await button("Block").click(); await said("is blocked"); await button("Unblock").click(); await said("can sign in again"); await button("Remove").click(); await p.waitForSelector("summary:has-text('Manage reader')", { state: "detached" });
    await p.goBack(); await see("Something stuck?");
    await go("downloads"); await p.waitForSelector("text=All caught up", { timeout: 45000 });
    // Every page, narrow and wide, light and dark, measured
    const probe = process.env.PROBE; const pages = ["library", "downloads", "storage", "storage/nas", "people", "server", "account", "setup-1", "setup-3", "setup-5"];
    await p.emulateMedia({ reducedMotion: "reduce" });
    for (const dark of [false, true]) for (const width of [320, 1280]) {
      await p.emulateMedia({ colorScheme: dark ? "dark" : "light" }); await p.setViewportSize({ width, height: 860 });
      for (const name of pages) {
        await go(name); await p.waitForTimeout(350);
        assert(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${name} scrolls sideways at ${width}`);
        if (probe) { const r = await p.evaluate(`(() => { ${require("fs").readFileSync(probe, "utf8")}; return (window.unslopProbe || unslopProbe)({ vocab: [] }); })()`); console.log(dark ? "dark" : "light", width, name, JSON.stringify(r).slice(0, 1500)); }
      }
    }
    await go("account"); await button("Sign out of this browser").click(); await see("Can't sign in?");
  }
  console.log(part, "passed. Browser errors:", errs.filter((e) => !/40[019]|503/.test(e)));
  await b.close();
})().catch(async (e) => { console.error(part, e.message.split("\n").slice(0, 6).join("\n"), e.stack.match(/console-walk.js:\d+/)); process.exit(1); });
