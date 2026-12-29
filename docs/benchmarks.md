# Desktop AI benchmarks

The benchmark imports the same TypeScript search implementations as the desktop Worker. It runs full games in Node.js from 12 seeded, nonterminal openings. Each opening has four to six legal moves and is played twice with the algorithms swapping marks. Five warm-up decisions per algorithm and regime precede timing. Timers, rendering, and Worker messaging are outside the measurement.

```sh
cd desktop
npm ci
npm --silent run benchmark -- --seed 2026 --pairs 12 --budget-ms 15 --depth 5 --iterations 1500
```

The command writes JSON to standard output. Change `--seed` to select another set of openings and MCTS playouts. Fixed-work game outcomes and node counts matched on a second run with the same seed. Equal-time searches can complete different amounts of work when machine load, JIT compilation, or garbage collection changes.

## Recorded run

Linux x86-64, Intel Core i7-13620H, Node.js v26.15.1. Each row describes 24 games. Fixed work used Minimax depth 5 and MCTS up to 1,500 iterations. Equal time gave each decision up to 15 ms using the same monotonic clock. Both algorithms can return early, and a search may slightly exceed the deadline between checks.

![Win, loss, and draw counts for each algorithm at fixed work and 15 ms](benchmark-outcomes.png)

| Budget | Algorithm | Win | Loss | Draw | Median / p95 | Mean nodes per move | Peak RSS |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Fixed work | Minimax | 12 (50.0%) | 10 (41.7%) | 2 (8.3%) | 0.99 / 3.00 ms | 1,136 | 69.1 MiB |
| Fixed work | MCTS | 10 (41.7%) | 12 (50.0%) | 2 (8.3%) | 2.71 / 4.75 ms | 15,220 | 90.9 MiB |
| 15 ms | Minimax | 10 (41.7%) | 12 (50.0%) | 2 (8.3%) | 15.03 / 15.07 ms | 22,987 | 70.1 MiB |
| 15 ms | MCTS | 12 (50.0%) | 10 (41.7%) | 2 (8.3%) | 15.01 / 15.03 ms | 110,811 | 123.4 MiB |

A node is a position reached by simulating a move. Minimax counts visited child positions, including iterative-deepening revisits. MCTS counts tactical checks, tree traversal moves, expansion, and rollout moves. A heuristic evaluation in Minimax and a rollout step in MCTS have different costs.

Peak RSS was measured in a separate Node process for each algorithm and regime on the same 24 seeded opening and middlegame positions. RSS includes the runtime, JIT, and heap allocator. The four process baselines ranged from 56.2 to 56.8 MiB. The latency columns use the contest decisions. Full configuration and measurements are available in the [recorded JSON](benchmark-results.json).

## Desktop difficulty

| Difficulty | Minimax depth cap | MCTS iteration cap | Time cap per move |
| --- | ---: | ---: | ---: |
| Easy | 3 | 250 | 200 ms |
| Normal | 6 | 2,000 | 800 ms |
| Hard | 8 | 10,000 | 2,800 ms |

The desktop returns the best move from the last completed Minimax depth or picks the most visited MCTS root child. The search settings of each computer are stored with the saved match. A missing configuration in an older save defaults to Normal Minimax.
