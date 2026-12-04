console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

const sortPattern: Record<string, number> = { r: 0, v: 1, b: 2, g: 3, y: 4, o: 5 };

const rearranged = input.split("").sort((a, b) => sortPattern[a]! - sortPattern[b]!);

let current = 0;
let distance = 0;

const pattern: Record<string, number> = { r: 0, o: 1, y: 2, g: 3, b: 4, v: 5 };

for (const nextColor of rearranged) {
    const nextPosition = pattern[nextColor]!;

    if (nextPosition === current) {
        distance += 6;
    } else if (nextPosition > current) {
        distance += nextPosition - current;
        current = nextPosition;
    } else {
        distance += 6 - current + nextPosition;
        current = nextPosition;
    }
}

console.timeLog("Execution", {
    distance,
});
