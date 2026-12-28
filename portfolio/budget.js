// Fictional first-month cash, excluding overhead, tax and refunds.
const input = document.querySelector('#collection')
const money = new Intl.NumberFormat('en-US')
const show = (id,value) => { document.getElementById(id).textContent = value }
function recalculate() {
  const rate = input.valueAsNumber
  const collected = 200 * 5000 * rate / 100
  const left = collected - 300000 - 200 * 1000
  const comparison = 160 * 5000 * .90 - 300000 - 160 * 1000
  const diff = left - comparison
  input.setAttribute('aria-valuetext', rate+'%')
  show('rate', rate+'%')
  show('share-a', rate+'%')
  show('fees-a', money.format(collected))
  show('left-a', money.format(left))
  show('funding-result', diff === 0 ? 'Both leave ₹260,000.' :
    (diff>0 ? 'A' : 'B')+' leaves ₹'+money.format(Math.abs(diff))+' more.')
  show('funding-note', diff > 0 ?
    'I’d test more spend on A if we have room for the extra students at the same delivery cost.' :
    diff === 0 ? 'B reaches the same cash position with 40 fewer students. I’d favour it if teaching capacity is tight.' :
    'I’d test more spend on B. A brings in more students, but leaves us less cash in the first month.')
}
input.addEventListener('input', recalculate)
recalculate()
