console.time("Execution");

const input = await Bun.file(`${import.meta.dir}/input.txt`).text();

const barcodes = input.split("\n").map((b) => b.split(""));

function chunk<T>(arr: T[], len: number): T[][] {
    let chunks = [],
        i = 0,
        n = arr.length;

    while (i < n) {
        chunks.push(arr.slice(i, (i += len)));
    }

    return chunks;
}

function check(patterns: string[][], size: number): boolean {
    for (let i = 0; i < size; i++) {
        const columnValues = patterns.map((p) => p[i]).filter((c) => c !== undefined && c !== "?");

        if (new Set(columnValues).size > 1) {
            return false;
        }
    }

    return true;
}

function getMinInstructions(barcode: string[]): number {
    for (let size = 1; size < barcode.length; size++) {
        const patterns = chunk(barcode, size);

        if (check(patterns, size)) {
            return size;
        }
    }

    return barcode.length;
}

let length = 0;

for (const barcode of barcodes) {
    length += getMinInstructions(barcode);
}

console.timeLog("Execution", {
    length,
});
