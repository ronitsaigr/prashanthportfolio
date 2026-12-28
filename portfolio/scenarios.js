// Each function returns a monthly model. A is reach and B is a quality or activation assumption.
const count=n=>Math.round(n).toLocaleString('en-US')
const money=n=> (n<0?'−':'')+'₹'+count(Math.abs(n))
const compactINR=n=>Math.abs(n)>=100000 ? (n<0?'−':'')+'₹'+(Math.abs(n)/1000000).toFixed(3)+'M' : money(n)
const models={
  dispatch(a,b){
    const paired=1200000*a/100, extra=paired*b/100
    const late=4+a*b/100
    const value=paired*9-extra*160-(a?900000:0)
    const decision= !a ? ['Keep the current routes.','Increase the pairing rate to test a change.'] :
      late>5 ? ['Hold the rollout.', 'Late deliveries reach '+late.toFixed(2)+'%. I’d cut pairing or exclude slow routes to get back under the 5% limit.'] :
      value<=0 ? ['Stay with single trips.','Credits and programme costs use up the route savings. I’d look at denser zones first.'] :
      ['Test one region first.', 'We save money and stay within the 5% late limit. I’d check each neighbourhood before expanding.']
    return {value,main:compactINR(value),metrics:[late.toFixed(2)+'% late',count(extra)],decision}
  },
  adoption(a,b){
    const activated=50000*a*b/10000
    const value=activated*.6
    const cost=value ? 900000/value : Infinity
    const decision=!value ? ['Keep the current onboarding.','There’s no improvement to justify a new experience.'] :
      cost>1000 ? ['Redesign the pilot.', 'Each extra active team costs more than ₹1,000. I’d reduce the cost of the pilot or test a stronger intervention.'] :
      ['Run a controlled test.', 'The cost is within ₹1,000 per extra active team. I’d wait for day 30 to see whether the new habit lasts.']
    return {value,main:count(value),metrics:[count(activated)+' teams',value?money(cost):'No gain'],decision}
  },
  automation(a,b){
    const attempts=240000*a/100, solved=attempts*b/100, handoffs=attempts-solved
    const value=solved*60-attempts*8-handoffs*15-solved*.05*30-(a?1200000:0)
    const decision=!a ? ['Keep support human-led.','Raise coverage to see the cost of introducing AI.'] :
      b<60 ? ['Keep AI in draft mode.', 'Fewer than 60% of requests stay resolved. I’d inspect repeat contacts before exposing more customers to AI.'] :
      value<=0 ? ['Hold the investment.', 'The time saved doesn’t cover the programme. I’d renegotiate the fixed cost before expanding.'] :
      ['Pilot low-risk requests.', 'The model clears the 60% quality floor and covers the programme cost. I’d start with order status and audit replies.']
    return {value,main:compactINR(value),metrics:[count(solved),count(handoffs)],decision}
  }
}
const cases=[...document.querySelectorAll('.scenario')]
const tabs=[...document.querySelectorAll('.case-selector button')]
function showCase(id){
  for(const panel of cases) panel.hidden=panel.id!==id
  for(const tab of tabs) tab.setAttribute('aria-pressed',String(tab.getAttribute('aria-controls')===id))
}
for(const tab of tabs) tab.addEventListener('click',()=>{
  const id=tab.getAttribute('aria-controls')
  showCase(id)
  history.replaceState(null,'','#'+id)
})
function followHash(){
  const id=location.hash.slice(1)
  if(cases.some(c=>c.id===id)) showCase(id)
}
showCase(cases[0].id)
followHash()
addEventListener('hashchange',followHash)
for(const panel of cases){
  const inputs=[...panel.querySelectorAll('input')]
  const reading=panel.querySelector('.reading')
  const metrics=panel.querySelectorAll('.outputs b')
  const verdict=panel.querySelector('.verdict')
  const plot=panel.querySelector('.plot')
  const calc=models[panel.id]
  const [reach,quality]=inputs
  // Each column is one selectable reach value at the current quality assumption.
  const domain=Array.from({length:(reach.max-reach.min)/Number(reach.step)+1},(_,i)=>Number(reach.min)+i*Number(reach.step))
  const bars=domain.map(x=>{
    const track=document.createElement('div')
    track.append(document.createElement('i'))
    track.addEventListener('click',()=>{reach.value=x;render()})
    plot.append(track)
    return track
  })
  function render(){
    for (const input of inputs){
      const suffix=input.dataset.suffix
      input.previousElementSibling.textContent=input.value+suffix
      input.setAttribute('aria-valuetext',input.value+(suffix===' pp'?' percentage points':suffix))
      input.style.setProperty('--progress',100*(input.value-input.min)/(input.max-input.min)+'%')
    }
    const a=+reach.value,b=+quality.value
    const result=calc(a,b)
    reading.textContent=result.main
    metrics.forEach((metric,i)=>metric.textContent=result.metrics[i])
    verdict.firstElementChild.textContent=result.decision[0]
    verdict.lastElementChild.textContent=result.decision[1]
    const series=domain.map(x=>calc(x,b))
    const values=series.map(point=>point.value)
    const lo=Math.min(0,...values),hi=Math.max(0,...values)
    const span=hi-lo||1
    const zero=100*-lo/span
    plot.style.setProperty('--zero',zero+'%')
    const format=panel.id==='adoption'?count:compactINR
    plot.dataset.high=format(hi)
    plot.dataset.low=format(lo)
    bars.forEach((track,i)=>{
      const amount=series[i].value
      const height=100*amount/span
      const bar=track.firstElementChild
      bar.style.bottom=(zero+Math.min(height,0))+'%'
      bar.style.height=Math.abs(height)+'%'
      track.className=domain[i]===a?'selected':domain[i]<a?'past':''
      track.title=domain[i]+'% · '+series[i].main
    })
  }
  inputs.forEach(input=>input.addEventListener('input',render))
  panel.querySelector('.sim-top button').addEventListener('click',()=>{
    inputs.forEach(input=>input.value=input.defaultValue)
    render()
  })
  render()
}
