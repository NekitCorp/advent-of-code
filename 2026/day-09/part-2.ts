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

const candidates = Object.keys(shapes) as CandidateTile[];

const directions = ["U", "D", "L", "R"] as Direction[];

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

const height = grid.length;
const width = grid[0]!.length;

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

function getCandidates(x: number, y: number): CandidateTile[] {
    return candidates.filter((candidate) => isValid(x, y, candidate));
}

let changed = true;

while (changed) {
    changed = false;

    for (let x = 0; x < height; x++) {
        for (let y = 0; y < width; y++) {
            if (grid[x]![y] !== ".") continue;

            const options = getCandidates(x, y);

            if (options.length === 1) {
                grid[x]![y] = options[0]!;
                changed = true;
            }
        }
    }
}

const totalTiles = grid.flat().filter((tile) => tile !== "#").length;

function hasNoPrematureCycle(): boolean {
    const visited = new Set<string>();

    for (let x = 0; x < height; x++) {
        for (let y = 0; y < width; y++) {
            const startTile = grid[x]![y]!;

            if (startTile === "." || startTile === "#") continue;

            const startKey = `${x},${y}`;

            if (visited.has(startKey)) continue;

            const stack: [number, number][] = [[x, y]];

            visited.add(startKey);

            let componentSize = 0;
            let isClosed = true;

            while (stack.length > 0) {
                const [cx, cy] = stack.pop()!;
                const tile = grid[cx]![cy]! as CandidateTile;

                componentSize++;

                for (const direction of directions) {
                    const [dx, dy] = offsets[direction];

                    const nx = cx + dx;
                    const ny = cy + dy;

                    const tileConnects = connects(tile, direction);

                    if (nx < 0 || nx >= height || ny < 0 || ny >= width) {
                        if (tileConnects) return false;
                        continue;
                    }

                    const neighbor = grid[nx]![ny]!;

                    if (neighbor === "#") {
                        if (tileConnects) return false;
                        continue;
                    }

                    if (neighbor === ".") {
                        if (tileConnects) {
                            isClosed = false;
                        }
                        continue;
                    }

                    const neighborConnects = connects(neighbor, opposite[direction]);

                    if (tileConnects !== neighborConnects) {
                        return false;
                    }

                    if (!tileConnects) continue;

                    const key = `${nx},${ny}`;

                    if (!visited.has(key)) {
                        visited.add(key);
                        stack.push([nx, ny]);
                    }
                }
            }

            if (isClosed && componentSize < totalTiles) {
                return false;
            }
        }
    }

    return true;
}

function isSingleCycle(): boolean {
    const startX = grid.findIndex((row) => row.some((tile) => tile !== "#"));
    const startY = grid[startX]!.findIndex((tile) => tile !== "#");

    const visited = new Set<string>();
    const stack: [number, number][] = [[startX, startY]];

    while (stack.length > 0) {
        const [x, y] = stack.pop()!;
        const key = `${x},${y}`;

        if (visited.has(key)) {
            continue;
        }

        visited.add(key);

        const tile = grid[x]![y]!;

        if (tile === "." || tile === "#") {
            return false;
        }

        for (const direction of shapes[tile]) {
            const [dx, dy] = offsets[direction];

            const nx = x + dx;
            const ny = y + dy;

            if (nx < 0 || nx >= height || ny < 0 || ny >= width) {
                return false;
            }

            const neighbor = grid[nx]![ny]!;

            if (neighbor === "." || neighbor === "#" || !connects(neighbor, opposite[direction])) {
                return false;
            }

            stack.push([nx, ny]);
        }
    }

    return visited.size === totalTiles;
}

function search(): boolean {
    let bestCell: {
        x: number;
        y: number;
        options: CandidateTile[];
    } | null = null;

    for (let x = 0; x < height; x++) {
        for (let y = 0; y < width; y++) {
            if (grid[x]![y] !== ".") continue;

            const options = getCandidates(x, y);

            if (options.length === 0) {
                return false;
            }

            if (bestCell === null || options.length < bestCell.options.length) {
                bestCell = { x, y, options };

                if (options.length === 1) break;
            }
        }

        if (bestCell?.options.length === 1) break;
    }

    if (bestCell === null) {
        return isSingleCycle();
    }

    const { x, y, options } = bestCell;

    for (const candidate of options) {
        grid[x]![y] = candidate;

        if (hasNoPrematureCycle() && search()) {
            return true;
        }

        grid[x]![y] = ".";
    }

    return false;
}

const solved = search();

if (!solved) {
    throw new Error("No solution found");
}

console.log(grid.map((row) => row.join("")).join("\n"));

const baseCosts: Record<CandidateTile, number> = {
    "|": 2,
    "-": 3,
    F: 5,
    7: 7,
    L: 11,
    J: 13,
};

let total = 0;

for (let x = 0; x < height; x++) {
    for (let y = 0; y < width; y++) {
        const tile = grid[x]![y]!;

        if (tile === "." || tile === "#") continue;

        const multiplier = 1 + x + y * 1000;

        total += baseCosts[tile] * multiplier;
    }
}

console.timeLog("Execution", { total });
