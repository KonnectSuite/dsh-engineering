A timer is a structure tag, not a single value. The instruction operates on the structure and the logic reads its members.

Delay on — three operands, always. Studio's NeutralText carries the accumulator: a build proved TON(Timer1,1000,0) builds and TON(Timer1,1000) fails with RxCMP_E_AUDIT_INVALIDNOOFOPS.

    XIC(RunTimer) TON(Timer1,1000,0) OTE(Delayed);

The rung must stay true for the preset (1000 ms here) before the timer's done bit is set.

Delay off:

    XIO(Stop) TOF(Timer2,500,0) OTE(OffDelay);

The timer starts when the condition goes false.

Retentive on: RTO keeps accumulating across false scans; it needs an explicit RES to clear.

Tunable preset — the house pattern when the preset must stay adjustable online: MOVE the source into the timer's own .PRE, then run the timer against .PRE. The rung executes left to right, so the value is loaded before the timer reads it:

    XIC(RunTimer) MOVE(Blink_Time,Timer1.PRE) TON(Timer1,Timer1.PRE,0) OTE(Delayed);

Studio's copy format shows an unconnected operand as `?`, but the draft tools refuse that marker and name the replacement: write the value Studio's own exports carry, `0` for the accumulator. From revision 36 the move instruction is spelled MOVE; the catalogue's MOV is the pre-v36 name. Write the spelling the project already uses — a real v37 project carried 284 MOVE rungs and zero MOV.

The timer tag itself carries the fragility. Studio writes a TIMER tag as a Decorated structure (PRE, ACC, EN, TT, DN) paired with an L5K array holding a live status word. A hand-authored `<Data>` block is the part to respect: for a safety-scope TIMER, Studio refused a hand-written structure outright (it owns that encoding), and a TIMER tag with no Data at all imports but then fails verify with "Invalid kind of operand" on the instruction. The draft tools create a full default structure for every TIMER and COUNTER tag; create safety TIMER instances in Studio, and keep hand-authored timer XML to what Studio itself exports.

The mistakes worth checking in a review:

- the timer tag is reset every scan, so it never times out;
- a TON is used where a one-shot pulse was intended, and downstream logic sees a held done bit;
- the preset is a literal with no unit in the comment: an offline reviewer cannot tell ms from 0.01 s without the instruction's time base;
- two instructions write the same timer structure (l5x_run_checks reports multiple writers).

Read l5x_list_instructions for the exact operand order, and put the time base in the rung comment.
