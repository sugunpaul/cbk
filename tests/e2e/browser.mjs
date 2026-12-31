// Browser tests. Started by run.mjs as: browser.mjs <android|iphone|desktop> <journey|card|admin>
import { existsSync, readFileSync } from "node:fs";
import { chromium, devices, webkit } from "playwright-core";
import { check } from "./check.mjs";

const [kind, part] = process.argv.slice(2);
const { BASE_URL, DOWN_URL, ADMIN_PASSWORD } = process.env;

if (kind === "iphone" && !existsSync(webkit.executablePath())) {
  console.log("  skipped: run \"npx playwright-core install webkit\" to test Safari's engine");
  process.exit(0);
}

const browser = kind === "iphone" ? await webkit.launch() : await chromium.launch({ channel: "chrome" });
const device = {
  android: { ...devices["Pixel 5"], viewport: { width: 360, height: 740 } },
  iphone: devices["iPhone 13"],
  desktop: { viewport: { width: 1366, height: 768 } },
}[kind];
const context = await browser.newContext({
  ...device,
  extraHTTPHeaders: { "x-real-ip": `10.1.${kind.length}.${part.length}` },
});
context.setDefaultTimeout(10_000);
const page = await context.newPage();
page.on("dialog", (dialog) => dialog.accept());

const button = (name) => page.getByRole("button", { name });
const noCard = async () => (await page.locator(".flip").count()) === 0;
const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const cardText = () => page.locator(".flip img").getAttribute("alt");

async function openForm(url = BASE_URL) {
  await page.goto(url, { waitUntil: "networkidle" });
  await button("Open my promise card").click();
}
async function fill(name) {
  await page.fill("#fullName", name);
  await page.fill("#dateOfBirth", "1998-04-12");
  await page.fill("#location", "రాజమండ్రి");
  await page.check("#consentGiven");
}
const submit = () => button("Continue to my promise").click();
const cardOpen = () => page.locator(".flip.is-open img").waitFor();

async function journey() {
  const name = `D. Sugun ${kind}`;
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  const box = await button("Open my promise card").boundingBox();
  check("open button is visible without scrolling", box.y + box.height <= page.viewportSize().height);
  check("landing page fits the screen", await fits());

  await button("Open my promise card").click();
  check("form comes before any card", (await page.locator("form").isVisible()) && (await noCard()));
  await submit();
  check("each empty field shows a message", (await page.locator(".field-error").count()) === 4);
  await page.goBack();
  await page.locator(".landing").waitFor();
  check("phone back button returns to the landing page", true);

  await button("Open my promise card").click();
  await fill(name);
  check("form fits the screen", await fits());
  await page.route("**/api/promise-card", (route) => route.abort(), { times: 1 });
  await submit();
  await page.locator(".form-problem:not(:empty)").waitFor();
  check("no internet: card hidden and details kept", (await noCard()) && (await page.inputValue("#fullName")) === name);

  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.route("**/api/promise-card", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    await route.continue();
  }, { times: 1 });
  await submit();
  await button("Saving your details").waitFor();
  check("loading message shows and card stays hidden", await noCard());
  await cardOpen();
  const text = await cardText();
  check("card has the first name and no private details", text.startsWith("Dear Sugun,") && !/1998|రాజమండ్రి/.test(text) && !text.includes(kind), text);
  check("card page fits the screen", await fits());
  check("button labels stay on one line", await page.evaluate(() =>
    [...document.querySelectorAll(".gold-button, .glass-button")].every((b) => b.scrollWidth <= b.clientWidth + 1 && b.offsetHeight < 62)));
  check("card page has no delete button", (await button("Delete").count()) === 0);

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByText("Download card", { exact: true }).click()]);
  const png = readFileSync(await download.path());
  check("downloads a 1080 x 1440 image", png.readUInt32BE(16) === 1080 && png.readUInt32BE(20) === 1440);

  await page.evaluate(() => {
    navigator.canShare = () => true;
    navigator.share = async (data) => { window.shared = { file: data.files?.[0]?.name, text: data.text }; };
  });
  await button("Share card").click();
  const shared = await page.evaluate(() => window.shared);
  check("shares the image without private details", shared?.file?.endsWith(".png") && !/1998|రాజమండ్రి/.test(shared.text));

  await button("Card for someone else").click();
  await fill(`d sugun ${kind.toUpperCase()}`);
  await submit();
  await page.getByText("You already have your 2027 card").waitFor();
  await cardOpen();
  check("same person gets the same card and is told so", (await cardText()) === text, await cardText());

  await button("Home page").click();
  await page.locator(".landing").waitFor();
  check("home page button works", true);
  await page.reload({ waitUntil: "networkidle" });
  await button("saved card").click();
  await cardOpen();
  check("saved card is still there after a refresh", (await cardText()) === text);

  await page.goto(`${BASE_URL}/privacy`, { waitUntil: "networkidle" });
  check("privacy page fits the screen", await fits());
  await button("Delete details").click();
  await page.getByText("were deleted").waitFor();
  check("visitor can delete their details from the privacy page", true);
  check("no page errors", pageErrors.length === 0, pageErrors.join(" | "));

  await openForm(DOWN_URL);
  await fill(name);
  await submit();
  await page.locator(".form-problem:not(:empty)").waitFor();
  check("database down: card hidden and retry available", (await noCard()) && (await button("Continue to my promise").isEnabled()));
}

