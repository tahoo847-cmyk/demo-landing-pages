import * as THREE from "three";
import { box, makeCanvas, mono, sans, text } from "@/components/hero/ui/canvasKit";

/** Phone display area, in canvas pixels. Matches the display's 6.5 x 14.3 proportions on the phone model. */
export const SCREEN_W = 900;
export const SCREEN_H = 1980;
/** The sender's confirm button, as UV (0 left, 0 bottom), so the shader can press it and ring a tap from its centre. */
export const TAP_AT = { u: 0.5, v: 1 - 1742 / SCREEN_H };

const INK = "#10201b";
const SOFT = "rgba(16,32,27,0.62)";
const LINE = "rgba(16,32,27,0.12)";
const FOREST = "#0e6b52";
const MINT = "#3fc39a";
const PAPER = "#f7f4ee";

const display = () => getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim();

/** The illustrative figures. Fixed, clearly labelled, and consistent between both phones. */
export const DEMO = { send: "AED 18,500.00", receive: "INR 4,20,320.00", approx: "≈ INR 4,20,320" };

function chrome(ctx: CanvasRenderingContext2D, title: string, sub: string) {
  box(ctx, 0, 0, SCREEN_W, SCREEN_H, 0, PAPER);
  text(ctx, "9:41", 70, 92, `600 40px ${sans()}`, INK);
  // Signal and battery, drawn rather than typed so no font glyph is assumed.
  [0, 1, 2, 3].forEach((i) => box(ctx, 690 + i * 18, 82 - i * 9, 11, 14 + i * 9, 2, INK));
  box(ctx, 772, 62, 64, 30, 8, undefined, INK);
  box(ctx, 777, 67, 46, 20, 4, INK);
  text(ctx, title, 70, 236, `600 54px ${sans()}`, INK);
  text(ctx, sub, 70, 292, `400 34px ${sans()}`, SOFT);
  box(ctx, 610, 196, 220, 58, 29, "rgba(14,107,82,0.1)");
  text(ctx, "ILLUSTRATIVE", 720, 234, `500 24px ${mono()}`, FOREST, "center");
}

function pill(ctx: CanvasRenderingContext2D, x: number, y: number, label: string) {
  box(ctx, x, y, 84, 52, 26, INK);
  text(ctx, label, x + 42, y + 36, `600 26px ${mono()}`, PAPER, "center");
}

function row(ctx: CanvasRenderingContext2D, y: number, code: string, title: string, sub: string) {
  pill(ctx, 70, y, code);
  text(ctx, title, 184, y + 24, `500 36px ${sans()}`, INK);
  text(ctx, sub, 184, y + 66, `400 30px ${sans()}`, SOFT);
}

function tick(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = r * 0.16;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x - r * 0.42, y + r * 0.02);
  ctx.lineTo(x - r * 0.1, y + r * 0.34);
  ctx.lineTo(x + r * 0.46, y - r * 0.3);
  ctx.stroke();
}

