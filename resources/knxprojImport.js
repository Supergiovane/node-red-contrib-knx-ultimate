/* Reads an ETS project (.knxproj) in the browser: the file never leaves the PC.
 * ZIP reader and XML scanner come from the "KNX Device Creator for Home Assistant" tool of maxsupervibe.com.
 *
 * importKnxproj() returns:
 *  - csv: the group addresses, as in the ETS CSV export (3/1), for the gateway's ETS list
 *  - details: the devices and communication objects linked to each group address (see nodes/utils/etsProject.js)
 */
(function (root, factory) {
  // In the browser, load knxprojCrypto.js first
  const api = factory(typeof module === 'object' && module.exports ? require('./knxprojCrypto') : root.KNXUltimateKnxprojCrypto)
  if (typeof module === 'object' && module.exports) module.exports = api
  if (root) root.KNXUltimateKnxprojImport = api
}(typeof window !== 'undefined' ? window : globalThis, function (crypto) {
  // The code is one of the knxUltimate-config.ets.knxproj_error_* translations.
  class KnxprojError extends Error {
    constructor (code, detail) {
      super(detail ? code + ': ' + detail : code)
      this.code = code
    }
  }

  /* ---------- ZIP ---------- */
  const u16 = (b, o) => b[o] | (b[o + 1] << 8)
  const u32 = (b, o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16)) + b[o + 3] * 0x1000000

  // password: a function that returns the one to use for ETS 6 (AES) or for ETS 4 and 5 (ZipCrypto)
  function openZip (input, password) {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input)
    let eocd = -1
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
      if (u32(bytes, i) === 0x06054b50) { eocd = i; break }
    }
    if (eocd < 0) throw new KnxprojError('invalid')
    const entries = new Map()
    const decoder = new TextDecoder('utf-8')
    let p = u32(bytes, eocd + 16)
    for (let n = u16(bytes, eocd + 10); n > 0; n--) {
      if (u32(bytes, p) !== 0x02014b50) throw new KnxprojError('invalid')
      const nameLength = u16(bytes, p + 28)
      const name = decoder.decode(bytes.subarray(p + 46, p + 46 + nameLength)).replace(/\\/g, '/')
      const extraEnd = p + 46 + nameLength + u16(bytes, p + 30)
      const entry = { flags: u16(bytes, p + 8), method: u16(bytes, p + 10), size: u32(bytes, p + 20), offset: u32(bytes, p + 42) }
      // Byte that checks a ZipCrypto password: from the time when the CRC is written after the data, otherwise from the CRC
      entry.check = entry.flags & 8 ? bytes[p + 13] : bytes[p + 19]
      for (let x = p + 46 + nameLength; x + 4 <= extraEnd; x += 4 + u16(bytes, x + 2)) {
        if (u16(bytes, x) === 0x9901) { // AES: strength and real compression method
          entry.aes = bytes[x + 8]
          entry.method = u16(bytes, x + 9)
        }
      }
      entries.set(name, entry)
      p = extraEnd + u16(bytes, p + 32)
    }

    function stream (name) {
      const entry = entries.get(name)
      if (!entry) throw new KnxprojError('invalid', name)
      if (entry.method !== 0 && entry.method !== 8) throw new KnxprojError('invalid', name)
      const start = entry.offset + 30 + u16(bytes, entry.offset + 26) + u16(bytes, entry.offset + 28)
      let data = bytes.subarray(start, start + entry.size)
      if (entry.flags & 1) {
        if (!password) throw new KnxprojError('password')
        data = entry.aes ? crypto.decryptAes(data, password('ets6'), entry.aes) : crypto.decryptZipCrypto(data, password('ets5'), entry.check)
        if (!data) throw new KnxprojError('password_wrong')
      }
      const source = new Blob([data]).stream()
      if (entry.method === 0) return source
      if (typeof DecompressionStream === 'undefined') throw new KnxprojError('browser')
      return source.pipeThrough(new DecompressionStream('deflate-raw'))
    }

    // The application programs can be larger than 90 MB once unpacked: they are read in pieces.
    async function eachChunk (name, onText) {
      const reader = stream(name).getReader()
      const text = new TextDecoder('utf-8')
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        onText(text.decode(value, { stream: true }))
      }
      onText(text.decode())
    }

    return {
      names: () => Array.from(entries.keys()),
      has: (name) => entries.has(name),
      read: async (name) => new Uint8Array(await new Response(stream(name)).arrayBuffer()),
      text: async (name) => new TextDecoder('utf-8').decode(await new Response(stream(name)).arrayBuffer()),
      eachChunk
    }
  }

  /* ---------- XML ---------- */
  const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
  function decodeEntities (text) {
    if (text.indexOf('&') < 0) return text
    return text.replace(/&(#x[0-9a-fA-F]+|#\d+|\w+);/g, (match, e) => {
      if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
      return ENTITIES[e] !== undefined ? ENTITIES[e] : match
    })
  }

  function parseAttributes (text) {
    const attributes = {}
    const pattern = /([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g
    let match
    while ((match = pattern.exec(text))) attributes[match[1]] = decodeEntities(match[2] !== undefined ? match[2] : match[3])
    return attributes
  }

  // Calls onStart(name, attributes) and onEnd(name) for the elements in the list, and skips all the others.
  function createXmlScanner (names, onStart, onEnd = () => {}) {
    const wanted = new RegExp('<(/?)(?:\\w+:)?(' + names.join('|') + ')(?=[\\s/>])((?:[^>"\']|"[^"]*"|\'[^\']*\')*)>', 'g')
    let pending = ''
    return (chunk) => {
      pending += chunk
      // The last tag may continue in the next chunk
      const end = chunk === '' ? pending.length : pending.lastIndexOf('<')
      if (end < 1) return
      const text = pending.slice(0, end)
      pending = pending.slice(end)
      wanted.lastIndex = 0
      let match
      while ((match = wanted.exec(text))) {
        if (match[1]) { onEnd(match[2]); continue }
        onStart(match[2], parseAttributes(match[3]))
        if (match[3].endsWith('/')) onEnd(match[2])
      }
    }
  }

  function scanXml (text, names, onStart, onEnd) {
    const scan = createXmlScanner(names, onStart, onEnd)
    scan(text)
    scan('')
  }

  /* ---------- helpers ---------- */
  const clean = (text) => String(text || '').replace(/\s+/g, ' ').trim()
  const lastPart = (id) => String(id || '').slice(String(id || '').lastIndexOf('_') + 1)
  // The gateway works with three levels, whatever the style of the ETS project is
  const formatGA = (raw) => `${raw >> 11}/${(raw >> 8) & 7}/${raw & 255}`
  // ETS can list several datapoints: the first one with a subtype wins ("DPT-1 DPST-1-1")
  const pickDatapoint = (text) => {
    const list = String(text || '').split(/\s+/).filter(Boolean)
    return list.find((dpt) => /^DPST-/i.test(dpt)) || list[0] || ''
  }
  const FLAGS = [['CommunicationFlag', 'C'], ['ReadFlag', 'R'], ['WriteFlag', 'W'], ['TransmitFlag', 'T'], ['UpdateFlag', 'U'], ['ReadOnInitFlag', 'I']]
  const MODULE_INSTANCE = /_M-\d+_MI-\d+/g

  /* ---------- 0.xml: group addresses, topology, devices, rooms ---------- */
  function parseInstallation (xml) {
    const groups = []
    const ranges = []
    const devices = []
    const roomOfDevice = new Map()
    const spaces = []
    let area = ''
    let line = ''
    let device = null
    let object = null
    let moduleInstance = ''

    const names = ['GroupRange', 'GroupAddress', 'Space', 'BuildingPart', 'DeviceInstanceRef', 'Area', 'Line', 'DeviceInstance',
      'ParameterInstanceRef', 'ModuleInstance', 'Argument', 'ComObjectInstanceRef', 'Send', 'Receive']
    scanXml(xml, names, (name, a) => {
      switch (name) {
        case 'GroupRange':
          ranges.push(clean(a.Name))
          break
        case 'GroupAddress':
          groups.push({ id: lastPart(a.Id), raw: Number(a.Address), name: clean(a.Name), dpt: pickDatapoint(a.DatapointType), ranges: ranges.slice() })
          break
        case 'Space':
        case 'BuildingPart': // ETS 4 and 5
          spaces.push({ name: clean(a.Name), cabinet: a.Type === 'DistributionBoard' })
          break
        case 'DeviceInstanceRef': {
          const space = spaces[spaces.length - 1]
          const parent = spaces[spaces.length - 2]
          if (space) roomOfDevice.set(a.RefId, space.cabinet && parent ? parent.name + ' / ' + space.name : space.name)
          break
        }
        case 'Area': area = a.Address; break
        case 'Line': line = a.Address; break
        case 'DeviceInstance':
          device = {
            id: a.Id,
            address: a.Address !== undefined && area !== '' && line !== '' ? `${area}.${line}.${a.Address}` : '',
            name: clean(a.Name) || clean(a.Description),
            product: a.ProductRefId || '',
            program: a.Hardware2ProgramRefId || '',
            parameters: new Map(),
            arguments: new Map(),
            objects: []
          }
          devices.push(device)
          break
        case 'ParameterInstanceRef':
          if (device && a.RefId) device.parameters.set(a.RefId, a.Value || '')
          break
        case 'ModuleInstance': moduleInstance = a.Id || ''; break
        case 'Argument':
          if (device) device.arguments.set(moduleInstance + '|' + a.RefId, a.Value || '')
          break
        case 'ComObjectInstanceRef':
          if (!device) break
          object = { ref: a.RefId || '', attributes: a, links: String(a.Links || '').split(/\s+/).filter(Boolean).map(lastPart) }
          device.objects.push(object)
          break
        case 'Send': // ETS 4 and 5: <Connectors><Send GroupAddressRefId=""/><Receive .../></Connectors>
        case 'Receive':
          if (object && a.GroupAddressRefId) object.links.push(lastPart(a.GroupAddressRefId))
          break
        default:
      }
    }, (name) => {
      if (name === 'GroupRange') ranges.pop()
      else if (name === 'Space' || name === 'BuildingPart') spaces.pop()
      else if (name === 'Area') area = ''
      else if (name === 'Line') line = ''
      else if (name === 'DeviceInstance') device = null
      else if (name === 'ComObjectInstanceRef') object = null
    })
    devices.forEach((item) => {
      item.room = roomOfDevice.get(item.id) || ''
      item.objects = item.objects.filter((entry) => entry.links.length > 0)
    })
    groups.sort((x, y) => x.raw - y.raw)
    return { groups, devices: devices.filter((item) => item.objects.length > 0) }
  }

  // Keeps the text in the language of the editor, when the manufacturer supplies it
  function createTranslator (language, targets) {
    const wanted = String(language || '').toLowerCase().split('-')[0]
    let active = false
    let target = null
    return (name, a) => {
      if (name === 'Language') active = wanted !== '' && String(a.Identifier || '').toLowerCase().split('-')[0] === wanted
      else if (name === 'TranslationElement') target = active ? targets.get(a.RefId) : null
      else if (name === 'Translation' && target && a.Text) target[a.AttributeName] = a.Text
    }
  }

  /* ---------- application program: names and default flags of the communication objects ---------- */
  async function readProgram (zip, programId, references, language) {
    const items = new Map() // Id -> attributes of ComObjectRef and ComObject
    references.forEach((id) => {
      items.set(id, null)
      items.set(id.replace(/_R-\d+$/, ''), null)
    })
    const argumentIds = new Map() // "MD-1|argCH" -> "MD-1_A-1"
    const translate = createTranslator(language, items)
    const scan = createXmlScanner(['ComObject', 'ComObjectRef', 'Argument', 'Language', 'TranslationElement', 'Translation'], (name, a) => {
      if (name === 'ComObject' || name === 'ComObjectRef') {
        if (items.has(a.Id)) items.set(a.Id, a)
      } else if (name === 'Argument') {
        if (a.Id && a.Name) {
          const id = a.Id.slice(programId.length + 1)
          argumentIds.set(id.replace(/_A-\d+$/, '') + '|' + a.Name, id)
        }
      } else translate(name, a)
    })
    await zip.eachChunk(programId.split('_')[0] + '/' + programId + '.xml', scan)
    return { id: programId, items, argumentIds }
  }

  function moduleArgument (device, reference, argumentId) {
    // "MD-2_M-13_MI-1_O-2-0_R-1": the arguments belong to the instance "MD-2_M-13_MI-1"
    const instance = (/^.*_MI-\d+/.exec(reference) || [''])[0]
    return device.arguments.get(instance + '|' + argumentId)
  }

  function resolveText (text, program, device, reference, attributes) {
    if (!text || text.indexOf('{{') < 0) return clean(text)
    const resolved = text.replace(/\{\{([^}:]*)(?::([^}]*))?\}\}/g, (match, key, fallback) => {
      if (/^\d+$/.test(key)) { // The text of a parameter of the device
        const parameter = String(attributes.TextParameterRefId || '').slice(program.id.length + 1)
        const instance = (/^.*_MI-\d+/.exec(reference) || [''])[0]
        const inModule = instance ? parameter.replace(/^MD-\d+(?:_SM-\d+)*/, instance) : parameter
        return device.parameters.get(inModule) || device.parameters.get(program.id + '_' + inModule) || (fallback === '...' ? '' : fallback) || ''
      }
      const definition = reference.replace(MODULE_INSTANCE, '').replace(/_?O-.*$/, '')
      return moduleArgument(device, reference, program.argumentIds.get(definition + '|' + key)) || ''
    })
    // An empty text leaves "Central function 1 () - Input"
    return clean(resolved.replace(/\(\s*\)/g, '').replace(/^\s*[-:]\s*|\s*[-:]\s*$/g, ''))
  }

  function describeObject (object, program, device) {
    const own = object.attributes
    let shared = {}
    let base = {}
    const reference = program && object.ref.startsWith(program.id + '_') ? object.ref.slice(program.id.length + 1) : object.ref
    if (program) {
      const id = program.id + '_' + reference.replace(MODULE_INSTANCE, '')
      shared = program.items.get(id) || {}
      base = program.items.get(shared.RefId) || program.items.get(id.replace(/_R-\d+$/, '')) || {}
    }
    const known = Boolean(base.Id)
    const pick = (key) => own[key] || shared[key] || base[key] || ''
    const textOf = (key) => own[key] ? clean(own[key]) : program ? resolveText(shared[key] || base[key], program, device, reference, { ...base, ...shared }) : ''
    let number = (/(?:^|_)O-(?:\d+-)?(\d+)/.exec(reference) || [])[1]
    if (base.Number !== undefined) {
      number = Number(base.Number)
      if (base.BaseNumber) number += Number(moduleArgument(device, reference, base.BaseNumber.slice(program.id.length + 1)) || 0)
    }
    const texts = [textOf('Text'), textOf('FunctionText')].filter((text, index, list) => text && list.indexOf(text) === index)
    return {
      number: Number(number),
      text: texts.join(' - ') || clean(own.Description),
      // Without the application program only the flags changed in ETS are known: better none than wrong ones
      flags: known ? FLAGS.map(([key, letter]) => pick(key) === 'Enabled' ? letter : '-').join('') : '',
      dpt: pickDatapoint(own.DatapointType) || pickDatapoint(shared.DatapointType) || pickDatapoint(base.DatapointType)
    }
  }

  /* ---------- .knxproj ---------- */
  async function openProject (buffer, password) {
    const zip = openZip(buffer)
    const names = zip.names()
    const direct = names.find((name) => /^P-[0-9A-F]+\/0\.xml$/i.test(name))
    if (direct) return { zip, project: zip, folder: direct.split('/')[0] + '/' }
    const nested = names.find((name) => /^P-[0-9A-F]+\.zip$/i.test(name))
    if (!nested) throw new KnxprojError('invalid')
    let derived
    const project = openZip(await zip.read(nested), password
      ? (version) => {
          if (version === 'ets5') return password
          if (!derived) derived = crypto.deriveEts6Password(password)
          return derived
        }
      : undefined)
    return { zip, project, folder: '' }
  }

  async function importKnxproj (buffer, { language = 'en', fileName = '', password = '', onProgress = () => {} } = {}) {
    const { zip, project, folder } = await openProject(buffer, password)
    let xml
    try {
      xml = await project.text(folder + '0.xml')
    } catch (error) {
      // ETS 4 and 5: a wrong password can pass the only check there is, then the content cannot be unpacked
      if (project !== zip && password && !(error instanceof KnxprojError)) throw new KnxprojError('password_wrong')
      throw error
    }
    const installation = parseInstallation(xml)
    let projectName = ''
    const information = [folder + 'project.xml', folder + 'Project.xml'].find((name) => project.has(name)) // Capital in ETS 4
    if (information) {
      scanXml(await project.text(information), ['ProjectInformation'], (name, a) => { projectName = clean(a.Name) })
    }

    // Manufacturers and products
    const manufacturers = new Map()
    if (zip.has('knx_master.xml')) {
      await zip.eachChunk('knx_master.xml', createXmlScanner(['Manufacturer'], (name, a) => { if (a.Id && a.Name) manufacturers.set(a.Id, clean(a.Name)) }))
    }
    const products = new Map()
    const programOfHardware = new Map()
    for (const id of new Set(installation.devices.map((device) => device.product.split('_')[0]))) {
      if (!zip.has(id + '/Hardware.xml')) continue
      let hardware = ''
      const translate = createTranslator(language, products)
      await zip.eachChunk(id + '/Hardware.xml', createXmlScanner(['Product', 'Hardware2Program', 'ApplicationProgramRef', 'Language', 'TranslationElement', 'Translation'], (name, a) => {
        if (name === 'Product') products.set(a.Id, a)
        else if (name === 'Hardware2Program') hardware = a.Id
        else if (name === 'ApplicationProgramRef') programOfHardware.set(hardware, a.RefId)
        else translate(name, a)
      }))
    }

    // Each application program is read once, looking only for the objects in use
    const references = new Map()
    installation.devices.forEach((device) => {
      device.programId = programOfHardware.get(device.program) || device.program.replace(/_H-.*_HP-/, '_A-')
      if (!device.programId) return
      if (!references.has(device.programId)) references.set(device.programId, new Set())
      device.objects.forEach((object) => {
        const reference = object.ref.startsWith(device.programId + '_') ? object.ref : device.programId + '_' + object.ref
        references.get(device.programId).add(reference.replace(MODULE_INSTANCE, ''))
      })
    })
    const programs = new Map()
    let done = 0
    for (const [programId, wanted] of references) {
      onProgress(++done, references.size)
      if (zip.has(programId.split('_')[0] + '/' + programId + '.xml')) programs.set(programId, await readProgram(zip, programId, wanted, language))
    }

    // Details: strings used once in "devices", then referenced by index
    const details = { version: 1, project: projectName || fileName.replace(/\.knxproj$/i, ''), devices: [], links: {} }
    const groupById = new Map(installation.groups.map((group) => [group.id, group]))
    let missingPrograms = 0
    installation.devices.forEach((device) => {
      const product = products.get(device.product) || {}
      const program = programs.get(device.programId)
      if (!program) missingPrograms++
      const index = details.devices.push([device.address, device.name || clean(product.Text), clean(product.Text), manufacturers.get(device.product.split('_')[0]) || '', device.room]) - 1
      device.objects.forEach((object) => {
        const info = describeObject(object, program, device)
        new Set(object.links).forEach((id) => {
          const group = groupById.get(id)
          if (!group) return
          const ga = formatGA(group.raw)
          if (!details.links[ga]) details.links[ga] = []
          details.links[ga].push([index, info.number, info.text, info.flags])
          // The group address has no datapoint: use the one of its communication objects
          if (!/^DPST-/i.test(group.dpt) && info.dpt && (group.dpt === '' || /^DPST-/i.test(info.dpt)) &&
            (group.dpt === '' || info.dpt.split('-')[1] === group.dpt.split('-')[1])) {
            group.dpt = info.dpt
            group.dptFromObject = true
          }
        })
      })
    })
    if (installation.groups.length === 0) throw new KnxprojError('empty')
    return {
      csv: buildCsv(installation.groups),
      details,
      summary: {
        project: details.project,
        groupAddresses: installation.groups.length,
        devices: details.devices.length,
        missingDatapoints: installation.groups.filter((group) => !group.dpt).length,
        datapointsFromObjects: installation.groups.filter((group) => group.dptFromObject).length,
        missingPrograms
      }
    }
  }

  // Same layout as the ETS CSV export 3/1, tab separated: the gateway reads it as it always did
  function buildCsv (groups) {
    const cell = (text) => '"' + clean(text).replace(/"/g, "'") + '"'
    const row = (name, address, dpt = '') => [name, address, '', '', '', dpt, 'Auto'].map(cell).join('\t')
    const rows = [['Group name', 'Address', 'Central', 'Unfiltered', 'Description', 'DatapointType', 'Security'].map(cell).join('\t')]
    let main = null
    let middle = null
    groups.forEach((group) => {
      const [m, s] = formatGA(group.raw).split('/')
      // Projects with two or free levels do not have all the names: the number takes their place
      if (m !== main) rows.push(row(group.ranges[0] || m, `${m}/-/-`))
      if (m !== main || s !== middle) rows.push(row(group.ranges[1] || group.ranges[0] || `${m}/${s}`, `${m}/${s}/-`))
      main = m
      middle = s
      rows.push(row(group.name || formatGA(group.raw), formatGA(group.raw), group.dpt))
    })
    return rows.join('\n')
  }

  return { importKnxproj, KnxprojError }
}))