async function card() {
  // The save is faked here so the longest text can be tested.
  const longest = {
    reference: "Isaiah 58:11",
    referenceTe: "యెషయా 58:11",
    te: "అప్పుడు యెహోవా ఎప్పటికీ నీకు దారి చూపుతూ ఉంటాడు. ఎండిపోయిన నీ ఆత్మను తృప్తిపరుస్తాడు. నీ ఎముకలను బలపరుస్తాడు. నువ్వు నీరు కట్టిన తోటలాగా ఉంటావు. ఎన్నడూ ఆగని నీటి ఊటలాగా ఉంటావు.",
    en: "And the LORD will guide you continually, satisfy your soul in dry places, and make your bones strong. You will be like a watered garden, and like a spring of water whose waters don’t fail.",
  };
  await page.route("**/api/promise-card", (route) =>
    route.fulfill({ status: 201, json: { firstName: "Venkatasatyanarayanamurthy".repeat(2), deleteToken: null, promise: longest } }));
  // Pause the flip as soon as it starts.
  await page.addInitScript(() => {
    new MutationObserver(() => {
      const flip = document.querySelector(".flip.is-open");
      const animations = !window.flip && flip?.getAnimations({ subtree: true });
      if (!animations?.length) return;
      animations.forEach((animation) => animation.pause());
      window.flip = animations;
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  });

  await openForm();
  await fill("Test Person");
  await submit();
  await page.waitForFunction(() => window.flip);
  const sides = (time) => page.evaluate((ms) => {
    window.flip.forEach((animation) => { animation.currentTime = ms; });
    return [".flip-back", ".flip-front"].map((side) => getComputedStyle(document.querySelector(side)).visibility).join();
  }, time);
  check("flip never shows a mirrored card", (await sides(60)) === "visible,hidden" && (await sides(340)) === "visible,hidden");
  check("flip ends on the promise", (await sides(480)) === "hidden,visible" && (await sides(1290)) === "hidden,visible");

  const spill = await page.evaluate(async () => {
    const image = document.querySelector(".flip img");
    await image.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: 1080, height: 1440 });
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);
    // Counts dark text pixels in the side margins between frame and text.
    const dark = (x, y, width, height) => {
      const { data } = ctx.getImageData(x, y, width, height);
      let count = 0;
      for (let i = 0; i < data.length; i += 4) if (data[i] < 70 && data[i + 1] < 90 && data[i + 2] < 110) count++;
      return count;
    };
    return { sides: dark(64, 120, 40, 1200) + dark(976, 120, 40, 1200), text: dark(110, 120, 860, 1200) };
  });
  check("longest verse and name stay inside the frame", spill.sides === 0 && spill.text > 5000, JSON.stringify(spill));
}

async function admin() {
  const rows = page.locator("tbody tr");
  await page.goto(`${BASE_URL}/admin`);
  check("dashboard asks for sign-in", page.url().endsWith("/admin/login"));
  await page.fill("#password", "not-the-password");
  await button("Sign in").click();
  await page.getByText("That password isn't right").waitFor();
  check("wrong password is refused", true);
  await page.fill("#password", ADMIN_PASSWORD);
  await button("Sign in").click();
  await page.waitForURL("**/admin");
  check("correct password signs in", await page.getByRole("heading", { name: "Registrations" }).isVisible());
  const cookie = (await context.cookies()).find(({ name }) => name === "cbk_admin");
  check("session cookie is protected", cookie?.httpOnly && cookie.secure && cookie.sameSite === "Strict");

  await page.goto(`${BASE_URL}/admin?q=seed`);
  check("shows 25 on a page", (await rows.count()) === 25);
  await page.getByRole("link", { name: "Next" }).click();
  await page.waitForURL("**page=2**");
  await page.getByText("Page 2 of 2").waitFor();
  check("second page shows the rest", (await rows.count()) === 5);

  await page.fill("#q", "Seed Person 07");
  await button("Search").click();
  await page.waitForURL("**07**");
  check("search finds one person", (await rows.count()) === 1);
  await button("Delete record").click();
  await page.getByText("No registrations match").waitFor();
  check("admin can delete a record", true);
  await page.goto(`${BASE_URL}/admin?q=.*`);
  check("search treats symbols as plain text", (await rows.count()) === 0);

  await button("Sign out").click();
  await page.waitForURL("**/admin/login");
  await page.goto(`${BASE_URL}/admin`);
  check("sign-out locks the dashboard", page.url().endsWith("/admin/login"));
}

try {
  await { journey, card, admin }[part]();
} catch (error) {
  check("finished without stopping", false, error.message.slice(0, 500));
}
await browser.close();
