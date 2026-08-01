# Demo Script

This mirrors the problem statement directly: a foreign payment comes in, and it goes out as an instant or conditional payout in mobile money.

## Opening line

Project Bridge takes a cross border transfer and moves it into M-Pesa in seconds, or holds it against a milestone when that is what the sender wants.

## Flow 1, instant routing

Log in and open the Send screen. Submit a transfer with no escrow milestone. Show the transaction landing in the Ledger with a routed entry, and note that this call went through the real Interledger plumbing in Rafiki's local playground, not a hand waved mock, unless the fallback simulator note is showing instead. Show the STK Push firing to the test M-Pesa number, and the transaction flipping to paid_out once the sandbox callback lands.

## Flow 2, escrow hold and release

Submit a transfer with an escrow milestone description. Show it land as held in the Ledger. Open the Escrow status screen, show the milestone waiting, then mark it met. Show the same routing and payout sequence fire immediately after release, and the ledger entry marking the release.

## Closing note

State plainly that the escrow condition here is a manually toggled flag standing in for ILP's real cryptographic conditional lockups, and that this is a seven day prototype proving the concept on a small scale, not the production build described in the strategic plan.

## Backup plan

If the live Daraja sandbox or Rafiki playground is unavailable during the live demo, switch immediately to the recorded backup video rather than troubleshooting on stage.
