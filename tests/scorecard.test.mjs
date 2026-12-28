import assert from 'node:assert/strict'
import {groups, records, evaluate, total} from '../portfolio/scorecard.js'

const data = records('complete')
assert.equal(data.length, 19)
assert.equal(groups.length, 8)
assert.equal(new Set(data.map(row => row[0])).size, 8)
const work = data.filter(row => row[0] < 5)
const ratings = data.filter(row => row[0] >= 5)
const weight = rows => rows.reduce((sum, row) => sum + row[2], 0)
assert.equal(work.length, 11)
assert.equal(weight(work), 70)
assert.equal(weight(ratings), 30)
for (const state of ['note','work']) {
  const scores = records(state).map(evaluate)
  assert.equal(scores.filter(Number.isFinite).length, 18)
  assert.equal(total(scores), null)
}
assert.equal(evaluate([0,'',12,100,100,80]), 12)
assert.equal(evaluate([0,'',12,0,100,80]), 0)
for (const pair of [[0,0],[51,50],[-1,50],[null,50],[2.5,50],[1,null]]) {
  assert.equal(evaluate([0,'',12,...pair,80]), null)
}
for (const rating of [0,6,2.5,null]) assert.equal(evaluate([5,'',4,rating,'Note']), null)
assert.equal(total(new Array(19)), null)
assert.equal(total([]), null)

const valid = data.map(evaluate)
assert.equal(total(valid).toFixed(1), '86.0')
const missing = data.map(row => {
  const copy = [...row]
  if (copy[0] < 5) copy[3] = null
  else copy[4] = '  '
  return evaluate(copy)
})
assert(missing.every(v => v === null))
// Every bit denotes one complete measure. The score depends on completeness
// alone here, so we can evaluate each complete and incomplete row once.
const count = 2 ** data.length
for (let mask = 0; mask < count; mask++) {
  const scores = valid.map((v,i) => mask & (1 << i) ? v : missing[i])
  assert.equal(total(scores), mask === count-1 ? total(valid) : null)
}
console.log(count, 'combinations checked. Only the complete record produces a score.')
