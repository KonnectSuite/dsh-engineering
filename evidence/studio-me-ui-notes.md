# FactoryTalk View ME Studio — measured UI notes (host DESKTOP-N9UEQO4, Studio 15.0, app "User Mgmt Demo")

All facts here were observed live via wincu computer-use (UIA tree + OCR), not from docs.

## Launch / window facts
- VStudio.exe pid 39408, main window hwnd 264058, class `Afx:005B0000:8:00010003:00000000:0B410739`, bounds 0,0 1920x1032.
- Editors open as **MDI children** of the Workspace pane (never top-level windows). Title format `<Editor> - /<AppName>//` (e.g. `Runtime Security - /User Mgmt Demo/`, `1 Main - /User Mgmt Demo// (Display)`).
- **Opening an editor from the explorer tree: real-pointer double_click at SCREEN coords works** (wincu `double_click x y method:sendinput`). UIA Invoke, posted WM_LBUTTONDBLCLK, and posted WM_RBUTTON all fail to open editors/context menus.
- Menu bar states: no display/editor open → File, View, Application, Tools, Window, Help. With the Runtime Security editor open → File, Edit, **Setup**, View, Application, Tools, Window, Help.

## Explorer tree (Application tab) — authoritative node list
User Mgmt Demo (DESKTOP-N9UEQO4) → User Mgmt Demo →
- System: Project Settings, Runtime Security, Diagnostics List Setup, Audit Trail Setup, CSV Export Setup, Global Connections, Startup
- HMI Tags: Tags
- Graphics: Displays (1 Main, 20 Extruder, 50 Powder Feeders Four, 60 Admin Functions, 70 Maintenance, 710 Load Trend, 710 Temperature Trend, 80 Information, 90 Setup, 99 Confirmation, 99 Load ActiveX, [DIAGNOSTICS]), Global Objects, Symbol Factory, Libraries, Images, Parameters, Local Messages
- Alarms: Alarm Setup
- Information: Information Setup, Information Messages
- Logic and Control: Macros
- Data Log: Data Log Models
- RecipePlus: RecipePlus Setup, RecipePlus Editor
- FactoryTalk Linx
- System (second, unexplored)

## Toolbox — 16 bands, complete (OCR + UIA ListItem names)
1. Common Objects: Text, Image, Panel, Arc, Ellipse, Freehand, Line, Polygon, Polyline, Rectangle, Rounded Rectangle, Wedge
2. Push Button: Momentary Button, Maintained Button, Latched Button, Multistate Button, Interlocked Button, Ramp Button
3. Numeric and String: Numeric Display, Numeric Input Enable, Numeric Input Cursor Point, String Display, String Input Enable
4. Display Navigation: Goto Display, Return To Display, Close Display, Display List Selector
5. Indicator: Multistate Indicator, Symbol Indicator, List Indicator
6. Gauge and Graph: Bar Graph, Gauge, Scale
7. Trending: Pause, Next Pen, Trend
8. RecipePlus: RecipePlus Button, RecipePlus Selector, RecipePlus Table
9. Key: Backspace Key, End Key, Enter Key, Home Key, Move Left Key, Move Right Key, Move Down Key, Move Up Key, Page Down Key, Page Up Key
10. User Management: Add User/Group, Delete User/Group, Modify Group Membership, Unlock User, Enable User, Disable User, Login, Logout, Password, Change User Properties
11. Advanced: Control List Selector, Piloted Control List Selector, Display Print, Language Switch Button, Local Message Display, Macro Button, Shutdown, Goto Configure Mode Button, Time and Date
12. Alarm: Acknowledge Alarm, Acknowledge All, Alarm Status Mode, Clear Alarm Banner, Clear Alarm History, Print Alarm History, Print Alarm Status, Reset Alarm Status, Silence, Sort Alarms, Alarm List, Alarm Banner, Alarm Status List
13. Diagnostics: Clear Diagnostics, Diagnostics Clear All, Diagnostics List
14. Audit: Clear Audit Trail, Audit Trail List, Audit Trail Detail
15. Information: Acknowledge Info, Message Display
16. Others: ActiveX Object, Symbol Factory, Import...

