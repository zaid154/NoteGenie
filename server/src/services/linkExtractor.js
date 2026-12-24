// FLOW: Server source file. Request/model/config values come in here, logic processes them, and the result goes back to controllers, services, database, or API response.

// FLOW: Document/link routes use this before AI generation. URL comes from user request, safety checks block private/local targets, YouTube transcript or webpage text is extracted, then text goes to generationOrchestrator.

// Yeh file ek URL se text nikaalti hai — YouTube transcript ya web page ka content.
import dns from "dns/promises";
import net from "net";
import { YoutubeTranscript } from "youtube-transcript";

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
]);
const MAX_REDIRECTS = 5;
const MAX_WEB_BYTES = 2 * 1024 * 1024; // 2 MB cap to prevent memory exhaustion

// YouTube host hai ya nahi, yeh parsed hostname par check karta hai.
export function isYouTubeHostname(hostname) {
  return YOUTUBE_HOSTS.has(String(hostname || "").toLowerCase());
}

// Private / internal IP ranges — SSRF rokne ke liye inhe block karte hain.
export function isPrivateIp(rawIp) {
  const ip = String(rawIp || "").split("%")[0].trim();
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
    if (a === 127) return true; // loopback
    if (a === 169 && b === 254) return true; // link-local (cloud metadata)
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 0) return true;
    return false;
  }
  // IPv6: loopback, link-local, unique-local, IPv4-mapped.
  const lower = ip.toLowerCase();
  if (lower === "::1" || lower === "::") return true;
  if (lower.startsWith("fe80") || lower.startsWith("fc") || lower.startsWith("fd")) return true;
  if (lower.startsWith("::ffff:")) return isPrivateIp(lower.replace("::ffff:", ""));
  return false;
}

// URL ko parse + validate karta hai aur ensure karta hai ki host public IP par resolve ho.
export async function assertSafeUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("That doesn't look like a valid URL.");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http and https links are supported.");
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host)) {
    if (isPrivateIp(host)) {
      throw new Error("That link points to a private or internal address, which isn't allowed.");
    }
    return parsed;
  }

  // Hostname ke saare resolved IPs check karte hain.
  let addresses;
  try {
    addresses = await dns.lookup(host, { all: true });
  } catch {
    throw new Error("Could not resolve that link's address.");
  }

  if (addresses.some((a) => isPrivateIp(a.address))) {
    throw new Error("That link points to a private or internal address, which isn't allowed.");
  }

  return parsed;
}

// YouTube video ka transcript text laata hai.
async function extractYouTube(url) {
  try {
    const items = await YoutubeTranscript.fetchTranscript(url);
    const text = items.map((i) => i.text).join(" ");
    if (!text.trim()) {
      const err = new Error("This video has no transcript/captions available.");
      err.statusCode = 400;
      throw err;
    }
    return text;
  } catch (err) {
    if (err.statusCode) throw err;
    const msg = String(err?.message || err);
    if (/video id|retrieve youtube|impossible to retrieve/i.test(msg)) {
      const e = new Error("Invalid YouTube link. Paste a real public video URL (e.g. youtube.com/watch?v=...).");
      e.statusCode = 400;
      throw e;
    }
    if (/disabled|transcript.*unavailable|could not retrieve/i.test(msg)) {
      const e = new Error("This video has no captions/transcript. Try another video or paste an article link.");
      e.statusCode = 400;
      throw e;
    }
    const e = new Error("Could not fetch YouTube transcript. Check the link and try again.");
    e.statusCode = 400;
    throw e;
  }
}

async function readTextCapped(res, maxBytes = MAX_WEB_BYTES) {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const remaining = maxBytes - total;
    if (remaining <= 0) {
      await reader.cancel().catch(() => {});
      break;
    }
    if (value.byteLength > remaining) {
      chunks.push(value.subarray(0, remaining));
      total += remaining;
      await reader.cancel().catch(() => {});
      break;
    }
    chunks.push(value);
    total += value.byteLength;
  }
  return Buffer.concat(chunks).toString("utf8");
}

// Aam web page se readable text nikaalta hai (HTML tags hata kar).
async function extractWebPage(startUrl) {
  let currentUrl = startUrl;
  let res;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    res = await fetch(currentUrl, {
      headers: { "User-Agent": "Mozilla/5.0 (NoteGenie bot)" },
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) throw new Error(`Page fetch nahi hua (status ${res.status})`);
      if (hop === MAX_REDIRECTS) throw new Error("Too many redirects while fetching that link.");
      const nextUrl = new URL(loc, currentUrl).toString();
      await assertSafeUrl(nextUrl);
      currentUrl = nextUrl;
      continue;
    }
    break;
  }

  if (!res.ok) throw new Error(`Page fetch nahi hua (status ${res.status})`);

  const html = await readTextCapped(res);
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length < 50) throw new Error("Is page se kaafi text nahi mila");
  // Bahut bada na ho isliye limit kar dete hain.
  return text.slice(0, 20000);
}

// Kisi bhi URL se text laane ka single entry point.
export async function extractTextFromUrl(url) {
  const parsed = await assertSafeUrl(url);
  if (isYouTubeHostname(parsed.hostname)) {
    return { text: await extractYouTube(url), kind: "youtube" };
  }
  return { text: await extractWebPage(url), kind: "web" };
}

