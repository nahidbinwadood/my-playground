#!/usr/bin/env node
// Creates ONE demo blog post on the backend as a DRAFT, with a generated PNG
// cover, so the blog pipeline can be exercised without clicking through the
// admin UI. Delete the post from /admin/blogs when you are done with it.
//
//   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='...' node scripts/create-demo-blog.mjs
//   node scripts/create-demo-blog.mjs --dry-run        # cover image only, no network
//   node scripts/create-demo-blog.mjs --cover ./public/shot.png
//
// Credentials come from the environment: they are never hardcoded and never
// printed. Nothing is written to disk.

import zlib from 'node:zlib';
import { readFile } from 'node:fs/promises';

const BASE =
  process.env.NEXT_PUBLIC_SERVER_URL ||
  'https://playground-backend-rho.vercel.app/api/v1';

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const value = (name) => {
  const i = args.indexOf(`--${name}`);
  return i !== -1 ? args[i + 1] : undefined;
};

// ---------------------------------------------------------------- cover image
// A hand-rolled PNG so the script needs no dependencies. Truecolor, 8-bit,
// no interlacing — the backend's magic-byte check only cares about the header.
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

const crc32 = (buf) => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
};

const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};

const buildCoverPng = (width = 1200, height = 630) => {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour RGB
  ihdr[10] = 0; // deflate
  ihdr[11] = 0; // adaptive filtering
  ihdr[12] = 0; // no interlace

  const stride = width * 3 + 1;
  const raw = Buffer.alloc(stride * height);

  // A dark "night studio" wash with a soft lime glow, plus faint diagonal
  // rules — abstract enough to sit behind any post title.
  for (let y = 0; y < height; y++) {
    const row = y * stride;
    raw[row] = 0; // filter: none
    const vy = y / height;
    for (let x = 0; x < width; x++) {
      let r = 12 + 10 * vy;
      let g = 15 + 12 * vy;
      let b = 19 + 14 * vy;

      const dx = x - width * 0.74;
      const dy = y - height * 0.28;
      const glow = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / (width * 0.45));
      const g2 = glow * glow;
      r += 150 * g2;
      g += 235 * g2;
      b += 70 * g2;

      if ((x + Math.round(y * 0.55)) % 130 < 2) {
        r += 14;
        g += 18;
        b += 22;
      }

      const p = row + 1 + x * 3;
      raw[p] = Math.min(255, Math.round(r));
      raw[p + 1] = Math.min(255, Math.round(g));
      raw[p + 2] = Math.min(255, Math.round(b));
    }
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
};

// Parse the PNG back and prove it is well-formed: every chunk's CRC must match
// and the inflated pixel data must cover exactly one row per scanline. Catches
// a corrupt cover before it is uploaded instead of after.
const verifyPng = (buf) => {
  if (buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    throw new Error('cover is not a PNG (bad signature)');
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  const idat = [];
  const seen = [];

  while (offset < buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
    const data = buf.subarray(offset + 8, offset + 8 + length);
    const stated = buf.readUInt32BE(offset + 8 + length);
    const actual = crc32(buf.subarray(offset + 4, offset + 8 + length));
    if (stated !== actual) throw new Error(`cover chunk ${type} has a bad CRC`);

    seen.push(type);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
    }
    if (type === 'IDAT') idat.push(data);
    if (type === 'IEND') break;

    offset += 12 + length;
  }

  if (!seen.includes('IHDR') || !idat.length || !seen.includes('IEND')) {
    throw new Error(`cover chunk order is wrong: ${seen.join(', ') || 'nothing read'}`);
  }

  const inflated = zlib.inflateSync(Buffer.concat(idat));
  const expected = (width * 3 + 1) * height;
  if (inflated.length !== expected) {
    throw new Error(`cover pixel data is ${inflated.length} bytes, expected ${expected}`);
  }

  return { width, height, chunks: seen.length };
};

// -------------------------------------------------------------------- content
const TITLE = 'Render, Commit, Reconcile: what React actually does with your JSX';

const EXCERPT =
  'React does not write to the DOM as you type JSX. It renders, compares the result with the previous tree, and commits only the differences — three phases with very different rules.';