Toolbox toolbar elementId `uia:rt:42-461124` (ToolBar "Toolbox"); Vertical ScrollBar exposed — scroll(elementId, deltaY) realizes lazy bands. Lower bands only appear in UIA after scrolled into view.

## Runtime Security editor (ME Runtime 4.00 and later tab)
- Two tabs: "ME Runtime 4.00 and later" | "ME Runtime 3.20 and earlier".
- Help text: "Use this tab to specify the FactoryTalk Security accounts for Machine Edition Runtime (MER) versions 4.0 and later. Select a FactoryTalk Security account with the Add button and then assign A–P security codes. Click the browse buttons (...) to select optional Login and Logout macros for the account."
- Fields: Account ID (e.g. DEFAULT), Login Macro, Logout Macro; buttons Close, prev(?), Help.
- Grid columns: Account | Security Codes **A B C D E F G H I J K L M N O P** | **Login**.
- Rows in demo app: 1 DEFAULT, 2 [ADMINISTRATORS], 3 [ENGINEERS], 4 [OPERATORS]; codes are Y/N per column ([ADMINISTRATORS] shows YNNNN + YYYYYYYYYYY pattern).
- ⇒ ME user management = FactoryTalk Security accounts/groups mapped to 16 lettered security codes + Login code; HMI objects gate on a code; login/logout macros optional per account.

## Display edit mode facts (from earlier session)
- Display objects are UIA-addressable: MDI child pane "Group" exposes each object as child (role group/image, name=object name, automation_id=object GUID); Invoke selects it → Property Panel label "<ObjectName> (<Type Name>)".
- Property Panel: tabs Properties | Connections; radio All Properties / Shared Properties; the property **grid itself is custom-drawn "(Custom)" — NOT UIA-exposed; read via screenshot/OCR only**. Empty-state label "No ActiveX Controls Selected".
- ME default object names by type: GotoDisplayButtonN, LoginButton1, LogoutButton1, MaintainedPushButton1, StringDisplayN, ImageN, PanelN, PolygonN, LineN, GroupN.

## wincu cost/behavior lessons
- accessibility_tree summary depth 3 on main window ≈ 6K tokens; with an MDI editor open UIA traversal hits **timeBudget at ~5s** ("A single synchronous provider call can exceed treeTimeoutMs") → prefer `ocr` with a literal query (cheap, returns only matching lines) or full OCR (~126 lines ≈ 5K tokens).
- `find` falls back to full-window OCR when UIA misses — two parallel finds = two full OCR dumps (waste). Use `ocr query=` directly instead.
- list_windows is ~4K tokens; call sparingly. wait_for condition:window needs a target (processId works).

## Alarm Setup editor (MDI child "Alarm Setup - /User Mgmt Demo/")
- Tabs: **Triggers | Messages | Advanced**. Left: "Select trigger:" combo; right column buttons **Add... / Edit... / Remove**.
- Trigger settings panel: "Trigger type:", "Trigger label:", radio "Use ack all" / "value:", grid columns **Name | Tag or expression | Expr...** (expression).
- "Optional trigger connections:" rows: **Handshake, Ack, Remote Ack, Remote Ack Handshake, Message, Message Notification, Message Handshake** — exactly the Alarm Import/Export Wizard trigger columns (matches tagdb.ts HEADER semantics).
- Editor opens maximized-ish over workspace; MDI children coexist (Runtime Security tab remained).

