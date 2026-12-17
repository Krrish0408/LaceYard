import { UK_SIZES } from './catalogueOptions.js'

// Fictional catalogue. Stock is tracked per UK size for future bag integration.
const catalogue = [
  ['yard-classic', 'Yard Classic', 'Lifestyle', 799, 1299, [0, 3, 5, 8, 4, 2, 0, 0]],
  ['court-low', 'Court Low', 'Lifestyle', 1499, 2499, [2, 4, 6, 0, 3, 2, 4, 0]],
  ['urban-drift', 'Urban Drift', 'Lifestyle', 2499, 3499, [0, 0, 4, 5, 2, 0, 3, 1]],
  ['aero-motion', 'Aero Motion', 'Running', 999, 1699, [2, 3, 0, 5, 7, 2, 0, 0]],
  ['velocity-x', 'Velocity X', 'Running', 2799, 3999, [0, 2, 3, 5, 0, 4, 2, 0]],
  ['aero-pulse', 'Aero Pulse', 'Running', 3499, 4999, [1, 0, 4, 5, 3, 4, 2, 1]],
  ['archive-82', 'Archive 82', 'Retro', 1999, 2999, [0, 2, 4, 5, 4, 0, 2, 0]],
  ['vintage-runner', 'Vintage Runner', 'Retro', 3199, 4499, [1, 2, 3, 0, 5, 2, 0, 0]],
  ['retro-circuit', 'Retro Circuit', 'Retro', 3999, 5999, [0, 0, 3, 5, 2, 4, 2, 1]],
  ['street-high', 'Street High', 'High-Top', 4499, 5999, [0, 2, 4, 5, 3, 0, 1, 0]],
  ['district-01', 'District 01', 'High-Top', 4999, 6999, [1, 0, 3, 5, 0, 4, 2, 1]],
  ['midnight-high', 'Midnight High', 'High-Top', 5499, 7999, [0, 0, 3, 5, 2, 4, 1, 2]],
]

export default catalogue.map(([id, name, category, price, mrp, quantities]) => {
  const stock = Object.fromEntries(UK_SIZES.map((size, index) => [size, quantities[index]]))
  return {
    id, brand: 'LACEYARD', name, category, price, mrp,
    image: `/images/products/${id}.jpg`,
    sizes: UK_SIZES.filter((size) => stock[size] > 0),
    stock,
  }
})
