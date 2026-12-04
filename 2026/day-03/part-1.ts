console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

const grid = input.split("\n").map((line) => line.split(""));

let squares = 0;

for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[i]!.length; j++) {
        if (grid[i]![j] !== "#") continue;

        for (let k = j + 1; k < grid[i]!.length; k++) {
            if (grid[i]![k] !== "#") continue;

            const d = k - j;

            if (grid[i + d]?.[j] === "#" && grid[i + d]?.[k] === "#") {
                squares += 1;
            }
        }
    }
}

console.timeLog("Execution", {
    squares,
});
