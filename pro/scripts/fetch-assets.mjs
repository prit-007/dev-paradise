import { createHash } from 'node:crypto';
import { createWriteStream, existsSync, mkdirSync, rmSync } from 'node:fs';
import { copyFile, mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '..');
const packsPath = path.join(projectRoot, 'assets', 'packs.json');
const rawRoot = path.join(projectRoot, 'assets', 'raw');

const USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

const only = process.argv.slice(2).filter((arg) => !arg.startsWith('-'));
const skipVerify = process.argv.includes('--skip-verify');

const readPacks = async () => JSON.parse(await readFile(packsPath, 'utf8'));

class CookieJar {
  constructor() {
    this.cookies = new Map();
  }

  absorb(response) {
    const setCookies =
      typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [];
    for (const raw of setCookies) {
      const [pair] = raw.split(';');
      const index = pair.indexOf('=');
      if (index <= 0) continue;
      this.cookies.set(pair.slice(0, index).trim(), pair.slice(index + 1).trim());
    }
  }

  header() {
    return [...this.cookies.entries()].map(([name, value]) => `${name}=${value}`).join('; ');
  }
}

const savePacks = async (registry) => {
  await writeFile(packsPath, `${JSON.stringify(registry, null, 2)}\n`, 'utf8');
};

const sha256File = async (filePath) => {
  const hash = createHash('sha256');
  hash.update(await readFile(filePath));
  return hash.digest('hex');
};

const download = async (url, destination, headers = {}) => {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, ...headers },
        redirect: 'follow',
      });
      if (!response.ok || !response.body) {
        throw new Error(`download failed ${response.status} ${response.statusText} ${url}`);
      }
      await pipeline(Readable.fromWeb(response.body), createWriteStream(destination));
      return;
    } catch (error) {
      lastError = error;
      const cause = error.cause ? ` (${error.cause.code ?? ''} ${error.cause.message ?? ''})` : '';
      console.warn(`[fetch-assets] attempt ${attempt} failed: ${error.message}${cause}`);
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }
  throw lastError;
};const resolveItch = async (slug, archiveName) => {
  const origin = 'https://quaternius.itch.io';
  const jar = new CookieJar();
  const purchaseUrl = `${origin}/${slug}/purchase`;

  const page = await fetch(purchaseUrl, { headers: { 'User-Agent': USER_AGENT } });
  if (!page.ok) throw new Error(`itch page failed ${page.status} ${purchaseUrl}`);
  jar.absorb(page);
  const html = await page.text();
  const token = html.match(/<meta name="csrf_token" value="([^"]+)"/)?.[1];
  if (!token) throw new Error(`itch csrf token not found for ${slug}`);

  const downloadUrlResponse = await fetch(`${origin}/${slug}/download_url`, {
    method: 'POST',
    headers: {
      'User-Agent': USER_AGENT,
      Referer: purchaseUrl,
      'X-Requested-With': 'XMLHttpRequest',
      'Content-Type': 'application/x-www-form-urlencoded',
      Cookie: jar.header(),
    },
    body: new URLSearchParams({ csrf_token: token }).toString(),
  });
  if (!downloadUrlResponse.ok) {
    throw new Error(`itch download_url failed ${downloadUrlResponse.status} for ${slug}`);
  }
  jar.absorb(downloadUrlResponse);
  const payload = await downloadUrlResponse.json();
  if (!payload.url) throw new Error(`itch download_url returned no url for ${slug}`);

  const downloadPage = await fetch(payload.url, {
    headers: { 'User-Agent': USER_AGENT, Referer: purchaseUrl, Cookie: jar.header() },
  });
  if (!downloadPage.ok) throw new Error(`itch download page failed ${downloadPage.status}`);
  jar.absorb(downloadPage);
  const downloadHtml = await downloadPage.text();

  const uploads = [...downloadHtml.matchAll(/data-upload_id="(\d+)"[\s\S]{0,800}?title="([^"]+)"/g)];
  const match = uploads.find((entry) => entry[2] === archiveName);
  if (!match) {
    const available = uploads.map((entry) => entry[2]).join(', ') || 'none';
    throw new Error(`itch upload "${archiveName}" not found for ${slug}. Available: ${available}`);
  }

  const pageToken = downloadHtml.match(/<meta name="csrf_token" value="([^"]+)"/)?.[1];
  if (!pageToken) throw new Error(`itch download page csrf token not found for ${slug}`);

  const fileResponse = await fetch(`${origin}/${slug}/file/${match[1]}`, {
    method: 'POST',
    headers: {
      'User-Agent': USER_AGENT,
      Referer: payload.url,
      'X-Requested-With': 'XMLHttpRequest',
      'Content-Type': 'application/x-www-form-urlencoded',
      Cookie: jar.header(),
    },
    body: new URLSearchParams({ csrf_token: pageToken }).toString(),
  });
  if (!fileResponse.ok) throw new Error(`itch file api failed ${fileResponse.status} for ${slug}`);
  const filePayload = await fileResponse.json();
  if (!filePayload.url) throw new Error(`itch file api returned no url for ${slug}`);
  return filePayload.url;
};

