#!/usr/bin/env node
/**
 * Verifies the layered architecture of src/.
 * Run:  node scripts/check-architecture.js     (or: npm run check:arch)
 *
 * Layers (a layer may only import from the layers listed for it):
 *   presentation   src/app, src/components
 *   application    src/context
 *   domain         src/domain
 *   data           src/data
 *   infrastructure src/infrastructure
 *   shared         src/constants, src/utils
 */
const fs = require("fs")
const path = require("path")

const SRC = path.join(__dirname, "..", "src")

const LAYER_OF_DIR = {
  app: "presentation",
  components: "presentation",
  context: "application",
  domain: "domain",
  data: "data",
  infrastructure: "infrastructure",
  constants: "shared",
  utils: "shared"
}

// which layers each layer may import from
const ALLOWED = {
  presentation: ["presentation", "application", "domain", "shared"],
  application: ["application", "domain", "data", "infrastructure", "shared"],
  domain: ["domain"],
  data: ["data", "domain", "infrastructure"],
  infrastructure: ["infrastructure"],
  shared: ["shared"]
}

// external packages a layer must NOT import (prefix match)
const FORBIDDEN_PACKAGES = {
  presentation: [
    "firebase",
    "@react-native-async-storage",
    "expo-notifications",
    "expo-image-picker",
    "expo-image-manipulator"
  ],
  application: ["firebase", "react-native", "expo-"],
  domain: ["*"], // pure TypeScript: no external imports at all
  data: ["react", "react-native", "expo-"],
  shared: ["firebase"]
}

const files = []
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full)
  }
}
walk(SRC)

const layerOfFile = (file) => {
  const top = path.relative(SRC, file).split(path.sep)[0]
  return LAYER_OF_DIR[top] || null
}

const importsOf = (file) => {
  const code = fs.readFileSync(file, "utf8")
  const found = []
  const re = /(?:import|export)\s+(?:[^"']*?\s+from\s+)?["']([^"']+)["']/g
  let m
  while ((m = re.exec(code))) found.push(m[1])
  return found
}

const counts = {}
const violations = []

for (const file of files) {
  const layer = layerOfFile(file)
  if (!layer) continue
  counts[layer] = (counts[layer] || 0) + 1
  const rel = path.relative(path.join(SRC, ".."), file)

  for (const spec of importsOf(file)) {
    let target = null

    if (spec.startsWith("@/")) {
      target = LAYER_OF_DIR[spec.slice(2).split("/")[0]]
    } else if (spec.startsWith(".")) {
      const resolved = path.resolve(path.dirname(file), spec)
      target = LAYER_OF_DIR[path.relative(SRC, resolved).split(path.sep)[0]]
    } else {
      // external package
      const banned = FORBIDDEN_PACKAGES[layer] || []
      if (banned.some((p) => p === "*" || spec === p || spec.startsWith(p))) {
        violations.push(`${rel}: "${layer}" layer must not import external "${spec}"`)
      }
      continue
    }

    if (target && !ALLOWED[layer].includes(target)) {
      violations.push(`${rel}: "${layer}" layer must not import from "${target}" layer ("${spec}")`)
    }
  }
}

console.log("Layer file counts:")
for (const [layer, n] of Object.entries(counts)) console.log(`  ${layer.padEnd(15)} ${n} files`)
console.log("")

if (violations.length) {
  console.log(`FAILED – ${violations.length} violation(s):`)
  violations.forEach((v) => console.log("  ✗ " + v))
  process.exit(1)
}
console.log(`PASSED – ${files.length} files checked, no layer violations.`)
