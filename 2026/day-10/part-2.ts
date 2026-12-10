import { Heap } from "heap-js";

console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

const DIRS: [number, number][] = [
    [0, 1], // R
    [1, 0], // D
    [0, -1], // L
    [-1, 0], // U
];

function getStartData(grid: string[]) {
    const height = grid.length;
    const width = grid[0]!.length;

    const starts: number[] = [];
    const shelters: number[] = [];

    for (let x = 0; x < height; x++) {
        for (let y = 0; y < width; y++) {
            const pos = x * width + y;

            if (grid[x]![y] === "@") starts.push(pos);
            if (grid[x]![y] === "S") shelters.push(pos);
        }
    }

    return { starts, shelters };
}

function getMinDistancesToShelters(grid: string[], shelters: number[]): number[] {
    const height = grid.length;
    const width = grid[0]!.length;

    const distances = new Array<number>(height * width);
    distances.fill(-1);

    const queue = [...shelters];

    for (const pos of shelters) {
        distances[pos] = 0;
    }

    let head = 0;

    while (head < queue.length) {
        const pos = queue[head++]!;
        const x = Math.floor(pos / width);
        const y = pos % width;

        for (const [dx, dy] of DIRS) {
            const nx = x + dx;
            const ny = y + dy;

            if (
                grid[nx]?.[ny] === undefined ||
                grid[nx][ny] === "#" ||
                distances[nx * width + ny] !== -1
            ) {
                continue;
            }

            const next = nx * width + ny;

            distances[next] = distances[pos]! + 1;
            queue.push(next);
        }
    }

    return distances;
}

function heuristic(positions: number[], distances: number[]): number {
    let max = 0;

    for (const pos of positions) {
        if (distances[pos] === -1) return Infinity;
        max = Math.max(max, distances[pos]!);
    }

    return max;
}

function encode(positions: number[]): string {
    return positions.join(",");
}

function isGoal(grid: string[], positions: number[]): boolean {
    const width = grid[0]!.length;

    return positions.every((pos) => {
        const x = Math.floor(pos / width);
        const y = pos % width;

        return grid[x]?.[y] === "S";
    });
}

type Node = {
    positions: number[];
    key: string;
    g: number;
    f: number;
};

function processRegion(grid: string[]): number {
    const { shelters, starts } = getStartData(grid);
    const distances = getMinDistancesToShelters(grid, shelters);

    const height = grid.length;
    const width = grid[0]!.length;

    // A*
    const heap = new Heap<Node>((a, b) => a.f - b.f);

    const startKey = encode(starts);

    heap.push({
        positions: starts,
        key: startKey,
        g: 0,
        f: heuristic(starts, distances),
    });

    const bestG = new Map<string, number>();
    bestG.set(startKey, 0);

    while (heap.size() > 0) {
        const current = heap.pop()!;

        if (current.g !== bestG.get(current.key)) {
            continue;
        }

        if (isGoal(grid, current.positions)) {
            return current.g;
        }

        // Одна команда применяется ко всем роботам.
        for (const [dx, dy] of DIRS) {
            const nextPositions = current.positions.map((pos) => {
                const x = Math.floor(pos / width);
                const y = pos % width;

                const nx = x + dx;
                const ny = y + dy;

                if (grid[nx]?.[ny] === undefined || grid[nx][ny] === "#") {
                    return pos;
                }

                return nx * width + ny;
            });

            const g = current.g + 1;
            const key = encode(nextPositions);

            if (g >= (bestG.get(key) ?? Infinity)) {
                continue;
            }

            const h = heuristic(nextPositions, distances);

            if (h === Infinity) continue;

            bestG.set(key, g);

            heap.push({
                positions: nextPositions,
                key,
                g,
                f: g + h,
            });
        }
    }

    return -1;
}

const regions = input.split("\n\n");

const total = regions.reduce((acc, region) => acc * processRegion(region.split("\n")), 1);

console.timeLog("Execution", { total });
