// Details imported from the ETS project (.knxproj) by resources/knxprojImport.js, saved in the gateway as JSON:
// { version: 1, project, devices: [[address, name, product, manufacturer, room]], links: { ga: [[device, object number, object, flags]] } }

// Returns a Map: group address -> [{ address, name, product, manufacturer, room, objectNumber, object, flags }]
function parseEtsProject (text) {
  const byGa = new Map()
  if (typeof text !== 'string' || text === '') return byGa
  const data = JSON.parse(text)
  if (!data || data.version !== 1 || !Array.isArray(data.devices) || !data.links) return byGa
  Object.keys(data.links).forEach((ga) => {
    const links = data.links[ga].filter(([device]) => Array.isArray(data.devices[device]))
    byGa.set(ga, links.map(([device, objectNumber, object, flags]) => {
      const [address, name, product, manufacturer, room] = data.devices[device]
      return { address, name, product, manufacturer, room, objectNumber, object, flags }
    }))
  })
  return byGa
}

// Adds the devices to the list of group addresses, without touching the list used by the gateway
function addEtsDevices (list, byGa) {
  if (!Array.isArray(list) || !(byGa instanceof Map) || byGa.size === 0) return list
  return list.map((entry) => byGa.has(entry.ga) ? { ...entry, devices: byGa.get(entry.ga) } : entry)
}

module.exports = { parseEtsProject, addEtsDevices }
