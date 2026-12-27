// Synthetic queue totals. Each row ends with allocated operating cost in INR.
// Week, queue, opening, received, completed, completed on time, required rework, cost
const rows=[
 [1,'Intake',25,405,400,388,12,36000],
 [1,'Verification',55,360,360,342,20,54000],
 [1,'Fulfilment',20,325,320,304,16,38400],
 [2,'Intake',30,415,420,405,14,37800],
 [2,'Verification',55,385,380,361,21,57000],
 [2,'Fulfilment',25,335,330,315,16,39600],
 [3,'Intake',25,415,410,395,12,36900],
 [3,'Verification',60,410,390,363,30,60450],
 [3,'Fulfilment',30,340,340,325,15,39450],
 [4,'Intake',30,430,440,422,12,39600],
 [4,'Verification',80,470,400,310,40,68000],
 [4,'Fulfilment',30,368,360,342,14,42400]
]
const root=document.getElementById('review')
const filters=[...root.querySelectorAll('.scope button')]
const scores=root.querySelectorAll('.score')
const chart=root.querySelector('.trend')
const descriptions=[
 ['Verification accounts for 90 of 126 late completions.', 'I’d review the oldest verification cases before adding headcount. That queue received 70 more cases than it closed and accounts for 63 of the 69 additional late completions this week.', 'Verification lead · Monday', 'Classify the 90 misses by cause. Test one fix on the largest group. Check on-time delivery and rework on Friday.'],
 ['Intake is ahead of demand.', 'This team finished 10 more cases than it received. It has 20 left, so I’d check the age of those cases before offering help to verification.', 'Intake lead · Monday', 'Check skill coverage and the next two days of arrivals. Lend trained staff only if intake can stay at or above 95% on time.'],
 ['Verification is the first place I’d look.', 'The backlog rose from 80 to 150 while 40 completed cases needed rework. The totals don’t tell us whether the cause was missing information, a rule change or staffing.', 'Verification lead · Monday', 'Separate waiting time from handling time. Sample ten reworked cases and test the most common fix. Check progress on Friday.'],
 ['Fulfilment is at the 95% target.', 'The team closed 360 cases, up from 340, but received 368. Another week at that pace would add eight more open cases.', 'Fulfilment lead · Wednesday', 'Check the age of all 38 open cases. Reserve time for the oldest items and flag anything at risk before Friday.']
]
function results(week,queue){
 const [opening,received,done,onTime,rework,cost]=rows.filter(r=>r[0]===week&&(!queue||r[1]===queue))
   .reduce((a,r)=>a.map((v,i)=>v+r[i+2]),[0,0,0,0,0,0])
 return [done,100*onTime/done,100*rework/done,cost/done,opening+received-done]
}
const number=(n,places=0)=>n.toLocaleString('en-US',{minimumFractionDigits:places,maximumFractionDigits:places})
function show(index){
 const queue=index?filters[index].textContent:null
 filters.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
 const series=[1,2,3,4].map(w=>results(w,queue))
 scores.forEach((score,i)=>{
   const format=v=>i===1||i===2?number(v,1)+'%':i===3?'₹'+number(v,2):number(v)
   score.querySelector('strong').textContent=format(series[3][i])
   score.querySelector('small').textContent='W3 · '+format(series[2][i])
 })
 chart.querySelectorAll('.week').forEach((row,i)=>{
   const rate=series[i][1]
   row.style.setProperty('--rate',rate+'%')
   row.classList.toggle('miss',rate<95)
   row.querySelector('b').textContent=number(rate,1)+'%'
 })
 root.querySelectorAll('.decision [data-line]').forEach((el,i)=>el.textContent=descriptions[index][i])
}
filters.forEach((b,i)=>b.addEventListener('click',()=>show(i)))
show(0)
const headers=['week','queue','opening','received','completed','on_time','reworked','cost_inr']
const csv=[headers,...rows].map(row=>row.join(',')).join('\r\n')+'\r\n'
const sql=`-- Prashanth Rapelli | Weekly operations review | Illustrative data
-- Run this standalone query in SQLite. Each queue counts its own cases.
WITH weekly(${headers.join(', ')}) AS (
  VALUES
  ${rows.map(r=>'('+r.map(v=>typeof v==='string'?"'"+v+"'":v).join(', ')+')').join(',\n  ')}
), grouped AS (
  SELECT * FROM weekly
  UNION ALL
  SELECT week, 'All queues', SUM(opening), SUM(received), SUM(completed),
    SUM(on_time), SUM(reworked), SUM(cost_inr)
  FROM weekly GROUP BY week
)
SELECT week, queue, completed,
  ROUND(100.0 * on_time / NULLIF(completed,0),1) AS on_time_pct,
  ROUND(100.0 * reworked / NULLIF(completed,0),1) AS rework_pct,
  ROUND(1.0 * cost_inr / NULLIF(completed,0),2) AS cost_per_case_inr,
  opening + received - completed AS closing_backlog,
  completed - on_time AS late_completions,
  (completed - on_time) - LAG(completed - on_time) OVER (PARTITION BY queue ORDER BY week) AS extra_late_vs_prior_week
FROM grouped ORDER BY queue, week;
`
for(const [type,data] of [['csv',csv],['sql',sql]]){
 const link=root.querySelector('[download$=".'+type+'"]')
 link.href=URL.createObjectURL(new Blob([data],{type:type==='csv'?'text/csv':'text/plain'}))
}
