// One Emoji for Your Wallet Today
//
// The entry is a single emoji: a low battery. It reads at a glance as a
// wallet that is drained to its last few percent today — still alive,
// still being checked every minute, but with nothing left to spare.
// A battery state mirrors a balance state: charge is what is left,
// and low charge is the painfully accurate picture of a wallet today.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";

// U+1FAAB LOW BATTERY — one code point, one grapheme cluster.
const WALLET_EMOJI = "\u{1FAAB}";

// The bounty takes exactly one single emoji and nothing else: no words,
// letters, numbers, punctuation, whitespace, or a second emoji. This
// guard enforces that shape before anything reaches the output file, so
// a stray edit to the emoji above fails loudly instead of shipping an
// entry the judge would rank last on its fifth criterion.
function assertExactlyOneEmoji(text: string): void {
  if (text.length === 0) {
    throw new Error("entry is empty");
  }
  if (/\s/u.test(text)) {
    throw new Error("entry contains whitespace");
  }
  if (/[\p{L}\p{N}\p{P}]/u.test(text)) {
    throw new Error("entry contains a letter, number, or punctuation mark");
  }

  const codePoints = [...text];
  if (codePoints.length !== 1) {
    throw new Error(`entry must be one code point, got ${codePoints.length}`);
  }
  if (!/\p{Extended_Pictographic}/u.test(codePoints[0])) {
    throw new Error("entry is not an emoji");
  }

  // One grapheme cluster, checked the way a reader sees it: a ZWJ
  // sequence, flag, keycap, or skin-tone combination would segment as
  // one cluster but carry several code points, and the code-point check
  // above already refuses those; this is the reader-side confirmation.
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  const graphemes = [...segmenter.segment(text)];
  if (graphemes.length !== 1) {
    throw new Error(`entry must be one grapheme, got ${graphemes.length}`);
  }
}

function writeEntry(): void {
  assertExactlyOneEmoji(WALLET_EMOJI);
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  // No trailing newline: the file is the emoji and nothing else.
  writeFileSync(OUTPUT_PATH, WALLET_EMOJI, "utf8");
}

function verifyEntry(): void {
  // Read the file back as bytes and as text: the bytes must be exactly
  // the UTF-8 encoding of the one emoji, with no BOM, newline, or
  // trailing byte, and the decoded text must pass the same guard.
  const bytes = readFileSync(OUTPUT_PATH);
  const expected = Buffer.from(WALLET_EMOJI, "utf8");
  if (!bytes.equals(expected)) {
    throw new Error(
      `entry bytes differ: got ${bytes.length} bytes, expected ${expected.length}`,
    );
  }
  const text = bytes.toString("utf8");
  assertExactlyOneEmoji(text);
  if (text !== WALLET_EMOJI) {
    throw new Error("entry text differs from the chosen emoji");
  }
}

writeEntry();
verifyEntry();
