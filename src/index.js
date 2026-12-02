const MM_PER_CM = 10
const MM_PER_INCH = 25.4
const CM_PER_INCH = 2.54
const BASE_STITCHES_PER_SKEIN_AT_14CT = 1800
const SKEIN_WASTE_FACTOR = 1.15
const MAX_MARGIN_INCHES = 20

export const BEAD_CALCULATOR_URL = 'https://meltdots.com/tools/bead-size-calculator'
export const CROSS_STITCH_CALCULATOR_URL = 'https://meltdots.com/tools/cross-stitch-size-calculator'

/**
 * Nominal bead diameters (mm) used for grid-envelope estimates, not measured fused dimensions.
 */
export const BEAD_SIZE_MM = Object.freeze({
  MARD: 2.6,
  Perler: 5,
  'Perler Mini': 2.6,
  'Perler Caps': 5,
  Hama: 5,
  'Hama Mini': 2.5,
  'Hama Maxi': 10,
  'Artkal S': 5,
  'Artkal J': 5,
  'Artkal R': 5,
  'Artkal C Mini': 2.6,
  'Artkal M Mini': 2.6,
  'Artkal A Mini': 2.6,
  'Top Tier': 5,
  'Top Tier Mini': 2.6,
  Nabbi: 5,
  COCO: 2.6,
  漫漫: 2.6,
  盼盼: 2.6,
  咪小窝: 2.6,
})

const BRAND_ALIASES = new Map([
  ['perler midi', 'Perler'],
  ['hama midi', 'Hama'],
  ['artkal c', 'Artkal C Mini'],
  ['artkal m', 'Artkal M Mini'],
  ['artkal a', 'Artkal A Mini'],
  ['manman', '漫漫'],
  ['panpan', '盼盼'],
  ['mixiaowo', '咪小窝'],
])

const CANONICAL_BRAND_LOOKUP = new Map(
  Object.keys(BEAD_SIZE_MM).map((key) => [normalizeKey(key), key])
)

export const CROSS_STITCH_FABRIC_PRESETS = Object.freeze([
  Object.freeze({
    id: 'aida-11',
    effectiveCount: 11,
    fabricCount: 11,
    overThreads: 1,
    kind: 'aida',
    recommendedStrands: '3',
  }),
  Object.freeze({
    id: 'aida-14',
    effectiveCount: 14,
    fabricCount: 14,
    overThreads: 1,
    kind: 'aida',
    recommendedStrands: '2',
  }),
  Object.freeze({
    id: 'aida-16',
    effectiveCount: 16,
    fabricCount: 16,
    overThreads: 1,
    kind: 'aida',
    recommendedStrands: '2',
  }),
  Object.freeze({
    id: 'aida-18',
    effectiveCount: 18,
    fabricCount: 18,
    overThreads: 1,
    kind: 'aida',
    recommendedStrands: '2',
  }),
  Object.freeze({
    id: 'aida-22',
    effectiveCount: 22,
    fabricCount: 22,
    overThreads: 1,
    kind: 'aida',
    recommendedStrands: '1–2',
  }),
  Object.freeze({
    id: 'evenweave-28-over-2',
    effectiveCount: 14,
    fabricCount: 28,
    overThreads: 2,
    kind: 'evenweave',
    recommendedStrands: '2',
  }),
  Object.freeze({
    id: 'evenweave-32-over-2',
    effectiveCount: 16,
    fabricCount: 32,
    overThreads: 2,
    kind: 'evenweave',
    recommendedStrands: '2',
  }),
  Object.freeze({
    id: 'linen-36-over-2',
    effectiveCount: 18,
    fabricCount: 36,
    overThreads: 2,
    kind: 'evenweave',
    recommendedStrands: '1–2',
  }),
])

const FABRIC_PRESETS_BY_ID = new Map(
  CROSS_STITCH_FABRIC_PRESETS.map((preset) => [preset.id, preset])
)

function normalizeKey(value) {
  return String(value).trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ')
}

