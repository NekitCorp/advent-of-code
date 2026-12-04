console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

const most = Object.entries(
    input
        .split("\n")
        .map(Number)
        .reduce(
            (acc, val) => ({ ...acc, [val]: (acc[val] ?? 0) + 1 }),
            {} as Record<number, number>,
        ),
)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .reduce((acc, val) => acc * +val[0], 1);

console.timeLog("Execution", {
    most,
});
