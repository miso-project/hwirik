#!/usr/bin/env node
// Claude Code Stop hook: 커밋되지 않은 변경이 있는 영역만 검사한다.
// 직접 실행: node scripts/verify.mjs
//
//   exit 0: 통과했거나 검사할 것이 없음
//   exit 2: 실패. stderr 내용이 Claude에게 전달되고 종료가 막힌다
//
// 무한 반복 방지: 연속 MAX_BLOCKS번까지만 막는다. Docker가 꺼져 있으면 한 번만 막는다.

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_BLOCKS = 3;
const TAIL_LINES = 60;
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function readHookInput() {
  if (process.stdin.isTTY) return {};
  try {
    return JSON.parse(readFileSync(0, 'utf8') || '{}');
  } catch {
    return {};
  }
}

function changedFiles() {
  const r = spawnSync('git', ['status', '--porcelain', '-z', '-uall', '--no-renames'], { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) {
    console.error(`[verify] git status 실패로 검사하지 못했습니다.\n${r.stderr || r.error}`);
    process.exit(1); // 종료를 막지 않는 오류
  }
  return r.stdout.split('\0').filter(Boolean).map((entry) => entry.slice(3));
}

function fingerprint(files) {
  const hash = createHash('sha256');
  for (const file of [...files].sort()) {
    const path = join(root, file);
    hash.update(`${file}\0`).update(existsSync(path) ? readFileSync(path) : 'deleted');
  }
  return hash.digest('hex');
}

function backendCommands() {
  return [process.platform === 'win32' ? '.\\gradlew.bat test --console=plain' : './gradlew test --console=plain'];
}

function frontendCommands() {
  const path = join(root, 'frontend', 'package.json');
  if (!existsSync(path)) return [];
  const scripts = JSON.parse(readFileSync(path, 'utf8')).scripts ?? {};
  return ['lint', 'test', 'build'].filter((name) => scripts[name]).map((name) => `npm run ${name}`);
}

function isDockerRunning() {
  return spawnSync('docker', ['version', '--format', '{{.Server.Version}}'], { timeout: 20_000 }).status === 0;
}

function run(dir, command) {
  const r = spawnSync(command, {
    cwd: join(root, dir),
    shell: true,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, CI: 'true' }, // 테스트 러너가 watch 모드로 멈추지 않게 한다
  });
  const passed = r.status === 0;
  console.error(`[verify] ${dir}: ${command} -> ${passed ? '통과' : '실패'}`);
  if (passed) return null;
  const tail = `${r.stdout ?? ''}${r.stderr ?? ''}`.trimEnd().split('\n').slice(-TAIL_LINES).join('\n');
  return `## ${dir}/ 에서 \`${command}\` 실패\n${tail}`;
}

const input = readHookInput();
const files = changedFiles();
const targets = [
  { dir: 'backend', commands: backendCommands },
  { dir: 'frontend', commands: frontendCommands },
]
  .filter(({ dir }) => files.some((f) => f.startsWith(`${dir}/`) && !f.endsWith('.md')))
  .map(({ dir, commands }) => ({ dir, commands: commands() }))
  .filter(({ commands }) => commands.length > 0);
if (targets.length === 0) process.exit(0);

// 세션별로 연속 실패 횟수와 마지막으로 통과한 변경 상태를 기억한다. 직접 실행할 때는 쓰지 않는다.
const stateFile = input.session_id
  && join(tmpdir(), `hwirik-verify-${createHash('sha256').update(root + input.session_id).digest('hex').slice(0, 16)}.json`);
let state = { blocks: 0, passed: null };
if (stateFile && existsSync(stateFile)) {
  try {
    state = JSON.parse(readFileSync(stateFile, 'utf8'));
  } catch {
    // 깨진 상태 파일은 무시하고 새로 시작한다
  }
}
if (!input.stop_hook_active) state.blocks = 0;
const saveState = () => stateFile && writeFileSync(stateFile, JSON.stringify(state));

const current = fingerprint(files.filter((f) => targets.some(({ dir }) => f.startsWith(`${dir}/`))));
if (stateFile && state.passed === current) process.exit(0);

if (targets.some(({ dir }) => dir === 'backend') && !isDockerRunning()) {
  console.error('[verify] Docker에 연결할 수 없어 검사하지 못했습니다. 테스트 실패가 아닙니다.\n'
    + 'backend 테스트는 Testcontainers를 쓰므로 Docker가 필요합니다. 코드를 고치지 말고, 사용자에게 Docker 실행을 요청하고 미검증 상태임을 보고하세요.');
  process.exit(input.stop_hook_active ? 0 : 2);
}

const failures = [];
for (const { dir, commands } of targets) {
  for (const command of commands) {
    const failure = run(dir, command);
    if (failure) {
      failures.push(failure);
      break;
    }
  }
}

if (failures.length === 0) {
  state = { blocks: 0, passed: current };
  saveState();
  process.exit(0);
}

state.blocks += 1;
saveState();
if (state.blocks > MAX_BLOCKS) {
  console.error(`[verify] ${MAX_BLOCKS}번 막은 뒤에도 실패해 더 막지 않습니다.`);
  process.exit(0);
}
console.error(`\n검증 실패 (${state.blocks}/${MAX_BLOCKS}). 원인을 고치세요. 기존 테스트를 고치거나 지워서 통과시키지 마세요.\n\n${failures.join('\n\n')}`);
process.exit(2);
