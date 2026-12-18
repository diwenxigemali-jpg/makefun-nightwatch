"use strict"

const Night = (() => {
  const goal = 15
  const limit = 22
  const types = ["Anchor", "Drift", "Ebb", "Swell", "Lens"]
  const effects = [
    "Target only",
    "+2 right",
    "+2 left",
    "+1 to both",
    "On light +1 oil"
  ]

  // One cursor per deal or preview. A cancelled move must never advance the deck.
  class WatchRandom {
    constructor(seed) {
      this.key = seed >>> 0
    }

    below(exclusive) {
      this.key = (this.key + 0x6d2b79f5) >>> 0
      let mix = this.key
      mix = Math.imul(mix ^ (mix >>> 15), mix | 1)
      const folded = Math.imul(mix ^ (mix >>> 7), mix | 61)
      mix ^= mix + folded
      const bits = (mix ^ (mix >>> 14)) >>> 0
      return Math.floor(exclusive * (bits / 4294967296))
    }

    mixInPlace(pile) {
      for (let end = pile.length - 1; end > 0; --end) {
        const pick = this.below(end + 1)
        const held = pile[pick]
        pile[pick] = pile[end]
        pile[end] = held
      }
    }

    weather() {
      // Each coast has eight equally likely weather slots.
      const slot = this.below(24)
      const target = Math.floor(slot / 8)
      switch (slot % 8) {
        case 0:
          return { target, second: (target + 1) % 3, drain: 1 }
        case 7:
          return { target, drain: 2 }
        default:
          return { target, drain: 1 }
      }
    }
  }

  function prepareCards(random, tutorial, calm) {
    const deck = []
    for (let position = 0; position < 21; position++) {
      const type = position % types.length
      const n = 1 + (type + random.below(2)) % 5
      deck.push({ n, type })
    }
    random.mixInPlace(deck)
    const hand = [4, 3, 5, 2, 1].map((n, type) => ({ n, type }))
    if (!tutorial) {
      deck.push(...hand)
      for (let index = 0; index < hand.length; index++) {
        const position = random.below(deck.length)
        hand[index] = deck.splice(position, 1)[0]
      }
      random.mixInPlace(deck)
    }
    // Cards are taken from the tail. Calm extends the same watch by one play.
    if (calm) deck.unshift({ n: 3, type: 0 })
    return { hand, deck }
  }

  function fresh(seed, tutorial = false, calm = false) {
    const random = new WatchRandom(seed)
    const cards = prepareCards(random, tutorial, calm)
    const storm = Array.from({ length: 3 }, () => random.weather())
    if (tutorial) storm[0] = { target: 0, drain: 2 }
    const turns = limit + Number(calm)
    return {
      seed,
      key: random.key,
      tutorial,
      calm,
      limit: turns,
      storm,
      hand: cards.hand,
      towers: [
        { v: 5, max: 9 },
        { v: 9, max: 10 },
        { v: 6, max: 8 }
      ],
      deck: cards.deck,
      left: turns,
      lit: 0,
      oil: 2,
      score: 0,
      best: 0,
      busts: 0,
      end: null
    }
  }

  function targets(attack) {
    const affected = [attack.target]
    if (attack.second != null) affected.push(attack.second)
    return affected
  }

  function distribute(card, target) {
    const adds = [0, 0, 0]
    const clockwise = (target + 1) % 3
    const counterclockwise = (target + 2) % 3
    adds[target] = card.n
    switch (card.type) {
      case 1:
        adds[clockwise] = 2
        break
      case 2:
        adds[counterclockwise] = 2
        break
      case 3:
        adds[clockwise] = 1
        adds[counterclockwise] = 1
        break
    }
    return adds
  }

  function resolve(towers, card, target) {
    const adds = distribute(card, target)
    const values = towers.map((tower, i) => tower.v + adds[i])
    const hits = []
    const bust = []
    const waves = []
    let waiting = [0, 1, 2]
    // Settle an entire wave before sending its light to the remaining towers.
    while (waiting.length) {
      const wave = []
      const pending = []
      for (const i of waiting) {
        const gap = towers[i].max - values[i]
        if (gap > 0) pending.push(i)
        else if (gap === 0) wave.push(i)
        else bust.push(i)
      }
      if (!wave.length) break
      waves.push(wave)
      hits.push(...wave)
      for (const i of pending) values[i] += wave.length
      waiting = pending
    }
    return { waves, bust, values, hits, adds }
  }

  function settle(towers, result, random) {
    return towers.map((tower, i) => {
      if (result.hits.includes(i)) {
        return { v: 0, max: 7 + random.below(5) }
      }
      const v = result.bust.includes(i) ? 0 : result.values[i]
      return { v, max: tower.max }
    })
  }

  function applyStorm(towers, attack, guarded) {
    const losses = [0, 0, 0]
    for (const coast of targets(attack)) {
      if (coast === guarded) continue
      const damage = Math.min(attack.drain, towers[coast].v)
      towers[coast].v -= damage
      losses[coast] = damage
    }
    return losses
  }

  function play(state, index, target, trim = 0) {
    if (state.end || !state.hand[index] || !state.towers[target]) return null
    if (![0, -1, 1].includes(trim)) return null
    const cost = Math.abs(trim)
    if (cost > state.oil) return null
    const card = state.hand[index]
    const strength = card.n + trim
    if (strength < 1) return null

    const random = new WatchRandom(state.key)
    const result = resolve(state.towers, { type: card.type, n: strength }, target)
    const towers = settle(state.towers, result, random)
    const [attack, ...storm] = state.storm
    const losses = applyStorm(towers, attack, target)
    const lost = losses.reduce((total, damage) => total + damage, 0)
    storm.push(random.weather())

    const hand = state.hand.slice()
    const deck = state.deck.slice()
    if (deck.length) hand[index] = deck.pop()
    else hand.splice(index, 1)

    const count = result.hits.length
    const left = state.left - 1
    const lit = state.lit + count
    const won = lit >= goal
    const chainBonus = 25 * count * (count - 1)
    const points = 100 * count + chainBonus + (won ? left * 40 : 0)
    const chainOil = Number(count >= 2)
    const lensOil = Number(card.type === 4 && count > 0)
    const oil = Math.min(3, state.oil - cost + chainOil + lensOil)
    return {
      ...state,
      key: random.key,
      hand,
      deck,
      towers,
      storm,
      left,
      lit,
      oil,
      score: state.score + points,
      best: Math.max(state.best, count),
      busts: state.busts + result.bust.length,
      end: won ? "win" : left === 0 ? "loss" : null,
      last: {
        ...result,
        points,
        index,
        target,
        trim,
        attack,
        lost,
        losses
      }
    }
  }

  return { fresh, resolve, play, targets, limit, goal, types, effects }
})()

if (typeof module !== "undefined" && module.exports) module.exports = Night
