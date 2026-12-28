// All money in crore INR. This is an illustrative investment decision.
const chart = [...document.querySelectorAll('.comparison .margin-row:not(.ticks)')]
const rows = [...document.querySelectorAll('#brief tbody tr')]
const buttons = [...document.querySelectorAll('[data-demand]')]
const money = n => n === 0 ? '₹0' : (n<0?'−':'')+'₹'+Number((Math.abs(n)*10).toFixed(2))+'M'
const recommendations = [
  ['Keep the current cost base.',
    'Both investments fall below the 15% target. Automation still earns ₹4.8 million, but it ties up ₹24 million before we know there’s enough work.',
    'Reopen the pilot when we can serve at least ₹96 million of additional annual work through automation. Until then, I’d have Finance verify demand and Delivery measure the cost of exceptions.'],
  ['Hire in stages.',
    'The new team could serve ₹60 million more work than automation and earn ₹12 million more operating profit. I’d approve the hiring budget and tie start dates to signed commitments.',
    'At ₹150 million, both options earn the same profit. Below that I’d reconsider hiring and check whether automation still meets the margin target. Before each hiring round I’d check that new teams meet existing service standards.'],
  [document.querySelector('#call').textContent,document.querySelector('#reason').textContent,document.querySelector('#gate').textContent]
]
function project(demand) {
  const options = [[0,0],[Math.min(demand,18),3.6],[Math.min(.9*demand,12),2.4]]
  let winner = 0, best = 0
  options.forEach(([sales,cost],i)=>{
    const gain = sales*.4-cost
    const margin = (18+gain)/(120+sales)
    if(margin>=.15 && gain>best){winner=i;best=gain}
    // Shared scale from 13.5% to 16%, with the 15% reference at 60%.
    chart[i].querySelector('i').style.setProperty('--dot',((margin-.135)/.025*100)+'%')
    chart[i].querySelector('b').textContent=(margin*100).toFixed(2)+'%'
    const values=[money(cost),money(sales),money(gain),(100*margin).toFixed(2)+'%']
    rows[i].querySelectorAll('td').forEach((cell,j)=>cell.textContent=values[j])
  })
  rows.forEach((row,i)=>row.classList.toggle('pick',winner===i))
  chart.forEach((bar,i)=>bar.classList.toggle('winner',winner===i))
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.demand)===demand)))
  ;['call','reason','gate'].forEach((id,i)=>document.getElementById(id).textContent=recommendations[winner][i])
}
buttons.forEach(b=>b.addEventListener('click',()=>project(Number(b.dataset.demand))))
project(12)
