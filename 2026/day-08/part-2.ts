console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

const lines = input.split("\n");

const seed = lines[0]?.split(": ")[1]!;
const start = +lines[1]?.split(": ")[1]! + 100000000000000;
const length = +lines[2]?.split(": ")[1]!;

function letter(pos: number): string {
    while (pos > seed.length) {
        const offset = pos - seed.length;
        const n = Math.round(Math.sqrt(2 * offset));
        const tri = (n * (n + 1)) / 2;
        pos = n + tri - offset;
    }

    return seed[pos - 1]!;
}

let password = "";

for (let i = start; i < start + length; i++) {
    password += letter(i);
}

console.timeLog("Execution", {
    seed,
    start,
    length,
    password,
});
