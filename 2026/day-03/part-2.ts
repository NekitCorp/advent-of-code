console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

const grid = input.split("\n").map((line) => line.split(""));

const trees: [number, number][] = [];

for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[i]!.length; j++) {
        if (grid[i]![j] === "#") {
            trees.push([i, j]);
        }
    }
}

let squares = 0;

for (let i = 0; i < trees.length; i++) {
    for (let j = i + 1; j < trees.length; j++) {
        const [x1, y1] = trees[i]!;
        const [x2, y2] = trees[j]!;
        const dx = x2 - x1;
        const dy = y2 - y1;

        if (dy <= 0) {
            continue;
        }

        if (grid[x1 + dy]?.[y1 - dx] === "#" && grid[x2 + dy]?.[y2 - dx] === "#") {
            squares += 1;
        }
    }
}

console.timeLog("Execution", {
    squares,
});
