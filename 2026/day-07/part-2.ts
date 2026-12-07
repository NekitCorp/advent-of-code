console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

type Point = { x: number; y: number };

type Equation = {
    // Coefficients of variables: A, B, C...
    coeffs: Map<string, number>;

    // Right-hand side of the equation
    rhs: Point;
};

const EPSILON = 1e-9;

// Subtract equation b * factor from equation a.
// This eliminates variable pivot from equation a.
function eliminate(a: Equation, b: Equation, pivot: string): void {
    const factor = a.coeffs.get(pivot) ?? 0;

    if (Math.abs(factor) <= EPSILON) {
        return;
    }

    for (const [key, value] of b.coeffs) {
        const current = a.coeffs.get(key) ?? 0;
        a.coeffs.set(key, current - factor * value);
    }

    a.rhs.x -= factor * b.rhs.x;
    a.rhs.y -= factor * b.rhs.y;
}

function solve(input: string): string {
    const rows = new Map<string, Equation>();

    for (const line of input.split("\n")) {
        const [a, rest] = line.split(" is ") as [string, string];

        let equation: Equation;

        if (rest.startsWith("at")) {
            const [x, y] = rest?.slice(3).split(",") as [string, string];

            equation = {
                coeffs: new Map([[a, 1]]),
                rhs: { x: Number(x), y: Number(y) },
            };
        } else if (rest.includes("from")) {
            const [coords, b] = rest.split(" from ") as [string, string];
            const [x, y] = coords?.split(",") as [string, string];

            equation = {
                coeffs: new Map([
                    [a, 1],
                    [b, -1],
                ]),
                rhs: { x: Number(x), y: Number(y) },
            };
        } else if (rest.includes("between")) {
            const [b, c] = rest.slice(8).split(" and ") as [string, string];

            equation = {
                coeffs: new Map([
                    [a, 2],
                    [b, -1],
                    [c, -1],
                ]),
                rhs: { x: 0, y: 0 },
            };
        } else {
            throw new Error(`Unknown instruction: ${line}`);
        }

        // Eliminate all existing pivots from the new equation.
        for (const [pivot, previous] of rows) {
            eliminate(equation, previous, pivot);
        }

        // Find the first non-zero coefficient.
        const pivot = [...equation.coeffs].find(([, value]) => Math.abs(value) > EPSILON)?.[0];

        // No pivot means this equation is redundant.
        if (!pivot) {
            continue;
        }

        // Normalize the equation so that pivot coefficient = 1.
        const factor = equation.coeffs.get(pivot)!;

        for (const [key, value] of equation.coeffs) {
            equation.coeffs.set(key, value / factor);
        }

        equation.rhs.x /= factor;
        equation.rhs.y /= factor;

        // Eliminate the new pivot from all previous equations.
        for (const previous of rows.values()) {
            eliminate(previous, equation, pivot);
        }

        rows.set(pivot, equation);
    }

    const x = rows.get("X")!.rhs;

    return `${x.x},${x.y}`;
}

console.timeLog("Execution", {
    X: solve(input),
});
