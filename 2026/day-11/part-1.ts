console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

interface Instruction {
    func: (acc: number) => number;
    condition: (acc: number) => boolean;
}

function parseInstruction(value: string): Instruction {
    const condition = value.match(/if acc ([><]) (\-?\d+)/);
    const add = value.match(/acc \+ (\-?\d+)/);
    const subtract = value.match(/(\-?\d+) \- acc/);

    return {
        func: (acc: number): number => (add ? acc + +add[1]! : +subtract![1]! - acc),
        condition: (acc: number): boolean =>
            condition
                ? condition[1]! === ">"
                    ? acc > +condition[2]!
                    : acc < +condition[2]!
                : true,
    };
}

const instructions = input.split("\n").map(parseInstruction);

const id = instructions.reduce(
    (acc, instruction) => (instruction.condition(acc) ? instruction.func(acc) : acc),
    2026,
);

console.timeLog("Execution", { id });
