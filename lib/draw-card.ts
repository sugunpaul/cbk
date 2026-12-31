import type { PromiseCard } from "./types";

// The card is painted once on a canvas. That one image is what people see,
// download and share, so all three always match.

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1440;
const CENTER = CARD_WIDTH / 2;
const TEXT_WIDTH = 850;
const INK = "#12303f";
const GOLD = "#96691f";

type Style = { family: string; size: number; leading: number; color: string };

function fontFamily(variable: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable);
  return value.split(",")[0].trim() || "serif";
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  return [...lines, line];
}

/** Narrows the text as far as it can go without adding a line, so no word is left alone. */
function wrapBalanced(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  let lines = wrap(ctx, text, maxWidth);
  for (let width = maxWidth - 20; width > maxWidth * 0.5; width -= 20) {
    const next = wrap(ctx, text, width);
    if (next.length > lines.length || next.some((line) => ctx.measureText(line).width > maxWidth)) break;
    lines = next;
  }
  return lines;
}

function gold(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  gradient.addColorStop(0, "#8f6420");
  gradient.addColorStop(0.3, "#d9ad55");
  gradient.addColorStop(0.5, "#b07f2c");
  gradient.addColorStop(0.75, "#e2bb68");
  gradient.addColorStop(1, "#8a5f1c");
  return gradient;
}

function paper(ctx: CanvasRenderingContext2D) {
  const base = ctx.createRadialGradient(CENTER, 480, 100, CENTER, 720, 1000);
  base.addColorStop(0, "#fffaf0");
  base.addColorStop(1, "#f1e3c8");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Fine paper grain, tiled from a small noise swatch.
  const tile = document.createElement("canvas");
  tile.width = tile.height = 180;
  const tileCtx = tile.getContext("2d")!;
  const noise = tileCtx.createImageData(180, 180);
  for (let i = 0; i < noise.data.length; i += 4) {
    noise.data[i] = 110;
    noise.data[i + 1] = 80;
    noise.data[i + 2] = 40;
    noise.data[i + 3] = Math.random() * 16;
  }
  tileCtx.putImageData(noise, 0, 0);
  ctx.fillStyle = ctx.createPattern(tile, "repeat")!;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
}

function frame(ctx: CanvasRenderingContext2D, inset: number, notch: number, width: number) {
  const right = CARD_WIDTH - inset;
  const bottom = CARD_HEIGHT - inset;
  ctx.beginPath();
  ctx.moveTo(inset + notch, inset);
  ctx.lineTo(right - notch, inset);
  ctx.arc(right, inset, notch, Math.PI, Math.PI / 2, true);
  ctx.lineTo(right, bottom - notch);
  ctx.arc(right, bottom, notch, -Math.PI / 2, Math.PI, true);
  ctx.lineTo(inset + notch, bottom);
  ctx.arc(inset, bottom, notch, 0, -Math.PI / 2, true);
  ctx.lineTo(inset, inset + notch);
  ctx.arc(inset, inset, notch, Math.PI / 2, 0, true);
  ctx.closePath();
  ctx.lineWidth = width;
  ctx.strokeStyle = gold(ctx, 0, 0, CARD_WIDTH, CARD_HEIGHT);
  ctx.stroke();
}

