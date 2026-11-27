# The Studio ME editor, measured

<!-- section: Authoring; identifiers: MDI child, Toolbox, Alarm Setup, Property Panel, Triggers, Messages -->

These facts were observed live in FactoryTalk View ME Studio 15.0 driving a real application, and they
explain what the text export cannot show.

- Editors open as **MDI children of the Workspace pane**, never as top-level windows. Their titles look
  like `Runtime Security - /<AppName>/` or `<n> Main - /<AppName>/ (Display)`. A window list will not
  find them as separate windows.
- The display Toolbox has **16 bands** (Common Objects, Push Button, Numeric and String, Display
  Navigation, Indicator, Gauge and Graph, Trending, RecipePlus, Key, User Management, Advanced, Alarm,
  Diagnostics, Audit, Information, Others). Lower bands are lazy: they only materialize in the UI tree
  after the toolbox is scrolled into view.
- The Property Panel's grid is **custom-drawn and not exposed to accessibility APIs** — it can only be
  read from a screenshot. Object names in the Workspace tree are addressable, but property values are
  not.
- The Alarm Setup editor has tabs **Triggers | Messages | Advanced**, and the trigger panel exposes the
  same optional connections the Alarm Import/Export Wizard writes as columns: Handshake, Ack, Remote
  Ack, Remote Ack Handshake, Message, Message Notification, Message Handshake.

Practical consequence for automation: opening an editor from the explorer tree needs a real pointer
double-click at screen coordinates; programmatic invoke and posted mouse messages do not open editors
or context menus. Anything the property grid hides must be confirmed against the exported XML instead.
