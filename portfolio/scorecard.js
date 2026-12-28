// A condensed reproduction of the review rules. All records here are fictional.
const groups = ['Delivery','Reliability','Quality','Client service','Risk','Strategy','Relationships','Ownership']
const measures = [
  // Group, measure, points, accepted, eligible, target %
  [0,'Work delivered',12,122,130,98],
  [0,'Publishing completed',8,110,116,98],
  [1,'Tasks on time',8,78,88,95],
  [1,'Blocked items followed up',6,18,20,95],
  [1,'Turnaround within target',4,24,30,90],
  [2,'First-pass approval',7,42,50,90],
  [2,'Brief and fact accuracy',7,47,50,98],
  [3,'Response within target',5,36,40,95],
  [3,'Scheduled check-ins',5,11,13,100],
  [4,'Risks escalated on time',4,7,8,100],
  [4,'Risk actions closed',4,8,10,95],
  // Group, measure, points, rating, evidence
  [5,'Audience understanding',4,4,'Reworked the brief after reading support tickets.'],
  [5,'Research relevance',4,3,'Cited examples but missed a competing launch.'],
  [5,'Use of results',4,3,'Compared formats without isolating timing.'],
  [6,'Managing expectations',4,4,'Agreed a revised date with the client before the deadline.'],
  [6,'Client judgment',4,3,'Answered the concern after a second request.'],
  [7,'Ownership',4,4,'Closed an access issue across two teams.'],
  [7,'Process improvement',3,3,'Tested a new template but did not measure rework.'],
  [7,'Applying feedback',3,4,'Added an accuracy check to the next three briefs.']
]
function evaluate(row) {
  const [group,,weight,value,base,target] = row
  if (!Number.isInteger(value)) return null
  if (group>=5) return value>=1 && value<=5 && typeof base==='string' && base.trim() ? weight*value/5 : null
  if (!(Number.isInteger(base) && base>0 && value>=0 && value<=base && Number.isFinite(target) && target>0 && target<=100)) return null
  return weight*Math.min(1,100*value/base/target)
}
function total(scores) {
  return scores.length===19 && Array.from(scores).every(Number.isFinite) ? scores.reduce((a,b)=>a+b,0) : null
}
function records(state) {
  const sample=measures.map(row=>[...row])
  if (state==='note') sample[14][4]=''
  if (state==='work') sample[5][3]=null
  return sample
}
export {groups, records, evaluate, total}
