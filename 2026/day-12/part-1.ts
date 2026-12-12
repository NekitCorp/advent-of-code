import { Heap } from "heap-js";

console.time("Execution");

// --------------------------------------------------
// Types
// --------------------------------------------------

enum Side {
    North = 0,
    East = 1,
    South = 2,
    West = 3,
}

/**
 * ```
 *   |  N   E   S   W
 * --+---------------
 * N |  0   8  12   5
 * E |  8   0   6  10
 * S | 12   6   0   7
 * W |  5  10   7   0
 * ```
 */
type DistanceMatrix = number[][];

type Room = {
    recursive: string[];
    maze: string[];
};

// --------------------------------------------------
// Parsing
// --------------------------------------------------

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

const blocks = input.split("\n\n\n");

const rooms = new Map<string, Room>();

for (const block of blocks) {
    const name = block.match(/^Room "(.+)":/)![1]!;
    const grids = block.split("\n\n");

    rooms.set(name, {
        recursive: grids[1]!.split("\n"),
        maze: grids[2]!.split("\n"),
    });
}

// --------------------------------------------------
// Consts
// --------------------------------------------------

const SIZE = rooms.get("T")!.maze.length;
const CENTER = Math.floor(SIZE / 2);
const RECURSIVE_EXPANSIONS = 8;
const LEVELS = RECURSIVE_EXPANSIONS + 1;
const SIDES: Side[] = [0, 1, 2, 3];
const DIRS: [number, number][] = [
    [-1, 0], // North
    [0, 1], // East
    [1, 0], // South
    [0, -1], // West
];
const START_POINTS: [number, number][] = [
    [0, CENTER], // North
    [CENTER, SIZE - 1], // East
    [SIZE - 1, CENTER], // South
    [CENTER, 0], // West
];

// --------------------------------------------------
// Level 0: calculate distances inside ordinary mazes
// --------------------------------------------------

function calculateMundaneDistances(maze: string[]): DistanceMatrix {
    const result: DistanceMatrix = Array.from({ length: 4 }, () => Array(4).fill(Infinity));

    for (const startSide of SIDES) {
        const [startX, startY] = START_POINTS[startSide]!;

        const distances = Array.from({ length: SIZE }, () => Array(SIZE).fill(Infinity));

        const queue: [number, number][] = [[startX, startY]];

        distances[startX]![startY] = 0;

        let head = 0;

        while (head < queue.length) {
            const [x, y] = queue[head++]!;
            const currentDistance = distances[x]![y];

            for (const [dx, dy] of DIRS) {
                const nx = x + dx;
                const ny = y + dy;

                if (nx < 0 || nx >= SIZE || ny < 0 || ny >= SIZE) {
                    continue;
                }

                if (maze[nx]![ny] === "#") {
                    continue;
                }

                if (distances[nx]![ny] !== Infinity) {
                    continue;
                }

                distances[nx]![ny] = currentDistance + 1;

                queue.push([nx, ny]);
            }
        }

        for (const endSide of SIDES) {
            const [endX, endY] = START_POINTS[endSide]!;

            result[startSide]![endSide] = distances[endX]![endY];
        }
    }

    return result;
}

// --------------------------------------------------
// Recursive levels: calculate distances with Dijkstra
// --------------------------------------------------

function calculateRecursiveDistances(
    recursive: string[],
    previousLevel: Map<string, DistanceMatrix>,
): DistanceMatrix {
    const NODE_COUNT = SIZE * SIZE * 4;

    const result: DistanceMatrix = Array.from({ length: 4 }, () => Array(4).fill(Infinity));

    function encode(x: number, y: number, side: Side): number {
        return (x * SIZE + y) * 4 + side;
    }

    function decode(node: number): [x: number, y: number, side: Side] {
        const side = (node % 4) as Side;
        const cell = (node - side) / 4;
        const x = Math.floor(cell / SIZE);
        const y = cell % SIZE;
        return [x, y, side];
    }

    for (const startSide of SIDES) {
        const [startX, startY] = START_POINTS[startSide]!;
        const startNode = encode(startX, startY, startSide);

        const distances = new Float64Array(NODE_COUNT);
        distances.fill(Infinity);
        distances[startNode] = 0;

        const heap = new Heap<[number, number]>((a, b) => a[0] - b[0]);
        heap.push([0, startNode]);

        while (heap.size() > 0) {
            const [currentDistance, node] = heap.pop()!;
            const [x, y, side] = decode(node);

            const roomType = recursive[x]![y];
            const matrix = previousLevel.get(roomType!)!;

            // 1. Move inside the current subroom.
            // The cost comes from the previous recursion level.
            for (const nextSide of SIDES) {
                if (nextSide === side) continue;

                const cost = matrix[side]![nextSide]!;
                const nextNode = encode(x, y, nextSide);
                const nextDistance = currentDistance + cost;

                if (nextDistance < distances[nextNode]!) {
                    distances[nextNode] = nextDistance;
                    heap.push([nextDistance, nextNode]);
                }
            }

            // 2. Move into an adjacent subroom.
            // Crossing between two aligned entrances costs 1.
            const nx = x + DIRS[side]![0];
            const ny = y + DIRS[side]![1];

            if (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE) {
                const oppositeSide = ((side + 2) % 4) as Side;
                const nextNode = encode(nx, ny, oppositeSide);
                const nextDistance = currentDistance + 1;

                if (nextDistance < distances[nextNode]!) {
                    distances[nextNode] = nextDistance;
                    heap.push([nextDistance, nextNode]);
                }
            }
        }

        // Read distances to the four outer entrances.
        for (const endSide of SIDES) {
            const [endX, endY] = START_POINTS[endSide]!;
            const endNode = encode(endX, endY, endSide);

            result[startSide]![endSide] = distances[endNode]!;
        }
    }

    return result;
}

// --------------------------------------------------
// Build all levels
// --------------------------------------------------

const level0 = new Map<string, DistanceMatrix>();

for (const [name, room] of rooms) {
    level0.set(name, calculateMundaneDistances(room.maze));
}

// distances[level][roomType] = 4x4 matrix
const distances: Map<string, DistanceMatrix>[] = [level0];

for (let level = 1; level <= LEVELS; level++) {
    const currentLevel = new Map<string, DistanceMatrix>();
    const previousLevel = distances[level - 1]!;

    for (const [name, room] of rooms) {
        const matrix = calculateRecursiveDistances(room.recursive, previousLevel);
        currentLevel.set(name, matrix);
    }

    distances.push(currentLevel);
}

console.timeLog("Execution", { steps: distances[LEVELS]?.get("T")?.[Side.West]?.[Side.East] });
