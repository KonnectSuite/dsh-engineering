# Runtime security and the user model

<!-- section: Authoring; identifiers: Runtime Security, securityCode, CurrentUserHasCode, CurrentUserName, A-P codes -->

FactoryTalk View ME user management is not a separate HMI database. It maps **FactoryTalk Security
accounts and groups** onto **sixteen lettered security codes (A through P)** plus a Login code, and
HMI objects gate on those codes. Measured live in the Runtime Security editor (ME Runtime 4.00 and
later tab): the grid columns are `Account | A B C D E F G H I J K L M N O P | Login`, and each row is
an account or group (for example `DEFAULT`, `[ADMINISTRATORS]`, `[ENGINEERS]`, `[OPERATORS]`) with a
Y/N per code. Each account may also carry an optional Login Macro and Logout Macro.

How that reaches the display XML:

- A control gates visibility on a code with an animation expression
  `<animateVisibility expression="CurrentUserHasCode( A)" expressionTrueState="visible"/>`. The odd
  spacing inside the parentheses is how Studio writes the function call, not a typo.
- The logged-in name is read through `<connection name="Value" expression="CurrentUserName(  )"/>`.
- A display or global object carries `securityCode="*"` in its `displaySettings`, meaning *any
  authenticated user*; a specific per-object `securityCode` gates input to that code.
- Login/logout button art is commonly gated by a memory tag (for example `AuthenticationVisible`) and
  role badges are images (`Login_Default`, `Login_Operator`, `Login_Manager`, `Login_Engineer`,
  `Login_Admin`).

To author a role-gated screen: stage the login/logout buttons, set each gated object's visibility
animation to `CurrentUserHasCode( X)` for the code that account holds in Runtime Security, and keep
`securityCode="*"` on the display so any signed-in user can navigate. The code-to-account mapping lives
in Runtime Security, not in the display XML — changing who can press a button is a security-editor
change, not a display edit.
