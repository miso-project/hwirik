#!/usr/bin/env node
// 휘릭을 띄우고 조작하는 에이전트용 드라이버. 사용법은 같은 폴더의 SKILL.md에 있다.
// 의존성 없이 Node 24 내장 기능과 설치된 Chrome만 쓴다.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const outDir = join(tmpdir(), 'hwirik-run');
const stateFile = join(outDir, 'state.json');
const isWindows = process.platform === 'win32';
const FRONT = 'http://localhost:3000';
const BACK = 'http://localhost:8080';
const HOURS = { day: 12, sunset: 18, night: 22 };

function fail(message) {
  throw new Error(message);
}

function sh(command, cwd = root) {
  const r = spawnSync(command, { cwd, shell: true, encoding: 'utf8' });
  if (r.status !== 0) fail(`\`${command}\` 실패\n${`${r.stdout}${r.stderr}`.trim().split('\n').slice(-30).join('\n')}`);
  return r.stdout.trim();
}

function isListening(port) {
  return new Promise((done) => {
    const socket = connect(port, 'localhost');
    socket.once('connect', () => { socket.destroy(); done(true); });
    socket.once('error', () => done(false));
  });
}

async function waitFor(what, check, seconds = 60) {
  for (const end = Date.now() + seconds * 1000; Date.now() < end; await sleep(200)) {
    const value = await check();
    if (value) return value;
  }
  fail(`${what}: ${seconds}초 안에 준비되지 않았습니다. 로그: ${outDir}`);
}

const isOk = (url) => fetch(url).then((r) => r.ok, () => false);

function start(name, command, args, cwd) {
  const log = openSync(join(outDir, `${name}.log`), 'w');
  const child = spawn(command, args, { cwd, detached: true, windowsHide: true, stdio: ['ignore', log, log] });
  let error;
  child.on('error', (e) => { error = e; });
  child.unref();
  // 기동 중에 죽으면 기다리지 않고 로그 끝부분과 함께 실패한다.
  const assertAlive = () => {
    if (error) fail(`${name}: ${error.message}`);
    if (child.exitCode === null && child.signalCode === null) return;
    fail(`${name}이(가) 기동 중에 종료됐습니다.\n${readFileSync(join(outDir, `${name}.log`), 'utf8').trim().split('\n').slice(-30).join('\n')}`);
  };
  return { pid: child.pid, assertAlive };
}

function kill(pid) {
  // detached로 띄워 프로세스 그룹의 리더이므로, 음수 PID로 자식까지 함께 끝낸다.
  if (isWindows) spawnSync('taskkill', ['/pid', String(pid), '/t', '/f']);
  else try { process.kill(-pid, 'SIGTERM'); } catch { /* 이미 끝났다 */ }
}

