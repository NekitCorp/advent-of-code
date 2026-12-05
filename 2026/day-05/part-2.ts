console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

const commands = input.replaceAll("[", "").replaceAll("]", "").split(" ");

function processCommand(command: string, current: number): number {
    if (command === "bksp") {
        const newValue = current.toString().slice(0, -1);
        return newValue ? Number(newValue) : 0;
    }

    if (command === "oct") {
        return Number(current.toString(8));
    }

    if (command.includes("->")) {
        const [a, b] = command.split("->");
        return Number(current.toString().replaceAll(a!, b!));
    }

    if (command.startsWith("/")) {
        const a = Number(command.slice(1));
        return Math.floor(current / a);
    }

    if (command.startsWith("*")) {
        const a = Number(command.slice(1));
        return current * a;
    }

    return Number(current.toString() + command);
}

const set = new Set<number>();
const queue = commands.map((command) => ({ command, current: 0 }));

while (queue.length > 0) {
    const { command, current } = queue.pop()!;

    const newCurrent = processCommand(command, current);

    if (set.has(newCurrent) || newCurrent.toString().length > 4) {
        continue;
    }

    set.add(newCurrent);

    for (const command of commands) {
        queue.push({ command, current: newCurrent });
    }
}

console.timeLog("Execution", {
    commands,
    numbers: [...set].sort((a, b) => a - b),
    sum: [...set].reduce((a, b) => a + b),
});