## XML ground truth from User Mgmt Demo export (evidence/UserMgmtDemo-Export, view_id 8fe49205-b6ca-4088-9271-7e2269b1560f)
- **loginButton** attrs: audio, backColor, backStyle, borderStyle, borderUsesBackColor, borderWidth, highlightColor, borderColor, patternColor, patternStyle, horizontalMargin/verticalMargin, shape, touch, blink, gradient*, **domainNameVisible, domainNameDisable, hideUserNameEntry, useVariableDomainName, domainName, keyAssignment="F8"**; children `<caption>` + `<imageSettings>`.
- **logoutButton** attrs: same base + **showDisplayOnLogout="true", display="1 Main", parameterFile, parameterList, parameterType="parameterFile", keyAssignment="F9"**; children caption + imageSettings.
- **gotoButton** attrs: base + displayPosition, displayLeftPosition/displayTopPosition, UseVariableDisplay, UseVariableDisplayPosition, display, parameterFile/parameterList/parameterType, captionOnBorder; children `<caption>` + `<imageSettings>` + `<animations>`.
- **ME user-management idiom (the pattern to teach)**: role-gated visibility via `<animateVisibility expression="CurrentUserHasCode( A)" expressionTrueState="visible"/>` (codes A–P map to Runtime Security accounts); logged-in name via `<connection name="Value" expression="CurrentUserName(  )"/>`; login/logout button art gated by memory tag `AuthenticationVisible`; per-role badge images (Login_Default/Operator/Manager/Engineer/Admin).
- **displaySettings securityCode="*"** on displays AND global objects ("*" = any authenticated user; per-object securityCode gates input).
- **Global-object chrome pattern**: banner/nav objects live in Global Objects "Banner"; displays reuse them with `isReferenceObject="true" linkSize="true" linkConnections="true" linkAnimations="linkWithExpression" linkBaseObject="Banner.<ObjectName>"`.
- **Parameterized global objects ("Screen Objects")**: displays bind per-instance tags through `<connection name="Value" expression="{#1}"/>` / `{#2}` / `{#3}` — global object Parameters feed the instances. (Parameters node in explorer.)
- **numericInputEnable** full attrs measured: enterKeyControlDelay=400, enterKeyHandshakeTime=4, enterKeyHoldTime=250, handshakeReset="nonZeroValue", keyNavigation, decimalPoint="implicit", numericPopup="keypad", rampValue, useVariableMinMax, minValue/maxValue, takeFocusOnPress, captionOnBorder, **RequireElectronicSignature, AllowBlankComment, RequireReAuthentication, RequireCounterSignature, AuthorizedGroup, ESDomainNameVisible, ESDomainNameType="ESDomainNameConstant", ESDomainName, VariableDomainName, ESDomainNameDisable**.
- **numericDisplay** attrs: decimalPlaces, numberOfDigits, fillLeftWith="none", foreColor, alignment, fontFamily/fontSize/bold/italic/underline/strikethrough. Indicator objects take `<connection name="Indicator" expression="..."/>` as well as Value.
- **trendPauseButton**: linkedObject="TrendObject1", sendPressTo="linkedObject" (trending band controls link to a trend object by name).
- Expression syntax in XML: project-scope tag = `Maintenance\Pulldown1` (backslash), `<>` escaped as `&lt;&gt;`, function calls keep odd spacing (`CurrentUserHasCode( A)`, `CurrentUserName(  )`).
- **TOOL GAP 1 (fix in Phase 2)**: ftview_alarm_snapshot decodes alarm stream version 16 only; User Mgmt Demo stores alarms in **stream version 14** → decoder must accept v14 (Studio 15 writes v14 for ME apps).
- **TOOL BEHAVIOR 2 (document)**: tag snapshot copies TAG/<app>.MDF → **EBUSY while the app is open in Studio**. Correct warning text; knowledge page must say: close the app in Studio or use wizard export.

## Explorer item screen coords (px, current layout)
Project Settings (144,181) · Runtime Security (148,199) · Diagnostics List Setup (160,217) · Audit Trail Setup (147,235) · CSV Export Setup (146,253) · Global Connections (156,270) · Startup (122,289) · Tags (115,324) · Displays (126,361) · Alarm Setup (136,720) · Information Setup (152,757) · Macros (124,811) · Data Log Models (148,847) · RecipePlus Setup (149,883)
