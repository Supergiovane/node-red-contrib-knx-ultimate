const { expect } = require('chai')
const zlib = require('zlib')
const crypto = require('crypto')
const { importKnxproj } = require('../resources/knxprojImport')
const { deriveEts6Password } = require('../resources/knxprojCrypto')
const { parseEtsProject, addEtsDevices } = require('../nodes/utils/etsProject')

// Minimal ZIP writer: the reader does not check the CRC
// password: AES-256 (WinZip AE-2), written with the cryptography of Node.js to check the one of the package
function encryptAes (data, password) {
  const salt = crypto.randomBytes(16)
  const keys = crypto.pbkdf2Sync(password, salt, 1000, 66, 'sha1')
  const cipher = crypto.createCipheriv('aes-256-ecb', keys.subarray(0, 32), null)
  const content = Buffer.from(data)
  for (let i = 0; i < content.length; i += 16) {
    const counter = Buffer.alloc(16)
    counter.writeUInt32LE(i / 16 + 1, 0)
    const stream = cipher.update(counter)
    for (let j = 0; j < 16 && i + j < content.length; j++) content[i + j] ^= stream[j]
  }
  const code = crypto.createHmac('sha1', keys.subarray(32, 64)).update(content).digest().subarray(0, 10)
  return Buffer.concat([salt, keys.subarray(64), content, code])
}

function zip (files, { password } = {}) {
  const locals = []
  const central = []
  let offset = 0
  Object.keys(files).forEach((name) => {
    const deflated = zlib.deflateRawSync(Buffer.from(files[name]))
    const data = password ? encryptAes(deflated, password) : deflated
    // Extra field of AES: id, size, version 2, "AE", strength 3, deflate
    const extra = password ? Buffer.from([0x01, 0x99, 7, 0, 2, 0, 0x41, 0x45, 3, 8, 0]) : Buffer.alloc(0)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(name.length, 26)
    const entry = Buffer.alloc(46)
    entry.writeUInt32LE(0x02014b50, 0)
    entry.writeUInt16LE(password ? 1 : 0, 8)
    entry.writeUInt16LE(password ? 99 : 8, 10)
    entry.writeUInt32LE(data.length, 20)
    entry.writeUInt16LE(name.length, 28)
    entry.writeUInt16LE(extra.length, 30)
    entry.writeUInt32LE(offset, 42)
    locals.push(local, Buffer.from(name), data)
    central.push(entry, Buffer.from(name), extra)
    offset += 30 + name.length + data.length
  })
  const directory = Buffer.concat(central)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(Object.keys(files).length, 10)
  end.writeUInt32LE(directory.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...locals, directory, end])
}

