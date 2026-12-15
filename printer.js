/* SymChange bird capture: the way to a Brady label printer over Bluetooth (M511; also M611, M610, M710).

   The page loads this file only when a label is to be printed, and only if the folder "brady" next to
   the page holds Brady's own software for web pages (the "Brady Web SDK", file bundle.js and its companions).
   That software is not part of this page and has its own licence: the administrator reads the licence,
   and if they accept it, puts the files there (guide for the administrator, "Label printer").

   Written from Brady's documentation (https://sdk.bradyid.com/web_sdk_api/), version 3.3.4 of December 2026.
   NOT tested with a printer: test it with the printer before the season.
   The M211 is not prepared: it wants an owner number at the first connection. */
import BradySdk from './brady/bundle.js';

let sdk = null;

function get() {
  /* second argument false: no usage data is sent to Brady */
  if (!sdk) sdk = new BradySdk(() => {}, false);
  return sdk;
}
/* Brady asks for its object to be made when the page loads the software; if that fails here, the first use tries again */
try { get(); } catch (e) { sdk = null; }

/* Brady reports the size of the labels in the printer in inches: {w, h} in millimetres, or null */
function sizeOf(d) {
  let w = null, h = null;
  if (d && typeof d === 'object' && !Array.isArray(d)) { w = d.width; h = d.height; }
  else if (Array.isArray(d)) { w = d[0]; h = d[1]; }
  else if (typeof d === 'string') { const m = d.match(/[0-9]+(?:\.[0-9]+)?/g); if (m && m.length >= 2) { w = m[0]; h = m[1]; } }
  w = Number(w) * 25.4; h = Number(h) * 25.4;
  if (!(w >= 3 && w <= 300 && h >= 3 && h <= 300)) return null;      /* continuous tape or an answer this file does not know */
  return { w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10 };
}

export function connected() {
  try { return !!get().isConnected(); } catch (e) { return false; }
}

/* Shows the browser's list of Bluetooth devices. Must be called from a tap. */
export async function connect() {
  await get().showDiscoveredBleDevices();
  return connected();
}

export function info() {
  const s = get();
  return {
    name: s.printerName || '', model: s.printerModel || '', supply: s.supplyName || '',
    size: sizeOf(s.supplyDimensions),
    left: s.supplyRemainingPercentage, battery: s.batteryLevelPercentage,
    message: [s.messageTitle, s.message, s.messageRemedy].filter(Boolean).join(' ')
  };
}

/* Prints the image of the canvas, as many times as said. Brady fits the image into the label. */
export async function print(canvas, copies) {
  const s = get();
  if (!connected()) throw new Error('The printer is not connected.');
  if (typeof s.setCopies === 'function') await s.setCopies(Math.max(1, parseInt(copies, 10) || 1));
  const img = new Image();
  img.src = canvas.toDataURL('image/png');
  if (img.decode) await img.decode(); else await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
  const ok = typeof s.printBitmap === 'function' ? await s.printBitmap(img) : await s.printBitmaps([img], 0, 0);
  if (ok === false) throw new Error(info().message || 'The printer did not take the label. Is it switched on, and does it hold labels?');
  return true;
}

export async function disconnect() {
  try { return !!(await get().disconnect()); } catch (e) { return false; }
}
