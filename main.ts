import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Reverse the lines of a text file, byte-exactly.
// Two ways to run:
//   node main.ts <input-file>   read that file, write the answer to stdout
//   node main.ts                grader mode: read the one file in /input
//                               and write /output/<id>.out for its <id>
// Lines are split on "\n" only, so a carriage return inside a line stays
// part of that line. Every output line is terminated, including the last
// one, and an empty input produces empty output (an empty file in grader
// mode, and no bytes at all in stdout mode).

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

function reverseLines(text: string): string {
  const lines = splitIntoLines(text);
  lines.reverse();
  if (lines.length === 0) {
    return "";
  }
  return lines.join("\n") + "\n";
}

// latin1 maps each byte to one code point, so arbitrary bytes survive
// the round trip through a JavaScript string unchanged.
function readBytesAsLatin1(path: string): string {
  return readFileSync(path, "latin1");
}

function runStdoutMode(inputPath: string): void {
  let raw: string;
  try {
    raw = readBytesAsLatin1(inputPath);
  } catch {
    process.stderr.write(`cannot read input file: ${inputPath}\n`);
    process.exitCode = 1;
    return;
  }
  const rendered = reverseLines(raw);
  if (rendered.length > 0) {
    process.stdout.write(Buffer.from(rendered, "latin1"));
  }
}

function graderInputName(): string | null {
  let names: string[];
  try {
    names = readdirSync("/input");
  } catch {
    return null;
  }
  names.sort();
  // The grader leaves exactly one input file in /input; prefer a ".in"
  // name when several entries are somehow present, for determinism.
  const preferred = names.find((name) => name.endsWith(".in"));
  return preferred ?? names[0] ?? null;
}

function runGraderMode(): void {
  const name = graderInputName();
  if (name === null) {
    process.stderr.write("usage: node main.ts <input-file>\n");
    process.exitCode = 1;
    return;
  }
  let raw: string;
  try {
    raw = readBytesAsLatin1(join("/input", name));
  } catch {
    process.stderr.write(`cannot read input file: ${name}\n`);
    process.exitCode = 1;
    return;
  }
  const id = name.endsWith(".in") ? name.slice(0, -3) : name;
  const rendered = reverseLines(raw);
  // Write synchronously so the answer file is complete before the
  // program ends, and write it even when it is empty: a missing output
  // file fails the case, an empty one is the correct empty answer.
  mkdirSync("/output", { recursive: true });
  writeFileSync(
    join("/output", `${id}.out`),
    Buffer.from(rendered, "latin1"),
  );
}

function main(): void {
  const inputPath = process.argv[2];
  if (inputPath !== undefined) {
    runStdoutMode(inputPath);
    return;
  }
  runGraderMode();
}

main();
