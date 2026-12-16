import { randomUUID } from 'node:crypto'

/**
 * Host half of Countdown: stores the list in a small schema-validated DSH storage
 * domain and exposes a same-origin JSON endpoint for the sidebar page.
 */
export const inject = ['webServer', 'storageDomain']

const API_PATH = '/api/dsh-local/dsh-countdown/countdowns'
const DOMAIN_NAME = 'dsh_countdown'
const TABLE_NAME = 'items'
const MAX_BODY_LENGTH = 64 * 1024

function dateAfterDays(days) {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + days)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return year + '-' + month + '-' + day
}

class BadRequest extends Error {}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

function isValidTime(value) {
  return value === '' || (typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value))
}

/** Minimal zod-shaped value schema for a stored countdown record. */
const itemSchema = {
  parse(value) {
    if (value === null || typeof value !== 'object') throw new Error('invalid countdown record')
    if (typeof value.id !== 'string' || value.id.length === 0) throw new Error('invalid countdown record: id')
    if (typeof value.title !== 'string' || value.title.trim().length === 0) throw new Error('invalid countdown record: title')
    if (!isValidDate(value.date)) throw new Error('invalid countdown record: date')
    if (!isValidTime(value.time)) throw new Error('invalid countdown record: time')
    if (typeof value.createdAt !== 'number' || !Number.isFinite(value.createdAt)) throw new Error('invalid countdown record: createdAt')
    return value
  },
}

const globalSchema = {
  parse(value) {
    if (value === null || typeof value !== 'object' || typeof value.seeded !== 'boolean') {
      throw new Error('invalid countdown global')
    }
    return value
  },
  safeParse(value) {
    try {
      this.parse(value)
      return { success: true }
    } catch {
      return { success: false }
    }
  },
}

const DOMAIN_SPEC = {
  name: DOMAIN_NAME,
  version: 1,
  layout: 'single',
  global: { schema: globalSchema, initial: { seeded: false } },
  tables: { [TABLE_NAME]: { valueSchema: itemSchema } },
}

function cleanTitle(value) {
  if (typeof value !== 'string') throw new BadRequest('请填写事项名称')
  const title = value.trim()
  if (!title) throw new BadRequest('请填写事项名称')
  if (title.length > 120) throw new BadRequest('事项名称不能超过 120 个字')
  return title
}

function cleanDate(value) {
  if (!isValidDate(value)) throw new BadRequest('请选择有效的日期（YYYY-MM-DD）')
  return value
}

function cleanTime(value) {
  const time = typeof value === 'string' ? value.trim() : ''
  if (!isValidTime(time)) throw new BadRequest('时间格式应为 HH:MM')
  return time
}

function sortItems(items) {
  return items.slice().sort((a, b) => {
    const left = `${a.date} ${a.time || ''}`
    const right = `${b.date} ${b.time || ''}`
    if (left !== right) return left < right ? -1 : 1
    return a.title.localeCompare(b.title, 'zh-CN')
  })
}

function listItems(table) {
  const items = []
  for (const [, value] of table.entries()) items.push(value)
  return sortItems(items)
}

function sendJson(response, status, payload) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  response.end(JSON.stringify(payload))
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let data = ''
    let oversized = false
    request.setEncoding('utf8')
    request.on('data', (chunk) => {
      // Stop buffering immediately, but keep draining the stream so the 400
      // response can still reach the caller instead of destroying the socket.
      if (oversized) return
      data += chunk
      if (data.length > MAX_BODY_LENGTH) {
        data = ''
        oversized = true
        reject(new BadRequest('请求内容过大'))
      }
    })
    request.on('end', () => {
      if (!data) return resolve({})
      try {
        resolve(JSON.parse(data))
      } catch {
        reject(new BadRequest('请求内容不是有效的 JSON'))
      }
    })
    request.on('error', reject)
  })
}

async function handleRequest(table, request, response, ctx) {
  try {
    if (request.method === 'GET') {
      sendJson(response, 200, { ok: true, items: listItems(table) })
      return
    }
    if (request.method !== 'POST') {
      response.writeHead(405, { allow: 'GET, POST', 'content-type': 'application/json; charset=utf-8' })
      response.end(JSON.stringify({ ok: false, error: '方法不支持' }))
      return
    }

    const body = await readJson(request)
    if (body === null || typeof body !== 'object' || Array.isArray(body)) throw new BadRequest('请求内容无效')

    if (body.action === 'create') {
      const title = cleanTitle(body.title)
      const date = cleanDate(body.date)
      const time = cleanTime(body.time || '')
      const item = { id: randomUUID(), title, date, time, createdAt: Date.now() }
      await table.put(item.id, item)
      sendJson(response, 200, { ok: true, item, items: listItems(table) })
      return
    }

    if (body.action === 'update') {
      const id = typeof body.id === 'string' ? body.id : ''
      const existing = id ? table.get(id) : undefined
      if (!existing) throw new BadRequest('没有找到要修改的条目')
      const title = cleanTitle(body.title)
      const date = cleanDate(body.date)
      const time = cleanTime(body.time || '')
      const item = { ...existing, title, date, time, updatedAt: Date.now() }
      await table.put(id, item)
      sendJson(response, 200, { ok: true, item, items: listItems(table) })
      return
    }

    if (body.action === 'delete') {
      const id = typeof body.id === 'string' ? body.id : ''
      const existing = id ? table.get(id) : undefined
      if (!existing) throw new BadRequest('没有找到要删除的条目')
      await table.delete(id)
      sendJson(response, 200, { ok: true, items: listItems(table) })
      return
    }

    throw new BadRequest('未知的操作')
  } catch (error) {
    const status = error instanceof BadRequest ? 400 : 500
    const message = error instanceof BadRequest ? error.message : '服务器内部错误'
    if (!(error instanceof BadRequest)) ctx?.logger?.warn?.('[dsh-countdown] request failed:', error)
    if (!response.headersSent) sendJson(response, status, { ok: false, error: message })
    else response.end()
  }
}

// Generic examples only. Dates are computed when the domain is first seeded
// so the sample list remains useful instead of turning into stale entries.
function initialItems() {
  return [
    { id: 'example-today', date: dateAfterDays(0), time: '18:00', title: '今天的小目标' },
    { id: 'example-deadline', date: dateAfterDays(7), time: '23:59', title: '项目提交截止' },
    { id: 'example-exam', date: dateAfterDays(30), time: '09:00', title: '期末考试' },
    { id: 'example-trip', date: dateAfterDays(90), time: '', title: '期待已久的旅行' },
    { id: 'example-finished', date: dateAfterDays(-3), time: '', title: '已经完成的任务' },
  ]
}

export async function apply(ctx) {
  const domain = await ctx.storageDomain.open(DOMAIN_SPEC)
  const table = domain.table(TABLE_NAME)

  ctx.effect(() => () => {
    void domain.close().catch(() => {})
  }, 'countdown-view: close storage domain')

  const global = domain.global.get()
  if (!global.seeded) {
    await Promise.all(initialItems().map((item) => table.put(item.id, { ...item, createdAt: 0 })))
    await domain.global.set({ seeded: true })
  }

  ctx.effect(
    () => ctx.webServer.register({ kind: 'exact', path: API_PATH, handler: (request, response) => handleRequest(table, request, response, ctx) }),
    'countdown-view: countdown state api',
  )
}
