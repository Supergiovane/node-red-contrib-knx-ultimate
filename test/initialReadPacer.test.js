const { expect } = require('chai')
const fs = require('fs')
const path = require('path')
const vm = require('vm')
const { createInitialReadPacer, parseInitialReadDelay } = require('../nodes/utils/initialReadPacer')

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

describe('initialReadPacer', () => {
  it('parses the configured delay', () => {
    for (const value of [undefined, null, '', 'abc', -5]) expect(parseInitialReadDelay(value)).to.equal(100)
    expect(parseInitialReadDelay('250')).to.equal(250)
    expect(parseInitialReadDelay('0')).to.equal(0)
    expect(parseInitialReadDelay(999999)).to.equal(5000)
  })

  it('sends one read at a time, in order', async () => {
    const sent = []
    const pacer = createInitialReadPacer({ delay: 20, send: (t) => sent.push(t), isConnected: () => true })
    ;[1, 2, 3].forEach(pacer.add)
    expect(sent).to.deep.equal([1])
    await wait(150)
    expect(sent).to.deep.equal([1, 2, 3])
  })

  it('sends everything at once with delay 0', () => {
    const sent = []
    const pacer = createInitialReadPacer({ delay: 0, send: (t) => sent.push(t), isConnected: () => true })
    ;[1, 2, 3].forEach(pacer.add)
    expect(sent).to.deep.equal([1, 2, 3])
  })

  it('drops the pending reads when cleared or disconnected, and starts again afterwards', async () => {
    const sent = []
    let connected = true
    const pacer = createInitialReadPacer({ delay: 10, send: (t) => sent.push(t), isConnected: () => connected })
    ;[1, 2].forEach(pacer.add)
    pacer.clear()
    await wait(40)
    expect(sent).to.deep.equal([1])
    ;[3, 4].forEach(pacer.add)
    connected = false
    await wait(40)
    connected = true
    pacer.add(5)
    await wait(40)
    expect(sent).to.deep.equal([1, 3, 5])
  })

  it('lets a command overtake the reads of a Universal node with a large ETS list', async () => {
    // Real gateway code: initial read dispatcher and telegram output, with a fake engine.
    const source = fs.readFileSync(path.join(__dirname, '../nodes/knxUltimate-config.js'), 'utf8')
    const slice = (from, to) => {
      const start = source.indexOf(from)
      const end = source.indexOf(to, start)
      expect(start).to.be.greaterThan(-1)
      expect(end).to.be.greaterThan(start)
      return source.slice(start, end)
    }
    const engine = []
    const warnings = []
    const universal = { id: 'u', initialread: 1, listenallga: true }
    const node = {
      linkStatus: 'connected',
      nodeClients: [universal],
      csv: Array.from({ length: 852 }, (_, i) => ({ ga: `1/${i >> 8}/${i & 255}` })),
      warn: (text) => warnings.push(text),
      knxConnection: {
        clearToSend: true,
        read: (ga) => engine.push('read'),
        write: (ga) => engine.push('write')
      }
    }
    node.initialReadPacer = createInitialReadPacer({
      delay: 5,
      send: (telegram) => node.sendKNXTelegramToKNXEngine(telegram),
      isConnected: () => node.linkStatus === 'connected'
    })
    const sandbox = {
      node,
      loadExposedGAs: () => {},
      getUniversalNodeAcceptedGAs: () => null,
      payloadRounder: { Manipulate: (_node, payload) => payload },
      RED: { nodes: { getNode: () => universal } }
    }
    vm.runInNewContext(
      slice('    function DoInitialReadFromKNXBusOrFile () {', '\n    // 01/02/2020 Dinamic change') +
      slice('    node.sendKNXTelegramToKNXEngine = ', '\n    node.') +
      '\nDoInitialReadFromKNXBusOrFile()', sandbox)

    const write = { grpaddr: '2/0/1', payload: true, dpt: '1.001', outputtype: 'write' }
    node.sendKNXTelegramToKNXEngine(write)
    expect(engine).to.deep.equal(['read', 'write'])
    await wait(60)
    expect(engine.length).to.be.greaterThan(3)

    node.linkStatus = 'disconnected'
    node.sendKNXTelegramToKNXEngine(write)
    node.sendKNXTelegramToKNXEngine(write)
    expect(warnings).to.have.length(1)
    const count = engine.length
    await wait(30)
    expect(engine).to.have.length(count)
  })
})
