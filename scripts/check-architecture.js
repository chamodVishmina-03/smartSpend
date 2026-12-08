#!/usr/bin/env node
/**
 * Verifies the 4-layer architecture of src/.
 * Run:  node scripts/check-architecture.js     (or: npm run check:arch)
 *
 *   1. Presentation  src/app, src/components, src/context   (screens, UI, UI state)
 *   2. Business      src/business                           (services + rules)
 *   3. Persistence   src/persistence                        (repositories / data access)
 *   4. Data          src/database                           (database connection: Firebase)
 *
 *   Cross-cutting:   src/models (entities), src/constants + src/utils (shared)
 *
 * A layer may only call the layer directly below it.
 */
const fs = require("fs")
const path = require("path")

const SRC = path.join(__dirname, "..", "src")

const LAYER_OF_DIR = {
  app: "presentation",
  components: "presentation",
  context: "presentation",
  business: "business",
  persistence: "persistence",
  database: "data",
  models: "models",
  constants: "shared",
  utils: "shared"
}

// which layers each layer may import from
const ALLOWED = {
  presentation: ["presentation", "business", "shared", "models"],
  business: ["business", "persistence", "shared", "models"],
  persistence: ["persistence", "data", "shared", "models"],
  data: ["data", "shared"],
  shared: ["shared", "models"],
  models: ["models"]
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
  business: ["firebase", "react"], // no database SDK, no UI/React
  persistence: ["react", "expo-"],
  shared: ["firebase"],
  models: ["*"]
}

const topDir = (rel) => rel.split(path.sep)[0]
const files = []
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full)
  }
}
walk(SRC)

const importsOf = (file) => {
  const code = fs.readFileSync(file, "utf8")
  const found = []
  const re = /(?:import|export)\s+(?:[^"']*?\s+from\s+)?["']([^"']+)["']/g
  let m
  while ((m = re.exec(code))) found.push(m[1])
  return found
}

/** path (relative to src) an internal import points to, or null if external */
const internalPath = (file, spec) => {
  if (spec.startsWith("@/")) return spec.slice(2)
  if (spec.startsWith(".")) {
    return path.relative(SRC, path.resolve(path.dirname(file), spec)).split(path.sep).join("/")
  }
  return null
}

const counts = {}
const violations = []

for (const file of files) {
  const relToSrc = path.relative(SRC, file).split(path.sep).join("/")
  const layer = LAYER_OF_DIR[topDir(relToSrc)]
  if (!layer) continue
  counts[layer] = (counts[layer] || 0) + 1
  const rel = "src/" + relToSrc

  const isRule = relToSrc.startsWith("business/rules/")
  const isUiFile = relToSrc.startsWith("app/") || relToSrc.startsWith("components/")

  for (const spec of importsOf(file)) {
    const internal = internalPath(file, spec)

    // ---- external packages
    if (internal === null) {
      const banned = FORBIDDEN_PACKAGES[layer] || []
      if (banned.some((p) => p === "*" || spec === p || spec.startsWith(p))) {
        violations.push(`${rel}: "${layer}" must not import external "${spec}"`)
      }
      if (isRule) {
        violations.push(`${rel}: business rules must be pure (no external import "${spec}")`)
      }
      continue
    }

    // ---- internal imports
    const target = LAYER_OF_DIR[internal.split("/")[0]]
    if (target && !ALLOWED[layer].includes(target)) {
      violations.push(`${rel}: "${layer}" layer must not import from "${target}" layer ("${spec}")`)
    }
    // business rules are pure functions: only other rules and models
    if (isRule && !(internal.startsWith("business/rules/") || internal.startsWith("models/"))) {
      violations.push(`${rel}: business rules may only import rules and models ("${spec}")`)
    }
    // screens/components reach services only through the context
    if (isUiFile && internal.startsWith("business/services/")) {
      violations.push(`${rel}: screens/components must use services through src/context ("${spec}")`)
    }
  }
}

console.log("Files per layer:")
for (const [layer, n] of Object.entries(counts)) console.log(`  ${layer.padEnd(13)} ${n}`)
console.log("")

if (violations.length) {
  console.log(`FAILED – ${violations.length} violation(s):`)
  violations.forEach((v) => console.log("  ✗ " + v))
  process.exit(1)
}
console.log(`PASSED – ${files.length} files checked, no layer violations.`)
