console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

const least = Object.entries(
    input
        .split("\n")
        .map(Number)
        .reduce(
            (acc, val) => ({ ...acc, [val]: (acc[val] ?? 0) + 1 }),
            {} as Record<number, number>,
        ),
)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3)
    .reduce((acc, val) => acc * +val[0], 1);

console.timeLog("Execution", {
    least,
});
