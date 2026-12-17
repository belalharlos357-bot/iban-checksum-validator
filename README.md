# Fastest Bulk IBAN Checksum Validator in Node

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/belalharlos357-bot/iban-checksum-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/belalharlos357-bot/iban-checksum-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Entry for the make.fun bounty [Fastest Bulk IBAN Checksum Validator in Node](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9).

`main.ts` (run as `node main.ts`, Node.js standard library only) reads the
`.in` file in `/input` (or `MAKEFUN_INPUT_DIR`) and writes one answer per
line to the matching `.out` file in `/output` (or `MAKEFUN_OUTPUT_DIR`):
`<CC> VALID`, `<CC> INVALID`, or `XX INVALID` when the first two
non-space characters are not both ASCII letters.

A line is valid when, after removing spaces and upper-casing, it is
15–34 characters, matches `/^[A-Z]{2}\d{2}[A-Z0-9]+$/`, and the ISO 13616
mod-97 checksum (first four characters moved to the end, letters replaced
by 10–35) is congruent to 1 mod 97. No country list is checked.

The implementation is a single pass over the input bytes: spaces are
skipped and lower-case letters upper-cased as they come, the first four
characters are folded into a six-digit prefix value, the rest stream into
a running remainder that is reduced mod 97 only when it grows large, and
lines that break the pattern are decided immediately and skipped.
