console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

type Range = [number, number];

interface Instruction {
    func: (acc: number) => number;
    condition?: {
        operator: ">" | "<";
        value: number;
    };
}

function parseInstruction(line: string): Instruction {
    const condition = line.match(/if acc ([><]) (-?\d+)/);
    const add = line.match(/acc \+ (-?\d+)/);
    const subtract = line.match(/(-?\d+) - acc/);

    return {
        func: (acc: number): number => (add ? acc - +add[1]! : +subtract![1]! - acc),
        condition: condition
            ? {
                  operator: condition[1] as ">" | "<",
                  value: +condition[2]!,
              }
            : undefined,
    };
}

function reverseRange(range: Range, func: Instruction["func"]): Range {
    const a = func(range[0]);
    const b = func(range[1]);

    return [Math.min(a, b), Math.max(a, b)];
}

function intersect(range: Range, min: number, max: number): Range | null {
    const left = Math.max(range[0], min);
    const right = Math.min(range[1], max);

    return left <= right ? [left, right] : null;
}

function mergeRanges(ranges: Range[]): Range[] {
    ranges.sort((a, b) => a[0] - b[0]);

    const result: Range[] = [];

    for (const range of ranges) {
        const last = result.at(-1);

        if (last && range[0] <= last[1] + 1) {
            last[1] = Math.max(last[1], range[1]);
        } else {
            result.push([...range]);
        }
    }

    return result;
}

const instructions = input.split("\n").map(parseInstruction);

let ranges: Range[] = [[2026, 2026]];

for (let i = instructions.length - 1; i >= 0; i--) {
    const { func, condition } = instructions[i]!;

    const nextRanges: Range[] = [];

    for (const range of ranges) {
        if (!condition) {
            nextRanges.push(reverseRange(range, func));
            continue;
        }

        const { operator, value } = condition;

        const reversed = reverseRange(range, func);

        const executed =
            operator === "<"
                ? intersect(reversed, -Infinity, value - 1)
                : intersect(reversed, value + 1, Infinity);

        if (executed) {
            nextRanges.push(executed);
        }

        const skipped =
            operator === "<"
                ? intersect(range, value, Infinity)
                : intersect(range, -Infinity, value);

        if (skipped) {
            nextRanges.push(skipped);
        }
    }

    ranges = mergeRanges(nextRanges);
}

const count = ranges.reduce((sum, [left, right]) => sum + right - left + 1, 0);

console.timeLog("Execution", { count });