const resolveKenney = async (slug) => {
  const pageUrl = `https://kenney.nl/assets/${slug}`;
  const jar = new CookieJar();
  const page = await fetch(pageUrl, { headers: { 'User-Agent': USER_AGENT } });
  if (!page.ok) throw new Error(`kenney page failed ${page.status} ${pageUrl}`);
  jar.absorb(page);
  const html = await page.text();
  const marker = html.match(/data-download-id=['"]([0-9a-f]+)['"]/)?.[1];
  if (!marker) throw new Error(`kenney download id not found for ${slug}`);
  const linkResponse = await fetch(`https://kenney.nl/download-link/${marker}`, {
    headers: { 'User-Agent': USER_AGENT, Referer: pageUrl, Cookie: jar.header() },
  });
  if (!linkResponse.ok) throw new Error(`kenney link failed ${linkResponse.status} for ${slug}`);
  const payload = await linkResponse.json();
  if (!payload.url) throw new Error(`kenney link returned no url for ${slug}`);
  return payload.url;
};

const resolveUrl = async (resolver, archiveName) => {
  if (resolver.type === 'itch') return resolveItch(resolver.slug, archiveName);
  if (resolver.type === 'kenney') return resolveKenney(resolver.slug);
  if (resolver.type === 'direct') return resolver.url;
  throw new Error(`unknown resolver type ${resolver.type}`);
};

const extract = async (archivePath, targetDir) => {
  await rm(targetDir, { recursive: true, force: true });
  await mkdir(targetDir, { recursive: true });
  if (archivePath.endsWith('.zip')) {
    await execFileAsync('unzip', ['-q', '-o', archivePath, '-d', targetDir]);
    return;
  }
  await copyFile(archivePath, path.join(targetDir, path.basename(archivePath)));
};

const main = async () => {
  const registry = await readPacks();
  const packs = only.length
    ? registry.packs.filter((pack) => only.some((name) => pack.pack.includes(name)))
    : registry.packs;

  if (packs.length === 0) {
    console.error('[fetch-assets] no packs matched');
    process.exit(1);
  }

  await mkdir(rawRoot, { recursive: true });
  let changed = false;

  for (const pack of packs) {
    const packDir = path.join(rawRoot, pack.pack);
    const archivePath = path.join(packDir, pack.archive);
    await mkdir(packDir, { recursive: true });

    if (!existsSync(archivePath)) {
      const url = await resolveUrl(pack.resolver, pack.archive);
      console.log(`[fetch-assets] ${pack.pack}: downloading ${pack.archive}`);
      const partial = `${archivePath}.part`;
      await download(url, partial);
      await rename(partial, archivePath);
    } else {
      console.log(`[fetch-assets] ${pack.pack}: archive already present`);
    }

    const digest = await sha256File(archivePath);
    if (pack.sha256 && pack.sha256 !== digest && !skipVerify) {
      throw new Error(
        `[fetch-assets] checksum mismatch for ${pack.archive}: expected ${pack.sha256}, got ${digest}`
      );
    }
    if (!pack.sha256) {
      pack.sha256 = digest;
      changed = true;
    }

    const size = (await stat(archivePath)).size;
    console.log(`[fetch-assets] ${pack.pack}: ${pack.archive} (${(size / 1024 / 1024).toFixed(1)} MB)`);

    const extracted = path.join(packDir, 'extracted');
    if (!existsSync(extracted)) {
      console.log(`[fetch-assets] ${pack.pack}: extracting`);
      await extract(archivePath, extracted);
    }
  }

  if (changed) {
    await savePacks(registry);
    console.log('[fetch-assets] recorded checksums in assets/packs.json');
  }

  console.log('[fetch-assets] OK');
};

main().catch((error) => {
  console.error(`[fetch-assets] FAIL ${error.message}`);
  process.exit(1);
});
