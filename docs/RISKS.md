# Risks and Mitigations

**Rafiki's local environment takes longer than a day to stand up.** Docker, TigerBeetle, and the git submodules involved can be finicky. Mitigation: cap the setup effort at one day, then switch to the hand rolled ILP simulator described in `ARCHITECTURE.md` without renegotiating the rest of the schedule.

**Daraja Sandbox instability on demo day.** Safaricom's sandbox environment can be slow or briefly unavailable. Mitigation: keep a recorded backup demo video ready so the walkthrough does not depend on a live network call.

**Scope creep toward the full enterprise architecture.** It is easy to start pulling in KYC pipelines, production security, or native mobile work mid sprint. Mitigation: anything not listed in the scope table in `ARCHITECTURE.md` gets logged as post prototype and is not built now.

**Escrow logic misread as a real cryptographic implementation.** The manually toggled milestone flag is a stand in, not a real conditional lockup. Mitigation: label it clearly in the demo script as a simulated stand-in for ILP's conditional lockups.
