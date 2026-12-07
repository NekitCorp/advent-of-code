console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

interface Anchor {
    id: number;
    x: number;
    y: number;
}

function solve(input: string, anchors: Anchor[], targetBulbId: number): string {
    const graph = new Map<number, Set<number>>();

    // Build an undirected graph.
    for (const line of input.split("\n")) {
        const [idStr, neighborsStr] = line.split("-");
        const id = Number(idStr);

        if (!graph.has(id)) graph.set(id, new Set());

        for (const neighborStr of neighborsStr!.split(",")) {
            const neighbor = Number(neighborStr);

            if (!graph.has(neighbor)) graph.set(neighbor, new Set());

            graph.get(id)!.add(neighbor);
            graph.get(neighbor)!.add(id);
        }
    }

    // Locate the four corners of the grid.
    const corners = [...graph.keys()].filter((id) => graph.get(id)!.size === 2);

    if (corners.length !== 4) {
        throw new Error(`Expected 4 corners, got ${corners.length}`);
    }

    // BFS: distances from a given vertex to all other vertices.
    function bfs(start: number): Map<number, number> {
        const distances = new Map<number, number>([[start, 0]]);
        const queue = [start];

        for (const vertex of queue) {
            for (const neighbor of graph.get(vertex)!) {
                if (distances.has(neighbor)) {
                    continue;
                }

                distances.set(neighbor, distances.get(vertex)! + 1);
                queue.push(neighbor);
            }
        }

        return distances;
    }

    // Select one corner and the corner opposite to it.
    const corner = corners[0]!;
    const fromCorner = bfs(corner);

    const opposite = corners.reduce((farthest, current) =>
        fromCorner.get(current)! > fromCorner.get(farthest)! ? current : farthest,
    );

    // One of the two remaining corners will be horizontally adjacent.
    const adjacent = corners.find((id) => id !== corner && id !== opposite)!;

    const width = fromCorner.get(adjacent)!;

    // Distances from the adjacent corner.
    const fromAdjacent = bfs(adjacent);

    // Reconstruct the coordinates of each light bulb.
    //
    // corner   = (0, 0)
    // adjacent = (width, 0)
    //
    // d1 = x + y
    // d2 = width - x + y
    //
    // x = (d1 - d2 + width) / 2
    // y = (d1 + d2 - width) / 2

    const positions = new Map<number, [number, number]>();

    for (const id of graph.keys()) {
        const d1 = fromCorner.get(id)!;
        const d2 = fromAdjacent.get(id)!;

        const x = (d1 - d2 + width) / 2;
        const y = (d1 + d2 - width) / 2;

        positions.set(id, [x, y]);
    }

    // Test 8 possible orientations: 4 rotations and 4 reflections.
    const transforms = [
        // rotations
        (x: number, y: number): [number, number] => [x, y],
        (x: number, y: number): [number, number] => [x, -y],
        (x: number, y: number): [number, number] => [-x, y],
        (x: number, y: number): [number, number] => [-x, -y],
        // reflections
        (x: number, y: number): [number, number] => [y, x],
        (x: number, y: number): [number, number] => [y, -x],
        (x: number, y: number): [number, number] => [-y, x],
        (x: number, y: number): [number, number] => [-y, -x],
    ];

    for (const transform of transforms) {
        const [x1, y1] = transform(...positions.get(1)!);

        // Shift the entire grid so that light bulb 1 is positioned at the specified point.
        const offsetX = anchors[0]!.x - x1;
        const offsetY = anchors[0]!.y - y1;

        // Checking the coordinates of the remaining anchors.
        const matches = anchors.every(({ id, x, y }) => {
            const [px, py] = transform(...positions.get(id)!);

            return px + offsetX === x && py + offsetY === y;
        });

        if (!matches) continue;

        // Get the coordinates of the target light bulb.
        const [x, y] = transform(...positions.get(targetBulbId)!);

        return `${x + offsetX},${y + offsetY}`;
    }

    throw new Error("Could not determine grid orientation");
}

console.timeLog(
    "Execution",
    solve(
        input,
        [
            { id: 1, x: 47, y: 30 },
            { id: 2, x: 29, y: 59 },
            { id: 3, x: 56, y: 35 },
        ],
        2026,
    ),
);