const APP = 'M-0001_A-0001-01-AAAA'
const installation = `<KNX><Project><Installations><Installation><Topology>
  <Area Address="1"><Line Address="2"><Segment>
    <DeviceInstance Id="P-1_DI-1" Address="3" Name="Actuator &amp; co" ProductRefId="M-0001_H-1_P-1" Hardware2ProgramRefId="M-0001_H-1_HP-0001-01-AAAA">
      <ParameterInstanceRefs><ParameterInstanceRef RefId="P-9_R-9" Value="Kitchen" /></ParameterInstanceRefs>
      <ModuleInstances><ModuleInstance Id="MD-1_M-4_MI-1" RefId="MD-1_M-4"><Arguments>
        <Argument RefId="MD-1_A-1" Value="40" /><Argument RefId="MD-1_A-2" Value="B" /></Arguments></ModuleInstance></ModuleInstances>
      <ComObjectInstanceRefs>
        <ComObjectInstanceRef RefId="O-1_R-10" ReadFlag="Enabled" Links="GA-1 GA-2" />
        <ComObjectInstanceRef RefId="MD-1_M-4_MI-1_O-2-5_R-1" Links="GA-3" />
        <ComObjectInstanceRef RefId="O-7_R-70" />
      </ComObjectInstanceRefs>
    </DeviceInstance>
    <DeviceInstance Id="P-1_DI-2" Address="4" Name="" Description="Old sensor" ProductRefId="M-0001_H-2_P-2" Hardware2ProgramRefId="M-0001_H-2_HP-0002-01-BBBB">
      <ComObjectInstanceRefs><ComObjectInstanceRef RefId="M-0001_A-0002-01-BBBB_O-3_R-3" Text="Movement">
        <Connectors><Send GroupAddressRefId="P-1_GA-1" /></Connectors></ComObjectInstanceRef></ComObjectInstanceRefs>
    </DeviceInstance>
  </Segment></Line></Area></Topology>
  <Locations><Space Type="Room" Name="Hall"><DeviceInstanceRef RefId="P-1_DI-1" /></Space></Locations>
  <GroupAddresses><GroupRanges><GroupRange Name="Lights"><GroupRange Name="Ground floor">
    <GroupAddress Id="P-1_GA-2" Address="2" Name="Lamp &quot;B&quot;" />
    <GroupAddress Id="P-1_GA-1" Address="1" Name="Lamp A" DatapointType="DPST-1-1" />
  </GroupRange></GroupRange><GroupRange Name="Shutters"><GroupAddress Id="P-1_GA-3" Address="2049" Name="Up" DatapointType="DPT-5" />
    <GroupAddress Id="P-1_GA-4" Address="2050" Name="Unused" /></GroupRange></GroupRanges></GroupAddresses>
</Installation></Installations></Project></KNX>`
const files = {
  'knx_master.xml': '<KNX><Manufacturer Id="M-0001" Name="Maker" /></KNX>',
  'M-0001/Hardware.xml': `<KNX><Product Id="M-0001_H-1_P-1" Text="Schalter" /><Hardware2Program Id="M-0001_H-1_HP-0001-01-AAAA"><ApplicationProgramRef RefId="${APP}" /></Hardware2Program>
    <Language Identifier="it-IT"><TranslationElement RefId="M-0001_H-1_P-1"><Translation AttributeName="Text" Text="Interruttore" /></TranslationElement></Language></KNX>`,
  [`M-0001/${APP}.xml`]: `<KNX><Argument Id="${APP}_MD-1_A-1" Name="Base" /><Argument Id="${APP}_MD-1_A-2" Name="Channel" />
    <ComObject Id="${APP}_O-1" Text="Output" FunctionText="Switch" Number="1" ReadFlag="Disabled" WriteFlag="Enabled" CommunicationFlag="Enabled" TransmitFlag="Disabled" UpdateFlag="Disabled" ReadOnInitFlag="Disabled" DatapointType="DPT-1" />
    <ComObject Id="${APP}_MD-1_O-2-5" Text="Shutter {{Channel}}" Number="5" BaseNumber="${APP}_MD-1_A-1" CommunicationFlag="Enabled" WriteFlag="Enabled" DatapointType="DPT-5 DPST-5-1" />
    <ComObjectRef Id="${APP}_O-1_R-10" RefId="${APP}_O-1" Text="Output {{0:A}}" TextParameterRefId="${APP}_P-9_R-9" TransmitFlag="Enabled" DatapointType="DPST-1-1" />
    <ComObjectRef Id="${APP}_MD-1_O-2-5_R-1" RefId="${APP}_MD-1_O-2-5" />
    <Language Identifier="it-IT"><TranslationElement RefId="${APP}_O-1"><Translation AttributeName="FunctionText" Text="Commuta" /></TranslationElement></Language></KNX>`,
  'P-1/project.xml': '<KNX><ProjectInformation Name="Test house" GroupAddressStyle="ThreeLevel" /></KNX>',
  'P-1/0.xml': installation
}
const rejected = (promise) => promise.then(() => { throw new Error('not rejected') }, (error) => error.code)

