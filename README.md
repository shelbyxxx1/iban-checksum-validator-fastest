# Fastest Bulk IBAN Checksum Validator

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/shelbyxxx1/iban-checksum-validator-fastest/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/shelbyxxx1/iban-checksum-validator-fastest/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Single-pass Node validator: scans the input buffer once, skips spaces,
upper-cases ASCII in place, and carries the ISO 13616 mod-97 remainder
separately for the first four characters and the tail, so no line is
ever stored. Lines whose answer is already decided (bad leading
letters, bad check digits, illegal character, over-long) skip straight
to the next newline. Output is assembled in one preallocated buffer
and written in a single write.
