export declare const BEAD_CALCULATOR_URL: 'https://meltdots.com/tools/bead-size-calculator'
export declare const CROSS_STITCH_CALCULATOR_URL: 'https://meltdots.com/tools/cross-stitch-size-calculator'

export declare const BEAD_SIZE_MM: Readonly<{
  MARD: 2.6
  Perler: 5
  'Perler Mini': 2.6
  'Perler Caps': 5
  Hama: 5
  'Hama Mini': 2.5
  'Hama Maxi': 10
  'Artkal S': 5
  'Artkal J': 5
  'Artkal R': 5
  'Artkal C Mini': 2.6
  'Artkal M Mini': 2.6
  'Artkal A Mini': 2.6
  'Top Tier': 5
  'Top Tier Mini': 2.6
  Nabbi: 5
  COCO: 2.6
  漫漫: 2.6
  盼盼: 2.6
  咪小窝: 2.6
}>

export type BeadBrand = keyof typeof BEAD_SIZE_MM
export type MeasurementUnit = 'cm' | 'in'

export interface BeadSizeInput {
  width: number
  height: number
  brand?: string
  pitchMm?: number
  boardWidth?: number
  boardHeight?: number
  mode?: 'grid' | 'space'
  unit?: MeasurementUnit
}

export interface BeadSizeEstimate {
  brand: BeadBrand | null
  pitchMm: number
  columns: number
  rows: number
  widthMm: number
  heightMm: number
  widthCm: number
  heightCm: number
  widthIn: number
  heightIn: number
  boardWidth: number
  boardHeight: number
  boardsAcross: number
  boardsDown: number
  boardCount: number
  cellCapacity: number
  toolUrl: typeof BEAD_CALCULATOR_URL
}

export type CrossStitchPresetId =
  | 'aida-11'
  | 'aida-14'
  | 'aida-16'
  | 'aida-18'
  | 'aida-22'
  | 'evenweave-28-over-2'
  | 'evenweave-32-over-2'
  | 'linen-36-over-2'

export interface CrossStitchFabricPreset {
  readonly id: CrossStitchPresetId
  readonly effectiveCount: number
  readonly fabricCount: number
  readonly overThreads: 1 | 2
  readonly kind: 'aida' | 'evenweave'
  readonly recommendedStrands: string
}

export declare const CROSS_STITCH_FABRIC_PRESETS: readonly CrossStitchFabricPreset[]

export interface CrossStitchSizeInput {
  width: number
  height: number
  preset?: CrossStitchPresetId | string
  effectiveCount?: number
  marginPerSide?: number
  coveragePercent?: number
  mode?: 'stitches' | 'space'
  unit?: MeasurementUnit
}

export interface CrossStitchSizeEstimate {
  preset: CrossStitchFabricPreset | null
  effectiveCount: number
  stitchWidth: number
  stitchHeight: number
  designWidthIn: number
  designHeightIn: number
  designWidthCm: number
  designHeightCm: number
  cutWidthIn: number
  cutHeightIn: number
  cutWidthCm: number
  cutHeightCm: number
  gridCapacity: number
  estimatedStitches: number
  approxSkeinsTotal: number
  toolUrl: typeof CROSS_STITCH_CALCULATOR_URL
}

export declare function resolveBeadBrand(brand: string): { brand: BeadBrand; pitchMm: number }
export declare function estimateBeadSize(input: BeadSizeInput): BeadSizeEstimate
export declare function estimateCrossStitchSize(
  input: CrossStitchSizeInput
): CrossStitchSizeEstimate
