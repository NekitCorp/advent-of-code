console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

const connections: Record<string, number> = {};
const graph: Record<string, string[]> = {};

for (const line of input.split("\n")) {
    const [from, tos] = line.split("-");

    for (const to of tos!.split(",")) {
        if (!graph[to]) graph[to] = [];
        graph[to].push(from!);
        if (!graph[from!]) graph[from!] = [];
        graph[from!]?.push(to);
        connections[from!]! = (connections[from!] ?? 0) + 1;
        connections[to!]! = (connections[to!] ?? 0) + 1;
    }
}

while (Object.keys(connections).length > 1) {
    const corners = Object.entries(connections).filter((v) => v[1] < 4);

    for (const [key] of corners) {
        delete connections[key];

        for (const conn of graph[key]!) {
            if (connections[conn]) {
                connections[conn] -= 1;
            }
        }
    }
}

console.timeLog("Execution", {
    center: Object.keys(connections)[0],
});
