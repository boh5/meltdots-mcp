import { readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'

import {
  BEAD_SIZE_MM,
  CROSS_STITCH_FABRIC_PRESETS,
  estimateBeadSize,
  estimateCrossStitchSize,
} from './index.js'

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

const DEFAULT_PROTOCOL_VERSION = '2025-03-26'

export const TOOLS = [
  {
    name: 'calculate_bead_size',
    description:
      'Calculate fuse bead finished dimensions (mm, cm, in), pegboard layout (boards across/down/total), and grid cell capacity from bead counts or available physical space. Supports nominal pitches for Perler, Hama, Artkal, MARD, Nabbi, Top Tier, COCO, Manman, Panpan, and Mixiaowo (2.5 mm, 2.6 mm, 5 mm, 10 mm).',
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        width: {
          type: 'number',
          description:
            'Grid width in beads when mode="grid" (positive integer), or available width in unit when mode="space".',
        },
        height: {
          type: 'number',
          description:
            'Grid height in beads when mode="grid" (positive integer), or available height in unit when mode="space".',
        },
        brand: {
          type: 'string',
          description: `Optional bead brand/series name to auto-select nominal pitchMm (${Object.keys(BEAD_SIZE_MM).join(', ')}).`,
        },
        pitchMm: {
          type: 'number',
          description:
            'Nominal center-to-center bead pitch in millimeters (0.1–100). Overrides brand when provided; defaults to 5 mm if neither brand nor pitchMm is given.',
        },
        boardWidth: {
          type: 'integer',
          description: 'Single pegboard width in pegs (default 29).',
          default: 29,
        },
        boardHeight: {
          type: 'integer',
          description: 'Single pegboard height in pegs (default 29).',
          default: 29,
        },
        mode: {
          type: 'string',
          enum: ['grid', 'space'],
          description:
            '"grid" converts bead columns/rows to physical size; "space" computes maximum whole beads that fit inside the given width/height.',
          default: 'grid',
        },
        unit: {
          type: 'string',
          enum: ['cm', 'in'],
          description: 'Unit for width/height when mode="space" (default "cm").',
          default: 'cm',
        },
      },
      required: ['width', 'height'],
      additionalProperties: false,
    },
  },
  {
    name: 'calculate_cross_stitch_size',
    description:
      'Calculate cross stitch finished design dimensions, fabric cut size including framing margins on all sides, estimated stitch count, and approximate 8 m / 6-strand DMC floss skein totals (2-strand full cross stitches with 15% buffer). Supports Aida 11/14/16/18/22 ct and 28/32/36 ct over-2 evenweave/linen presets.',
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        width: {
          type: 'number',
          description:
            'Pattern width in stitches when mode="stitches" (positive integer), or available fabric width in unit when mode="space".',
        },
        height: {
          type: 'number',
          description:
            'Pattern height in stitches when mode="stitches" (positive integer), or available fabric height in unit when mode="space".',
        },
        preset: {
          type: 'string',
          enum: CROSS_STITCH_FABRIC_PRESETS.map((p) => p.id),
          description:
            'Optional standard fabric preset (e.g. "aida-14", "evenweave-28-over-2"). Sets effectiveCount automatically unless effectiveCount is explicitly provided.',
        },
        effectiveCount: {
          type: 'number',
          description:
            'Effective stitches per inch (4–60, e.g. 14 for 14ct Aida or 28ct evenweave stitched over 2). Defaults to 14 if neither preset nor effectiveCount is provided.',
        },
        marginPerSide: {
          type: 'number',
          description:
            'Extra framing margin added to each of the four sides, expressed in unit (default 5 cm or 2 in).',
        },
        coveragePercent: {
          type: 'number',
          description:
            'Expected stitch coverage percentage (1–100, default 100) for approximate total skein estimation.',
          default: 100,
        },
        mode: {
          type: 'string',
          enum: ['stitches', 'space'],
          description:
            '"stitches" converts stitch counts to fabric size; "space" computes maximum whole stitches fitting inside the available area.',
          default: 'stitches',
        },
        unit: {
          type: 'string',
          enum: ['cm', 'in'],
          description: 'Unit for marginPerSide and for width/height when mode="space" (default "cm").',
          default: 'cm',
        },
      },
      required: ['width', 'height'],
      additionalProperties: false,
    },
  },
]

function jsonRpcResult(id, result) {
  return { jsonrpc: '2.0', id, result }
}

function jsonRpcError(id, code, message) {
  return { jsonrpc: '2.0', id, error: { code, message } }
}

export function handleMessage(message) {
  if (!message || typeof message !== 'object' || message.jsonrpc !== '2.0') {
    return jsonRpcError(null, -32600, 'Invalid JSON-RPC 2.0 request')
  }

  const { id, method, params } = message

  // Notifications carry no id and must not receive a response.
  if (id === undefined) {
    return null
  }

  switch (method) {
    case 'initialize': {
      const requestedVersion =
        typeof params?.protocolVersion === 'string' && params.protocolVersion.trim()
          ? params.protocolVersion
          : DEFAULT_PROTOCOL_VERSION
      return jsonRpcResult(id, {
        protocolVersion: requestedVersion,
        capabilities: { tools: {} },
        serverInfo: {
          name: pkg.name,
          version: pkg.version,
        },
      })
    }

    case 'ping':
      return jsonRpcResult(id, {})

    case 'tools/list':
      return jsonRpcResult(id, { tools: TOOLS })

    case 'tools/call': {
      const name = params?.name
      const args = params?.arguments ?? {}

      try {
        let output
        if (name === 'calculate_bead_size') {
          output = {
            ...estimateBeadSize(args),
            note: 'Nominal grid-envelope estimate; fused bead size may vary slightly and cellCapacity is not an unfilled design bead count.',
          }
        } else if (name === 'calculate_cross_stitch_size') {
          output = {
            ...estimateCrossStitchSize(args),
            note: 'Approximate total 8 m / 6-strand skeins for 2-strand full cross stitches with 15% buffer; check per-color stitch counts before buying floss.',
          }
        } else {
          return jsonRpcError(id, -32602, `Unknown tool: ${String(name)}`)
        }

        return jsonRpcResult(id, {
          content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
        })
      } catch (error) {
        return jsonRpcResult(id, {
          isError: true,
          content: [
            {
              type: 'text',
              text: error instanceof Error ? error.message : String(error),
            },
          ],
        })
      }
    }

    default:
      return jsonRpcError(id, -32601, `Method not found: ${String(method)}`)
  }
}

export function startStdioServer(input = process.stdin, output = process.stdout) {
  const rl = createInterface({ input, crlfDelay: Infinity })

  rl.on('line', (line) => {
    const trimmed = line.trim()
    if (!trimmed) return

    let parsed
    try {
      parsed = JSON.parse(trimmed)
    } catch {
      output.write(`${JSON.stringify(jsonRpcError(null, -32700, 'Parse error'))}\n`)
      return
    }

    const response = handleMessage(parsed)
    if (response !== null) {
      output.write(`${JSON.stringify(response)}\n`)
    }
  })

  return rl
}