describe('ETS project (.knxproj) import', () => {
  it('links devices, objects, rooms and flags to the group addresses', async () => {
    const { details, summary } = await importKnxproj(zip(files), { language: 'en-US' })
    const byGa = parseEtsProject(JSON.stringify(details))
    expect(byGa.get('0/0/1')).to.deep.equal([
      { address: '1.2.3', name: 'Actuator & co', product: 'Schalter', manufacturer: 'Maker', room: 'Hall', objectNumber: 1, object: 'Output Kitchen - Switch', flags: 'CRWT--' },
      { address: '1.2.4', name: 'Old sensor', product: '', manufacturer: 'Maker', room: '', objectNumber: 3, object: 'Movement', flags: '' }
    ])
    expect(byGa.get('0/0/2')).to.have.length(1)
    // Module: the number and the channel come from the arguments of the device
    expect(byGa.get('1/0/1')[0]).to.include({ objectNumber: 45, object: 'Shutter B', flags: 'C-W---' })
    expect(byGa.has('1/0/2')).to.equal(false)
    expect(summary).to.deep.equal({ project: 'Test house', groupAddresses: 4, devices: 2, missingDatapoints: 1, datapointsFromObjects: 2, missingPrograms: 1 })
  })

  it('writes the list in the ETS CSV layout, sorted, with the datapoint of the object when it is missing', async () => {
    const rows = (await importKnxproj(zip(files))).csv.split('\n').map((row) => row.split('\t').map((cell) => cell.slice(1, -1)))
    expect(rows.slice(1).map((row) => [row[0], row[1], row[5]])).to.deep.equal([
      ['Lights', '0/-/-', ''], ['Ground floor', '0/0/-', ''], ['Lamp A', '0/0/1', 'DPST-1-1'], ["Lamp 'B'", '0/0/2', 'DPST-1-1'],
      ['Shutters', '1/-/-', ''], ['Shutters', '1/0/-', ''], ['Up', '1/0/1', 'DPST-5-1'], ['Unused', '1/0/2', '']
    ])
  })

  it('uses the texts in the language of the editor', async () => {
    const { details } = await importKnxproj(zip(files), { language: 'it' })
    expect(details.devices[0][2]).to.equal('Interruttore')
    expect(details.links['0/0/1'][0][2]).to.equal('Output Kitchen - Commuta')
  })

  it('derives the password of ETS 6 (values of the xknxproject tests)', () => {
    expect(deriveEts6Password('a')).to.equal('+FAwP4iI7/Pu4WB3HdIHbbFmteLahPAVkjJShKeozAA=')
    expect(deriveEts6Password('Penn¥w1se 🤡')).to.equal('ZjlYlh+eTtoHvFadU7+EKvF4jOdEm7WkP49uanOMMk0=')
  })

  it('opens a project of ETS 6 protected by a password', async () => {
    // Large and random enough to go past 256 blocks of the AES counter
    const comment = '<!--' + crypto.randomBytes(9000).toString('hex') + '-->'
    const inner = zip({ '0.xml': installation + comment, 'project.xml': files['P-1/project.xml'] }, { password: deriveEts6Password('pässword 1') })
    const { 'P-1/0.xml': _xml, 'P-1/project.xml': _project, ...shared } = files
    const project = zip({ ...shared, 'P-1.zip': inner })
    expect(await importKnxproj(project, { password: 'pässword 1' })).to.deep.equal(await importKnxproj(zip(files)))
    expect(await rejected(importKnxproj(project))).to.equal('password')
    expect(await rejected(importKnxproj(project, { password: 'password 1' }))).to.equal('password_wrong')
  })

  it('opens a project of ETS 4 and 5 protected by a password', async () => {
    // 0.xml and project.xml protected by "zip -P test"
    const inner = Buffer.from('UEsDBBQACQAIAEBCn137Hy73fgAAALAAAAAFAAAAMC54bWyHaCcjzgQ51qkK/jn87g/BH4vChMSQs08bPUbXbYyQSxtj2lRLGfwIzV6OvPI0hdYbzM5Vv80kecfZoanOYgfkSLsQ7TdyumjGU9FccIN3nEzTE58+aXyWdBANHjdCtvYuh2G3Ft1C94kpqL6PMiCgtGJFB2U3ISJP2mnHMh1QSwcI+x8u934AAACwAAAAUEsDBAoACQAAAEBCn120a3jrPgAAADIAAAALAAAAcHJvamVjdC54bWyEl7SkZotQ6WcOuXVT09/P0KOzOD36roMz7RAT+I5NGsEmuvGQOK1U6PGpfesa1xpq1p5TGOZIrmYaLs+leFBLBwi0a3jrPgAAADIAAABQSwECHgMUAAkACABAQp9d+x8u934AAACwAAAABQAAAAAAAAABAAAApIEAAAAAMC54bWxQSwECHgMKAAkAAABAQp9dtGt46z4AAAAyAAAACwAAAAAAAAABAAAApIGxAAAAcHJvamVjdC54bWxQSwUGAAAAAAIAAgBsAAAAKAEAAAAA', 'base64')
    const project = zip({ 'P-1.zip': inner })
    const { csv, summary } = await importKnxproj(project, { password: 'test' })
    expect(csv).to.include('"Lamp A"\t"0/0/1"')
    expect(summary.project).to.equal('Old house')
    expect(await rejected(importKnxproj(project))).to.equal('password')
    for (const password of ['wrong', 'Test', 'test ']) expect(await rejected(importKnxproj(project, { password }))).to.equal('password_wrong')
  })

  it('reports unreadable and empty projects', async () => {
    expect(await rejected(importKnxproj(Buffer.from('not a zip, just some text long enough')))).to.equal('invalid')
    expect(await rejected(importKnxproj(zip({ 'other.txt': 'x' })))).to.equal('invalid')
    expect(await rejected(importKnxproj(zip({ 'P-1/0.xml': '<KNX></KNX>' })))).to.equal('empty')
  })

  it('leaves the group address list as it is without details, and never changes the gateway list', () => {
    const list = [{ ga: '0/0/1', dpt: '1.001', devicename: 'Lamp A' }]
    expect(parseEtsProject('').size).to.equal(0)
    expect(parseEtsProject(undefined).size).to.equal(0)
    expect(addEtsDevices(list, new Map())).to.equal(list)
    expect(addEtsDevices(undefined, new Map())).to.equal(undefined)
    const extended = addEtsDevices(list, new Map([['0/0/1', [{ address: '1.1.1' }]]]))
    expect(extended[0].devices).to.have.length(1)
    expect(list[0]).to.not.have.property('devices')
  })
})
