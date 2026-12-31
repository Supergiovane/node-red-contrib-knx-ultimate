// Every label and "?" explanation of the editors must exist in all the languages.
const { expect } = require('chai')
const fs = require('fs')
const path = require('path')

const root = path.join(__dirname, '..')
const languages = ['en', 'it', 'de', 'fr', 'es', 'zh-CN']
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const lookup = (object, key) => key.split('.').reduce((value, part) => (value === undefined || value === null ? undefined : value[part]), object)

function usedKeys (html) {
  const keys = new Set()
  for (const match of html.matchAll(/data-(?:i18n|help)="([^"]+)"/g)) {
    match[1].split(';').forEach(key => keys.add(key.replace(/^\[[^\]]*\]/, '').trim()))
  }
  return [...keys].filter(key => key && !key.includes(':') && !key.startsWith('common.'))
}

function missing (keys, file) {
  const catalog = JSON.parse(read(file))
  // The nodes write the keys of data-help without their own name
  const nodeType = path.basename(file, '.json')
  return keys.filter(key => typeof lookup(catalog, key) !== 'string' && typeof lookup(catalog, `${nodeType}.${key}`) !== 'string')
}

describe('Editor translations', () => {
  const nodes = fs.readdirSync(path.join(root, 'nodes')).filter(file => file.endsWith('.html') && read(`nodes/${file}`).includes('knx-ui'))
  const profiles = fs.readdirSync(path.join(root, 'scripts/knx-utility-profiles/templates'))

  it('finds the editors to check', () => {
    expect(nodes).to.include('knxUltimate.html')
    expect(profiles.length).to.be.greaterThan(5)
  })

  // Node-RED shows a help written in the node file to the English users, in place of the one in nodes/locales/en
  it('keeps the help only in the locales', () => {
    const files = fs.readdirSync(path.join(root, 'nodes')).filter(file => file.endsWith('.html'))
    expect(files.filter(file => read(`nodes/${file}`).includes('data-help-name'))).to.deep.equal([])
  })

  languages.forEach(language => {
    nodes.forEach(file => {
      it(`${file} (${language})`, () => {
        expect(missing(usedKeys(read(`nodes/${file}`)), `nodes/locales/${language}/${file.replace('.html', '.json')}`)).to.deep.equal([])
      })
    })
    profiles.forEach(file => {
      it(`KNX Utility ${file} (${language})`, () => {
        expect(missing(usedKeys(read(`scripts/knx-utility-profiles/templates/${file}`)), `scripts/knx-utility-profiles/locales/${language}/${file.replace('.html', '.json')}`)).to.deep.equal([])
      })
    })
  })
})
