import { Heap } from "heap-js";

console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

const DIRS: [number, number][] = [
    [0, 1], // R
    [1, 0], // D
    [0, -1], // L
    [-1, 0], // U
];

const encodePosition = (x: number, y: number, width: number): number => x * width + y;
const decodePosition = (position: number, width: number): [number, number] => [
    Math.floor(position / width),
    position % width,
];

function getStartData(grid: string[]) {
    const height = grid.length;
    const width = grid[0]!.length;

    const starts: number[] = [];
    const shelters: number[] = [];

    for (let x = 0; x < height; x++) {
        for (let y = 0; y < width; y++) {
            const pos = encodePosition(x, y, width);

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
    for (const pos of shelters) {
        distances[pos] = 0;
    }

    const queue = [...shelters];

    while (queue.length) {
        const pos = queue.pop()!;
        const [x, y] = decodePosition(pos, width);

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

            const nextPos = encodePosition(nx, ny, width);

            distances[nextPos] = distances[pos]! + 1;
            queue.push(nextPos);
        }
    }

    return distances;
}

function heuristic(positions: number[], distances: number[]): number {
    return Math.max(...positions.map((pos) => distances[pos]!));
}

function isGoal(grid: string[], positions: number[]): boolean {
    const width = grid[0]!.length;

    return positions.every((pos) => {
        const [x, y] = decodePosition(pos, width);
        return grid[x]?.[y] === "S";
    });
}

type Node = {
    positions: number[];
    key: string;
    g: number;
    f: number;
};

// A*
function a(grid: string[], distances: number[], starts: number[]): number {
    const width = grid[0]!.length;

    const heap = new Heap<Node>((a, b) => a.f - b.f);

    const startKey = starts.join(",");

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

        if (isGoal(grid, current.positions)) {
            return current.g;
        }

        for (const [dx, dy] of DIRS) {
            const nextPositions = current.positions.map((pos) => {
                const [x, y] = decodePosition(pos, width);

                const nx = x + dx;
                const ny = y + dy;

                if (grid[nx]?.[ny] === undefined || grid[nx][ny] === "#") {
                    return pos;
                }

                return encodePosition(nx, ny, width);
            });

            const g = current.g + 1;
            const key = nextPositions.join(",");

            if (g >= (bestG.get(key) ?? Infinity)) {
                continue;
            }

            const h = heuristic(nextPositions, distances);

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

function processRegion(grid: string[]): number {
    const { shelters, starts } = getStartData(grid);
    const distances = getMinDistancesToShelters(grid, shelters);

    return a(grid, distances, starts);
}

const regions = input.split("\n\n");

const total = regions.reduce((acc, region) => acc * processRegion(region.split("\n")), 1);

console.timeLog("Execution", { total });
