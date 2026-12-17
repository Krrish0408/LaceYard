import { describe, it, expect } from 'vitest'
import { cartReducer, initialCartState } from './cartReducer.js'

const variant = { productId: 'yard-classic', size: 5 }
const act = (state, type, extra = {}) => cartReducer(state, { type, ...variant, ...extra })
const add = (state = initialCartState, extra = {}) => act(state, 'ADD', extra)

describe('bag reducer', () => {
  it('adds and increments identical variants', () => {
    const first = add()
    expect(first.items).toEqual([{ ...variant, quantity: 1 }])
    expect(add(first).items).toEqual([{ ...variant, quantity: 2 }])
    expect(first.items[0].quantity).toBe(1)
    expect(first.feedback.success).toBe(true)
  })
  it('keeps different sizes and products separate', () => {
    const state = add(add(add(), { size: 6 }), { productId: 'court-low' })
    expect(state.items).toHaveLength(3)
  })
  it('enforces stock for both add and increase without changing items', () => {
    const full = add(add(add()))
    for (const type of ['ADD', 'INCREASE']) {
      const result = act(full, type)
      expect(result.items).toBe(full.items)
      expect(result.feedback.success).toBe(false)
      expect(result.feedback.message).toContain('stock limit')
    }
  })
  it('increases and decreases quantity but never below one', () => {
    const increased = act(add(), 'INCREASE')
    expect(increased.items[0].quantity).toBe(2)
    const decreased = act(increased, 'DECREASE')
    expect(decreased.items[0].quantity).toBe(1)
    expect(act(decreased, 'DECREASE').items[0].quantity).toBe(1)
  })
  it('removes a variant and clears the whole bag', () => {
    const state = add(add(), { size: 6 })
    expect(act(state, 'REMOVE').items).toEqual([{ ...variant, size: 6, quantity: 1 }])
    expect(act(add(), 'REMOVE').items).toEqual([])
    expect(act(state, 'CLEAR').items).toEqual([])
  })
  it('rejects invalid IDs, sold-out and malformed sizes', () => {
    for (const extra of [{ productId: 'missing' }, { size: 4 }, { size: 12 }, { size: '5' }, { size: null }, { size: 5.5 }]) {
      const result = add(initialCartState, extra)
      expect(result.items).toEqual([])
      expect(result.feedback.success).toBe(false)
    }
  })
  it('rejects actions for missing items', () => {
    for (const type of ['INCREASE', 'DECREASE', 'REMOVE', 'CHANGE_SIZE']) expect(act(initialCartState, type).feedback.success).toBe(false)
  })
  it('changes size while preserving quantity', () => {
    const result = act(add(add()), 'CHANGE_SIZE', { newSize: 6 })
    expect(result.items).toEqual([{ ...variant, size: 6, quantity: 2 }])
    expect(result.feedback.success).toBe(true)
  })
  it('merges matching variants when stock permits', () => {
    const state = add(add(add()), { size: 6 })
    expect(act(state, 'CHANGE_SIZE', { newSize: 6 }).items).toEqual([{ ...variant, size: 6, quantity: 3 }])
  })
  it('preserves both variants when a merge exceeds stock', () => {
    let state = add(add(add()))
    state = add(state, { size: 6 })
    const result = act(state, 'CHANGE_SIZE', { size: 6, newSize: 5 })
    expect(result.items).toBe(state.items)
    expect(result.feedback.success).toBe(false)
    expect(result.feedback.message).toContain('bag has not changed')
  })
  it('rejects sold-out changes and changes to a size with insufficient stock', () => {
    const state = add(add(add()))
    for (const newSize of [4, 9]) expect(act(state, 'CHANGE_SIZE', { newSize }).items).toBe(state.items)
  })
  it('keeps a same-size selection without duplicating quantity', () => {
    const state = add(add())
    expect(act(state, 'CHANGE_SIZE', { newSize: 5 }).items).toBe(state.items)
  })
  it('advances revision only on success, preventing dismissed feedback from reopening dialogs', () => {
    const state = add()
    expect(state.revision).toBe(1)
    expect(act(state, 'CLEAR_FEEDBACK').revision).toBe(1)
    expect(act(state, 'CHANGE_SIZE', { newSize: 4 }).revision).toBe(1)
  })
})
