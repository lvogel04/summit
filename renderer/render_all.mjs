#!/usr/bin/env node
// Render every .js file in a folder through render.mjs and print a report.
//
//   node renderer/render_all.mjs [songs_dir] [out_dir] [--cycles 16 | --seconds 32] [--jobs 4]
//
// Defaults: data/tasteful_songs -> renders/, 16 cycles, 4 parallel jobs.
// Writes <out_dir>/<name>.wav for each song plus <out_dir>/report.json.
import { spawn } from 'node:child_process';
import { readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    cycles: { type: 'string' },
    seconds: { type: 'string' },
    jobs: { type: 'string', default: '4' },
    timeout: { type: 'string', default: '180' },
  },
});
const songsDir = resolve(positionals[0] ?? join(ROOT, 'data/tasteful_songs'));
const outDir = resolve(positionals[1] ?? join(ROOT, 'renders'));
const length = values.seconds ? ['--seconds', values.seconds] : ['--cycles', values.cycles ?? '16'];
mkdirSync(outDir, { recursive: true });

const files = readdirSync(songsDir).filter((f) => f.endsWith('.js')).sort();

function renderOne(file) {
  const name = basename(file, '.js');
  const out = join(outDir, `${name}.wav`);
  return new Promise((done) => {
    const p = spawn('node', [join(HERE, 'render.mjs'), '--in', join(songsDir, file), '--out', out, ...length]);
    let stdout = '';
    let stderr = '';
    p.stdout.on('data', (d) => (stdout += d));
    p.stderr.on('data', (d) => (stderr += d));
    const timer = setTimeout(() => p.kill('SIGKILL'), Number(values.timeout) * 1000);
    p.on('close', (code) => {
      clearTimeout(timer);
      let summary = null;
      try {
        summary = JSON.parse(stdout.trim().split('\n').pop());
      } catch {}
      done({ name, exit: code, error: code === 0 ? null : stderr.trim().slice(-500) || 'timeout', ...summary });
    });
  });
}

const results = [];
let next = 0;
await Promise.all(
  Array.from({ length: Number(values.jobs) }, async () => {
    while (next < files.length) {
      const r = await renderOne(files[next++]);
      results.push(r);
      const status = r.exit === 0 ? 'ok  ' : `FAIL(${r.exit ?? 'kill'})`;
      const detail =
        r.exit === 0
          ? `${r.bpm.toFixed(0).padStart(3)} bpm  ${String(r.haps).padStart(5)} haps  peak ${r.peak.toFixed(2)}  ` +
            `${(r.render_ms / 1000).toFixed(1)}s` +
            (r.hap_errors ? `  hap_errors=${r.hap_errors}` : '') +
            (r.warnings.length ? `  warn: ${r.warnings.map((w) => w.replace(/%c|background-color.*$/g, '').trim()).join(' | ')}` : '')
          : r.error.split('\n')[0];
      console.log(`${status} ${r.name.padEnd(24)} ${detail}`);
    }
  }),
);

results.sort((a, b) => a.name.localeCompare(b.name));
writeFileSync(join(outDir, 'report.json'), JSON.stringify(results, null, 2));
const ok = results.filter((r) => r.exit === 0).length;
console.log(`\n${ok}/${results.length} rendered -> ${outDir}`);