function steps(ctx: CanvasRenderingContext2D, y: number, done: boolean) {
  const list = ["Payment initiated", "Converted by partner", "Routed, coordinated by NxtFi", "Paid out in INR"];
  list.forEach((label, i) => {
    const cy = y + i * 92;
    if (done) tick(ctx, 92, cy, 22, FOREST);
    else {
      ctx.beginPath();
      ctx.arc(92, cy, 20, 0, Math.PI * 2);
      ctx.strokeStyle = i === 0 ? FOREST : LINE;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    if (i < list.length - 1) box(ctx, 90, cy + 28, 4, 36, 2, done ? FOREST : LINE);
    text(ctx, label, 140, cy + 12, `400 32px ${sans()}`, done || i === 0 ? INK : SOFT);
  });
}

/** UAE sender: the payment, ready to confirm. */
function senderConfirm() {
  const { canvas, ctx } = makeCanvas(SCREEN_W, SCREEN_H);
  chrome(ctx, "Pay supplier", "Cross-border payment");

  text(ctx, "YOU SEND", 70, 452, `500 26px ${mono()}`, SOFT);
  text(ctx, DEMO.send, 70, 560, `400 104px ${display()}`, INK);
  text(ctx, `Supplier receives ${DEMO.approx}`, 70, 628, `400 32px ${sans()}`, FOREST);

  box(ctx, 70, 700, 760, 2, 0, LINE);
  row(ctx, 750, "AE", "From UAE merchant", "AED business account");
  box(ctx, 108, 846, 4, 60, 2, LINE);
  row(ctx, 930, "IN", "To supplier, Mumbai", "INR account in India");
  box(ctx, 70, 1060, 760, 2, 0, LINE);

  text(ctx, "ROUTE", 70, 1150, `500 26px ${mono()}`, SOFT);
  steps(ctx, 1222, false);

  box(ctx, 70, 1680, 760, 124, 62, FOREST);
  text(ctx, "Confirm payment", SCREEN_W / 2, 1758, `600 40px ${sans()}`, "#ffffff", "center");
  text(ctx, "Demo values only. Not a live transaction.", SCREEN_W / 2, 1880, `400 26px ${sans()}`, SOFT, "center");
  return canvas;
}

/** UAE sender: the same payment, sent. */
function senderSent() {
  const { canvas, ctx } = makeCanvas(SCREEN_W, SCREEN_H);
  chrome(ctx, "Pay supplier", "Cross-border payment");
  tick(ctx, SCREEN_W / 2, 520, 92, FOREST);
  text(ctx, "Payment sent", SCREEN_W / 2, 720, `400 78px ${display()}`, INK, "center");
  text(ctx, `${DEMO.send} to supplier, India`, SCREEN_W / 2, 790, `400 34px ${sans()}`, SOFT, "center");
  box(ctx, 70, 880, 760, 2, 0, LINE);
  text(ctx, "ROUTE", 70, 970, `500 26px ${mono()}`, SOFT);
  steps(ctx, 1042, true);
  box(ctx, 70, 1480, 760, 2, 0, LINE);
  text(ctx, "Supplier paid in", 70, 1570, `400 32px ${sans()}`, SOFT);
  text(ctx, "INR", 830, 1570, `600 32px ${sans()}`, INK, "right");
  text(ctx, "Demo values only. Not a live transaction.", SCREEN_W / 2, 1880, `400 26px ${sans()}`, SOFT, "center");
  return canvas;
}

/** India receiver: the supplier's business account, before the payout lands. */
function receiverIdle() {
  const { canvas, ctx } = makeCanvas(SCREEN_W, SCREEN_H);
  chrome(ctx, "Business account", "Supplier · Mumbai, India");
  text(ctx, "INCOMING", 70, 452, `500 26px ${mono()}`, SOFT);
  box(ctx, 70, 486, 760, 230, 36, "#ffffff", LINE);
  text(ctx, "Payment from UAE merchant", 110, 576, `500 36px ${sans()}`, INK);
  text(ctx, "Awaiting local payout", 110, 632, `400 32px ${sans()}`, SOFT);
  [0, 1, 2].forEach((i) => {
    ctx.beginPath();
    ctx.arc(720 + i * 34, 604, 9, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? FOREST : "rgba(14,107,82,0.3)";
    ctx.fill();
  });
  text(ctx, "ACCOUNT", 70, 830, `500 26px ${mono()}`, SOFT);
  text(ctx, "Settles in", 70, 900, `400 32px ${sans()}`, SOFT);
  text(ctx, "INR", 830, 900, `600 32px ${sans()}`, INK, "right");
  box(ctx, 70, 940, 760, 2, 0, LINE);
  text(ctx, "Paid out by", 70, 1010, `400 32px ${sans()}`, SOFT);
  text(ctx, "Local payout partner", 830, 1010, `500 32px ${sans()}`, INK, "right");
  text(ctx, "Demo values only. Not a live transaction.", SCREEN_W / 2, 1880, `400 26px ${sans()}`, SOFT, "center");
  return canvas;
}

/** India receiver: the payout has landed in INR. */
function receiverPaid() {
  const { canvas, ctx } = makeCanvas(SCREEN_W, SCREEN_H);
  chrome(ctx, "Business account", "Supplier · Mumbai, India");
  // The notification that tells the story at a glance.
  box(ctx, 50, 340, 800, 168, 40, INK);
  tick(ctx, 132, 424, 38, MINT);
  text(ctx, "Payment received", 200, 410, `600 34px ${sans()}`, "#ffffff");
  text(ctx, `${DEMO.receive} · from UAE merchant`, 200, 460, `400 30px ${sans()}`, "rgba(255,255,255,0.72)");

  text(ctx, "RECEIVED", 70, 640, `500 26px ${mono()}`, SOFT);
  text(ctx, DEMO.receive, 70, 750, `400 96px ${display()}`, INK);
  text(ctx, "Paid out in Indian rupees", 70, 818, `400 32px ${sans()}`, FOREST);
  box(ctx, 70, 890, 760, 2, 0, LINE);
  text(ctx, "Status", 70, 970, `400 32px ${sans()}`, SOFT);
  tick(ctx, 600, 958, 16, FOREST);
  text(ctx, "Completed", 830, 970, `500 32px ${sans()}`, INK, "right");
  box(ctx, 70, 1010, 760, 2, 0, LINE);
  text(ctx, "Paid out by", 70, 1090, `400 32px ${sans()}`, SOFT);
  text(ctx, "Local payout partner", 830, 1090, `500 32px ${sans()}`, INK, "right");
  box(ctx, 70, 1130, 760, 2, 0, LINE);
  text(ctx, "From", 70, 1210, `400 32px ${sans()}`, SOFT);
  text(ctx, "UAE merchant", 830, 1210, `500 32px ${sans()}`, INK, "right");
  text(ctx, "Demo values only. Not a live transaction.", SCREEN_W / 2, 1880, `400 26px ${sans()}`, SOFT, "center");
  return canvas;
}

/**
 * The NxtFi wordmark as a height field for the coin's face: the site's own wordmark (Geist SemiBold, tight tracking),
 * softened slightly so the engraving gets a bevel rather than a hard step.
 */
function wordmark() {
  const w = 1024;
  const h = 512;
  const { canvas: sharp, ctx } = makeCanvas(w, h);
  box(ctx, 0, 0, w, h, 0, "#000000");
  ctx.font = `600 300px ${sans()}`;
  ctx.letterSpacing = "-9px";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("NxtFi", w / 2, h / 2 + 12);
  const { canvas, ctx: soft } = makeCanvas(w, h);
  soft.filter = "blur(3px)";
  soft.drawImage(sharp, 0, 0);
  return canvas;
}

const toTexture = (canvas: HTMLCanvasElement, colour = true) => {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  return tex;
};

let pending: Promise<{ sender: THREE.Texture[]; receiver: THREE.Texture[]; mark: THREE.Texture }> | undefined;

/** Fonts must be ready before the canvases draw. */
export function journeyTextures() {
  pending ??= (async () => {
    await Promise.all([
      document.fonts.load(`400 40px ${sans()}`),
      document.fonts.load(`500 40px ${sans()}`),
      document.fonts.load(`600 40px ${sans()}`),
      document.fonts.load(`500 40px ${mono()}`),
      document.fonts.load(`600 40px ${mono()}`),
      document.fonts.load(`400 40px ${display()}`),
    ]);
    return {
      sender: [toTexture(senderConfirm()), toTexture(senderSent())],
      receiver: [toTexture(receiverIdle()), toTexture(receiverPaid())],
      mark: toTexture(wordmark(), false),
    };
  })();
  return pending;
}
