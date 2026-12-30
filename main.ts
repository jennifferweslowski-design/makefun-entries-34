import { readFileSync } from "node:fs";

// Reverse the lines of a text file, byte-exactly.
// The input path is the first command-line argument. Lines are split on
// "\n" only, so a carriage return inside a line stays part of that line.
// Every output line is terminated, including the last one, and an empty
// input produces empty output.

function splitIntoLines(text: string): string[] {
  if (text.length === 0) {
    return [];
  }
  const parts = text.split("\n");
  // A trailing newline terminates the final line instead of starting a
  // new empty one, so drop the empty piece it leaves behind.
  if (parts[parts.length - 1] === "") {
    parts.pop();
  }
  return parts;
}

function main(): void {
  const inputPath = process.argv[2];
  if (inputPath === undefined) {
    process.stderr.write("usage: node main.ts <input-file>\n");
    process.exitCode = 1;
    return;
  }
  // latin1 maps each byte to one code point, so arbitrary bytes survive
  // the round trip through a JavaScript string unchanged.
  let raw: string;
  try {
    raw = readFileSync(inputPath, "latin1");
  } catch {
    process.stderr.write(`cannot read input file: ${inputPath}\n`);
    process.exitCode = 1;
    return;
  }
  const lines = splitIntoLines(raw);
  lines.reverse();
  if (lines.length === 0) {
    return;
  }
  const rendered = lines.join("\n") + "\n";
  process.stdout.write(Buffer.from(rendered, "latin1"));
}

main();
