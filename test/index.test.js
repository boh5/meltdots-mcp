import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  BEAD_CALCULATOR_URL,
  BEAD_SIZE_MM,
  CROSS_STITCH_CALCULATOR_URL,
  CROSS_STITCH_FABRIC_PRESETS,
  estimateBeadSize,
  estimateCrossStitchSize,
  resolveBeadBrand,
} from '../src/index.js'
import { handleMessage } from '../src/mcp.js'

const BIN_PATH = fileURLToPath(new URL('../bin/meltdots-mcp.js', import.meta.url))

describe('estimateBeadSize', () => {
  it('calculates dimensions and pegboard layout for grid mode', () => {
    const result = estimateBeadSize({
      width: 58,
      height: 58,
      brand: 'Perler',
    })

    assert.equal(result.brand, 'Perler')
    assert.equal(result.pitchMm, 5)
    assert.equal(result.columns, 58)
    assert.equal(result.rows, 58)
    assert.equal(result.widthMm, 290)
    assert.equal(result.heightMm, 290)
    assert.equal(result.widthCm, 29)
    assert.equal(result.heightCm, 29)
    assert.equal(result.boardsAcross, 2)
    assert.equal(result.boardsDown, 2)
    assert.equal(result.boardCount, 4)
    assert.equal(result.cellCapacity, 3364)
    assert.equal(result.toolUrl, BEAD_CALCULATOR_URL)
  })

  it('resolves mini bead brands and aliases case-insensitively', () => {
    assert.deepEqual(resolveBeadBrand('mard'), { brand: 'MARD', pitchMm: 2.6 })
    assert.deepEqual(resolveBeadBrand('hama-mini'), { brand: 'Hama Mini', pitchMm: 2.5 })
    assert.deepEqual(resolveBeadBrand('manman'), { brand: '漫漫', pitchMm: 2.6 })
    assert.equal(Object.keys(BEAD_SIZE_MM).length, 20)
  })

  it('rounds available space down to avoid exceeding the entered envelope', () => {
    const result = estimateBeadSize({
      width: 15,
      height: 10,
      brand: 'MARD',
      mode: 'space',
      unit: 'cm',
    })

    assert.equal(result.columns, 57)
    assert.equal(result.rows, 38)
    assert.ok(result.widthMm <= 150)
    assert.ok(result.heightMm <= 100)
  })

  it('retains whole-bead boundaries on exact decimals and inches', () => {
    assert.equal(
      estimateBeadSize({ width: 1, height: 1, pitchMm: 5, mode: 'space', unit: 'in' }).columns,
      5
    )
    assert.equal(
      estimateBeadSize({ width: 15.6, height: 15.6, pitchMm: 2.6, mode: 'space', unit: 'cm' })
        .columns,
      60
    )
  })

  it('rejects invalid inputs and unknown brands', () => {
    assert.throws(() => estimateBeadSize({ width: 0, height: 10 }), RangeError)
    assert.throws(() => estimateBeadSize({ width: 10.5, height: 10, mode: 'grid' }), RangeError)
    assert.throws(
      () => estimateBeadSize({ width: 0.01, height: 10, pitchMm: 5, mode: 'space' }),
      RangeError
    )
    assert.throws(() => estimateBeadSize({ width: 29, height: 29, brand: 'Unknown' }), RangeError)
  })
})

