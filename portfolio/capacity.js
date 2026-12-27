// The stages form a series, so the slowest one limits finished work.
const model = document.querySelector('#model')
const fields = [...model.querySelectorAll('input')]
const [current, incoming] = fields
const stages = [...model.querySelectorAll('.stage')].map(row => ({
  row,
  name: row.querySelector('label').textContent,
  time: document.getElementById(row.dataset.rate),
  duration: row.querySelector('small span'),
  hours: row.querySelector('input'),
  needed: row.querySelector('.needed'),
  fill: row.querySelector('.track i')
}))
const result = model.querySelector('.verdict strong')
const explain = model.querySelector('.verdict p')
const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's')
const quantity = minutes => (Math.ceil(minutes * 100 / 60) / 100).toLocaleString('en-IN')

function calculate() {
  const invalid = fields.some(input => !input.validity.valid)
  for (const input of fields) input.setAttribute('aria-invalid', String(!input.validity.valid))
  for (const stage of stages) {
    stage.duration.textContent = stage.time.validity.valid ? stage.time.valueAsNumber : '—'
  }
  if (invalid) {
    for (const stage of stages) {
      stage.needed.textContent = '—'
      stage.fill.style.width = '0%'
      stage.row.classList.remove('over')
    }
    result.textContent = 'Check the highlighted fields.'
    explain.textContent = 'Use whole numbers. Videos and hours can range from 0 to 10,000. Minutes per video must be between 1 and 1,440.'
    return
  }
  const requested = incoming.valueAsNumber
  const committed = current.valueAsNumber
  const total = requested + committed
  const gaps = []
  let limit = Infinity
  for (const stage of stages) {
    const available = stage.hours.valueAsNumber * 60
    const needed = total * stage.time.valueAsNumber
    const ratio = available ? needed / available : Number(needed > 0)
    stage.needed.textContent = quantity(needed) + ' h'
    stage.fill.style.width = Math.min(1, ratio) * 100 + '%'
    stage.row.classList.toggle('over', needed > available)
    limit = Math.min(limit, Math.floor(available / stage.time.valueAsNumber))
    if (needed > available) {
      gaps.push(stage.name.toLowerCase() + ' (' + quantity(needed - available) + ' h)')
    }
  }
  const spare = limit - total
  const newWork = Math.max(0, limit - committed)
  if (spare >= 0) {
    result.textContent = total ? (total === 1 ? '1 video fits this week.' : 'All ' + total + ' videos fit this week.') : 'No videos planned yet.'
    explain.textContent = spare > 0 ? 'There’s room for ' + plural(spare, 'more video') + ' at these timings.' : 'There’s no spare capacity for extra work at these timings.'
    return
  }
  result.textContent = total === 1 ? 'The video won’t fit this week.' : limit + ' of ' + total + ' videos fit this week.'
  const advice = committed > limit
    ? 'Existing work alone exceeds capacity by ' + plural(committed - limit, 'video') + '.'
    : newWork ? 'You can take on ' + newWork + ' of the ' + plural(requested, 'new video') + '.' : 'There’s no room for new work at these timings.'
  explain.textContent = advice + ' To finish everything, add time for ' + gaps.join(' and ') + '.'
}

model.addEventListener('input', calculate)
model.querySelector('#reset-plan').addEventListener('click', () => {
  for (const input of fields) input.value = input.defaultValue
  calculate()
})
calculate()
