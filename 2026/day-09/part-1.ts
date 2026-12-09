console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

type Direction = "U" | "D" | "L" | "R";
type Tile = "|" | "-" | "F" | "7" | "L" | "J" | "." | "#";
type CandidateTile = Exclude<Tile, "." | "#">;

const shapes: Record<CandidateTile, Direction[]> = {
    "|": ["U", "D"],
    "-": ["L", "R"],
    F: ["D", "R"],
    7: ["D", "L"],
    L: ["U", "R"],
    J: ["U", "L"],
};

const opposite: Record<Direction, Direction> = {
    U: "D",
    D: "U",
    L: "R",
    R: "L",
};

const offsets: Record<Direction, [number, number]> = {
    U: [-1, 0],
    D: [1, 0],
    L: [0, -1],
    R: [0, 1],
};

const grid = input.split("\n").map((line) => line.split("")) as Tile[][];

function connects(tile: CandidateTile, direction: Direction): boolean {
    return shapes[tile].includes(direction);
}

function isValid(x: number, y: number, candidate: CandidateTile): boolean {
    const height = grid.length;
    const width = grid[0]!.length;

    for (const direction of Object.keys(offsets) as Direction[]) {
        const [dx, dy] = offsets[direction];

        const nx = x + dx;
        const ny = y + dy;

        if (nx < 0 || nx >= height || ny < 0 || ny >= width) {
            if (connects(candidate, direction)) return false;
            continue;
        }

        const neighbor = grid[nx]![ny]!;

        if (neighbor === "#") {
            if (connects(candidate, direction)) return false;
            continue;
        }

        if (neighbor === ".") {
            continue;
        }

        const candidateConnects = connects(candidate, direction);
        const neighborConnects = connects(neighbor, opposite[direction]);

        if (candidateConnects !== neighborConnects) {
            return false;
        }
    }

    return true;
}

function deduce(x: number, y: number): CandidateTile | null {
    const candidates = (Object.keys(shapes) as CandidateTile[]).filter((candidate) =>
        isValid(x, y, candidate),
    );

    return candidates.length === 1 ? candidates[0]! : null;
}

let changed = true;

while (changed) {
    changed = false;

    for (let x = 0; x < grid.length; x++) {
        for (let y = 0; y < grid[x]!.length; y++) {
            if (grid[x]![y] !== ".") continue;

            const shape = deduce(x, y);

            if (shape !== null) {
                grid[x]![y] = shape as Tile;
                changed = true;
            }
        }
    }
}

console.log(grid.map((row) => row.join("")).join("\n"));

const baseCosts: Record<string, number> = {
    "|": 2,
    "-": 3,
    F: 5,
    7: 7,
    L: 11,
    J: 13,
};

let total = 0;

for (let x = 0; x < grid.length; x++) {
    for (let y = 0; y < grid[x]!.length; y++) {
        const tile = grid[x]![y]!;

        const baseCost = baseCosts[tile];

        if (baseCost === undefined) continue;

        const multiplier = 1 + x + y * 1000;

        total += baseCost * multiplier;
    }
}

console.timeLog("Execution", { total });
