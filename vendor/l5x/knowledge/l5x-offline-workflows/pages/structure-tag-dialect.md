Studio writes a structure tag's initial values in two parallel representations, and they must agree. Getting this wrong produces the "Radix not supported" and "Failed to set the 'Data' property (Data type mismatch)" class of import refusals; a real session met it twice: a hand-edited preset wrote a float into a DINT slot, and a scalar L5K value went onto a timer.

What Studio writes (ground truth: ERT_Delay and Ms_Clock in the Studio-exported Slitter L5X):

  <Data Format="L5K"><![CDATA[[-1608500836,4000,0]]]></Data>
  <Data Format="Decorated">
    <Structure DataType="TIMER">
      <DataValueMember Name="PRE" DataType="DINT" Radix="Decimal" Value="4000"/>
      <DataValueMember Name="ACC" DataType="DINT" Radix="Decimal" Value="0"/>
      <DataValueMember Name="EN" DataType="BOOL" Value="1"/>
    </Structure>
  </Data>

- The L5K form is positional: TIMER and COUNTER are [status, PRE, ACC]. The status word is an opaque live value — never synthesize one.
- The Decorated form is member-addressable: PRE/ACC are DINT with Radix="Decimal"; EN/TT/DN (TIMER) or CU/CD/DN/OV/UN (COUNTER) are BOOL with no Radix. Integers are written integer-first; a float in a DINT slot is exactly what Studio refuses with "Radix not supported".

What the draft tools do:

- l5x_draft_tag creates a TIMER or COUNTER tag with a preset: value stages PRE, and the emitter writes the Decorated structure alone. A TIMER tag with no Data at all imports but then fails verify ("Invalid kind of operand"), so every timer/counter tag this tool writes carries the full structure.
- Changing an existing tag's preset: no draft tool yet (l5x_draft_tag_update is recorded for a later release). The proven routes until then:
  1. Tune at runtime with a rung — the pattern a real safety session proved in the field: MOVE(source, Timer.PRE) then TON(Timer, Timer.PRE, 0). The preset stays adjustable online and no tag XML is hand-edited. The house style writes MOVE( (the v36 catalog name is MOV).
  2. Studio's own tag properties dialog, then re-export.
Never hand-edit the L5K array or the Decorated members in a text editor: the positional form and the status word are Studio's encoding.

PID and CONTROL members (from the real Unwind_Tension_PID and R6 structures):

- PID: CTL is DINT. Status bits EN CT CL PVT DOE SWM CA MO PE NDF NOBC NOZC INI SPOR OLL OLH EWD DVNA DVPA PVLA PVHA are BOOL. Tunables SP KP KI KD BIAS MAXS MINS DB SO MAXO MINO UPD PV ERR OUT PVH PVL DVP DVN PVDB DVDB MAXI MINI TIE MAXCV MINCV MINTIE MAXTIE are REAL. DATA is an ArrayMember (REAL[17]), not a scalar, so live reads refuse it by name.
- CONTROL: LEN/POS are DINT; EN EU DN EM ER UL IN FD are BOOL.
- Their L5K forms are flat positional arrays in structure order (PID: status, then every member, then the nested DATA array, in scientific notation with Studio's own tab and newline layout) — one more reason not to hand-edit them.
- Live reads resolve these members by name: l5x_read_live_tags and l5x_poll_live_tags accept Loop.SP, Ctrl.ER and Timer.PRE.