function sunrise(ctx: CanvasRenderingContext2D, y: number) {
  ctx.strokeStyle = gold(ctx, CENTER - 220, 0, CENTER + 220, 0);
  ctx.lineCap = "round";
  ctx.lineWidth = 2.5;
  for (let i = 1; i < 28; i++) {
    const angle = Math.PI * (i / 28);
    const outer = i % 2 ? 128 : 162;
    ctx.beginPath();
    ctx.moveTo(CENTER - Math.cos(angle) * 78, y - Math.sin(angle) * 78);
    ctx.lineTo(CENTER - Math.cos(angle) * outer, y - Math.sin(angle) * outer);
    ctx.stroke();
  }
  ctx.fillStyle = gold(ctx, CENTER - 62, y - 62, CENTER + 62, y);
  ctx.beginPath();
  ctx.arc(CENTER, y, 60, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(CENTER - 230, y + 10);
  ctx.lineTo(CENTER + 230, y + 10);
  ctx.stroke();
}

export async function drawPromiseCard({ firstName, promise }: PromiseCard): Promise<Blob> {
  const display = fontFamily("--font-display");
  const telugu = fontFamily("--font-telugu");
  const allText = `${promise.te}${promise.referenceTe}${firstName}చిట్టి బైబిల్ కథలు తెలుగు`;
  // If a font can't load, the browser's own font is used and the card still appears.
  await Promise.allSettled([
    document.fonts.load(`40px ${display}`, "Dear 2027"),
    document.fonts.load(`40px ${telugu}`, allText),
    document.fonts.load(`40px ${telugu}`, "Dear 2027"),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d")!;
  const fonts = `${display}, ${telugu}, serif`;
  const teluguFonts = `${telugu}, serif`;

  const line = (text: string, y: number, size: number, color: string | CanvasGradient, family = fonts, spacing = 0) => {
    ctx.font = `${size}px ${family}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${spacing}px`;
    ctx.fillStyle = color;
    // The canvas adds spacing after the last letter too, so nudge back to centre.
    ctx.fillText(text, CENTER + spacing / 2, y);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  };

  paper(ctx);
  frame(ctx, 38, 46, 3);
  frame(ctx, 54, 46, 8);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  line("CHITTI BIBLE KATHALU", 136, 38, INK, fonts, 5);
  line("చిట్టి బైబిల్ కథలు", 184, 32, GOLD, teluguFonts);

  sunrise(ctx, 380);
  line("2027", 496, 104, gold(ctx, CENTER - 130, 420, CENTER + 130, 500), fonts, 8);

  // Greeting, reduced for long names and shortened only as a last resort.
  let greeting = `Dear ${firstName},`;
  let greetingSize = 58;
  const measureGreeting = () => {
    ctx.font = `${greetingSize}px ${fonts}`;
    return ctx.measureText(greeting).width;
  };
  while (measureGreeting() > TEXT_WIDTH && greetingSize > 34) greetingSize -= 2;
  let shown = [...firstName];
  while (measureGreeting() > TEXT_WIDTH && shown.length > 1) {
    shown = shown.slice(0, -1);
    greeting = `Dear ${shown.join("")}…,`;
  }
  line(greeting, 588, greetingSize, INK);
  line("May God’s promises guide your journey in 2027.", 638, 31, INK);

  // Verses, as large as they can be with each language on one or two lines. Longer
  // verses (on cards saved before the list was shortened) use more lines, not tiny text.
  const top = 690;
  const bottom = 1312;
  const layout = (scale: number) => {
    const blocks: (Style & { text: string; before: number })[] = [
      { text: promise.te, family: teluguFonts, size: 45 * scale, leading: 1.6, color: INK, before: 0 },
      { text: promise.referenceTe, family: teluguFonts, size: 33 * scale, leading: 1.5, color: GOLD, before: 6 },
      { text: promise.en, family: fonts, size: 34 * scale, leading: 1.4, color: INK, before: 34 * scale },
      { text: promise.reference, family: fonts, size: 32 * scale, leading: 1.4, color: GOLD, before: 8 },
    ];
    let height = 0;
    const lines = blocks.flatMap((block) => {
      ctx.font = `${block.size}px ${block.family}`;
      height += block.before;
      return wrapBalanced(ctx, block.text, TEXT_WIDTH).map((text) => {
        const step = block.size * block.leading;
        const y = height + step * 0.72;
        height += step;
        return { ...block, text, y };
      });
    });
    const tooLong = [promise.te, promise.en].some((text, i) => {
      ctx.font = `${blocks[i * 2].size}px ${blocks[i * 2].family}`;
      return wrap(ctx, text, TEXT_WIDTH).length > 2;
    });
    return { lines, height, tooLong };
  };
  let scale = 1.5;
  let verses = layout(scale);
  while ((verses.height > bottom - top && scale > 0.5) || (verses.tooLong && scale > 1)) {
    scale -= 0.02;
    verses = layout(scale);
  }
  const offset = top + (bottom - top - verses.height) / 2;
  for (const item of verses.lines) line(item.text, offset + item.y, item.size, item.color, item.family);

  line(
    "తెలుగు: IRV 2019 © Bridge Connectivity Solutions, CC BY-SA 4.0  ·  English: World English Bible",
    1356, 17, "#6f5a36", teluguFonts,
  );

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The card image could not be made"))), "image/png"),
  );
}