const CONTENT = `> Demo post — created to exercise the blog pipeline end to end. Safe to delete.

"React is a library for building user interfaces" is true and tells you nothing about the part that trips people up: what happens between writing JSX and seeing pixels. That gap has three phases, and they have different rules.

## Render is not a DOM operation

Calling a component's function produces a description of the UI, not UI. React keeps two trees: the current one and the one it is building. Nothing is mutated while components run, which is exactly why a component can be called twice or thrown away without side effects reaching the browser.

\`\`\`jsx
function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount((c) => c + 1)}>
      Clicked {count} times
    </button>
  );
}
\`\`\`

That function will run again on every click. What it returns is a lightweight object tree — element type, props, children — not a DOM node.

## Three phases, three sets of rules

| Phase | What runs | Interruptible |
| --- | --- | --- |
| Render | component functions, element creation | yes |
| Commit | DOM mutations, refs, layout effects | no |
| Paint | the browser | no |

The middle column is the whole story. Render work can be scheduled, split, paused and re-run, so it must stay pure: no writing to globals, no fetching without an effect, no mutating props. Commit work happens once and hits the DOM directly, so React will not back out of it halfway.

## Keys are identity, not decoration

React matches children positionally by default. When list items are inserted or reordered, that positional matching reuses the wrong component instances — state sticks to the wrong row and input focus jumps.

\`\`\`jsx
// state follows the item, not the index
items.map((item) => <Row key={item.id} item={item} />);
\`\`\`

A key tells the reconciler "this is the same element as before". An index is a positional value pretending to be an identity, which is why it only behaves while the list is append-only.

## Batching and what counts as a change

Updates inside the same event are batched into one render pass, so three \`setState\` calls produce one commit. And a re-render is not automatically a DOM write: if the element type and props are unchanged, the reconciler leaves the node alone. Measuring "how often did my component run" and "how often did the DOM change" answers two different questions.

## Where this shows up in practice

- Side effects belong after commit, which is what \`useEffect\` schedules.
- A component that renders twice in StrictMode is the render phase doing its job, not a bug.
- State that seems to belong to the wrong row is almost always a key problem.

Further reading: [react.dev — Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state).`;

// ---------------------------------------------------------------- transport
const request = async (path, { method = 'GET', body, token } = {}) => {
  const isForm = body instanceof FormData;
  const headers = {};
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body:
      body === undefined
        ? undefined
        : isForm
          ? body
          : JSON.stringify(body),
  });

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`${method} ${path} → ${res.status}: non-JSON reply: ${text.slice(0, 200)}`);
  }
  if (!json.success) {
    throw new Error(`${method} ${path} → ${res.status}: ${json.message}`);
  }
  return json;
};

const main = async () => {
  const coverPath = value('cover');
  const cover = coverPath
    ? await readFile(coverPath)
    : buildCoverPng();

  if (!coverPath) {
    const { width, height, chunks } = verifyPng(cover);
    console.log(
      `cover: generated ${width}x${height} PNG, ${chunks} chunks, ` +
        `${(cover.length / 1024).toFixed(1)} KB — verified`
    );
  } else {
    console.log(`cover: ${coverPath}, ${(cover.length / 1024).toFixed(1)} KB`);
  }

  if (cover.length > 1000 * 1024) {
    throw new Error('cover image is over the 1 MB limit the backend enforces');
  }

  if (flag('dry-run')) {
    console.log('dry run: cover OK, no request sent');
    return;
  }

  // Either a pasted accessToken (already signed in) or email + password.
  // Neither is ever printed, and neither is written to disk.
  let token = process.env.ACCESS_TOKEN;
  if (token) {
    console.log('using ACCESS_TOKEN from the environment');
  } else {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password) {
      throw new Error(
        'set ACCESS_TOKEN, or ADMIN_EMAIL and ADMIN_PASSWORD (read from env, never printed)'
      );
    }

    const login = await request('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    token = login.data.tokens.accessToken;
    console.log(`signed in as ${email}`);
  }

  const me = await request('/auth/me', { token });
  console.log(`account: ${me.data.name} (role: ${me.data.role})`);

  const categories = await request('/categories');
  const wanted = value('category') ?? 'react';
  const category = categories.data.find(
    (c) => c.slug === wanted || c.id === wanted
  );
  if (!category) {
    const known = categories.data.map((c) => c.slug).join(', ');
    throw new Error(`no category "${wanted}" — available: ${known}`);
  }

  const form = new FormData();
  form.append('title', TITLE);
  form.append('excerpt', EXCERPT);
  form.append('content', CONTENT);
  form.append('status', 'DRAFT');
  form.append('category', category.id);
  form.append('author', me.data.id);
  form.append('coverImage', new Blob([cover], { type: 'image/png' }), 'demo-cover.png');

  const created = await request('/blogs/create', {
    method: 'POST',
    body: form,
    token,
  });

  const post = created.data;
  console.log('');
  console.log(`created: ${post.title}`);
  console.log(`  id:     ${post.id}`);
  console.log(`  slug:   ${post.slug}`);
  console.log(`  status: ${post.status}`);
  console.log(`  admin:  /admin/blogs/edit-blog/${post.slug}`);
  console.log('\nDraft — it stays off the public blog list until you publish it.');
};

main().catch((error) => {
  console.error(`\nfailed: ${error.message}`);
  process.exit(1);
});
