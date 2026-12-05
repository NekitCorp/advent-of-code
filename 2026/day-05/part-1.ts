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

function dfs(command: string, commandsCount: number, current: number): void {
    current = processCommand(command, current);

    set.add(current);

    if (commandsCount === 3) {
        return;
    }

    for (const command of commands) {
        dfs(command, commandsCount + 1, current);
    }
}

for (const command of commands) {
    dfs(command, 1, 0);
}

console.timeLog("Execution", {
    commands,
    numbers: [...set].sort((a, b) => a - b),
    sum: [...set].reduce((a, b) => a + b),
});
