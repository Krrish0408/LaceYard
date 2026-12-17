import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import products from '../data/products.js'
import { CATEGORIES, UK_SIZES } from '../data/catalogueOptions.js'
import { discoverProducts, formatPrice, getDiscount, isSizeAvailable } from './products.js'

describe('catalogue integrity', () => {
  it('contains twelve unique products, correct prices, and local assets', () => {
    expect(new Set(products.map((product) => product.id)).size).toBe(12)
    expect(products.map(({ price, mrp }) => [price, mrp])).toEqual([
      [799, 1299], [1499, 2499], [2499, 3499], [999, 1699],
      [2799, 3999], [3499, 4999], [1999, 2999], [3199, 4499],
      [3999, 5999], [4499, 5999], [4999, 6999], [5499, 7999],
    ])
    for (const product of products) {
      expect(existsSync(new URL(`../../public${product.image}`, import.meta.url))).toBe(true)
      expect(product.sizes).toEqual(UK_SIZES.filter((size) => product.stock[size] > 0))
    }
    expect(existsSync(new URL('../../public/images/banners/street-is-yours.jpg', import.meta.url))).toBe(true)
  })
  it('formats Indian currency and derives rounded discounts', () => {
    expect(formatPrice(1499)).toBe('₹1,499')
    expect(formatPrice(123456)).toBe('₹1,23,456')
    expect(getDiscount(products[0])).toBe(38)
    expect(getDiscount(products[1])).toBe(40)
    expect(getDiscount({ price: 100, mrp: 100 })).toBe(0)
  })
})

describe('product discovery', () => {
  it('keeps featured order and returns all products with cleared filters', () => {
    expect(discoverProducts(products, {})).toEqual(products)
  })
  it.each(CATEGORIES.slice(1))('filters the %s category', (category) => {
    const result = discoverProducts(products, { category })
    expect(result).toHaveLength(3)
    expect(result.every((product) => product.category === category)).toBe(true)
  })
  it('searches names, brands and categories, ignoring case and outside whitespace', () => {
    expect(discoverProducts(products, { query: '  VELOCITY x ' }).map((product) => product.id)).toEqual(['velocity-x'])
    expect(discoverProducts(products, { query: 'laceyard' })).toHaveLength(12)
    expect(discoverProducts(products, { query: 'running' })).toHaveLength(3)
  })
  it('combines search, category and in-stock size filtering', () => {
    expect(discoverProducts(products, { query: 'aero', category: 'Running', size: '6' }).map((product) => product.id)).toEqual(['aero-pulse'])
    expect(discoverProducts(products, { category: 'Lifestyle', size: '11' }).map((product) => product.id)).toEqual(['urban-drift'])
  })
  it('returns an empty result for unknown queries or impossible combinations', () => {
    expect(discoverProducts(products, { query: 'no-such-sneaker' })).toEqual([])
    expect(discoverProducts(products, { query: 'aero', category: 'Retro' })).toEqual([])
    expect(discoverProducts(products, { size: '99' })).toEqual([])
  })
  it('sorts price in either direction without changing the source catalogue', () => {
    const original = products.map((product) => product.id)
    const low = discoverProducts(products, { sort: 'price-low' })
    const high = discoverProducts(products, { sort: 'price-high' })
    expect(low.map((product) => product.price)).toEqual([799, 999, 1499, 1999, 2499, 2799, 3199, 3499, 3999, 4499, 4999, 5499])
    expect(high).toEqual([...low].reverse())
    expect(products.map((product) => product.id)).toEqual(original)
  })
  it('sorts by exact discount before display rounding', () => {
    const result = discoverProducts(products, { sort: 'discount' })
    expect(result[0].id).toBe('aero-motion')
    for (let index = 1; index < result.length; index++) {
      expect(result[index - 1].price / result[index - 1].mrp).toBeLessThanOrEqual(result[index].price / result[index].mrp)
    }
  })
  it('distinguishes available, sold-out and unsupported UK sizes', () => {
    expect(isSizeAvailable(products[0], 5)).toBe(true)
    expect(isSizeAvailable(products[0], 4)).toBe(false)
    expect(isSizeAvailable(products[0], 12)).toBe(false)
  })
})
