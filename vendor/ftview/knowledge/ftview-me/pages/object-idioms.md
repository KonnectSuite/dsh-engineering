# Display-object idioms from a real export

<!-- section: Authoring; identifiers: loginButton, logoutButton, gotoButton, numericInputEnable, linkBaseObject, {#N}, trendPauseButton -->

Attribute sets measured on objects in a working ME application — the vocabulary `ftview_draft_object_add`
accepts and the `Gfx-ME*.xsd` validates against.

- **loginButton** — base button face attributes plus `domainNameVisible`, `domainNameDisable`,
  `hideUserNameEntry`, `useVariableDomainName`, `domainName`, `keyAssignment` (for example `F8`).
  Children: `<caption>` and `<imageSettings>`.
- **logoutButton** — base plus `showDisplayOnLogout`, `display` (the screen shown after logout),
  `parameterFile` / `parameterList` / `parameterType="parameterFile"`, `keyAssignment` (`F9`).
- **gotoButton** — base plus `display`, `displayPosition`, `displayLeftPosition` /
  `displayTopPosition`, `UseVariableDisplay`, `UseVariableDisplayPosition`, the parameter trio, and
  `captionOnBorder`. Children: `<caption>`, `<imageSettings>`, `<animations>`.
- **numericInputEnable** — entry timing (`enterKeyControlDelay`, `enterKeyHandshakeTime`,
  `enterKeyHoldTime`, `handshakeReset`), `keyNavigation`, `decimalPoint="implicit"`,
  `numericPopup="keypad"`, `rampValue`, `useVariableMinMax`, `minValue` / `maxValue`,
  `takeFocusOnPress`, `captionOnBorder`, and the electronic-signature group: `RequireElectronicSignature`,
  `AllowBlankComment`, `RequireReAuthentication`, `RequireCounterSignature`, `AuthorizedGroup`,
  `ESDomainNameVisible`, `ESDomainNameType="ESDomainNameConstant"`, `ESDomainName`, `VariableDomainName`,
  `ESDomainNameDisable`.
- **numericDisplay** — `decimalPlaces`, `numberOfDigits`, `fillLeftWith`, `alignment`, font attributes.
  Indicator-family objects also take a `<connection name="Indicator" .../>` in addition to `Value`.
- **trendPauseButton** — `linkedObject="TrendObject1"` with `sendPressTo="linkedObject"`: the trending
  band controls drive a named trend object.

Two reuse idioms worth copying rather than reinventing:

- **Global-object chrome.** Shared banner and navigation objects live in Global Objects; displays reuse
  them with `isReferenceObject="true"` plus `linkSize`, `linkConnections`,
  `linkAnimations="linkWithExpression"` and `linkBaseObject="Banner.<ObjectName>"`.
- **Parameterized globals ("Screen Objects").** A display binds each instance through
  `<connection name="Value" expression="{#1}"/>` (and `{#2}`, `{#3}`); the global object's Parameters
  feed those instances.

Expression syntax in the XML: a project-scope tag path uses a backslash (`Maintenance\Pulldown1`),
`<>` is written `&lt;&gt;`, and function calls keep their odd internal spacing (`CurrentUserHasCode( A)`,
`CurrentUserName(  )`).
