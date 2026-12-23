// Local project review thresholds, not universal usability or safety standards.
const higher=(v,safe,warn)=>v==null?'No data':v>=safe?'Safe':v>=warn?'Warning':'Critical';
const lower=(v,safe,warn)=>v==null?'No data':v<=safe?'Safe':v<=warn?'Warning':'Critical';
export function evaluateMetrics(events,now=Date.now(),connected=true){
 const cutoff=now-7*86400000;
 const recent=events.filter(e=>{const t=e.createdAt?.toMillis?.()??e.createdAt;if(t==null)return false;return Number(t)>=cutoff});
 const tracked=recent.filter(e=>[4,6,7].includes(e.screen));
 const count=type=>tracked.filter(e=>e.type===type).length;
 const starts=count('task_start'),completed=tracked.filter(e=>e.type==='task_complete'),abandoned=count('task_abandon'),ended=completed.length+abandoned;
 const timed=completed.filter(e=>Number.isFinite(e.seconds)&&e.seconds>=0);
 const survey=recent.filter(e=>e.type==='feedback'&&Number.isFinite(e.sus)&&e.sus>=0&&e.sus<=100);
 const sentiment=survey.filter(e=>['positive','neutral','negative'].includes(e.sentiment));
 const rate=connected&&ended?completed.length/ended*100:null;
 const mean=connected&&timed.length?timed.reduce((sum,e)=>sum+e.seconds,0)/timed.length:null;
 const avgSUS=connected&&survey.length?survey.reduce((sum,e)=>sum+e.sus,0)/survey.length:null;
 const per10=type=>connected&&starts?count(type)/starts*10:null;
 const drop=connected&&ended?abandoned/ended*100:null;
 const neg=connected&&sentiment.length?sentiment.filter(e=>e.sentiment==='negative').length/sentiment.length*100:null;
 const metric=(name,value,unit,n,safe,warning,critical,classify,note)=>({name,value,unit,n,safe,warning,critical,status:classify,note});
 const m=[
  metric('Task completion',rate,'%',ended,'≥ 90%','75–<90%','< 75%',higher(rate,90,75),`${completed.length} completed / ${ended} finished`),
  metric('Avg. time on task',mean,' s',timed.length,'≤ 25 s','>25–40 s','> 40 s',lower(mean,25,40),'Completed attempts only'),
  metric('Rolling SUS',avgSUS,'/100',survey.length,'≥ 80','68–<80','< 68',higher(avgSUS,80,68),`${survey.length} submitted responses`),
  metric('Repeated form errors',per10('repeated_error'),'/10 starts',starts,'≤ 1','>1–3','> 3',lower(per10('repeated_error'),1,3),`${count('repeated_error')} repeat events`),
  metric('Hesitation alerts',per10('hesitation'),'/10 starts',starts,'≤ 2','>2–5','> 5',lower(per10('hesitation'),2,5),`${count('hesitation')} alerts (30 s of inactivity)`),
  metric('Adaptive UI triggers',per10('adaptation'),'/10 starts',starts,'≤ 2','>2–5','> 5',lower(per10('adaptation'),2,5),`${count('adaptation')} triggers; review, not inherently failure`),
  metric('Task drop-off',drop,'%',ended,'≤ 10%','>10–25%','> 25%',lower(drop,10,25),`${abandoned} abandoned / ${ended} finished`),
  metric('Negative feedback',neg,'%',sentiment.length,'≤ 15%','>15–30%','> 30%',lower(neg,15,30),'Self-reported sentiment')
 ];
 return {recent,tracked,starts,ended,completed,abandoned,survey,sentiment,count,metrics:m};
}
export function displayMetric(m){return m.value===null?'—':Number(m.value.toFixed(1)) + (m.unit==='/10 starts'?' / 10':m.unit)}
