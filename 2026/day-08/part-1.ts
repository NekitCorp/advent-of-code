console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

const lines = input.split("\n");

const seed = lines[0]?.split(": ")[1]!;
const start = +lines[1]?.split(": ")[1]!;
const length = +lines[2]?.split(": ")[1]!;

let string = seed;
let step = 0;

while (string.length < start + length) {
    string += string
        .slice(step, step * 2 + 1)
        .split("")
        .reverse()
        .join("");
    step += 1;
}

console.timeLog("Execution", {
    seed,
    start,
    length,
    password: string.slice(start - 1, start + length - 1),
});