async function up() {
  if (!existsSync(join(root, '.env'))) fail('.env가 없습니다. SKILL.md의 준비 단계를 먼저 실행하세요.');
  if (!existsSync(join(root, 'frontend/node_modules'))) fail('frontend/에서 npm ci를 먼저 실행하세요.');
  for (const port of [3000, 8080]) {
    if (await isListening(port)) fail(`${port} 포트를 이미 쓰고 있습니다. 이 드라이버가 띄운 것이면 down을 실행하고, 아니면 사용자에게 확인하세요.`);
  }
  mkdirSync(outDir, { recursive: true });

  const state = { startedDb: sh('docker compose ps -q --status running postgres') === '' };
  const save = () => writeFileSync(stateFile, JSON.stringify(state));
  save();
  sh('docker compose up -d --wait');

  const backend = join(root, 'backend');
  sh(`${isWindows ? '.\\gradlew.bat' : './gradlew'} bootJar --console=plain`, backend);
  const libs = join(backend, 'build/libs');
  const [jar] = readdirSync(libs).filter((f) => f.endsWith('.jar') && !f.endsWith('-plain.jar'))
    .map((f) => join(libs, f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  const servers = [];
  try {
    const back = start('backend', 'java', ['-jar', jar, '--spring.profiles.active=local'], backend);
    servers.push(back);
    const front = start('frontend', process.execPath, ['node_modules/next/dist/bin/next', 'dev'], join(root, 'frontend'));
    servers.push(front);
    Object.assign(state, { backend: back.pid, frontend: front.pid });
    save();
    await waitFor('백엔드', () => { back.assertAlive(); return isOk(`${BACK}/actuator/health`); });
    await waitFor('프론트엔드', () => { front.assertAlive(); return isOk(FRONT); });
  } catch (error) {
    servers.forEach(({ pid }) => pid && kill(pid));
    throw error;
  }
  console.log(`준비됨: ${FRONT}, ${BACK}\n로그: ${outDir}`);
}

async function down() {
  if (!existsSync(stateFile)) fail('이 드라이버가 띄운 기록이 없습니다.');
  const state = JSON.parse(readFileSync(stateFile, 'utf8'));
  for (const [name, port] of [['frontend', 3000], ['backend', 8080]]) {
    // 포트가 비어 있으면 이미 끝난 것이다. 재사용된 PID를 죽이지 않도록 건너뛴다.
    if (!state[name] || !(await isListening(port))) continue;
    kill(state[name]);
    await waitFor(`${name} 종료`, async () => !(await isListening(port)), 20);
  }
  if (state.startedDb) sh('docker compose down');
  rmSync(stateFile);
  console.log('종료됨 (DB 데이터는 유지)');
}

async function smoke() {
  let failed = false;
  const check = async (name, url, test) => {
    const r = await fetch(url).catch(() => null);
    const body = r ? await r.text() : '';
    const passed = Boolean(r && test(r, body));
    failed ||= !passed;
    console.log(`${passed ? 'ok  ' : 'FAIL'} ${name}${passed ? '' : ` (${r?.status ?? '연결 실패'}) ${body.slice(0, 200)}`}`);
  };
  const isProblem404 = (r) => r.status === 404 && r.headers.get('content-type')?.includes('application/problem+json');
  await check('백엔드와 DB health', `${BACK}/actuator/health`, (r, body) => r.ok && JSON.parse(body).status === 'UP');
  await check('없는 API는 ProblemDetail 404', `${BACK}/api/none`, isProblem404);
  await check('프론트엔드 /api 프록시', `${FRONT}/api/none`, isProblem404);
  await check('첫 화면 HTML', FRONT, (r, body) => r.ok && body.includes('휘릭'));
  if (failed) process.exitCode = 1;
}

function findChrome() {
  const found = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    process.env.PROGRAMFILES && join(process.env.PROGRAMFILES, 'Google/Chrome/Application/chrome.exe'),
  ].find((path) => path && existsSync(path));
  return found ?? fail('Chrome을 찾지 못했습니다. CHROME_PATH에 실행 파일 경로를 지정하세요.');
}

async function connectCdp(url) {
  const ws = new WebSocket(url);
  await new Promise((done, reject) => { ws.onopen = done; ws.onerror = () => reject(new Error('Chrome 연결 실패')); });
  const pending = new Map();
  const listeners = [];
  let lastId = 0;
  ws.onmessage = ({ data }) => {
    const { id, method, params, result, error } = JSON.parse(data);
    if (!id) return listeners.forEach((listener) => listener(method, params));
    const { done, reject } = pending.get(id);
    pending.delete(id);
    if (error) reject(new Error(error.message));
    else done(result);
  };
  return {
    on: (listener) => listeners.push(listener),
    send: (method, params = {}, sessionId) => new Promise((done, reject) => {
      pending.set(++lastId, { done, reject });
      ws.send(JSON.stringify({ id: lastId, method, params, sessionId }));
    }),
  };
}

async function shot(path = '/', { time, width, height, out, eval: scripts = [] }) {
  if (time && !HOURS[time]) fail('--time은 day, sunset, night 중 하나입니다.');
  const profile = mkdtempSync(join(tmpdir(), 'hwirik-chrome-'));
  const chrome = spawn(findChrome(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--use-mock-keychain', 'about:blank'], { stdio: 'ignore' });
  const exited = new Promise((done) => chrome.once('exit', done));
  try {
    const portFile = join(profile, 'DevToolsActivePort');
    const [port, wsPath] = await waitFor('Chrome', () => {
      const lines = existsSync(portFile) ? readFileSync(portFile, 'utf8').split('\n') : [];
      return lines[1] && lines;
    }, 20);
    const cdp = await connectCdp(`ws://127.0.0.1:${port}${wsPath}`);
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
    const send = (method, params) => cdp.send(method, params, sessionId);

    let loaded = false;
    const errors = [];
    cdp.on((method, params) => {
      if (method === 'Page.loadEventFired') loaded = true;
      if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
      if (method === 'Runtime.consoleAPICalled' && params.type === 'error') errors.push(params.args.map((a) => a.value ?? a.description).join(' '));
      if (method === 'Log.entryAdded' && params.entry.level === 'error') errors.push(`${params.entry.text} ${params.entry.url ?? ''}`);
    });
    for (const domain of ['Page', 'Runtime', 'Log']) await send(`${domain}.enable`);
    await send('Emulation.setDeviceMetricsOverride', { width: Number(width), height: Number(height), deviceScaleFactor: 2, mobile: true });
    if (time) {
      await send('Page.addScriptToEvaluateOnNewDocument', { source: `Date.prototype.getHours = () => ${HOURS[time]};` });
    }
    const { errorText } = await send('Page.navigate', { url: new URL(path, FRONT).href });
    if (errorText) fail(`${path}: ${errorText}. up을 먼저 실행했는지 확인하세요.`);
    await waitFor('화면 로드', () => loaded);

    const evaluate = async (expression) => {
      const { result, exceptionDetails } = await send('Runtime.evaluate',
        { expression, awaitPromise: true, returnByValue: true, userGesture: true });
      if (exceptionDetails) fail(`--eval 실패: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`);
      return result.value;
    };
    for (const script of scripts) console.log(JSON.stringify(await evaluate(script)));
    await evaluate('document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))))');

    const file = resolve(out ?? join(outDir, 'shot.png'));
    mkdirSync(dirname(file), { recursive: true });
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(file, Buffer.from(data, 'base64'));
    console.log(file);
    if (errors.length > 0) console.log(`콘솔 오류 ${errors.length}건\n${errors.join('\n')}`);
  } finally {
    chrome.kill();
    await exited;
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

try {
  const { positionals: [command, path], values } = parseArgs({
    allowPositionals: true,
    options: {
      time: { type: 'string' },
      width: { type: 'string', default: '390' },
      height: { type: 'string', default: '844' },
      out: { type: 'string' },
      eval: { type: 'string', multiple: true },
    },
  });
  if (command === 'up') await up();
  else if (command === 'down') await down();
  else if (command === 'smoke') await smoke();
  else if (command === 'shot') await shot(path, values);
  else fail('사용법: driver.mjs up | smoke | shot [경로] [--time day|sunset|night] [--width 390] [--height 844] [--out 파일] [--eval JS]... | down');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
