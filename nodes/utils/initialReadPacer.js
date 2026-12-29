'use strict'

const DEFAULT_DELAY_MS = 100
const MAX_DELAY_MS = 5000

// Milliseconds between two initial reads. 0 = no pacing (behaviour up to 8.4.6).
function parseInitialReadDelay (value) {
  if (value === undefined || value === null || value === '') return DEFAULT_DELAY_MS
  const delay = Number(value)
  if (!Number.isFinite(delay) || delay < 0) return DEFAULT_DELAY_MS
  return Math.min(delay, MAX_DELAY_MS)
}

// Hands the initial reads over to the KNX engine one at a time. The engine sends its
// queue in order of arrival, so hundreds of reads queued together would hold back
// every command issued after them. The engine queue itself must not be reordered:
// with Tunnel UDP the sequence number is assigned when the telegram is queued.
function createInitialReadPacer ({ delay, send, isConnected }) {
  let queue = []
  let timer = null

  const clear = () => {
    if (timer !== null) clearTimeout(timer)
    timer = null
    queue = []
  }

  const sendNext = () => {
    timer = null
    if (!isConnected()) return clear()
    const telegram = queue.shift()
    if (telegram === undefined) return
    // Armed also after the last one, so a read added meanwhile keeps the distance.
    timer = setTimeout(sendNext, delay)
    send(telegram)
  }

  const add = (telegram) => {
    if (delay === 0) return send(telegram)
    queue.push(telegram)
    if (timer === null) sendNext()
  }

  return { add, clear }
}

module.exports = { createInitialReadPacer, parseInitialReadDelay }