function roundTo(value, decimals = 4) {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

/**
 * Resolve a fuse bead brand/series name to its canonical key and nominal pitch (mm).
 */
export function resolveBeadBrand(brand) {
  if (typeof brand !== 'string' || !brand.trim()) {
    throw new RangeError('Brand must be a non-empty string')
  }
  const normalized = normalizeKey(brand)
  const key = CANONICAL_BRAND_LOOKUP.get(normalized) ?? BRAND_ALIASES.get(normalized)
  if (!key) {
    const supported = Object.keys(BEAD_SIZE_MM).join(', ')
    throw new RangeError(`Unknown bead brand "${brand}". Supported brands: ${supported}`)
  }
  return { brand: key, pitchMm: BEAD_SIZE_MM[key] }
}

/**
 * Estimate fuse bead grid dimensions, physical size (mm/cm/in), and pegboard layout.
 */
export function estimateBeadSize(input) {
  if (!input || typeof input !== 'object') {
    throw new RangeError('Invalid bead size inputs')
  }

  const mode = input.mode ?? 'grid'
  const unit = input.unit ?? 'cm'
  const boardWidth = input.boardWidth ?? 29
  const boardHeight = input.boardHeight ?? 29

  if (mode !== 'grid' && mode !== 'space') {
    throw new RangeError('Invalid mode: expected "grid" or "space"')
  }
  if (unit !== 'cm' && unit !== 'in') {
    throw new RangeError('Invalid unit: expected "cm" or "in"')
  }

  let resolvedBrand = null
  let pitchMm = input.pitchMm ?? undefined
  if (input.brand !== undefined && input.brand !== null && input.brand !== '') {
    const resolved = resolveBeadBrand(input.brand)
    resolvedBrand = resolved.brand
    if (pitchMm === undefined) {
      pitchMm = resolved.pitchMm
    }
  }
  if (pitchMm === undefined) {
    pitchMm = 5
  }

  const { width, height } = input
  if (
    ![width, height, pitchMm, boardWidth, boardHeight].every(Number.isFinite) ||
    width <= 0 ||
    height <= 0 ||
    width > 10000 ||
    height > 10000 ||
    pitchMm < 0.1 ||
    pitchMm > 100 ||
    !Number.isInteger(boardWidth) ||
    !Number.isInteger(boardHeight) ||
    boardWidth < 1 ||
    boardHeight < 1 ||
    boardWidth > 1000 ||
    boardHeight > 1000 ||
    (mode === 'grid' && (!Number.isInteger(width) || !Number.isInteger(height)))
  ) {
    throw new RangeError('Invalid bead size inputs')
  }

  const millimetersPerUnit = unit === 'cm' ? MM_PER_CM : MM_PER_INCH
  const columns =
    mode === 'grid' ? width : Math.floor((width * millimetersPerUnit) / pitchMm + 1e-9)
  const rows =
    mode === 'grid' ? height : Math.floor((height * millimetersPerUnit) / pitchMm + 1e-9)

  if (columns < 1 || rows < 1) {
    throw new RangeError('The space must fit at least one bead')
  }

  const boardsAcross = Math.ceil(columns / boardWidth)
  const boardsDown = Math.ceil(rows / boardHeight)
  const widthMm = roundTo(columns * pitchMm, 4)
  const heightMm = roundTo(rows * pitchMm, 4)

  return {
    brand: resolvedBrand,
    pitchMm,
    columns,
    rows,
    widthMm,
    heightMm,
    widthCm: roundTo(widthMm / MM_PER_CM, 2),
    heightCm: roundTo(heightMm / MM_PER_CM, 2),
    widthIn: roundTo(widthMm / MM_PER_INCH, 2),
    heightIn: roundTo(heightMm / MM_PER_INCH, 2),
    boardWidth,
    boardHeight,
    boardsAcross,
    boardsDown,
    boardCount: boardsAcross * boardsDown,
    cellCapacity: columns * rows,
    toolUrl: BEAD_CALCULATOR_URL,
  }
}

/**
 * Estimate cross stitch design size, fabric cut size with framing margins, and approximate DMC skeins.
 */
export function estimateCrossStitchSize(input) {
  if (!input || typeof input !== 'object') {
    throw new RangeError('Invalid cross stitch size inputs')
  }

  const mode = input.mode ?? 'stitches'
  const unit = input.unit ?? 'cm'
  const coveragePercent = input.coveragePercent ?? 100
  const marginPerSide = input.marginPerSide ?? (unit === 'in' ? 2 : 5)

  if (mode !== 'stitches' && mode !== 'space') {
    throw new RangeError('Invalid mode: expected "stitches" or "space"')
  }
  if (unit !== 'cm' && unit !== 'in') {
    throw new RangeError('Invalid unit: expected "cm" or "in"')
  }

  let matchedPreset = null
  let effectiveCount = input.effectiveCount ?? undefined
  if (input.preset !== undefined && input.preset !== null && input.preset !== '') {
    const presetKey = String(input.preset).trim().toLowerCase()
    matchedPreset = FABRIC_PRESETS_BY_ID.get(presetKey) ?? null
    if (!matchedPreset) {
      const supported = CROSS_STITCH_FABRIC_PRESETS.map((p) => p.id).join(', ')
      throw new RangeError(`Unknown fabric preset "${input.preset}". Supported presets: ${supported}`)
    }
    if (effectiveCount === undefined) {
      effectiveCount = matchedPreset.effectiveCount
    }
  }
  if (effectiveCount === undefined) {
    effectiveCount = 14
  }

  const { width, height } = input
  const marginIn = unit === 'in' ? marginPerSide : marginPerSide / CM_PER_INCH

  if (
    ![width, height, effectiveCount, marginPerSide, coveragePercent].every(Number.isFinite) ||
    width <= 0 ||
    height <= 0 ||
    width > 5000 ||
    height > 5000 ||
    effectiveCount < 4 ||
    effectiveCount > 60 ||
    marginIn < 0 ||
    marginIn > MAX_MARGIN_INCHES + 1e-6 ||
    coveragePercent < 1 ||
    coveragePercent > 100 ||
    (mode === 'stitches' && (!Number.isInteger(width) || !Number.isInteger(height)))
  ) {
    throw new RangeError('Invalid cross stitch size inputs')
  }

  const widthInInput = unit === 'in' ? width : width / CM_PER_INCH
  const heightInInput = unit === 'in' ? height : height / CM_PER_INCH

  const stitchWidth = mode === 'stitches' ? width : Math.floor(widthInInput * effectiveCount + 1e-9)
  const stitchHeight =
    mode === 'stitches' ? height : Math.floor(heightInInput * effectiveCount + 1e-9)

  if (stitchWidth < 1 || stitchHeight < 1) {
    throw new RangeError('The available fabric area must fit at least one stitch')
  }

  const designWidthIn = stitchWidth / effectiveCount
  const designHeightIn = stitchHeight / effectiveCount
  const cutWidthIn = designWidthIn + marginIn * 2
  const cutHeightIn = designHeightIn + marginIn * 2

  const gridCapacity = stitchWidth * stitchHeight
  const estimatedStitches = Math.round((gridCapacity * coveragePercent) / 100)
  const stitchesPerSkein = BASE_STITCHES_PER_SKEIN_AT_14CT * (effectiveCount / 14)
  const approxSkeinsTotal = Math.max(
    1,
    Math.ceil((estimatedStitches / stitchesPerSkein) * SKEIN_WASTE_FACTOR)
  )

  return {
    preset: matchedPreset,
    effectiveCount,
    stitchWidth,
    stitchHeight,
    designWidthIn: roundTo(designWidthIn, 4),
    designHeightIn: roundTo(designHeightIn, 4),
    designWidthCm: roundTo(designWidthIn * CM_PER_INCH, 2),
    designHeightCm: roundTo(designHeightIn * CM_PER_INCH, 2),
    cutWidthIn: roundTo(cutWidthIn, 4),
    cutHeightIn: roundTo(cutHeightIn, 4),
    cutWidthCm: roundTo(cutWidthIn * CM_PER_INCH, 2),
    cutHeightCm: roundTo(cutHeightIn * CM_PER_INCH, 2),
    gridCapacity,
    estimatedStitches,
    approxSkeinsTotal,
    toolUrl: CROSS_STITCH_CALCULATOR_URL,
  }
}
