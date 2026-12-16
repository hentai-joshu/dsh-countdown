window.__ModuleLoader__.load({
  id: '@hentai-joshu/dsh-countdown',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useState } = React

    const API_PATH = '/api/dsh-local/dsh-countdown/countdowns'
    const PANEL_ID = 'countdown-view'
    const WEEKDAY_FULL = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
    const WEEKDAY_SHORT = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

    const CSS = `
.cdv-page { box-sizing: border-box; width: 100%; min-height: 100%; overflow-y: auto; padding: 40px 24px 64px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif; }
.cdv-page *, .cdv-page *::before, .cdv-page *::after { box-sizing: border-box; }
.cdv-container { max-width: 960px; margin: 0 auto; }
.cdv-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; flex-wrap: wrap; margin-bottom: 26px; }
.cdv-eyebrow { margin-bottom: 8px; font-size: 11px; line-height: 1; letter-spacing: 0.22em; font-weight: 700; color: var(--dsw-alias-brand-primary); }
.cdv-title { margin: 0; font-size: 34px; line-height: 1.2; font-weight: 700; letter-spacing: 0.02em; }
.cdv-subtitle { margin: 9px 0 0; font-size: 14px; line-height: 1.5; color: var(--dsw-alias-label-secondary); }
.cdv-top-right { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
.cdv-today { font-size: 12px; color: var(--dsw-alias-label-tertiary); white-space: nowrap; }
.cdv-btn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; border: 1px solid transparent; border-radius: 9px; padding: 8px 14px; font: inherit; font-size: 13px; font-weight: 600; line-height: 1.4; cursor: pointer; white-space: nowrap; }
.cdv-btn:focus-visible, .cdv-text-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.cdv-btn:disabled { opacity: 0.55; cursor: default; }
.cdv-btn-primary { background: var(--dsw-alias-button-primary-fill); color: #fff; }
.cdv-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
.cdv-btn-secondary { background: transparent; border-color: var(--dsw-alias-border-l2); color: var(--dsw-alias-label-primary); }
.cdv-btn-secondary:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.cdv-btn-danger { background: var(--dsw-alias-state-error-primary); color: #fff; }
.cdv-btn-danger:hover:not(:disabled) { opacity: 0.88; }
.cdv-bar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 20px; }
.cdv-pill { display: inline-flex; align-items: center; gap: 5px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; padding: 4px 10px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.4; }
.cdv-pill b { color: var(--dsw-alias-label-primary); font-weight: 600; }
.cdv-notice { flex: 1; min-width: 120px; text-align: right; font-size: 12px; color: var(--dsw-alias-state-success-primary); }
.cdv-error { margin: 0 0 18px; border: 1px solid var(--dsw-alias-state-error-primary); border-radius: 10px; padding: 10px 14px; color: var(--dsw-alias-state-error-primary); background: var(--dsw-alias-bg-layer-1); font-size: 13px; }
.cdv-section { margin-top: 24px; }
.cdv-section-head { display: flex; align-items: center; gap: 8px; margin: 0 0 10px; font-size: 13px; font-weight: 700; letter-spacing: 0.06em; color: var(--dsw-alias-label-secondary); }
.cdv-section-count { display: inline-flex; min-width: 20px; height: 20px; padding: 0 6px; align-items: center; justify-content: center; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-tertiary); font-size: 11px; font-weight: 600; letter-spacing: 0; }
.cdv-list { display: flex; flex-direction: column; gap: 10px; }
.cdv-row { display: flex; align-items: center; gap: 18px; padding: 14px 18px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); }
.cdv-row:hover { border-color: var(--dsw-alias-border-l2); box-shadow: var(--dsw-shadow-lv1); }
.cdv-date { flex: 0 0 64px; width: 64px; padding-right: 14px; text-align: center; border-right: 1px solid var(--dsw-alias-border-l1); }
.cdv-date-month { display: block; font-size: 12px; line-height: 1.3; color: var(--dsw-alias-label-secondary); }
.cdv-date-day { display: block; font-size: 27px; line-height: 1.15; font-weight: 700; font-variant-numeric: tabular-nums; }
.cdv-date-week { display: block; font-size: 11px; line-height: 1.3; color: var(--dsw-alias-label-tertiary); }
.cdv-body { flex: 1; min-width: 0; }
.cdv-name { margin: 0; font-size: 17px; line-height: 1.45; font-weight: 600; overflow-wrap: anywhere; }
.cdv-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 5px; font-size: 12px; line-height: 1.4; color: var(--dsw-alias-label-secondary); }
.cdv-time { padding: 1px 6px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 5px; font-variant-numeric: tabular-nums; }
.cdv-expired-tag { display: inline-block; padding: 1px 6px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 5px; font-size: 11px; }
.cdv-side { flex: 0 0 auto; min-width: 108px; text-align: right; }
.cdv-count { display: flex; align-items: baseline; justify-content: flex-end; gap: 4px; white-space: nowrap; }
.cdv-count-pre, .cdv-count-post { font-size: 12px; color: var(--dsw-alias-label-secondary); }
.cdv-count-num { font-size: 30px; line-height: 1.05; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--dsw-alias-brand-primary); }
.cdv-count.is-soon .cdv-count-num { color: var(--dsw-alias-state-warn-primary); }
.cdv-count.is-urgent .cdv-count-num { color: var(--dsw-alias-state-error-primary); }
.cdv-count.is-today .cdv-count-num, .cdv-count.is-today .cdv-count-pre { font-size: 22px; font-weight: 700; color: var(--dsw-alias-brand-primary); }
.cdv-count.is-expired .cdv-count-num, .cdv-count.is-expired .cdv-count-pre, .cdv-count.is-expired .cdv-count-post { color: inherit; }
.cdv-controls { display: flex; justify-content: flex-end; gap: 2px; margin-top: 3px; }
.cdv-text-btn { border: 0; border-radius: 5px; padding: 3px 5px; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 12px; line-height: 1.4; cursor: pointer; }
.cdv-text-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.cdv-text-btn-danger:hover { color: var(--dsw-alias-state-error-primary); }
.cdv-row.is-expired { opacity: 0.55; filter: grayscale(1); background: var(--dsw-alias-bg-layer-2); }
.cdv-row.is-expired .cdv-name { text-decoration: line-through; }
.cdv-empty { padding: 64px 20px; text-align: center; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 14px; color: var(--dsw-alias-label-secondary); }
.cdv-empty-title { margin: 0 0 6px; font-size: 17px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.cdv-empty-text { margin: 0; font-size: 13px; }
.cdv-loading { padding: 30px 0; text-align: center; color: var(--dsw-alias-label-tertiary); font-size: 13px; }
.cdv-overlay { position: fixed; inset: 0; z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 24px; background: var(--dsw-alias-bg-mask-2, rgba(0, 0, 0, 0.42)); }
.cdv-dialog { width: min(480px, 100%); border: 1px solid var(--dsw-alias-border-l2); border-radius: 18px; padding: 24px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); box-shadow: var(--dsw-shadow-lv3, 0 18px 48px rgba(0, 0, 0, 0.24)); }
.cdv-dialog-title { margin: 0; font-size: 21px; font-weight: 700; }
.cdv-dialog-sub { margin: 5px 0 0; font-size: 13px; color: var(--dsw-alias-label-secondary); }
.cdv-field { display: block; margin-top: 16px; }
.cdv-field-label { display: block; margin-bottom: 6px; font-size: 13px; font-weight: 600; }
.cdv-input { display: block; width: 100%; height: 38px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 14px; }
.cdv-input:focus { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.cdv-field-row { display: flex; gap: 12px; }
.cdv-field-row .cdv-field { flex: 1; min-width: 0; }
.cdv-form-error { margin-top: 12px; font-size: 13px; color: var(--dsw-alias-state-error-primary); }
.cdv-dialog-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 22px; }
.cdv-dialog-text { margin: 10px 0 0; font-size: 14px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }
@media (max-width: 600px) { .cdv-page { padding: 24px 14px 48px; } .cdv-top { align-items: flex-start; } .cdv-top-right { align-items: flex-start; } .cdv-row { gap: 10px; padding: 12px; } .cdv-date { flex-basis: 52px; width: 52px; padding-right: 8px; } .cdv-side { min-width: 88px; } .cdv-count-num { font-size: 24px; } }
`

    function parseDate(value) {
      const parts = String(value).split('-').map(Number)
      return new Date(parts[0], parts[1] - 1, parts[2])
    }

    function getDaysLeft(value) {
      const parts = String(value).split('-').map(Number)
      const now = new Date()
      const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
      const target = Date.UTC(parts[0], parts[1] - 1, parts[2])
      return Math.round((target - today) / 86400000)
    }

    function todayText() {
      const now = new Date()
      return now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日 · ' + WEEKDAY_FULL[now.getDay()]
    }

    async function getItems() {
      const response = await fetch(API_PATH, { credentials: 'same-origin', cache: 'no-store' })
      let data = null
      try { data = await response.json() } catch {}
      if (!response.ok || !data || data.ok !== true) {
        throw new Error((data && data.error) || '读取倒数日失败（' + response.status + '）')
      }
      return Array.isArray(data.items) ? data.items : []
    }

    async function postJson(payload) {
      let response
      try {
        response = await fetch(API_PATH, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } catch {
        throw new Error('无法连接到本机服务，请稍后重试')
      }
      let data = null
      try { data = await response.json() } catch {}
      if (!response.ok || !data || data.ok !== true) {
        throw new Error((data && data.error) || '操作失败（' + response.status + '）')
      }
      return data
    }

    function SidebarIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 18
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: props.active ? 2 : 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
        h('rect', { x: 3, y: 5, width: 18, height: 16, rx: 3 }),
        h('path', { d: 'M16 3v4M8 3v4M3 10h18' }),
        h('path', { d: 'M12 13v4l2.5 1.5' })
      )
    }

    function CountdownCounter(props) {
      const days = props.days
      if (days === 0) {
        return h('div', { className: 'cdv-count is-today', 'data-days': days },
          h('span', { className: 'cdv-count-num' }, '今天')
        )
      }
      if (days > 0) {
        const tone = days <= 3 ? ' is-urgent' : days <= 14 ? ' is-soon' : ''
        return h('div', { className: 'cdv-count' + tone, 'data-days': days },
          h('span', { className: 'cdv-count-pre' }, '还有'),
          h('span', { className: 'cdv-count-num' }, days),
          h('span', { className: 'cdv-count-post' }, '天')
        )
      }
      return h('div', { className: 'cdv-count is-expired', 'data-days': days },
        h('span', { className: 'cdv-count-pre' }, '已过期'),
        h('span', { className: 'cdv-count-num' }, Math.abs(days)),
        h('span', { className: 'cdv-count-post' }, '天')
      )
    }

    function CountdownRow(props) {
      const item = props.item
      const days = getDaysLeft(item.date)
      const date = parseDate(item.date)
      const expired = days < 0
      return h('article', { className: 'cdv-row' + (expired ? ' is-expired' : ''), 'data-days': days },
        h('div', { className: 'cdv-date', 'aria-hidden': 'true' },
          h('span', { className: 'cdv-date-month' }, (date.getMonth() + 1) + ' 月'),
          h('span', { className: 'cdv-date-day' }, date.getDate()),
          h('span', { className: 'cdv-date-week' }, WEEKDAY_SHORT[date.getDay()])
        ),
        h('div', { className: 'cdv-body' },
          h('h3', { className: 'cdv-name' }, item.title),
          h('div', { className: 'cdv-meta' },
            h('span', null, item.date + ' ' + WEEKDAY_FULL[date.getDay()]),
            item.time ? h('span', { className: 'cdv-time' }, item.time) : null,
            expired ? h('span', { className: 'cdv-expired-tag' }, '已过期') : null
          )
        ),
        h('div', { className: 'cdv-side' },
          h(CountdownCounter, { days: days }),
          h('div', { className: 'cdv-controls' },
            h('button', { type: 'button', className: 'cdv-text-btn', 'aria-label': '编辑 ' + item.title, onClick: function () { props.onEdit(item) } }, '编辑'),
            h('button', { type: 'button', className: 'cdv-text-btn cdv-text-btn-danger', 'aria-label': '删除 ' + item.title, onClick: function () { props.onDelete(item) } }, '删除')
          )
        )
      )
    }

    function EditorDialog(props) {
      const editing = props.mode === 'edit'
      const source = props.item || null
      const [title, setTitle] = useState(source ? source.title : '')
      const [date, setDate] = useState(source ? source.date : '')
      const [time, setTime] = useState(source ? source.time : '')
      const [error, setError] = useState('')
      const [saving, setSaving] = useState(false)

      useEffect(function () {
        const onKeyDown = function (event) {
          if (event.key === 'Escape' && !saving) props.onCancel()
        }
        window.addEventListener('keydown', onKeyDown)
        return function () { window.removeEventListener('keydown', onKeyDown) }
      }, [saving])

      async function submit(event) {
        event.preventDefault()
        if (saving) return
        if (!title.trim()) { setError('请填写事项名称'); return }
        if (!date) { setError('请选择日期'); return }
        setSaving(true)
        setError('')
        try {
          const data = await postJson({
            action: editing ? 'update' : 'create',
            id: editing && source ? source.id : undefined,
            title: title,
            date: date,
            time: time,
          })
          props.onSaved(data)
        } catch (err) {
          setError(err && err.message ? err.message : String(err))
        } finally {
          setSaving(false)
        }
      }

      return h('div', {
        className: 'cdv-overlay',
        onMouseDown: function (event) { if (event.target === event.currentTarget && !saving) props.onCancel() },
      },
        h('form', { className: 'cdv-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': editing ? '编辑倒数日' : '新建倒数日', onSubmit: submit },
          h('h2', { className: 'cdv-dialog-title' }, editing ? '编辑倒数日' : '新建倒数日'),
          h('p', { className: 'cdv-dialog-sub' }, '写下这件事，还有它的日子。'),
          h('label', { className: 'cdv-field' },
            h('span', { className: 'cdv-field-label' }, '事项名称'),
            h('input', { className: 'cdv-input', type: 'text', value: title, placeholder: '例如：期末考试', autoFocus: true, maxLength: 120, onChange: function (event) { setTitle(event.target.value) } })
          ),
          h('div', { className: 'cdv-field-row' },
            h('label', { className: 'cdv-field' },
              h('span', { className: 'cdv-field-label' }, '日期'),
              h('input', { className: 'cdv-input', type: 'date', value: date, onChange: function (event) { setDate(event.target.value) } })
            ),
            h('label', { className: 'cdv-field' },
              h('span', { className: 'cdv-field-label' }, '时间（可选）'),
              h('input', { className: 'cdv-input', type: 'time', value: time, onChange: function (event) { setTime(event.target.value) } })
            )
          ),
          error ? h('div', { className: 'cdv-form-error', role: 'alert' }, error) : null,
          h('div', { className: 'cdv-dialog-actions' },
            h('button', { type: 'button', className: 'cdv-btn cdv-btn-secondary', disabled: saving, onClick: props.onCancel }, '取消'),
            h('button', { type: 'submit', className: 'cdv-btn cdv-btn-primary', disabled: saving }, saving ? '保存中…' : '保存')
          )
        )
      )
    }

    function DeleteDialog(props) {
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')

      useEffect(function () {
        const onKeyDown = function (event) { if (event.key === 'Escape' && !busy) props.onCancel() }
        window.addEventListener('keydown', onKeyDown)
        return function () { window.removeEventListener('keydown', onKeyDown) }
      }, [busy])

      async function confirm() {
        if (busy) return
        setBusy(true)
        setError('')
        try {
          const data = await postJson({ action: 'delete', id: props.item.id })
          props.onDeleted(data)
        } catch (err) {
          setError(err && err.message ? err.message : String(err))
        } finally {
          setBusy(false)
        }
      }

      return h('div', {
        className: 'cdv-overlay',
        onMouseDown: function (event) { if (event.target === event.currentTarget && !busy) props.onCancel() },
      },
        h('div', { className: 'cdv-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': '删除倒数日' },
          h('h2', { className: 'cdv-dialog-title' }, '删除这条倒数日？'),
          h('p', { className: 'cdv-dialog-text' }, '「' + props.item.title + '」删除后不可恢复。'),
          error ? h('div', { className: 'cdv-form-error', role: 'alert' }, error) : null,
          h('div', { className: 'cdv-dialog-actions' },
            h('button', { type: 'button', className: 'cdv-btn cdv-btn-secondary', disabled: busy, onClick: props.onCancel }, '取消'),
            h('button', { type: 'button', className: 'cdv-btn cdv-btn-danger', disabled: busy, onClick: confirm }, busy ? '删除中…' : '确认删除')
          )
        )
      )
    }

    function App() {
      const [items, setItems] = useState([])
      const [loading, setLoading] = useState(true)
      const [loadError, setLoadError] = useState('')
      const [editor, setEditor] = useState(null)
      const [pendingDelete, setPendingDelete] = useState(null)
      const [notice, setNotice] = useState('')

      useEffect(function () {
        let alive = true
        getItems().then(function (list) {
          if (!alive) return
          setItems(list)
          setLoading(false)
        }).catch(function (err) {
          if (!alive) return
          setLoadError(err && err.message ? err.message : String(err))
          setLoading(false)
        })
        return function () { alive = false }
      }, [])

      useEffect(function () {
        if (!notice) return undefined
        const timer = window.setTimeout(function () { setNotice('') }, 2400)
        return function () { window.clearTimeout(timer) }
      }, [notice])

      const decorated = items.map(function (item) { return { item: item, days: getDaysLeft(item.date) } })
      decorated.sort(function (a, b) {
        if (a.days !== b.days) return a.days - b.days
        if (a.item.date !== b.item.date) return a.item.date < b.item.date ? -1 : 1
        return String(a.item.time || '').localeCompare(String(b.item.time || ''))
      })
      const upcoming = decorated.filter(function (entry) { return entry.days >= 0 })
      const expired = decorated.filter(function (entry) { return entry.days < 0 }).reverse()

      const renderRow = function (entry) {
        return h(CountdownRow, {
          key: entry.item.id,
          item: entry.item,
          onEdit: function (item) { setEditor({ mode: 'edit', item: item }) },
          onDelete: function (item) { setPendingDelete(item) },
        })
      }

      return h('div', { className: 'cdv-page' },
        h('style', null, CSS),
        h('div', { className: 'cdv-container' },
          h('header', { className: 'cdv-top' },
            h('div', null,
              h('div', { className: 'cdv-eyebrow' }, 'COUNTDOWN'),
              h('h1', { className: 'cdv-title' }, '倒数日'),
              h('p', { className: 'cdv-subtitle' }, '把重要的日子放在眼前，一天一天数着过。')
            ),
            h('div', { className: 'cdv-top-right' },
              h('div', { className: 'cdv-today' }, '今天 · ' + todayText()),
              h('button', { type: 'button', className: 'cdv-btn cdv-btn-primary', onClick: function () { setEditor({ mode: 'create' }) } }, '＋ 新建倒数日')
            )
          ),
          h('div', { className: 'cdv-bar' },
            h('span', { className: 'cdv-pill' }, '共 ', h('b', null, items.length), ' 条'),
            upcoming.length > 0 ? h('span', { className: 'cdv-pill' }, '即将到来 ', h('b', null, upcoming.length)) : null,
            expired.length > 0 ? h('span', { className: 'cdv-pill' }, '已过期 ', h('b', null, expired.length)) : null,
            notice ? h('span', { className: 'cdv-notice', role: 'status' }, notice) : null
          ),
          loadError ? h('div', { className: 'cdv-error', role: 'alert' }, loadError) : null,
          loading
            ? h('div', { className: 'cdv-loading' }, '正在读取倒数日…')
            : h(React.Fragment, null,
                upcoming.length > 0 ? h('section', { className: 'cdv-section', 'aria-label': '即将到来' },
                  h('h2', { className: 'cdv-section-head' }, '即将到来', h('span', { className: 'cdv-section-count' }, upcoming.length)),
                  h('div', { className: 'cdv-list' }, upcoming.map(renderRow))
                ) : null,
                expired.length > 0 ? h('section', { className: 'cdv-section', 'aria-label': '已过期' },
                  h('h2', { className: 'cdv-section-head' }, '已过期', h('span', { className: 'cdv-section-count' }, expired.length)),
                  h('div', { className: 'cdv-list' }, expired.map(renderRow))
                ) : null,
                !loading && items.length === 0 ? h('div', { className: 'cdv-empty' },
                  h('p', { className: 'cdv-empty-title' }, '还没有倒数日'),
                  h('p', { className: 'cdv-empty-text' }, '点「新建倒数日」，记下你在等的那一天。')
                ) : null
              )
        ),
        editor ? h(EditorDialog, {
          mode: editor.mode,
          item: editor.item,
          onCancel: function () { setEditor(null) },
          onSaved: function (data) {
            if (data && Array.isArray(data.items)) setItems(data.items)
            setEditor(null)
            setNotice(editor.mode === 'edit' ? '已保存修改' : '已添加倒数日')
          },
        }) : null,
        pendingDelete ? h(DeleteDialog, {
          item: pendingDelete,
          onCancel: function () { setPendingDelete(null) },
          onDeleted: function (data) {
            if (data && Array.isArray(data.items)) setItems(data.items)
            setPendingDelete(null)
            setNotice('已删除')
          },
        }) : null
      )
    }

    return {
      inject: ['slots', 'layout'],
      apply(ctx) {
        ctx.slots.inject('main', function () {
          return ctx.slots.register({ name: 'main', key: PANEL_ID }, App)
        })
        ctx.slots.inject('sidebar.panellist', function () {
          return ctx.slots.register({
            name: 'sidebar.panellist',
            id: PANEL_ID,
            order: 45,
            label: function () { return '倒数日' },
          }, SidebarIcon)
        })

        const layout = ctx.layout
        ctx.effect(function () {
          return function () {
            try {
              const panelInfo = layout.panelInfo
              const info = typeof panelInfo.getSnapshot === 'function'
                ? panelInfo.getSnapshot()
                : typeof panelInfo.get === 'function'
                  ? panelInfo.get()
                  : panelInfo.value
              if (info && info.activePanelId === PANEL_ID) layout.selectPanel(null)
            } catch {}
          }
        }, 'countdown-view: restore conversation on unload')
      },
    }
  },
})