describe('estimateCrossStitchSize', () => {
  it('computes design size, cut size, and approximate skeins from stitch counts', () => {
    const result = estimateCrossStitchSize({
      width: 140,
      height: 140,
      preset: 'evenweave-28-over-2',
      marginPerSide: 5,
      coveragePercent: 100,
      mode: 'stitches',
      unit: 'cm',
    })

    assert.equal(result.effectiveCount, 14)
    assert.equal(result.preset?.fabricCount, 28)
    assert.equal(result.preset?.overThreads, 2)
    assert.equal(result.designWidthIn, 10)
    assert.equal(result.designHeightIn, 10)
    assert.equal(result.designWidthCm, 25.4)
    assert.equal(result.cutWidthCm, 35.4)
    assert.equal(result.gridCapacity, 19600)
    assert.equal(result.estimatedStitches, 19600)
    assert.equal(result.approxSkeinsTotal, 13)
    assert.equal(result.toolUrl, CROSS_STITCH_CALCULATOR_URL)
  })

  it('derives maximum whole stitches from available fabric space', () => {
    const result = estimateCrossStitchSize({
      width: 20,
      height: 15,
      preset: 'aida-16',
      marginPerSide: 3,
      coveragePercent: 60,
      mode: 'space',
      unit: 'cm',
    })

    assert.equal(result.stitchWidth, 125)
    assert.equal(result.stitchHeight, 94)
    assert.ok(result.designWidthCm <= 20)
    assert.ok(result.designHeightCm <= 15)
    assert.equal(result.estimatedStitches, Math.round(125 * 94 * 0.6))
  })

  it('accepts explicit null for omitted optional fields from LLM tool calls', () => {
    const bead = estimateBeadSize({ width: 29, height: 29, brand: 'MARD', pitchMm: null })
    assert.equal(bead.pitchMm, 2.6)
    assert.equal(bead.boardCount, 1)

    const stitch = estimateCrossStitchSize({
      width: 70,
      height: 70,
      preset: 'aida-14',
      effectiveCount: null,
      marginPerSide: 0,
    })
    assert.equal(stitch.effectiveCount, 14)
    assert.equal(stitch.cutWidthIn, stitch.designWidthIn)
  })

  it('rejects invalid inputs and unknown presets', () => {
    assert.equal(CROSS_STITCH_FABRIC_PRESETS.length, 8)
    assert.throws(
      () => estimateCrossStitchSize({ width: 10.5, height: 10, mode: 'stitches' }),
      RangeError
    )
    assert.throws(
      () => estimateCrossStitchSize({ width: 50, height: 50, marginPerSide: 25, unit: 'in' }),
      RangeError
    )
    assert.throws(
      () => estimateCrossStitchSize({ width: 50, height: 50, preset: 'aida-99' }),
      RangeError
    )
  })
})

describe('MCP JSON-RPC stdio server', () => {
  it('handles initialize, notifications, tools/list, tools/call, and error cases over stdio', async () => {
    const child = spawn(process.execPath, [BIN_PATH], {
      stdio: ['pipe', 'pipe', 'pipe'],
    })

    let stderr = ''
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString()
    })

    const requests = [
      {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } },
      },
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 2, method: 'tools/list' },
      {
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'calculate_bead_size', arguments: { width: 52, height: 52, brand: 'MARD' } },
      },
      {
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
        params: { name: 'calculate_cross_stitch_size', arguments: { width: 140, height: 140, preset: 'aida-14' } },
      },
      {
        jsonrpc: '2.0',
        id: 5,
        method: 'tools/call',
        params: { name: 'calculate_bead_size', arguments: { width: -5, height: 10 } },
      },
    ]

    for (const msg of requests) {
      child.stdin.write(`${JSON.stringify(msg)}\n`)
    }
    child.stdin.end()

    const stdout = await new Promise((resolve, reject) => {
      let buf = ''
      child.stdout.on('data', (chunk) => {
        buf += chunk.toString()
      })
      child.on('error', reject)
      child.on('close', (code) => {
        assert.equal(code, 0, `expected exit code 0, got ${code}; stderr=${stderr}`)
        resolve(buf)
      })
    })

    assert.equal(stderr, '')
    const lines = stdout.trim().split('\n')
    // 5 responses for 5 id-bearing requests; notification produces no response.
    assert.equal(lines.length, 5)
    const responses = lines.map((line) => JSON.parse(line))

    assert.equal(responses[0].id, 1)
    assert.equal(responses[0].result.serverInfo.name, 'meltdots-mcp')
    assert.equal(responses[0].result.protocolVersion, '2025-03-26')

    assert.equal(responses[1].id, 2)
    assert.deepEqual(
      responses[1].result.tools.map((t) => t.name),
      ['calculate_bead_size', 'calculate_cross_stitch_size']
    )

    const beadPayload = JSON.parse(responses[2].result.content[0].text)
    assert.equal(beadPayload.widthCm, 13.52)
    assert.equal(beadPayload.boardCount, 4)
    assert.equal(beadPayload.toolUrl, BEAD_CALCULATOR_URL)

    const stitchPayload = JSON.parse(responses[3].result.content[0].text)
    assert.equal(stitchPayload.designWidthCm, 25.4)
    assert.equal(stitchPayload.cutWidthCm, 35.4)
    assert.equal(stitchPayload.toolUrl, CROSS_STITCH_CALCULATOR_URL)

    assert.equal(responses[4].id, 5)
    assert.equal(responses[4].result.isError, true)
  })

  it('returns standard JSON-RPC errors for unknown methods and tools', () => {
    const badMethod = handleMessage({ jsonrpc: '2.0', id: 9, method: 'nope' })
    assert.equal(badMethod.error.code, -32601)

    const badTool = handleMessage({
      jsonrpc: '2.0',
      id: 10,
      method: 'tools/call',
      params: { name: 'missing_tool', arguments: {} },
    })
    assert.equal(badTool.error.code, -32602)
  })
})
