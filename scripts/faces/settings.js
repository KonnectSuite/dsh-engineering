/**
 * The engineering bundle's row settings pages.
 *
 * The product rows keep their expensive surfaces in config: L5X editing,
 * Studio 5000 SDK access, live EtherNet/IP and the two writes; MotionWorks IEC
 * edits; the FactoryTalk View edits and Studio handoff. Their schemas already
 * carry the defaults. This face gives the Plugins page a `plugins.row.config`
 * entry per row, so the row grows the Configure control and the switches become
 * visible where they belong.
 *
 * Written by hand instead of compiled from a package: it needs no JSX build,
 * and the bundle's one client registration is assembled by
 * `scripts/build-client.mjs` from every face's committed factory body.
 */
window.__ModuleLoader__.load({
  id: 'dsh-engineering-settings',
  factory: (require) => {
    const React = require('react')
    const { Button, Checkbox } = require('@deepseek-ai/dsh-client-ui-primitives')

    const intro = {
      margin: 0,
      color: 'var(--dsw-alias-text-secondary, #6b7280)',
      fontSize: '13px',
      lineHeight: '1.6',
    }
    const hint = {
      color: 'var(--dsw-alias-text-secondary, #6b7280)',
      fontSize: '12px',
      lineHeight: '1.5',
    }

    /** The server route the Optix row's toolchain panel reads and posts to. */
    const TOOLCHAIN_ROUTE = '/engineering/optix/toolchain'
    const TOOLCHAIN_NS = 'engineering.toolchain'
    /** Every string this panel shows, English and Chinese together. */
    const TOOLCHAIN_COPY = {
      en: {
        heading: 'Toolchain',
        intro: 'What this machine needs for Optix work. The bundle installs nothing when you install it, so this lists the four dependencies and installs the ones it can: with winget where the machine has it, otherwise with a downloader this bundle ships. Studio is a licensed product and is never installed from here.',
        loading: 'Reading this machine…',
        unavailable: 'The status route is not available in this host; call optix_toolchain instead.',
        recheck: 'Recheck',
        install: 'Install',
        uninstall: 'Uninstall',
        start: 'Start',
        stop: 'Stop',
        busy: 'Working…',
        ready: 'Ready',
        missing: 'Missing',
        stopped: 'Stopped',
        not_installed: 'Not installed',
        required: 'required',
      },
      zh: {
        heading: '工具链',
        intro: '运行 Optix 工作所需的依赖。插件安装本身不安装任何东西，因此这里列出四项依赖，能装的就地从这里装：本机有 winget 时用它，否则用插件自带的下载器。Studio 属于商业授权产品，不会从这里安装。',
        loading: '正在读取本机环境…',
        unavailable: '该宿主没有状态路由；请改用 optix_toolchain。',
        recheck: '重新检查',
        install: '安装',
        uninstall: '移除',
        start: '启动',
        stop: '停止',
        busy: '处理中…',
        ready: '就绪',
        missing: '缺少',
        stopped: '未运行',
        not_installed: '未安装',
        required: '必需',
      },
    }
    /** Bound by apply(); the factory scope keeps it reachable from the components. */
    let t = key => TOOLCHAIN_COPY.en[key] ?? key

    /** The server route the dependency board reads and posts to. */
    const DEPENDENCIES_ROUTE = '/engineering/dependencies'
    const BOARD_NS = 'engineering.dependencies'
    /** Every string the dependency board shows, English and Chinese together. */
    const BOARD_COPY = {
      en: {
        heading: 'Engineering dependencies',
        intro: 'What this machine needs for the bundle’s tools to work, grouped by product, with the tools each one unblocks. The bundle installs the pieces it can — the .NET SDK, Tesseract and the companion service — with winget where the machine has it, otherwise with a downloader this bundle ships. Licensed products are never installed from here; their rows name the vendor path.',
        loading: 'Reading this machine…',
        unavailable: 'The status route is not available in this host; call engineering_dependencies instead.',
        recheck: 'Recheck',
        install: 'Install',
        uninstall: 'Remove',
        busy: 'Working…',
        ready: 'Ready',
        bundle_native: 'Bundle-native',
        missing: 'Missing',
        not_installed: 'Not installed',
        stopped: 'Stopped',
        manual: 'Vendor install',
        required: 'required',
        capabilities: 'Works here with nothing installed',
        capabilitiesNote: 'These surfaces need no dependency: the bundle carries the capability itself.',
      },
      zh: {
        heading: '工程依赖',
        intro: '本机运行插件工具所需的依赖，按产品分组，并说明每一项解锁哪些工具。插件能装的就直接装——.NET SDK、Tesseract 和伴随服务——本机有 winget 时用它，否则用插件自带的下载器。商业授权产品不会从这里安装；对应的行会给出厂商安装路径。',
        loading: '正在读取本机环境…',
        unavailable: '该宿主没有状态路由；请改用 engineering_dependencies。',
        recheck: '重新检查',
        install: '安装',
        uninstall: '移除',
        busy: '处理中…',
        ready: '就绪',
        bundle_native: '插件自带',
        missing: '缺少',
        not_installed: '未安装',
        stopped: '未运行',
        manual: '需厂商安装',
        required: '必需',
        capabilities: '无需安装即可使用',
        capabilitiesNote: '这些能力由插件自身携带，不依赖任何外部组件。',
      },
    }
    /** Bound by apply(); the board's own dictionary, same pattern as the Toolchain's. */
    let tBoard = key => BOARD_COPY.en[key] ?? key

    /** The chip a state renders with: colour plus its own word, never colour alone. */
    function stateChip(state) {
      const tone = state === 'ready' ? '#0f766e' : state === 'missing' ? '#b91c1c' : '#4b5563'
      return {
        display: 'inline-block',
        padding: '1px 8px',
        borderRadius: '999px',
        border: `1px solid ${tone}`,
        color: tone,
        fontSize: '12px',
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }
    }

    /** The chip the board's richer states render with: colour plus its own word. */
    function boardStateChip(state) {
      const tone = state === 'ready' || state === 'bundle_native' ? '#0f766e'
        : state === 'missing' || state === 'not_installed' ? '#b91c1c'
          : state === 'stopped' ? '#b45309' : '#4b5563'
      return {
        display: 'inline-block',
        padding: '1px 8px',
        borderRadius: '999px',
        border: `1px solid ${tone}`,
        color: tone,
        fontSize: '12px',
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }
    }

    /** One dependency: what it is, its state, and the one action it allows. */
    function ToolchainRow(props) {
      const { need, busy, onRun } = props
      const action = need.action === 'install' ? t('install') : need.action === 'start' ? t('start') : need.action === 'stop' ? t('stop') : ''
      return React.createElement('div', {
        style: {
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gap: '10px',
          alignItems: 'start',
          padding: '10px 0',
          borderTop: '1px solid var(--dsw-alias-border, #d4d4d8)',
        },
      },
      React.createElement('div', { style: { display: 'grid', gap: '3px' } },
        React.createElement('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' } },
          React.createElement('span', { style: { fontSize: '13px', fontWeight: 600 } }, need.title),
          React.createElement('span', { style: stateChip(need.state) }, t(need.state === 'not_installed' ? 'not_installed' : need.state)),
          need.required ? React.createElement('span', { style: hint }, t('required')) : null,
          need.version === '' ? null : React.createElement('span', { style: hint }, need.version)),
        React.createElement('span', { style: hint }, need.enables),
        need.detail === '' ? null : React.createElement('span', { style: hint }, need.detail),
        need.caveat === '' ? null : React.createElement('span', { style: hint }, need.caveat)),
      action === ''
        ? need.uninstallable === true
          ? React.createElement(Button, {
            variant: 'ghost',
            disabled: busy !== '',
            onClick: () => { onRun('uninstall', need.id) },
          }, busy === need.id ? t('busy') : t('uninstall'))
          : null
        : React.createElement('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' } },
          React.createElement(Button, {
            variant: need.action === 'install' ? 'primary' : 'ghost',
            disabled: busy !== '',
            onClick: () => { onRun(need.action, need.id) },
          }, busy === need.id ? t('busy') : action),
          need.uninstallable === true
            ? React.createElement(Button, {
              variant: 'ghost',
              disabled: busy !== '',
              onClick: () => { onRun('uninstall', need.id) },
            }, t('uninstall'))
            : null))
    }

    /** One dependency row on the board: what it is, its state, and its one action. */
    function DependenciesRow(props) {
      const { need, busy, onRun } = props
      const action = need.action === 'install' ? tBoard('install') : ''
      const showGuidance = action === '' && typeof need.guidance === 'string' && need.guidance !== ''
        && need.state !== 'ready' && need.state !== 'bundle_native'
      return React.createElement('div', {
        style: {
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gap: '10px',
          alignItems: 'start',
          padding: '10px 0',
          borderTop: '1px solid var(--dsw-alias-border, #d4d4d8)',
        },
      },
      React.createElement('div', { style: { display: 'grid', gap: '3px' } },
        React.createElement('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' } },
          React.createElement('span', { style: { fontSize: '13px', fontWeight: 600 } }, need.title),
          React.createElement('span', { style: boardStateChip(need.state) }, tBoard(need.state)),
          need.required ? React.createElement('span', { style: hint }, tBoard('required')) : null,
          need.version === '' ? null : React.createElement('span', { style: hint }, need.version)),
        React.createElement('span', { style: hint }, need.enables),
        need.detail === '' ? null : React.createElement('span', { style: hint }, need.detail),
        showGuidance ? React.createElement('span', { style: hint }, need.guidance) : null),
      action === ''
        ? need.uninstallable === true
          ? React.createElement(Button, {
            variant: 'ghost',
            disabled: busy !== '',
            onClick: () => { onRun('uninstall', need.id) },
          }, busy === need.id ? tBoard('busy') : tBoard('uninstall'))
          : null
        : React.createElement('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' } },
          React.createElement(Button, {
            variant: 'primary',
            disabled: busy !== '',
            onClick: () => { onRun(need.action, need.id) },
          }, busy === need.id ? tBoard('busy') : action),
          need.uninstallable === true
            ? React.createElement(Button, {
              variant: 'ghost',
              disabled: busy !== '',
              onClick: () => { onRun('uninstall', need.id) },
            }, tBoard('uninstall'))
            : null))
    }

    /**
     * The Optix row's dependency panel.
     *
     * It reads one route the plugin serves (`/engineering/optix/toolchain`): a GET
     * returns the report and a single-use token, a POST needs that token. A host
     * without a web server answers 404 and the panel says so instead of failing.
     * @returns the panel.
     */
    function Toolchain() {
      const [report, setReport] = React.useState(null)
      const [token, setToken] = React.useState('')
      const [busy, setBusy] = React.useState('')
      const [notice, setNotice] = React.useState('')
      const [missing, setMissing] = React.useState(false)

      const load = async () => {
        try {
          const response = await fetch(TOOLCHAIN_ROUTE, { cache: 'no-store', headers: { accept: 'application/json' } })
          if (!response.ok) {
            setMissing(true)
            return
          }
          const body = await response.json()
          setMissing(false)
          setToken(typeof body.token === 'string' ? body.token : '')
          setReport(body.report ?? null)
        } catch {
          setMissing(true)
        }
      }

      React.useEffect(() => { load() }, [])

      const run = async (action, need) => {
        if (busy !== '') return
        setBusy(need)
        setNotice('')
        try {
          const response = await fetch(TOOLCHAIN_ROUTE, {
            method: 'POST',
            cache: 'no-store',
            headers: { 'content-type': 'application/json', 'x-engineering-token': token, accept: 'application/json' },
            body: JSON.stringify({ action, need }),
          })
          const body = await response.json().catch(() => ({}))
          const output = typeof body.output_tail === 'string' ? body.output_tail : ''
          if (!response.ok || body.ok !== true) {
            const reason = typeof body.error === 'string' && body.error !== ''
              ? body.error
              : typeof body.caveat === 'string' && body.caveat !== ''
                ? body.caveat
                : `${need}: the action did not land.`
            setNotice(output === '' ? reason : `${reason}\n${output}`)
          } else if (output !== '') {
            setNotice(output)
          }
          if (body.report !== undefined) setReport(body.report)
        } catch (error) {
          setNotice(error instanceof Error ? error.message : String(error))
        }
        await load()
        setBusy('')
      }

      if (missing) return React.createElement('div', { style: { display: 'grid', gap: '8px' } },
        React.createElement('span', { style: { fontSize: '13px', fontWeight: 600 } }, t('heading')),
        React.createElement('span', { style: hint }, t('unavailable')))
      if (report === null) return React.createElement('div', { style: { display: 'grid', gap: '8px' } },
        React.createElement('span', { style: { fontSize: '13px', fontWeight: 600 } }, t('heading')),
        React.createElement('span', { style: hint }, t('loading')))

      const needs = Array.isArray(report.needs) ? report.needs : []
      return React.createElement('div', { style: { display: 'grid', gap: '8px' } },
        React.createElement('div', { style: { display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' } },
          React.createElement('span', { style: { fontSize: '13px', fontWeight: 600 } }, t('heading')),
          React.createElement(Button, { variant: 'ghost', disabled: busy !== '', onClick: () => { load() } }, t('recheck'))),
        React.createElement('span', { style: hint }, t('intro')),
        report.next === '' ? null : React.createElement('span', { style: hint }, report.next),
        notice === '' ? null : React.createElement('span', {
          style: { ...hint, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-word' },
        }, notice),
        needs.map(need => React.createElement(ToolchainRow, { key: need.id, need, busy, onRun: run })))
    }

    /**
     * The resources row's dependency board.
     *
     * It reads the same route shape the Optix panel uses (`/engineering/dependencies`):
     * a GET returns the grouped report and a single-use token, a POST needs that
     * token. The report groups the manifest by product, carries the bundle-native
     * capabilities, and never disagrees with the `engineering_dependencies` tool,
     * because both read the one engine in the resources package.
     * @returns the panel.
     */
    function Dependencies() {
      const [report, setReport] = React.useState(null)
      const [token, setToken] = React.useState('')
      const [busy, setBusy] = React.useState('')
      const [notice, setNotice] = React.useState('')
      const [missing, setMissing] = React.useState(false)

      const load = async () => {
        try {
          const response = await fetch(DEPENDENCIES_ROUTE, { cache: 'no-store', headers: { accept: 'application/json' } })
          if (!response.ok) {
            setMissing(true)
            return
          }
          const body = await response.json()
          setMissing(false)
          setToken(typeof body.token === 'string' ? body.token : '')
          setReport(body.report ?? null)
        } catch {
          setMissing(true)
        }
      }

      React.useEffect(() => { load() }, [])

      const run = async (action, need) => {
        if (busy !== '') return
        setBusy(need)
        setNotice('')
        try {
          const response = await fetch(DEPENDENCIES_ROUTE, {
            method: 'POST',
            cache: 'no-store',
            headers: { 'content-type': 'application/json', 'x-engineering-token': token, accept: 'application/json' },
            body: JSON.stringify({ action, need }),
          })
          const body = await response.json().catch(() => ({}))
          const output = typeof body.output_tail === 'string' ? body.output_tail : ''
          if (!response.ok || body.ok !== true) {
            const reason = typeof body.error === 'string' && body.error !== ''
              ? body.error
              : typeof body.caveat === 'string' && body.caveat !== ''
                ? body.caveat
                : `${need}: the action did not land.`
            setNotice(output === '' ? reason : `${reason}\n${output}`)
          } else if (output !== '') {
            setNotice(output)
          }
        } catch (error) {
          setNotice(error instanceof Error ? error.message : String(error))
        }
        await load()
        setBusy('')
      }

      const groupTitle = {
        fontSize: '12px',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.04em',
        color: 'var(--dsw-alias-text-secondary, #6b7280)',
      }

      if (missing) return React.createElement('div', { style: { display: 'grid', gap: '8px' } },
        React.createElement('span', { style: { fontSize: '13px', fontWeight: 600 } }, tBoard('heading')),
        React.createElement('span', { style: hint }, tBoard('unavailable')))
      if (report === null) return React.createElement('div', { style: { display: 'grid', gap: '8px' } },
        React.createElement('span', { style: { fontSize: '13px', fontWeight: 600 } }, tBoard('heading')),
        React.createElement('span', { style: hint }, tBoard('loading')))

      const groups = Array.isArray(report.groups) ? report.groups : []
      const capabilities = Array.isArray(report.capabilities) ? report.capabilities : []
      return React.createElement('div', { style: { display: 'grid', gap: '8px' } },
        React.createElement('div', { style: { display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' } },
          React.createElement('span', { style: { fontSize: '13px', fontWeight: 600 } }, tBoard('heading')),
          React.createElement(Button, { variant: 'ghost', disabled: busy !== '', onClick: () => { load() } }, tBoard('recheck'))),
        React.createElement('span', { style: hint }, tBoard('intro')),
        typeof report.next === 'string' && report.next !== '' ? React.createElement('span', { style: hint }, report.next) : null,
        notice === '' ? null : React.createElement('span', {
          style: { ...hint, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-word' },
        }, notice),
        groups.map(group => React.createElement('div', { key: group.product, style: { display: 'grid', gap: '2px' } },
          React.createElement('span', { style: groupTitle }, group.title),
          group.needs.map(need => React.createElement(DependenciesRow, { key: need.id, need, busy, onRun: run })))),
        capabilities.length === 0 ? null : React.createElement('div', {
          style: { display: 'grid', gap: '2px', borderTop: '1px solid var(--dsw-alias-border, #d4d4d8)', paddingTop: '10px' },
        },
        React.createElement('span', { style: groupTitle }, tBoard('capabilities')),
        React.createElement('span', { style: hint }, tBoard('capabilitiesNote')),
        capabilities.map(capability => React.createElement('div', { key: capability.title, style: { display: 'grid', gap: '2px', padding: '6px 0' } },
          React.createElement('span', { style: { fontSize: '13px', fontWeight: 600 } }, capability.title),
          React.createElement('span', { style: hint }, capability.enables),
          React.createElement('span', { style: hint }, capability.note)))))
    }

    /**
     * Render one row's boolean switches, staged until Save.
     *
     * The Plugins page snapshots the form once when it opens the row page and
     * does not subscribe to it, so a form that is still loading at that moment
     * would stay "Loading configuration…" forever. Read the live controller
     * from the client `configForms` service instead: its `get` starts the one
     * describe fetch, and subscribing makes the switches appear when it settles.
     *
     * @param props - the slot owner's `view`, plus this entry's `spec` and the
     *   client `configForms` service.
     * @returns the row's configuration page, its summary, or a status line.
     */
    function RowConfig(props) {
      const { form, spec, view } = props
      const [draft, setDraft] = React.useState(null)
      const [saving, setSaving] = React.useState(false)
      const [notice, setNotice] = React.useState('')

      // Resolve the service lazily: it is provided by the Settings page's own
      // client half, which may load after this bundle's face.
      const configForms = typeof props.configForms === 'function' ? props.configForms() : props.configForms
      const live = configForms === undefined ? undefined : configForms.get(spec.id)
      const subscribe = React.useCallback(
        listener => (live === undefined ? () => {} : live.subscribe(listener)),
        [live],
      )
      const snapshot = React.useCallback(
        () => (live === undefined ? form?.state : live.getSnapshot()),
        [live, form],
      )
      const state = React.useSyncExternalStore(subscribe, snapshot)
      const value = state === undefined ? undefined : state.value

      if (view === 'summary') return React.createElement('span', null, spec.summary)
      if (state === undefined) {
        return React.createElement('p', { style: intro }, 'This row does not expose its configuration to the Plugins page.')
      }
      if (value === undefined) {
        return React.createElement('p', { style: intro },
          state.status === 'unavailable'
            ? 'This row has no configuration to change.'
            : 'Loading configuration…')
      }

      const current = draft === null ? value : draft
      const isText = field => field.type === 'text'
      const isList = field => field.type === 'list'
      const listText = input => (Array.isArray(input) ? input.join(', ') : String(input ?? ''))
      const splitList = input => String(input ?? '').split(',').map(item => item.trim()).filter(Boolean)
      const same = (field, left, right) => (isText(field) || isList(field)
        ? listText(left) === listText(right)
        : Boolean(left) === Boolean(right))
      const dirty = spec.fields.some(field => !same(field, current[field.key], value[field.key]))
      const writable = state.writable === true
      const setField = (key, next) => {
        setDraft({ ...current, [key]: next })
        setNotice('')
      }
      const save = async () => {
        if (saving || !dirty) return
        setSaving(true)
        setNotice('')
        try {
          const ops = spec.fields.map(field => ({
            op: 'set',
            path: [field.key],
            value: isText(field) ? String(current[field.key] ?? '') : isList(field) ? (Array.isArray(current[field.key]) ? current[field.key] : splitList(current[field.key])) : Boolean(current[field.key]),
          }))
          const owner = live === undefined ? form : live
          const accepted = await owner.mutate(ops, state.revision)
          if (accepted) {
            setDraft(null)
            setNotice('Saved.')
          } else {
            setNotice('The Host refused the change.')
          }
        } catch (error) {
          setNotice(error instanceof Error ? error.message : String(error))
        }
        setSaving(false)
      }

      return React.createElement('div', { style: { display: 'grid', gap: '18px' } },
        React.createElement('p', { style: intro }, spec.intro),
        React.createElement('div', { style: { display: 'grid', gap: '14px' } },
          spec.fields.map(field => React.createElement('div', {
            key: field.key,
            style: { display: 'grid', gap: '3px' },
          },
          isText(field) || isList(field)
            ? React.createElement('label', { style: { display: 'grid', gap: '5px' } },
              React.createElement('span', { style: { fontSize: '13px', fontWeight: 600 } }, field.label),
              React.createElement('input', {
                type: 'text',
                value: listText(current[field.key]),
                disabled: !writable || saving,
                onChange: event => { setField(field.key, event.target.value) },
                placeholder: field.placeholder ?? '',
                style: {
                  padding: '7px 10px',
                  borderRadius: '8px',
                  border: '1px solid var(--dsw-alias-border, #d4d4d8)',
                  background: 'transparent',
                  color: 'inherit',
                  fontSize: '13px',
                  fontFamily: 'inherit',
                },
              }))
            : React.createElement(Checkbox, {
              checked: Boolean(current[field.key]),
              onChange: next => { setField(field.key, next) },
              label: field.label,
              disabled: !writable || saving,
            }),
          React.createElement('span', { style: { ...hint, marginLeft: isText(field) || isList(field) ? '0' : '26px' } }, field.description)))),
        React.createElement('div', { style: { display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' } },
          React.createElement(Button, {
            variant: 'primary',
            disabled: !writable || saving || !dirty,
            onClick: save,
          }, saving ? 'Saving…' : 'Save changes'),
          dirty
            ? React.createElement(Button, {
              variant: 'ghost',
              disabled: saving,
              onClick: () => { setDraft(null); setNotice('') },
            }, 'Discard')
            : null,
          notice === '' ? null : React.createElement('span', { style: hint }, notice),
          writable ? null : React.createElement('span', { style: hint }, 'This profile does not accept configuration writes.')),
        spec.id === 'optix'
          ? React.createElement('div', { style: { display: 'grid', gap: '10px', borderTop: '1px solid var(--dsw-alias-border, #d4d4d8)', paddingTop: '16px' } },
            React.createElement(Toolchain, null))
          : spec.id === 'engineering-resources'
            ? React.createElement('div', { style: { display: 'grid', gap: '10px', borderTop: '1px solid var(--dsw-alias-border, #d4d4d8)', paddingTop: '16px' } },
              React.createElement(Dependencies, null))
            : null)
    }

    const L5X = {
      id: 'l5x',
      summary: 'L5X editing, Studio 5000 SDK access and live EtherNet/IP reads are on by default; turn off what this machine does not use.',
      intro: 'The read surface is always on. Each switch below adds tool schemas to every request, so turn off what you do not use.',
      fields: [
        {
          key: 'editing',
          label: 'Editing — nine draft tools',
          description: 'Stages changes against a project copy; applying writes a new .L5X and leaves the open export untouched.',
        },
        {
          key: 'studio',
          label: 'Studio 5000 SDK and supervised controller',
          description: 'Needs Studio 5000 with the Logix Designer SDK service installed; upload, mode change and download are approval-gated.',
        },
        {
          key: 'live',
          label: 'Live EtherNet/IP',
          description: 'Controller identity, tag polling, batch reads up to 64 tags, wall clock and LAN discovery.',
        },
        {
          key: 'allowWrites',
          label: 'Allow the two live writes',
          description: 'Tag value and controller clock. Each write still needs human approval for that exact operation, and only applies while live is on.',
        },
      ],
    }

    const FTVIEW = {
      id: 'ftview',
      summary: 'FactoryTalk View ME edits and the Studio handoff are on by default; turn them off to keep a read-only profile.',
      intro: 'The read surface and guidance stay on. Edits and the Studio handoff are on by default because the schemas are small.',
      fields: [
        {
          key: 'edit',
          label: 'FactoryTalk View ME edits',
          description: 'Display, HMI tag and structural edits against an exported project.',
        },
        {
          key: 'studio',
          label: 'Studio handoff',
          description: 'Opens the project in FactoryTalk View Studio ME for the parts the agent should not change itself.',
        },
      ],
    }

    const MWI = {
      id: 'mwi',
      summary: 'MotionWorks IEC edits are on by default; session, reads and verification are always on.',
      intro: 'Session, reads and verification stay on. Set the workspace once so the tools find the projects; turn editing off only for a read-only profile.',
      fields: [
        {
          key: 'workspace',
          type: 'text',
          label: 'Workspace root',
          placeholder: 'C:\\Users\\you\\Documents\\Projects',
          description: 'Absolute folder that contains the MotionWorks projects. Leave empty to use the session directory when the host passes one, then the mwi.workspace marker in the profile; when neither exists the tools refuse with this instruction instead of scanning the wrong directory.',
        },
        {
          key: 'edit',
          label: 'Editing — seven staged tools',
          description: 'Code, declarations, structure, blocks and POU package imports/exports. Needs MotionWorks IEC 3 Pro installed.',
        },
      ],
    }

    const OPTIX = {
      id: 'optix',
      summary: 'FactoryTalk Optix reads and authoring are on by default; turn off what this machine does not use.',
      intro: 'The Studio bridge runs inside FactoryTalk Optix Studio. Reads work once a project with the bridge is open; turn off the authoring surfaces this machine does not use.',
      fields: [
        {
          key: 'bridgeUrls',
          type: 'list',
          label: 'Studio bridge origins',
          placeholder: 'http://127.0.0.1:8768',
          description: 'Loopback origins, comma separated. The bridge listens inside Optix Studio; the default is port 8768.',
        },
        {
          key: 'bridgeToken',
          type: 'text',
          label: 'Bridge token',
          placeholder: 'Only if the bridge requires one',
          description: 'Bearer token sent to the Studio bridge. Leave empty when the bridge has no token.',
        },
        {
          key: 'allowWrites',
          label: 'Live authoring — optix_edit and optix_action',
          description: 'Applies typed edits to the live Studio model. Dry-run validation works without it; a successful edit does not save Studio.',
        },
        {
          key: 'allowDestructive',
          label: 'Allow destructive operations',
          description: 'Delete, move, reorder, retype, replace and convert. Requires live authoring.',
        },
        {
          key: 'allowInvoke',
          label: 'Invoke exported methods',
          description: 'Needs a session-safe bridge build; the packaged templates ship bridge 1.0.7, which cannot invoke.',
        },
        {
          key: 'toolchainInstall',
          label: 'Install optional dependencies from this page',
          description: 'Allows the Toolchain panel below (and optix_toolchain) to install the .NET 8 SDK, Tesseract and the companion service, and to remove the service again. It uses winget where the machine has it, otherwise the installers this bundle ships. Nothing is installed at package install time either way.',
        },
        {
          key: 'preview',
          label: 'Emulator preview and screenshots',
          description: 'Registers optix_preview, optix_screenshot and (when configured) optix_ocr. Needs the emulator browser open with CDP enabled.',
        },
        {
          key: 'cdpUrl',
          type: 'text',
          label: 'Chromium CDP endpoint',
          placeholder: 'http://127.0.0.1:9223',
          description: 'Used only when the emulator preview is on.',
        },
        {
          key: 'previewUrl',
          type: 'text',
          label: 'Emulator preview URL',
          placeholder: 'http://127.0.0.1:8081/',
          description: 'Already-open emulator tab, matched by exact origin, path and query.',
        },
        {
          key: 'allowPreviewInput',
          label: 'Allow preview pointer and keyboard input',
          description: 'Input can change runtime values in the emulator. It ships on; turn it off when a test must not move the emulator.',
        },
        {
          key: 'ocrExecutable',
          type: 'text',
          label: 'OCR — Tesseract executable',
          placeholder: 'C:\\Program Files\\Tesseract-OCR\\tesseract.exe',
          description: 'Full path to tesseract.exe. Leave empty to keep optix_ocr unregistered; preview is still required.',
        },
        {
          key: 'ocrLanguage',
          type: 'text',
          label: 'OCR language',
          placeholder: 'eng',
          description: 'Tesseract language code, or a + separated list such as eng+deu. The matching .traineddata files must exist.',
        },
        {
          key: 'ocrTessdataDirectory',
          type: 'text',
          label: 'OCR tessdata folder',
          placeholder: 'C:\\Program Files\\Tesseract-OCR\\tessdata',
          description: 'Folder holding the .traineddata files. Empty uses tessdata beside the executable.',
        },
      ],
    }

    const RESOURCES = {
      id: 'engineering-resources',
      summary: 'The standards corpus, the house-style profile and the dependency board: what this machine needs for the bundle’s tools to work.',
      intro: 'The reference tools read the local corpus; the board below reads this machine and installs the pieces the bundle can. It is the same report and the same buttons as the engineering_dependencies tool.',
      fields: [
        {
          key: 'reference',
          label: 'Standards reference tools',
          description: 'Registers engineering_reference and engineering_profile. The dependency board below stays on either way.',
        },
      ],
    }

    /**
     * Register the row configuration pages.
     * @param ctx - the browser plugin context.
     */
    function apply(ctx) {
      // The panels' copy lives in the locale dictionary like every other face's,
      // so each panel speaks the same language as the shell around it.
      try {
        ctx.effect(() => {
          ctx.locale.register(TOOLCHAIN_NS, TOOLCHAIN_COPY)
          ctx.locale.register(BOARD_NS, BOARD_COPY)
        }, 'engineering: dictionaries')
        t = ctx.locale.bind(TOOLCHAIN_NS)
        tBoard = ctx.locale.bind(BOARD_NS)
      } catch {
        // A host without the locale service keeps the English fallbacks.
      }
      const configForms = () => {
        try {
          return ctx.get('configForms')
        } catch {
          return undefined
        }
      }
      const register = (rowId, spec) => {
        ctx.slots.inject('plugins.row.config', () => ctx.slots.register({
          name: 'plugins.row.config',
          key: '@aryacode/dsh-engineering#' + rowId,
          inject: () => ({ spec, configForms }),
        }, RowConfig))
      }
      register('l5x', L5X)
      register('ftview', FTVIEW)
      register('mwi', MWI)
      register('optix', OPTIX)
      register('engineering-resources', RESOURCES)
    }

    return { inject: ['slots', 'locale'], apply }
  },
})
