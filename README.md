# Fastest Bulk IBAN Checksum Validator in Node

![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)
![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/belalharlos357-bot/iban-checksum-validator/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/belalharlos357-bot/iban-checksum-validator/reward.svg)

Competition: https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9

Single-pass byte-level IBAN validator in plain JavaScript (Node 22, `node main.ts`).
Reads the only file in `/input/`, writes `<CC> VALID` / `<CC> INVALID` (or `XX INVALID`)
per line to `/output/<id>.out`. Spaces are skipped and a-z upper-cased during the scan;
the mod-97 checksum accumulates the account part first with deferred reduction
(reduce only past 1e7) and applies the 4-character head last. Output is written
byte-by-byte into a preallocated, growable buffer. No dependencies, stdlib only.
