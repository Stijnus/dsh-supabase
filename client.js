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

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'supabase: settings copy')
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
      },
    }
  },
})
