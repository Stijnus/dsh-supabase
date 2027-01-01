/**
 * Browser half of @stijnus/dsh-supabase: the settings form for the plugin's
 * `supabase` row on the Plugins page.
 *
 * The Plugins page renders this entry as the row's configuration page with
 * `view: 'page'` and a `form` whose snapshot and atomic `mutate` cover that
 * row's config. Edits are staged here and written only by Save; leaving the
 * page unmounts the component and drops the draft.
 */
window.__ModuleLoader__.load({
  id: '@stijnus/dsh-supabase',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const ReactDOM = require('react-dom')
    const { useEffect, useId, useRef, useState } = React

    const NS = 'supabasePlugin'
    const PACKAGE_NAME = '@stijnus/dsh-supabase'
    const ROW_KEY = `${PACKAGE_NAME}#supabase`
    const KEYS = ['projectRef', 'readOnly', 'features', 'toolLoading', 'skills']
    const DEFAULTS = { projectRef: '', readOnly: false, features: '', toolLoading: 'on-demand', skills: true }
    const PROJECT_REF = /^[a-z0-9]{20}$/
    const FEATURE_GROUP = /^[a-z0-9-]+$/
    /** Repository page where users can give the plugin a GitHub star. */
    const STAR_URL = 'https://github.com/Stijnus/dsh-supabase'
    /** Same-origin host route that reports the latest npm release. */
    const VERSION_ENDPOINT = '/supabase/version'

    const en = {
      summary: 'Project scope and tool loading',
      loading: 'Loading settings…',
      unavailable: 'Settings aren’t available in this profile.',
      readOnly: 'This profile stores settings read-only. Changes can’t be saved.',
      projectRef: 'Project ref',
      projectRefHint: 'The 20-character ref in your project’s API URL. Leave empty to use every project your account can access.',
      projectRefPlaceholder: 'e.g. abcdefghijklmnopqrst',
      readOnlyLabel: 'Read-only mode',
      readOnlyHint: 'Run database SQL as a read-only Postgres user and refuse write tools.',
      features: 'Feature groups',
      featuresHint: 'Comma-separated groups: database, debugging, development, functions, account, docs, branching, feedback, storage, notebooks. Leave empty to use Supabase’s defaults.',
      toolLoading: 'Tool loading',
      toolLoadingHint: 'Load tools when the agent asks for them, or send every definition with each request.',
      toolLoadingOnDemand: 'On demand',
      toolLoadingEager: 'Eager',
      skillsLabel: 'Supabase skills',
      skillsHint: 'Install Supabase’s official supabase and supabase-postgres-best-practices skills for agents. On by default.',
      reconnectNote: 'Project ref, read-only mode, and feature groups are part of the MCP endpoint. After saving a change, if the plugin shows Reconnect, go back to Supabase and choose Connect again.',
      save: 'Save',
      saving: 'Saving…',
      saved: 'Saved',
      savedReconnect: 'Saved. The MCP endpoint changed — if Supabase now shows Reconnect, go back to Supabase and choose Connect again.',
      discard: 'Discard changes',
      saveFailed: 'Couldn’t save. The host refused the change — check the values, then try again.',
      saveError: 'Couldn’t save. The host could not be reached; your draft is kept — try again.',
      conflictMessage: 'These settings changed elsewhere while you were editing. Reload the latest values to continue.',
      reloadValues: 'Reload values',
      invalidProjectRef: 'A project ref is 20 lowercase letters and digits.',
      invalidFeatures: 'Use comma-separated group names such as database,docs.',
      star: 'Star on GitHub',
      starTitle: 'Star on GitHub — Stijnus/dsh-supabase',
      versionTitle: 'Version information',
      versionRailTitle: 'Latest release',
      versionCheck: 'Check again',
      versionChecking: 'Checking…',
      versionUpToDate: 'Up to date',
      versionAvailable: 'Update available: {version}',
      versionAhead: 'Ahead of npm',
      versionAheadDetail: 'This local copy ({current}) is newer than the latest release ({latest}).',
      versionUnpublished: 'Not published on npm',
      versionUnpublishedDetail: 'There is no release to compare with this build.',
      versionUnreachable: 'Couldn’t check for updates',
      versionUnreachableDetail: 'The npm registry could not be reached. Try again later.',
      versionUnknown: 'Couldn’t compare versions',
      versionUnknownDetail: 'Installed {current}, latest {latest}.',
      versionLastChecked: 'Last checked at {time}',
      versionCurrent: 'Current version',
      versionLatest: 'Latest version',
      versionRelease: 'View release',
      versionLinkedNote: 'This copy is linked from a local folder. Update its git checkout to pick up a new release.',
    }

    const zh = {
      summary: '项目范围与工具加载',
      loading: '正在加载设置…',
      unavailable: '此配置中没有可用的设置。',
      readOnly: '此配置以只读方式存储设置，无法保存更改。',
      projectRef: '项目 Ref',
      projectRefHint: 'Supabase 项目 API 地址中的 20 位项目 Ref。留空则使用账号有权访问的所有项目。',
      projectRefPlaceholder: '例如 abcdefghijklmnopqrst',
      readOnlyLabel: '只读模式',
      readOnlyHint: '以只读 Postgres 用户执行数据库 SQL，并拒绝写入工具。',
      features: '功能组',
      featuresHint: '以逗号分隔的功能组：database、debugging、development、functions、account、docs、branching、feedback、storage、notebooks。留空使用 Supabase 的默认值。',
      toolLoading: '工具加载',
      toolLoadingHint: '按需加载智能体所需的工具，或在每次请求中发送所有工具定义。',
      toolLoadingOnDemand: '按需',
      toolLoadingEager: '全部预载',
      skillsLabel: 'Supabase 技能',
      skillsHint: '为智能体安装 Supabase 官方的 supabase 和 supabase-postgres-best-practices 技能。默认开启。',
      reconnectNote: '项目 Ref、只读模式和功能组是 MCP 端点的一部分。保存更改后，如果插件显示“需要重新连接”，请返回 Supabase 页面并选择“重新连接”。',
      save: '保存',
      saving: '正在保存…',
      saved: '已保存',
      savedReconnect: '已保存。MCP 端点已更改——如果 Supabase 现在显示“需要重新连接”，请返回 Supabase 页面并选择“重新连接”。',
      discard: '放弃更改',
      saveFailed: '无法保存。主机拒绝了此更改，请检查填写内容后重试。',
      saveError: '无法保存。无法连接主机；你的草稿已保留，请重试。',
      conflictMessage: '编辑期间这些设置已在别处更改。请重新加载最新值后继续。',
      reloadValues: '重新加载设置',
      invalidProjectRef: '项目 Ref 是 20 位小写字母和数字。',
      invalidFeatures: '请使用以逗号分隔的功能组名称，例如 database,docs。',
      star: '在 GitHub 上点星',
      starTitle: '在 GitHub 上点星 — Stijnus/dsh-supabase',
      versionTitle: '版本信息',
      versionRailTitle: '最新发布',
      versionCheck: '重新检查',
      versionChecking: '正在检查…',
      versionUpToDate: '已是最新版本',
      versionAvailable: '有新版本：{version}',
      versionAhead: '领先于 npm 版本',
      versionAheadDetail: '本地副本（{current}）比最新发布版本（{latest}）更新。',
      versionUnpublished: '尚未发布到 npm',
      versionUnpublishedDetail: '没有可与此构建比较的发布版本。',
      versionUnreachable: '无法检查更新',
      versionUnreachableDetail: '无法连接 npm registry，请稍后重试。',
      versionUnknown: '无法比较版本',
      versionUnknownDetail: '已安装 {current}，最新 {latest}。',
      versionLastChecked: '上次检查于 {time}',
      versionCurrent: '当前版本',
      versionLatest: '最新版本',
      versionRelease: '查看发布',
      versionLinkedNote: '此副本从本地文件夹链接。请更新其 git 检出以获取新版本。',
    }

    const STYLE = `
.sbx-config { display: flex; flex-direction: column; min-width: 0; max-width: 720px; }
.sbx-status { margin: 0 0 12px; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-tertiary); }
.sbx-readonly { margin: 0 0 12px; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-tertiary); }
.sbx-field { display: flex; flex-direction: column; gap: 6px; padding: 12px 0; }
.sbx-field + .sbx-field { border-top: 0.5px solid var(--dsw-alias-border-l2); }
.sbx-head { display: flex; align-items: center; gap: 8px; }
.sbx-label { flex: 1; min-width: 0; font-size: 13px; font-weight: 500; line-height: 1.5; color: var(--dsw-alias-label-primary); }
.sbx-input { box-sizing: border-box; height: 34px; padding: 0 12px; border: 0.5px solid var(--dsw-alias-border-l4); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-3); font: inherit; font-size: 13px; line-height: 1.5; color: var(--dsw-alias-label-primary); }
.sbx-input::placeholder { color: var(--dsw-alias-label-tertiary); }
.sbx-input:focus-visible { outline: none; border-color: var(--dsw-alias-state-business-primary); }
.sbx-input:disabled { color: var(--dsw-alias-label-tertiary); cursor: default; }
.sbx-input[aria-invalid='true'] { border-color: var(--dsw-alias-state-error-primary); }
.sbx-hint, .sbx-invalid { margin: 0; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-tertiary); }
.sbx-invalid { color: var(--dsw-alias-state-error-primary); }
.sbx-note { margin: 0; padding-top: 12px; border-top: 0.5px solid var(--dsw-alias-border-l2); font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-tertiary); }
.sbx-footer { display: flex; align-items: center; gap: 8px; padding-top: 16px; }
.sbx-failed { flex: 1; min-width: 0; margin: 0; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-error); }
.sbx-saved { flex: 1; min-width: 0; margin: 0; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-state-success-primary); }
.sbx-save { appearance: none; border: 1px solid transparent; border-radius: var(--dsw-radius-md); padding: 5px 14px; font: inherit; font-size: 13px; line-height: 1.5; cursor: pointer; background: var(--dsw-alias-label-primary); color: var(--dsw-alias-bg-layer-3); }
.sbx-save:disabled { opacity: 0.4; cursor: default; }
.sbx-save:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 1px; }
.sbx-star-action { box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: 28px; padding: 0 10px; border: 0.5px solid transparent; border-radius: var(--dsw-radius-sm); background: transparent; box-shadow: inset 0 0 0 var(--dsh-hairline-width, 0.5px) var(--dsh-button-outline-color, var(--dsw-alias-border-l3)); color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 18px; text-decoration: none; white-space: nowrap; cursor: pointer; }
.sbx-star-action-glyph { color: var(--dsw-alias-state-warn-primary); font-size: 13px; line-height: 1; }
.sbx-star-action:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 1px; }
@media (max-width: 767px) {
  .sbx-star-action { width: 28px; padding: 0; }
  .sbx-star-action-label { display: none; }
}
.sbx-discard { border: none; background: none; padding: 0; font: inherit; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-secondary); cursor: pointer; white-space: nowrap; }
.sbx-discard:disabled { opacity: 0.4; cursor: default; }
.sbx-discard:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 1px; }
.sbx-switch { box-sizing: border-box; position: relative; flex: 0 0 auto; width: 36px; height: 20px; padding: 2px; border: 0; border-radius: 999px; background: var(--dsw-alias-border-l3); cursor: pointer; }
.sbx-switch[aria-checked='true'] { background: var(--dsw-alias-brand-primary); }
.sbx-switch:disabled { cursor: default; opacity: 0.5; }
.sbx-switch:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }
.sbx-thumb { display: block; width: 16px; height: 16px; border-radius: 50%; background: var(--dsw-alias-label-primary-foreground); transition: transform 120ms ease; }
.sbx-switch[aria-checked='false'] .sbx-thumb { background: var(--dsw-alias-switch-thumb); }
.sbx-switch[aria-checked='true'] .sbx-thumb { transform: translateX(16px); }
.sbx-segmented { align-self: flex-start; display: inline-flex; gap: 2px; padding: 4px; border-radius: var(--dsw-radius-md); background: var(--dsw-alias-interactive-bg-hover); }
.sbx-segment { box-sizing: border-box; height: 28px; padding: 0 16px; border: 0; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 13px; line-height: 20px; font-weight: 500; white-space: nowrap; cursor: pointer; }
.sbx-segment[aria-pressed='true'] { background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); box-shadow: var(--dsw-elevation-soft); }
.sbx-segment:disabled { cursor: default; opacity: 0.4; }
.sbx-segment:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: -2px; }
@media (hover: hover) {
  .sbx-segment:hover:not(:disabled):not([aria-pressed='true']) { color: var(--dsw-alias-label-primary); }
  .sbx-star-action:hover { background: var(--dsw-alias-interactive-bg-hover); }
}
@media (prefers-reduced-motion: reduce) {
  .sbx-thumb { transition: none; }
}
`

    /** Read one field out of a raw config object, falling back to the schema default. */
    function storedValue(source, key) {
      const raw = source !== null && typeof source === 'object' ? source[key] : undefined
      if (key === 'readOnly') return raw === true
      if (key === 'toolLoading') return raw === 'eager' ? 'eager' : 'on-demand'
      if (key === 'skills') return raw !== false
      return typeof raw === 'string' ? raw : DEFAULTS[key]
    }

    /** The accepted Host snapshot as an editable draft. */
    function draftFrom(snapshot) {
      const value = snapshot === undefined ? undefined : snapshot.value
      return {
        projectRef: storedValue(value, 'projectRef'),
        readOnly: storedValue(value, 'readOnly'),
        features: storedValue(value, 'features'),
        toolLoading: storedValue(value, 'toolLoading'),
        skills: storedValue(value, 'skills'),
      }
    }

    /** Trim text drafts and normalize feature groups so whitespace is not a change. */
    function normalizeDraft(draft) {
      return {
        projectRef: draft.projectRef.trim(),
        readOnly: draft.readOnly === true,
        features: draft.features.split(',').map((group) => group.trim()).filter(Boolean).join(','),
        toolLoading: draft.toolLoading === 'eager' ? 'eager' : 'on-demand',
        skills: draft.skills !== false,
      }
    }

    function sameDraft(left, right) {
      return KEYS.every((key) => left[key] === right[key])
    }

    function hasOwn(source, key) {
      return source !== null && typeof source === 'object' && Object.prototype.hasOwnProperty.call(source, key)
    }

    function featureGroups(features) {
      return features.split(',').map((group) => group.trim()).filter(Boolean)
    }

    /**
     * The revision-fenced writes one Save performs. A field set back to its
     * composition value clears the override; an unchanged field writes nothing.
     */
    function buildOps(snapshot, draft) {
      const staged = normalizeDraft(draft)
      const current = draftFrom(snapshot)
      const ops = []
      for (const key of KEYS) {
        if (staged[key] === current[key]) continue
        const base = storedValue(snapshot.base, key)
        if (staged[key] === base) {
          if (hasOwn(snapshot.user, key)) ops.push({ op: 'unset', path: [key] })
        } else {
          ops.push({ op: 'set', path: [key], value: staged[key] })
        }
      }
      return ops
    }

    /** Props for one text field: label, input, hint or error. */
    function textField(options) {
      const { id, label, hint, invalid, invalidMessage, value, placeholder, disabled, onChange } = options
      const messageId = `${id}-message`
      return h('div', { className: 'sbx-field', key: options.fieldKey },
        h('label', { className: 'sbx-label', htmlFor: id }, label),
        h('input', {
          id,
          className: 'sbx-input',
          type: 'text',
          value,
          placeholder,
          spellCheck: false,
          autoComplete: 'off',
          autoCapitalize: 'none',
          disabled,
          'aria-invalid': invalid ? true : undefined,
          'aria-describedby': messageId,
          onChange: (event) => { onChange(event.target.value) },
        }),
        h('p', { id: messageId, className: invalid ? 'sbx-invalid' : 'sbx-hint' }, invalid ? invalidMessage : hint),
      )
    }

    /**
     * Header action on this bundle's and its row's Plugins page. The subject
     * decides whether this action belongs on the open page.
     */
    function SupabaseStarAction({ t, subject }) {
      const pkg = subject !== null && typeof subject === 'object' ? subject.pkg : undefined
      if (pkg === undefined || pkg.name !== PACKAGE_NAME) return null
      return h(React.Fragment, null,
        h('style', null, STYLE),
        h('a', {
          className: 'sbx-star-action',
          href: STAR_URL,
          target: '_blank',
          rel: 'noopener noreferrer',
          title: t('starTitle'),
          'aria-label': t('starTitle'),
        },
          h('span', { className: 'sbx-star-action-glyph', 'aria-hidden': true }, '★'),
          h('span', { className: 'sbx-star-action-label' }, t('star')),
        ),
      )
    }

    /**
     * The Plugins page row-config entry. The owner supplies the row's form
     * snapshot and `mutate`; this component only stages and displays.
     */
    function SupabaseConfigEntry(props) {
      const { t, view, form } = props
      const id = useId()
      const snapshot = form === undefined ? undefined : form.state
      const [draft, setDraft] = useState(() => draftFrom(snapshot))
      const [touched, setTouched] = useState(false)
      const [saving, setSaving] = useState(false)
      const [failure, setFailure] = useState(null)
      const [attemptRevision, setAttemptRevision] = useState(undefined)
      const [saved, setSaved] = useState(false)
      const [needsReconnect, setNeedsReconnect] = useState(false)
      const baselineRevision = useRef(null)
      const revision = snapshot === undefined ? undefined : snapshot.revision
      const status = snapshot === undefined ? 'loading' : snapshot.status
      const normalized = normalizeDraft(draft)
      const dirty = touched && !sameDraft(normalized, draftFrom(snapshot))

      // Follow Host-accepted values whenever the form has no staged edits,
      // including after the user reverted every change by hand.
      useEffect(() => {
        if (saving || (touched && dirty)) return
        setDraft(draftFrom(snapshot))
        setFailure(null)
        setAttemptRevision(undefined)
      }, [revision, status])

      if (view === 'summary') return h('span', null, t('summary'))
      if (snapshot === undefined || status === 'loading') {
        return h('p', { className: 'sbx-status', role: 'status' }, t('loading'))
      }
      if (status === 'unavailable') {
        return h('p', { className: 'sbx-status', role: 'status' }, t('unavailable'))
      }

      const writable = snapshot.writable === true
      const conflict = failure === 'rejected' && attemptRevision !== undefined
        && revision !== undefined && revision !== attemptRevision
      const editable = writable && !saving && !conflict
      const projectRefInvalid = normalized.projectRef !== '' && !PROJECT_REF.test(normalized.projectRef)
      const badGroup = featureGroups(normalized.features).some((group) => !FEATURE_GROUP.test(group))
      const featuresInvalid = badGroup
      const blocked = !dirty || saving || !writable || conflict || projectRefInvalid || featuresInvalid
      const failureMessage = failure === 'rejected'
        ? (conflict ? t('conflictMessage') : t('saveFailed'))
        : failure === 'error' ? t('saveError') : null

      const update = (key, value) => {
        if (baselineRevision.current === null) baselineRevision.current = revision
        setDraft((previous) => ({ ...previous, [key]: value }))
        setTouched(true)
        setSaved(false)
        setNeedsReconnect(false)
        setFailure(null)
        setAttemptRevision(undefined)
      }

      const resetToHost = () => {
        baselineRevision.current = null
        setDraft(draftFrom(snapshot))
        setTouched(false)
        setFailure(null)
        setAttemptRevision(undefined)
        setSaved(false)
        setNeedsReconnect(false)
      }

      const save = async () => {
        if (blocked) return
        const ops = buildOps(snapshot, draft)
        if (ops.length === 0) {
          setTouched(false)
          return
        }
        setSaving(true)
        setFailure(null)
        setAttemptRevision(undefined)
        setSaved(false)
        setNeedsReconnect(false)
        const endpointChange = ops.some((op) => ['projectRef', 'readOnly', 'features'].includes(op.path[0]))
        const sentRevision = baselineRevision.current === null ? revision : baselineRevision.current
        try {
          const accepted = await form.mutate(ops, sentRevision)
          if (accepted) {
            baselineRevision.current = null
            setTouched(false)
            setSaved(true)
            setNeedsReconnect(endpointChange)
          } else {
            setFailure('rejected')
            setAttemptRevision(sentRevision)
          }
        } catch (_error) {
          setFailure('error')
        } finally {
          setSaving(false)
        }
      }

      return h('div', { className: 'sbx-config' },
        h('style', null, STYLE),
        writable ? null : h('p', { className: 'sbx-readonly', role: 'status' }, t('readOnly')),
        h('div', { className: 'sbx-field', key: 'skills' },
          h('div', { className: 'sbx-head' },
            h('span', { className: 'sbx-label', id: `${id}-skills-label` }, t('skillsLabel')),
            h('button', {
              type: 'button',
              role: 'switch',
              className: 'sbx-switch',
              'aria-checked': draft.skills,
              'aria-labelledby': `${id}-skills-label`,
              'aria-describedby': `${id}-skills-hint`,
              disabled: !editable,
              onClick: () => { update('skills', !draft.skills) },
            }, h('span', { className: 'sbx-thumb' })),
          ),
          h('p', { className: 'sbx-hint', id: `${id}-skills-hint` }, t('skillsHint')),
        ),
        textField({
          fieldKey: 'projectRef',
          id: `${id}-project-ref`,
          label: t('projectRef'),
          hint: t('projectRefHint'),
          invalid: projectRefInvalid,
          invalidMessage: t('invalidProjectRef'),
          value: draft.projectRef,
          placeholder: t('projectRefPlaceholder'),
          disabled: !editable,
          onChange: (value) => { update('projectRef', value) },
        }),
        h('div', { className: 'sbx-field', key: 'readOnly' },
          h('div', { className: 'sbx-head' },
            h('span', { className: 'sbx-label', id: `${id}-readonly-label` }, t('readOnlyLabel')),
            h('button', {
              type: 'button',
              role: 'switch',
              className: 'sbx-switch',
              'aria-checked': draft.readOnly,
              'aria-labelledby': `${id}-readonly-label`,
              'aria-describedby': `${id}-readonly-hint`,
              disabled: !editable,
              onClick: () => { update('readOnly', !draft.readOnly) },
            }, h('span', { className: 'sbx-thumb' })),
          ),
          h('p', { className: 'sbx-hint', id: `${id}-readonly-hint` }, t('readOnlyHint')),
        ),
        textField({
          fieldKey: 'features',
          id: `${id}-features`,
          label: t('features'),
          hint: t('featuresHint'),
          invalid: featuresInvalid,
          invalidMessage: t('invalidFeatures'),
          value: draft.features,
          placeholder: 'database,docs',
          disabled: !editable,
          onChange: (value) => { update('features', value) },
        }),
        h('div', { className: 'sbx-field', key: 'toolLoading' },
          h('span', { className: 'sbx-label', id: `${id}-tool-loading-label` }, t('toolLoading')),
          h('div', {
            className: 'sbx-segmented',
            role: 'group',
            'aria-labelledby': `${id}-tool-loading-label`,
          },
            ['on-demand', 'eager'].map((value) => h('button', {
              key: value,
              type: 'button',
              className: 'sbx-segment',
              'aria-pressed': draft.toolLoading === value,
              disabled: !editable,
              onClick: () => { update('toolLoading', value) },
            }, value === 'eager' ? t('toolLoadingEager') : t('toolLoadingOnDemand'))),
          ),
          h('p', { className: 'sbx-hint' }, t('toolLoadingHint')),
        ),
        h('p', { className: 'sbx-note' }, t('reconnectNote')),
        h('div', { className: 'sbx-footer' },
          failureMessage === null ? null : h('p', { className: 'sbx-failed', role: 'status' }, failureMessage),
          saved ? h('p', { className: 'sbx-saved', role: 'status' }, needsReconnect ? t('savedReconnect') : t('saved')) : null,
          dirty && !saving && !conflict ? h('button', {
            type: 'button',
            className: 'sbx-discard',
            onClick: resetToHost,
          }, t('discard')) : null,
          conflict
            ? h('button', {
              type: 'button',
              className: 'sbx-save',
              onClick: resetToHost,
            }, t('reloadValues'))
            : h('button', {
              type: 'button',
              className: 'sbx-save',
              disabled: blocked,
              onClick: () => { void save() },
            }, saving ? t('saving') : t('save')),
        ),
      )
    }

    const VERSION_CSS = [
      '.sbx-version{display:flex;flex-direction:column;gap:12px;min-width:0;max-width:720px;margin-top:24px;padding-top:20px;border-top:.5px solid var(--dsw-alias-border-l2)}',
      '.sbx-version__head{display:flex;align-items:center;justify-content:space-between;gap:12px}',
      '.sbx-version__title{margin:0;font-size:13px;font-weight:600;line-height:20px;color:var(--dsw-alias-label-primary)}',
      '.sbx-version__check{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;padding:4px 8px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:18px;cursor:pointer}',
      '.sbx-version__check:disabled{opacity:.5;cursor:default}',
      '.sbx-version__check:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.sbx-version__panel{display:flex;align-items:center;gap:12px;padding:12px 14px;border:.5px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-2)}',
      '.sbx-version__glyph{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:28px;height:28px;border-radius:50%;background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 14%,transparent);color:var(--dsw-alias-state-success-primary)}',
      '.sbx-version__glyph[data-tone="info"]{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);color:var(--dsw-alias-brand-primary)}',
      '.sbx-version__glyph[data-tone="warn"]{background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 16%,transparent);color:var(--dsw-alias-state-warn-primary)}',
      '.sbx-version__glyph[data-tone="error"]{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 14%,transparent);color:var(--dsw-alias-state-error-primary)}',
      '.sbx-version__text{display:grid;gap:2px;min-width:0}',
      '.sbx-version__status{font-size:13px;font-weight:500;line-height:20px;color:var(--dsw-alias-label-primary)}',
      '.sbx-version__sub{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary)}',
      '.sbx-version__facts{display:flex;flex-wrap:wrap;gap:12px 40px;margin:0}',
      '.sbx-version__fact{display:grid;gap:2px}',
      '.sbx-version__fact dt{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary)}',
      '.sbx-version__fact dd{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}',
      '.sbx-version__footer{display:grid;gap:6px}',
      '.sbx-version__link{justify-self:start;font-size:12px;line-height:18px;color:var(--dsw-alias-brand-primary);text-decoration:none}',
      '.sbx-version__note{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}',
      '.sbx-version__spinner{box-sizing:border-box;width:14px;height:14px;border:2px solid var(--dsw-alias-state-idle-primary,var(--dsw-alias-border-l2));border-top-color:var(--dsw-alias-label-primary);border-radius:50%;animation:sbx-version-spin .8s linear infinite}',
      '@keyframes sbx-version-spin{to{transform:rotate(360deg)}}',
      '@media (hover:hover){.sbx-version__check:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}.sbx-version__link:hover{text-decoration:underline}}',
      '@media (prefers-reduced-motion:reduce){.sbx-version__spinner{animation:none}}',
      '.sbx-version--rail{max-width:none;margin-top:0;padding-top:0;border-top:0;gap:10px}',
    ].join('')

    function pad2(value) {
      return String(value).padStart(2, '0')
    }

    /** Local wall-clock time of a check, as 24-hour HH:MM. */
    function formatCheckedAt(milliseconds) {
      const date = new Date(milliseconds)
      return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
    }

    /** Fill `{name}` placeholders in one localized message. */
    function localized(t, key, values) {
      let message = t(key)
      for (const name of Object.keys(values ?? {})) message = message.replace(`{${name}}`, String(values[name]))
      return message
    }

    /** Inline refresh glyph; built when rendered so the module factory never calls h at load time. */
    function RefreshGlyph() {
      return h('svg', { viewBox: '0 0 16 16', width: 13, height: 13, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
        h('path', { d: 'M13 8a5 5 0 1 1-1.5-3.6' }),
        h('path', { d: 'M13.4 2.8v3h-3' }),
      )
    }

    const VERSION_GLYPH_PATHS = {
      ok: [['path', { key: 'check', d: 'M3.2 8.4l3 3 6.6-6.8' }]],
      info: [
        ['path', { key: 'shaft', d: 'M8 2.6v8.2' }],
        ['path', { key: 'head', d: 'M4.8 7.6L8 10.8l3.2-3.2' }],
        ['path', { key: 'base', d: 'M3 13.4h10' }],
      ],
      warn: [
        ['path', { key: 'triangle', d: 'M8 2.4l6 10.4H2z' }],
        ['path', { key: 'mark', d: 'M8 6.2v3.4' }],
        ['circle', { key: 'dot', cx: 8, cy: 11.6, r: 0.6, fill: 'currentColor', stroke: 'none' }],
      ],
      error: [
        ['circle', { key: 'circle', cx: 8, cy: 8, r: 5.6 }],
        ['path', { key: 'x1', d: 'M5.8 5.8l4.4 4.4' }],
        ['path', { key: 'x2', d: 'M10.2 5.8l-4.4 4.4' }],
      ],
    }

    function VersionGlyph({ tone }) {
      const paths = VERSION_GLYPH_PATHS[tone] ?? VERSION_GLYPH_PATHS.warn
      return h('span', { className: 'sbx-version__glyph', 'data-tone': tone, 'aria-hidden': 'true' },
        h('svg', { viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
          ...paths.map(([type, props]) => h(type, props))),
      )
    }

    /**
     * Version information on the bundle's Plugins page. The Host asks npm for
     * the latest release; this card compares it with the running package and
     * lets the user ask again. A linked local copy is never replaced here.
     */
    function VersionInformation({ t, variant }) {
      const rail = variant === 'rail'
      const [result, setResult] = React.useState(null)
      const [failed, setFailed] = React.useState(false)
      const [busy, setBusy] = React.useState(true)
      const sequence = React.useRef(0)

      async function load(refresh) {
        const current = ++sequence.current
        setBusy(true)
        setFailed(false)
        try {
          const response = await fetch(VERSION_ENDPOINT + (refresh ? '?refresh=1' : ''), { headers: { accept: 'application/json' } })
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          const value = await response.json()
          if (current !== sequence.current) return
          setResult(value)
        } catch {
          if (current !== sequence.current) return
          setFailed(true)
        } finally {
          if (current === sequence.current) setBusy(false)
        }
      }

      React.useEffect(() => {
        void load(false)
        return () => { sequence.current += 1 }
      }, [])

      let tone = 'ok'
      let title = t('versionChecking')
      let sub = null
      const checkedAt = result !== null && typeof result === 'object' && Number.isFinite(result.checkedAt)
        ? formatCheckedAt(result.checkedAt)
        : null
      if (failed) {
        tone = 'error'
        title = t('versionUnreachable')
        sub = t('versionUnreachableDetail')
      } else if (result !== null && typeof result === 'object') {
        if (result.status === 'update-available') {
          tone = 'info'
          title = localized(t, 'versionAvailable', { version: result.latest })
          sub = checkedAt === null ? null : localized(t, 'versionLastChecked', { time: checkedAt })
        } else if (result.status === 'ahead') {
          tone = 'info'
          title = t('versionAhead')
          sub = localized(t, 'versionAheadDetail', { current: result.current, latest: result.latest })
        } else if (result.status === 'unpublished') {
          tone = 'warn'
          title = t('versionUnpublished')
          sub = t('versionUnpublishedDetail')
        } else if (result.status === 'unknown') {
          tone = 'warn'
          title = t('versionUnknown')
          sub = localized(t, 'versionUnknownDetail', { current: result.current, latest: result.latest })
        } else if (result.status === 'unreachable') {
          tone = 'error'
          title = t('versionUnreachable')
          sub = t('versionUnreachableDetail')
        } else {
          title = t('versionUpToDate')
          sub = checkedAt === null ? null : localized(t, 'versionLastChecked', { time: checkedAt })
        }
      }

      const facts = result !== null && typeof result === 'object'
        && (rail ? typeof result.latest === 'string' : typeof result.current === 'string')
        ? h('dl', { className: 'sbx-version__facts' },
          rail ? null : h('div', { className: 'sbx-version__fact' }, h('dt', null, t('versionCurrent')), h('dd', null, result.current)),
          typeof result.latest === 'string'
            ? h('div', { className: 'sbx-version__fact' }, h('dt', null, t('versionLatest')), h('dd', null, result.latest))
            : null,
          )
        : null
      const footer = result !== null && typeof result === 'object' && result.status === 'update-available'
        ? h('div', { className: 'sbx-version__footer' },
          typeof result.releaseUrl === 'string'
            ? h('a', { className: 'sbx-version__link', href: result.releaseUrl, target: '_blank', rel: 'noopener noreferrer' }, t('versionRelease'))
            : null,
          h('p', { className: 'sbx-version__note' }, t('versionLinkedNote')),
          )
        : null

      return h('div', {
        className: rail ? 'sbx-version sbx-version--rail' : 'sbx-version',
        'data-plugin-version-check': busy && result === null ? 'checking' : failed ? 'error' : (result?.status ?? 'unknown'),
      },
        h('style', null, VERSION_CSS),
        h('div', { className: 'sbx-version__head' },
          h('h4', { className: 'sbx-version__title' }, t(rail ? 'versionRailTitle' : 'versionTitle')),
          h('button', { type: 'button', className: 'sbx-version__check', disabled: busy, onClick: () => { void load(true) } },
            h(RefreshGlyph),
            h('span', null, busy ? t('versionChecking') : t('versionCheck')),
          ),
        ),
        h('div', { className: 'sbx-version__panel', role: 'status', 'aria-live': 'polite' },
          busy && result === null
            ? h('span', { className: 'sbx-version__spinner', 'aria-hidden': 'true' })
            : h(VersionGlyph, { tone }),
          h('div', { className: 'sbx-version__text' },
            h('span', { className: 'sbx-version__status' }, title),
            sub === null ? null : h('span', { className: 'sbx-version__sub' }, sub),
          ),
        ),
        facts,
        footer,
      )
    }

    const VERSION_RAIL_SELECTOR = `[data-plugin-detail="${PACKAGE_NAME}"] [data-package-info]`

    /**
     * The plugin page owns the right-hand version rail but declares no slot inside
     * it. Mount the status card as the rail's last child, after the native version
     * facts, so it stays beside the settings instead of scrolling below the form.
     */
    function VersionRail({ t }) {
      const [mount, setMount] = React.useState(null)
      React.useEffect(() => {
        if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return undefined
        const aside = document.querySelector(VERSION_RAIL_SELECTOR)
        if (aside === null || typeof aside.append !== 'function') return undefined
        const container = document.createElement('div')
        container.className = 'sbx-version-rail'
        container.setAttribute('data-plugin-version-rail', '')
        aside.append(container)
        setMount(container)
        return () => { container.remove() }
      }, [])
      if (mount === null) return null
      return ReactDOM.createPortal(h(VersionInformation, { t, variant: 'rail' }), mount)
    }

    /**
     * The bundle Settings tab. A bundle page supplies no per-row form snapshot,
     * so reuse the same shared config form the row page reads and render the
     * plugin's existing editor. Row config stays registered and unchanged.
     */
    function SupabaseBundleConfig({ t, view, form, sharedForm }) {
      const [snapshot, setSnapshot] = useState(() => (
        sharedForm !== undefined && sharedForm !== null && typeof sharedForm.getSnapshot === 'function'
          ? sharedForm.getSnapshot()
          : undefined
      ))
      useEffect(() => {
        if (sharedForm === undefined || sharedForm === null || typeof sharedForm.subscribe !== 'function') return undefined
        const sync = () => { setSnapshot(sharedForm.getSnapshot()) }
        sync()
        return sharedForm.subscribe(sync)
      }, [sharedForm])
      if (view === 'summary') return h('span', null, t('summary'))
      const resolved = form !== undefined
        ? form
        : sharedForm === undefined || sharedForm === null
          ? undefined
          : { state: snapshot, mutate: (ops, revision) => sharedForm.mutate(ops, revision) }
      return h(SupabaseConfigEntry, { t, view, form: resolved })
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'supabase: settings copy')
        const translate = typeof ctx.locale.bind === 'function' ? ctx.locale.bind(NS) : (key) => key
        // Reuse the shared Host entry form on My Plugins -> Supabase -> Settings.
        let sharedForm
        const entryForm = () => {
          if (sharedForm === undefined) {
            const service = ctx.get('configForms')
            sharedForm = service !== undefined && service !== null && typeof service.get === 'function'
              ? service.get('supabase')
              : null
          }
          return sharedForm
        }
        ctx.effect(() => ctx.slots.inject('plugins.bundle.settings', () => ctx.slots.register({
          name: 'plugins.bundle.settings',
          id: 'supabase-settings',
          order: 50,
          locale: NS,
        }, (props) => props?.subject?.pkg?.name === PACKAGE_NAME
          ? h(SupabaseBundleConfig, { ...props, view: 'page', sharedForm: entryForm() })
          : null)), 'supabase: bundle settings form')
        ctx.effect(() => ctx.slots.inject('plugins.row.config', () => ctx.slots.register({
          name: 'plugins.row.config',
          key: ROW_KEY,
          locale: NS,
        }, SupabaseConfigEntry)), 'supabase: row settings form')
        ctx.effect(() => ctx.slots.inject('plugins.detail.actions', () => ctx.slots.register({
          name: 'plugins.detail.actions',
          id: '@stijnus/dsh-supabase#star',
          locale: NS,
        }, SupabaseStarAction)), 'supabase: star action')
        // Version check beside the settings for this locally linked bundle.
        ctx.effect(() => ctx.slots.inject('plugins.bundle.settings', () => ctx.slots.register({
          name: 'plugins.bundle.settings',
          id: 'supabase-version',
          order: 60,
          label: () => translate('versionTitle'),
          locale: NS,
        }, (props) => props?.subject?.pkg?.name === PACKAGE_NAME ? h(VersionRail, { t: props.t }) : null)), 'supabase: version rail')
      },
    }
  },
})
