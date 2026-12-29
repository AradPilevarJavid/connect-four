import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { arch, cpus, platform } from "node:os";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { searchMinimax } from "../src/game/ai";
import { checkWinner, cloneBoard, createGame, dropPiece, isFull, otherMark } from "../src/game/engine";
import { searchMcts, seededRandom } from "../src/game/mcts";

const { values } = parseArgs({
  options: {
    seed: { type: "string", default: "2026" },
    pairs: { type: "string", default: "12" },
    "budget-ms": { type: "string", default: "15" },
    depth: { type: "string", default: "5" },
    iterations: { type: "string", default: "1500" },
    profile: { type: "string" },
  },
});

function intOption(name, min, max) {
  const number = Number(values[name]);
  if (!/^\d+$/.test(values[name]) || !Number.isInteger(number) || number < min || number > max) {
    throw new Error(`--${name} must be an integer from ${min} to ${max}.`);
  }
  return number;
}

const config = {
  seed: intOption("seed", 0, 0xffffffff),
  pairs: intOption("pairs", 1, 1000),
  budgetMs: intOption("budget-ms", 1, 10000),
  depth: intOption("depth", 1, 10),
  iterations: intOption("iterations", 1, 100000),
};

const algorithms = ["minimax", "mcts"];
const regimes = ["fixedWork", "equalTime"];

function decide(algorithm, regime, game, mark, seed) {
  const equalTime = regime === "equalTime";
  const timeLimitMs = equalTime ? config.budgetMs : Infinity;
  return algorithm === "minimax"
    ? searchMinimax(game, mark, { depth: equalTime ? game.rows * game.cols : config.depth, timeLimitMs })
    : searchMcts(game, mark, {
        iterations: equalTime ? Infinity : config.iterations, timeLimitMs, seed,
      });
}

function opening(pair) {
  const random = seededRandom((config.seed + pair) >>> 0);
  const game = createGame("two-player");
  const plies = 4 + Math.floor(random() * 3);
  let mark = "X";
  for (let ply = 0; ply < plies; ply += 1) {
    dropPiece(game.board, Math.floor(random() * game.cols), mark);
    mark = otherMark(mark);
  }
  return { game, mark, plies };
}

function playGame(regime, pair, firstAlgorithm, metrics) {
  const { game, plies } = opening(pair);
  const random = seededRandom((config.seed ^ Math.imul(pair + 1, 0x9e3779b1)) >>> 0);
  const secondAlgorithm = algorithms.find((algorithm) => algorithm !== firstAlgorithm);
  for (let ply = plies; !isFull(game.board); ply += 1) {
    const mark = ply % 2 === 0 ? "X" : "O";
    const algorithm = mark === "X" ? firstAlgorithm : secondAlgorithm;
    const seed = Math.floor(random() * 2 ** 32);
    const start = performance.now();
    const { col, nodes } = decide(algorithm, regime, game, mark, seed);
    const elapsed = performance.now() - start;
    const row = dropPiece(game.board, col, mark);
    if (row === null) throw new Error(`${algorithm} returned illegal column ${col}`);
    metrics[algorithm].latencies.push(elapsed);
    metrics[algorithm].nodes += nodes;

    if (checkWinner(game.board, row, col, mark)) {
      metrics[algorithm].wins += 1;
      metrics[algorithms.find((other) => other !== algorithm)].losses += 1;
      return;
    }
  }
  for (const algorithm of algorithms) metrics[algorithm].draws += 1;
}

function memoryProfile(algorithm, regime) {
  const baseline = process.memoryUsage().rss;
  // Isolate each algorithm and regime in a fresh process. Sample a common
  // set of positions without retaining the search results or game trees.
  for (let i = 0; i < config.pairs * 2; i += 1) {
    const { game, mark } = opening(i);
    // Include middlegame boards and use the same position sequence in each process.
    const random = seededRandom((config.seed + i + 100000) >>> 0);
    let turn = mark;
    for (let ply = 0; ply < i % 14; ply += 1) {
      const cols = game.board[0].flatMap((cell, col) => cell === " " ? [col] : []);
      const col = cols[Math.floor(random() * cols.length)];
      const board = cloneBoard(game.board);
      const row = dropPiece(board, col, turn);
      if (row === null || checkWinner(board, row, col, turn)) break;
      game.board = board;
      turn = otherMark(turn);
    }
    decide(algorithm, regime, game, turn, i);
  }
  // On Linux, getrusage can retain the parent's high-water mark through exec.
  const peakRssKiB = platform() === "linux"
    ? Number(readFileSync("/proc/self/status", "utf8").match(/^VmHWM:\s+(\d+)/m)[1])
    : process.resourceUsage().maxRSS;
  return { baselineRssKiB: Math.round(baseline / 1024), peakRssKiB };
}

function summarize(regime) {
  const metrics = Object.fromEntries(algorithms.map((algorithm) => [
    algorithm, { wins: 0, losses: 0, draws: 0, nodes: 0, latencies: [] },
  ]));
  for (const algorithm of algorithms) {
    const { game, mark } = opening(0);
    for (let i = 0; i < 5; i += 1) decide(algorithm, regime, game, mark, config.seed + i);
  }
  for (let pair = 0; pair < config.pairs; pair += 1) {
    playGame(regime, pair, algorithms[pair % 2], metrics);
    playGame(regime, pair, algorithms[1 - pair % 2], metrics);
  }

  return Object.fromEntries(algorithms.map((algorithm) => {
    const { wins, losses, draws, nodes, latencies } = metrics[algorithm];
    const games = wins + losses + draws;
    latencies.sort((a, b) => a - b);
    const percentile = (fraction) => latencies[Math.ceil(latencies.length * fraction) - 1];
    const child = spawnSync(process.execPath, [
      fileURLToPath(import.meta.url), ...process.argv.slice(2), "--profile", `${algorithm}:${regime}`,
    ], { encoding: "utf8" });
    if (child.error || child.status !== 0) throw new Error(child.stderr || String(child.error));
    return [algorithm, {
      wins, losses, draws,
      winRate: wins / games, lossRate: losses / games, drawRate: draws / games,
      decisions: latencies.length,
      medianMs: percentile(0.5), p95Ms: percentile(0.95),
      meanNodes: nodes / latencies.length,
      memory: JSON.parse(child.stdout),
    }];
  }));
}

if (values.profile) {
  const [algorithm, regime] = values.profile.split(":");
  if (!algorithms.includes(algorithm) || !regimes.includes(regime)) throw new Error("Invalid profile.");
  console.log(JSON.stringify(memoryProfile(algorithm, regime)));
} else {
  console.log(JSON.stringify({
    config,
    environment: { node: process.version, platform: platform(), arch: arch(), cpu: cpus()[0]?.model },
    results: Object.fromEntries(regimes.map((regime) => [regime, summarize(regime)])),
  }, null, 2));
}
