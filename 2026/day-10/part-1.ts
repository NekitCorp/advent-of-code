console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

const DIRS: [number, number][] = [
    [0, 1], // R
    [1, 0], // D
    [0, -1], // L
    [-1, 0], // U
];

function dfs(grid: string[], x: number, y: number, steps = 0, visited = new Set<string>()): number {
    if (grid[x]?.[y] === "S") {
        return steps;
    }

    let min = Infinity;

    visited.add(`${x}-${y}`);

    for (const [dx, dy] of DIRS) {
        const nx = x + dx;
        const ny = y + dy;
        const cell = grid[nx]?.[ny];

        if (visited.has(`${nx}-${ny}`) || (cell !== "." && cell !== "S")) {
            continue;
        }

        min = Math.min(min, dfs(grid, nx, ny, steps + 1, visited));
    }

    visited.delete(`${x}-${y}`);

    return min;
}

function processRegion(grid: string[]): number {
    let sum = 0;

    for (let x = 0; x < grid.length; x++) {
        for (let y = 0; y < grid[0]!.length; y++) {
            if (grid[x]![y] === "@") {
                sum += dfs(grid, x, y);
            }
        }
    }

    return sum;
}

const regions = input.split("\n\n");
const total = regions.reduce((acc, region) => acc * processRegion(region.split("\n")), 1);

console.timeLog("Execution", { total });
