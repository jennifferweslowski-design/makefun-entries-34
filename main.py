"""Write the keys' one-sentence excuse to the output directory."""

import os

SENTENCE = (
    "We locked ourselves inside the car on purpose because after three "
    "winters of being dropped in wet snow, we wanted one warm night "
    "in the cupholder for a change."
)


def output_path() -> str:
    folder = os.environ.get("MAKEFUN_OUTPUT_DIR") or "/output"
    return os.path.join(folder, "entry.txt")


def validate(sentence: str) -> None:
    """Guard the brief: one sentence only, between 1 and 200 characters."""
    if not 1 <= len(sentence) <= 200:
        raise ValueError("sentence must be 1-200 characters long")
    terminators = sum(sentence.count(mark) for mark in ".!?")
    if terminators != 1 or not sentence.endswith("."):
        raise ValueError("sentence must be exactly one sentence")


def main() -> None:
    validate(SENTENCE)
    target = output_path()
    folder = os.path.dirname(target)
    if folder:
        os.makedirs(folder, exist_ok=True)
    with open(target, "w", encoding="utf-8") as handle:
        handle.write(SENTENCE)


if __name__ == "__main__":
    main()
