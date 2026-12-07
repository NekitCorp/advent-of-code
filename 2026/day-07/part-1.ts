console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

type Point = [number, number];
type Instruction = { depends: string[]; calc(map: Record<string, Point>): Point };

const map: Record<string, Point | Instruction> = {};

for (const line of input.split("\n")) {
    const [id, rest] = line.split(" is ");

    if (rest!.startsWith("at")) {
        const [x, y] = rest?.slice(3).split(",")!;
        map[id!] = [+x!, +y!];
    } else if (rest!.includes("from")) {
        const [coords, dep] = rest?.split(" from ")!;
        const [x, y] = coords?.split(",")!;
        map[id!] = {
            depends: [dep!],
            calc: (map) => [map[dep!]![0] + +x!, map[dep!]![1] + +y!],
        };
    } else if (rest!.includes("between")) {
        const [a, b] = rest?.slice(8).split(" and ")!;
        map[id!] = {
            depends: [a!, b!],
            calc: (map) => [(map[a!]![0] + map[b!]![0]) / 2, (map[a!]![1] + map[b!]![1]) / 2],
        };
    }
}

const queue: { id: string; instruction: Instruction }[] = [
    { id: "SHOVEL", instruction: map["SHOVEL"] as Instruction },
];

while (queue.length > 0) {
    const item = queue.at(-1)!;

    if (item.instruction.depends.every((dep) => Array.isArray(map[dep]))) {
        queue.pop();
        map[item.id] = item.instruction.calc(map as Record<string, Point>);
    } else {
        for (const dep of item.instruction.depends) {
            if (!Array.isArray(map[dep])) {
                queue.push({ id: dep, instruction: map[dep]! });
            }
        }
    }
}

console.timeLog("Execution", (map["SHOVEL"] as Point).join(","));
