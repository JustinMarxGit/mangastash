const { chromium } = require(process.env.HOME + "/.npm/_npx/65bab3c2f52548dc/node_modules/playwright");
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 860 } }); const p = await c.newPage(); p.setDefaultTimeout(8000);
  const errs = []; p.on("console", (m) => m.type() === "error" && errs.push(m.text())); p.on("pageerror", (e) => errs.push("PAGE " + e));
  const root = process.argv[2], U = "http://127.0.0.1:8011/"; const shot = (n) => p.screenshot({ path: `${root}/${n}.png`, fullPage: true });
  await p.goto(U); await p.waitForSelector("#f-username"); await shot("1-signin");
  await p.fill("#f-username", "admin"); await p.fill("#f-password", "wrong-password"); await p.click("button.main"); await p.waitForSelector(".wrong:not([hidden])"); console.log("wrong:", await p.locator(".wrong").innerText());
  await p.fill("#f-password", "mangastash"); await p.click("button.main"); await p.waitForSelector("#f-new"); await shot("2-password");
  await p.fill("#f-new", "mangastash"); await p.fill("#f-again", "mangastash"); await p.click("button.main"); await p.waitForTimeout(400); console.log("same:", await p.locator(".wrong").innerText());
  await p.fill("#f-new", "seven wise turnips"); await p.fill("#f-again", "seven wise turnips"); await p.click("button.main");
  await p.waitForSelector("#f-library"); console.log("landed on", p.url()); await shot("3-library");
  await p.fill("#f-library", root + "/media"); await p.click('button[aria-label^="Browse for: Library"]'); await p.waitForSelector("dialog .pick button"); await p.getByRole("button", { name: "manga", exact: true }).click(); await p.waitForTimeout(300); await shot("4-picker"); await p.click("text=Use this folder");
  await p.fill("#f-outside", root + "/media/manga"); await p.click("button.main"); await p.waitForTimeout(400); console.log("nested:", await p.locator("form .wrong").innerText());
  await p.fill("#f-outside", root + "/media/other"); await p.click("button.main"); await p.waitForSelector(".bench"); await p.waitForSelector(".steps li.done"); await p.waitForTimeout(1500); console.log("steps done:", await p.locator(".steps li.done").count()); await shot("5-start");
  await p.goto(U + "#library"); await p.click("text=Look for new files"); await p.waitForSelector("text=Nothing new"); console.log("look:", await p.locator("#page [role=status]").innerText());
  await p.goto(U + "#people"); await p.waitForSelector("#f-role"); await p.fill("#f-username", "reader"); await p.click("text=Make one up"); const pw = await p.inputValue("#f-password"); await p.click("text=Add person"); await p.waitForSelector("text=Login for reader"); await p.click(".note button.main"); await p.waitForSelector("#said:has-text('Copied')"); await shot("12-handover"); await p.click("text=Done");
  const phone = async (path, opt) => (await fetch(U + "api/ext/" + path, opt)).json();
  const { token } = await phone("login", { method: "POST", body: JSON.stringify({ username: "reader", password: pw, device: "Pixel 9" }) }); const h = { Authorization: "Bearer " + token };
  const chapters = (await phone("series/1", { headers: h })).chapters; console.log("chapters", chapters.length);
  for (const n of ["1", "2", "3"]) await phone(`chapters/${chapters.find((x) => x.number === n).id}/prepare`, { method: "POST", headers: h, body: "{}" });
  await p.goto(U + "#people"); await p.reload(); await p.waitForSelector("text=Manage reader"); await p.click("text=Manage reader"); await p.getByRole("button", { name: "Block", exact: true }).click(); await p.waitForSelector("#said:has-text('is blocked')"); await p.getByRole("button", { name: "Unblock" }).click(); await p.waitForSelector("#said:has-text('can sign in again')"); await shot("6-people");
  await p.click("#tabs >> text=Downloads"); await p.waitForSelector(".strip"); await p.waitForFunction(() => document.querySelectorAll(".strip .in").length >= 3); for (let i = 0; i < 4; i++) { await p.waitForTimeout(430); await p.screenshot({ path: `${root}/7-spin${i}.png` }); }
  await p.emulateMedia({ colorScheme: "dark" }); await p.waitForTimeout(300); await p.screenshot({ path: `${root}/9-dark.png` }); await p.emulateMedia({ colorScheme: "light" });
  await p.waitForSelector("text=All caught up", { timeout: 60000 }); await p.waitForTimeout(3500); await shot("11-done");
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400); await shot("8-phone");
  console.log("sideways scroll:", await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  console.log("errors:", errs); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
