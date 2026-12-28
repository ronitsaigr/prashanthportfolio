import {groups, records, evaluate, total} from './scorecard.js'

const options = document.querySelectorAll('[data-proof]')
const file = document.querySelector('#check-csv')
function renderProof(state) {
  options.forEach(b=>b.setAttribute('aria-pressed',String(state===b.dataset.proof)))
  const data=records(state), scores=data.map(evaluate), result=total(scores)
  document.querySelector('#total').textContent=result==null?'Pending':result.toFixed(1)+' / 100'
  document.querySelector('#coverage').textContent=scores.filter(Number.isFinite).length+' of 19 measures'
  document.querySelector('#explain').textContent={
    complete:'All eight manager ratings have an example. The 11 operational measures have complete records. I’d start the conversation with the 10 tasks that missed their deadlines.',
    note:'The manager entered 4 out of 5 for managing expectations and left the evidence blank. I’d ask for the client example before signing off.',
    work:'One of 50 first-pass reviews is unresolved. Calling it a failure or leaving it out changes the result. I’d ask the reviewer to close it first.'
  }[state]
  const list=document.querySelector('#measure-list'), strip=document.querySelector('.segments')
  list.replaceChildren()
  strip.replaceChildren()
  const csv=[['Area','Measure','Weight','Count or rating','Eligible','Target percent','Example','Points earned']]
  data.forEach(([group,name,weight,value,base,target],i)=>{
    const entry=document.createElement('div')
    const pending=scores[i]===null
    const label=document.createElement('b')
    label.textContent=name
    const points=document.createElement('span')
    points.textContent=pending?'Pending':scores[i].toFixed(2)+' / '+weight
    const explanation=document.createElement('small')
    explanation.textContent=groups[group]+' · '+(group<5?
      (pending?'Decision missing':value+' of '+base)+' · target '+target+'%':
      value+'/5 · '+(base||'No supporting example'))
    entry.append(label,points,explanation)
    entry.classList.toggle('missing',pending)
    list.append(entry)
    const mark=document.createElement('i')
    mark.className=pending?'missing':group>=5?'judgment':''
    strip.append(mark)
    csv.push([groups[group],name,weight,value,group<5?base:'',target,group>=5?base:'',scores[i]?.toFixed(6)??'Pending'])
  })
  if(file.href)URL.revokeObjectURL(file.href)
  const content=csv.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
  file.href=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'}))
}
options.forEach(b=>b.addEventListener('click',()=>renderProof(b.dataset.proof)))
renderProof('complete')

// Volume × rate, with the interaction assigned to the rate or to volume.
const datasets=[{volume:[776,993],outcome:[1268,1780],precision:1,prefix:'$'},
  {volume:[135.3,153.1],outcome:[50.5,64.9],precision:2,prefix:''}]
function splitGrowth({volume,outcome},year){
  const change=outcome[1]-outcome[0]
  const scale=(volume[1]-volume[0])*outcome[year]/volume[year]
  return [scale,change-scale]
}
const years=document.querySelectorAll('[data-year]')
function compare(year){
  years.forEach((button,i)=>button.setAttribute('aria-pressed',String(year===i)))
  document.querySelectorAll('.drivers').forEach((panel,i)=>{
    const data=datasets[i], values=splitGrowth(data,year)
    panel.querySelector('.shares').style.setProperty('--share',100*values[0]/(values[0]+values[1])+'%')
    panel.querySelectorAll('strong').forEach((item,j)=>item.textContent=data.prefix+values[j].toFixed(data.precision)+'M')
  })
}
years.forEach((button,i)=>button.addEventListener('click',()=>compare(i)))
compare(0)
