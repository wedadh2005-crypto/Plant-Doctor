import { connectFirebase, savePlant, loadPlants, deletePlant } from './firebase.js';
import {preferenceDefaults, loadPreferences, savePreferences} from './recommendations.js';
import FinalViews, {DeleteDialog} from './FinalViews.jsx';
import {useState,useEffect,useRef} from 'react'
import {announce} from './hci/accessibility/index.js'
import {frictionLog} from './hci/friction-log/index.js'
import {errorTracking} from './hci/error-tracking/index.js'
import {cognitiveLoad} from './hci/cognitive-load/index.js'
import {uiAdaptation} from './hci/ui-adaptation/index.js'
import './plant.css'
import './final.css'
import Monitoring, {logEvent} from './Monitoring.jsx'
const titles=['Welcome/Login','Home','My Garden','Add Plant','Plant Details','Watering & Care','Plant Health Check','AI Results','AI Unable to Help','Find My Plant','Recommended Plants','Plant Expert','Consultation & Payment','Plant Recovery']
export default function App(){return new URLSearchParams(window.location.search).get("dashboard")==="1"?<Monitoring/>:<PlantApp/>}
function PlantApp(){
 const [page,P]=useState(1),[history,H]=useState([]),[notice,N]=useState(''),[values,V]=useState({}),[plants,S]=useState([]),[help,A]=useState(false)
 const [contrast,C]=useState(false)
 const [uid,setUid]=useState(null),[gardenStatus,setGardenStatus]=useState('loading'),[selectedPlant,setSelectedPlant]=useState(null),[deleteTarget,setDeleteTarget]=useState(null),[deleting,setDeleting]=useState(false),[deleteError,setDeleteError]=useState(''),[preferences,setPreferences]=useState(preferenceDefaults),[welcome,setWelcome]=useState(false)
 const native=[2,3,5,10,11].includes(page)
 const openPlant=plant=>{setSelectedPlant(plant);go(5)}
 const refreshGarden=async()=>{setGardenStatus('loading');try{const user=await connectFirebase();setUid(user.uid);if(uid!==user.uid)setPreferences(loadPreferences(user.uid));const items=await loadPlants();S(items);setGardenStatus('ready')}catch(error){console.error(error);setGardenStatus('error')}}
 const requestDelete=plant=>{setDeleteError('');setDeleteTarget(plant)}
 const performDeletion=async()=>{if(!deleteTarget||deleting||deleteTarget.sample)return;setDeleting(true);setDeleteError('');try{await deletePlant(deleteTarget.id);S(items=>items.filter(item=>item.id!==deleteTarget.id));setDeleteTarget(null);setSelectedPlant(null);if(page===5){P(3);H(h=>h.filter(n=>n!==5&&n!==3));FE({});A(false)}else{H(h=>h.filter(n=>n!==5))}msg('Plant deleted successfully.')}catch(error){console.error(error);setDeleteError('Could not delete this plant. It is still in your garden. Try again.')}finally{setDeleting(false)}}
 const selectRecommendation=p=>{V(v=>({...v,plant:p.name,species:p.species,sun:preferences.light==='Sunny'?'Direct':preferences.light,watering:''}));go(4)}
 const submitPreferences=()=>{const saved=savePreferences(uid,preferences);go(11);if(!saved)msg('Recommendations use your answers for this session. Preferences could not be saved for this browser account.')}
 const [formErrors,FE]=useState({}),[saving,SS]=useState(false),[reminder,SR]=useState(null),[completed,SC]=useState(false),[photoName,SP]=useState('')
 const activeTask=useRef(null)
 const tracked=[4,6,7]
 const finishTask=screen=>{const a=activeTask.current;if(a&&a.screen===screen){logEvent('task_complete',screen,{seconds:Math.round((Date.now()-a.start)/100)/10});activeTask.current=null}}
 const trackNavigation=(from,to)=>{if(from===to)return;const a=activeTask.current;if(a&&a.screen===from){if(from===7&&[8,9].includes(to))finishTask(7);else{logEvent('task_abandon',from);activeTask.current=null}}if(tracked.includes(to)){activeTask.current={screen:to,start:Date.now()};logEvent('task_start',to)}}
 const timeRef=useRef(null),plantRef=useRef(null),frequencyRef=useRef(null),taskRef=useRef(null)
 const refined=[1,4,6].includes(page)||native
 const reminderTask=values.task??'Monstera · Soil check', reminderFrequency=values.frequency??'7', reminderTime=values.time??''
 const setError=(key,text)=>FE(e=>({...e,[key]:text}))
 const change=(key,val)=>{set(key,val);setError(key,'')}
 const formatTime=value=>{const [h,m]=value.split(':').map(Number);return `${h%12||12}:${String(m).padStart(2,'0')} ${h>=12?'PM':'AM'}`}
 const addPlant=async e=>{e.preventDefault();if(saving||gardenStatus==='loading')return;const name=values.plant?.trim();if(!name){setError('plant','Enter a plant name.');fail();plantRef.current?.focus();return}SS(true);try{const plant={name,species:values.species?.trim()||'',sun:values.sun||'Indirect',watering:values.watering?.trim()||''};const ref=await savePlant(plant);finishTask(4);logEvent('plant_saved',4);S(p=>[...p,{...plant,id:ref.id}]);V(v=>({...v,plant:'',species:'',sun:'Indirect',watering:''}));SP('');go(3);msg('Plant added successfully!');}catch(error){console.error(error);msg('Unable to save plant. Please try again.')}finally{SS(false)}}
 const saveReminder=e=>{e.preventDefault();const errors={};const days=Number(reminderFrequency);if(!reminderTask.trim())errors.task='Enter a plant and care task.';if(!Number.isInteger(days)||days<1||days>365)errors.frequency='Enter 1–365 whole days.';if(!reminderTime)errors.time='Choose a reminder time.';FE(errors);if(Object.keys(errors).length){fail();(errors.task?taskRef:errors.frequency?frequencyRef:timeRef).current?.focus();return}SR({task:reminderTask.trim(),frequency:days,time:reminderTime});finishTask(6);logEvent('reminder_saved',6);SC(false);msg('Reminder saved for this session.');announce(`Reminder saved for ${reminderTask}, every ${days} days at ${formatTime(reminderTime)}.`)}
 const editReminder=()=>{if(reminder){set('task',reminder.task);set('frequency',String(reminder.frequency));set('time',reminder.time)}else{set('task','Monstera · Soil check');set('frequency','7');set('time','09:00')}FE({});taskRef.current?.focus()}

 useEffect(()=>{let active=true;connectFirebase().then(async user=>{if(!active)return;setUid(user.uid);setPreferences(loadPreferences(user.uid));const data=await loadPlants();if(active){S(data);setGardenStatus('ready')}}).catch(error=>{console.error(error);if(active)setGardenStatus('error')});return ()=>{active=false}},[]);
 const attempts=useRef({}), lastActivity=useRef(Date.now())
 useEffect(()=>{document.documentElement.dataset.contrast=contrast?'high':'default';return ()=>{delete document.documentElement.dataset.contrast}},[contrast])
 useEffect(()=>{
  lastActivity.current=Date.now();let logged=false
  const activity=()=>{lastActivity.current=Date.now();logged=false}
  const timer=setInterval(()=>{if(!logged && tracked.includes(page) && activeTask.current?.screen===page && !document.hidden && Date.now()-lastActivity.current>=30000){logged=true;logEvent('hesitation',page);logEvent('adaptation',page,{mode:'guidance'});cognitiveLoad.record({screen:page,type:'hesitation',duration:30000});frictionLog.record({screen:page,type:'dwell-time',duration:30000});uiAdaptation.apply({guidance:'expanded'});A(true);N('Need help? Focus on the highlighted controls.');announce('Need help? Focus on the highlighted controls.')}},1000)
  document.addEventListener('pointerdown',activity);document.addEventListener('keydown',activity);document.addEventListener('input',activity)
  return ()=>{clearInterval(timer);document.removeEventListener('pointerdown',activity);document.removeEventListener('keydown',activity);document.removeEventListener('input',activity)}
 },[page])
 const go=n=>{if(page===n)return;window.scrollTo(0,0);trackNavigation(page,n);attempts.current[n]=0;frictionLog.record({type:'navigation',from:page,to:n});cognitiveLoad.record({screen:page});H(h=>[...h,page]);P(n);N('');FE({});A(false);announce(titles[n-1])}
 const back=()=>{if(history.length){window.scrollTo(0,0);trackNavigation(page,history.at(-1));attempts.current[history.at(-1)]=0;P(history.at(-1));H(h=>h.slice(0,-1));N('');FE({});A(false)}}
 const msg=t=>{N(t);announce(t)}
 const fail=()=>{const count=(attempts.current[page]||0)+1;attempts.current[page]=count;logEvent('form_error',page);if(count>=2)logEvent('repeated_error',page);if(count===2)logEvent('adaptation',page,{mode:'guidance'});if(count===3)logEvent('adaptation',page,{mode:'high-contrast'});errorTracking.record({code:'missing-input',screen:page});frictionLog.record({type:'input-error',screen:page,count});if(count>=2){A(true);uiAdaptation.apply({guidance:'expanded'})}if(count>=3){C(true);uiAdaptation.apply({contrast:'high'})}msg('Please complete the required field.')}
 const set=(k,v)=>V(s=>({...s,[k]:v}))
 const b=(label,x,y,w,h,fn)=> <button key={label+x+y} className={'hit '+(/^(Explore|See recommended|Review consultation|Continue to|Save progress|Save care tips)/.test(label)?'primary-hit':'')} style={{left:x+'%',top:y+'%',width:w+'%',height:h+'%'}} aria-label={label} onClick={typeof fn==='number'?()=>go(fn):fn}>{label}</button>
 const field=(k,label,x,y,w,h,placeholder,type='text')=><input className="field" aria-invalid={page===4&&k==='plant'&&help&&!values.plant?.trim()?true:undefined} aria-label={label} type={type} placeholder={placeholder} value={values[k]||''} onChange={e=>set(k,e.target.value)} style={{left:x+'%',top:y+'%',width:w+'%',height:h+'%'}}/>
 const choice=(k,label,x,y,w,h)=> <button className={'hit '+(values[k]===label?'chosen':'')} style={{left:x+'%',top:y+'%',width:w+'%',height:h+'%'}} onClick={()=>set(k,label)} aria-pressed={values[k]===label}>{label}</button>
 const photo=(label,x,y,w,h)=> <input className="photo" type="file" accept="image/*" aria-label={label} style={{left:x+'%',top:y+'%',width:w+'%',height:h+'%'}} onChange={e=>{if(e.target.files.length)msg('Photo selected: '+e.target.files[0].name)}}/>
 const navIcon=n=><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{n===2?<><path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/></>:n===3?<><path d="M12 22V12M5 22h14M12 16c0-6-4-8-9-8 0 5 3 8 9 8ZM12 12c0-5 3-8 8-9 0 5-3 9-8 9Z"/></>:<><path d="M12 3c2 4 6 7 6 12a6 6 0 0 1-12 0c0-5 4-8 6-12Z"/><path d="M9 15a3 3 0 0 0 3 3"/></>}</svg>
 const nativeNav=()=> <nav className="p4-nav" aria-label="Main navigation">{[['Home',2],['My Garden',3],['Care',6]].map(([label,n])=><button type="button" key={n} aria-current={page===n?'page':undefined} onClick={()=>{if(page!==n)go(n)}}>{navIcon(n)}{label}</button>)}</nav>
 const heading=()=> <div className={`p4-heading p4-heading-${page}`}><img src={new URL(`./assets/screen${page}.png`,import.meta.url).href} alt={page===1?'Plant Doctor. A little care. A lot of life. Your plants, understood. Welcome back to your growing space.':page===4?'Add Plant. Make a little room for something green.':'Watering & Care. Small routines. Healthier habits.'}/>{page!==1&&b('Back',2,27,14,24,back)}</div>
 const inlineError=k=>formErrors[k]&&<span className="p4-error" id={`error-${k}`}>{formErrors[k]}</span>
 return <main className={"phone "+(help?"adaptive-help ":"")+(refined?"phase4":"")+(native?" final-native":"")} aria-label={titles[page-1]}>{native?null:refined?heading():<><img className="reference" src={new URL(`./assets/screen${page}.png`,import.meta.url).href} alt={titles[page-1]}/>{page>1&&b('Back',2,4,12,5,back)}</>}
 {page===1&&<form className="p4-form p4-login" onSubmit={e=>{e.preventDefault();setWelcome(true);V(v=>({...v,email:'',password:''}));go(2)}} noValidate>
 <label htmlFor="login-email">Email</label><input id="login-email" type="email" autoComplete="email" dir="ltr" placeholder="you@example.com" value={values.email||''} onChange={e=>set('email',e.target.value)}/>
 <label htmlFor="login-password">Password</label><input id="login-password" type="password" autoComplete="current-password" dir="ltr" placeholder="••••••••" value={values.password||''} onChange={e=>set('password',e.target.value)}/>
 <div className="p4-login-options"><button type="button" className="p4-text-button" onClick={()=>msg('Password reset is not connected in this demo.')}>Forgot password?</button><span>University demo</span></div>
 <p className="p4-note">Demo access — no credentials required.</p>
 <div className="p4-actions"><button className="p4-primary" type="submit">Log in</button><button type="button" className="p4-secondary" onClick={()=>msg('University demo: use Log in to continue.')}>Create an account</button></div></form>}
 {native&&<FinalViews key={page} page={page} go={go} back={back} plants={plants} gardenStatus={gardenStatus} refreshGarden={refreshGarden} welcome={welcome} reminder={reminder} preferences={preferences} setPreferences={setPreferences} submitPreferences={submitPreferences} selectRecommendation={selectRecommendation} openPlant={openPlant} selectedPlant={selectedPlant} requestDelete={requestDelete} set={set} notice={notice} clearNotice={()=>N('')} navIcon={navIcon}/>}
 {page===4&&<form className="p4-form" noValidate onSubmit={addPlant}>
 <label className="p4-photo"><span className="p4-photo-icon" aria-hidden="true">＋</span><span><strong>{photoName?'Photo selected':'Add your plant photo'}</strong><small>{photoName||'Camera or photo library · optional'}</small></span><input type="file" accept="image/*" aria-label="Add your plant photo (optional)" onChange={e=>SP(e.target.files[0]?.name||'')}/></label>
 <p className="p4-note">* Required field</p>
 <label htmlFor="plant-name">Plant name <span className="p4-required">*</span></label><input ref={plantRef} id="plant-name" required aria-invalid={!!formErrors.plant} aria-describedby={formErrors.plant?'error-plant':undefined} placeholder="e.g. My monstera" value={values.plant||''} onChange={e=>change('plant',e.target.value)}/>{inlineError('plant')}
 <label htmlFor="plant-type">Plant type <small>(optional)</small></label><input id="plant-type" placeholder="e.g. Monstera deliciosa" value={values.species||''} onChange={e=>set('species',e.target.value)}/>
 <fieldset className="p4-options"><legend>Sunlight</legend>{['Low','Indirect','Direct'].map(option=><button type="button" key={option} aria-pressed={(values.sun||'Indirect')===option} onClick={()=>set('sun',option)}>{(values.sun||'Indirect')===option?'✓ ':''}{option}</button>)}</fieldset>
 <label htmlFor="watering-check">Watering check <small>(optional)</small></label><input id="watering-check" placeholder="Every 7 days" value={values.watering||''} onChange={e=>set('watering',e.target.value)}/>
 <aside className="p4-tip"><strong>A reminder, not a watering rule</strong><p>Check soil moisture first. Needs vary by species, soil and season.</p></aside>
 <button className="p4-primary" type="submit" disabled={saving||gardenStatus==='loading'}>{gardenStatus==='loading'?'Loading your garden…':saving?'Saving…':'✓ Save plant'}</button></form>}
 {page===6&&<><form className="p4-form" noValidate onSubmit={saveReminder}>
 <section className="p4-reminder-card"><div className="p4-card-row"><div><strong>{reminder?.task||'Monstera · soil check'}</strong><p>{reminder?`Every ${reminder.frequency} days · ${formatTime(reminder.time)}`:'Today, 9:00 AM · example reminder'}</p></div><button type="button" className="p4-text-button" onClick={editReminder}>Edit</button></div><button className="p4-secondary" type="button" onClick={()=>{SC(true);msg('Care task marked done.')}}>{completed?'✓ Completed':'✓ Mark done'}</button></section>
 <h2>Create or edit a reminder</h2><p className="p4-note">* Required fields</p>
 <label htmlFor="reminder-task">Plant &amp; task *</label><input ref={taskRef} id="reminder-task" required value={reminderTask} aria-invalid={!!formErrors.task} aria-describedby={formErrors.task?'error-task':undefined} onChange={e=>change('task',e.target.value)}/>{inlineError('task')}
 <div className="p4-two"><div><label htmlFor="reminder-frequency">Frequency (days) *</label><input ref={frequencyRef} id="reminder-frequency" type="number" inputMode="numeric" min="1" max="365" step="1" required value={reminderFrequency} aria-invalid={!!formErrors.frequency} aria-describedby={formErrors.frequency?'error-frequency':undefined} onChange={e=>change('frequency',e.target.value)}/>{inlineError('frequency')}</div><div><label htmlFor="reminder-time">Time *</label><input ref={timeRef} id="reminder-time" type="time" required value={reminderTime} aria-invalid={!!formErrors.time} aria-describedby={formErrors.time?"time-hint error-time":"time-hint"} onChange={e=>change('time',e.target.value)}/>{inlineError('time')}</div></div>
 <p className="p4-note" id="time-hint">Tap Time to select a reminder time.</p>
 <div className="p4-card-row"><div><strong>Reminder notifications</strong><p>In-app reminder demo</p></div><strong>On</strong></div>
 <aside className="p4-tip"><strong>Check before you water</strong><p>Frequency is a prompt to inspect, not a fixed watering schedule.</p></aside>
 <button className="p4-primary" type="submit">Save reminder</button>{reminder&&<p className="p4-confirm" role="status">✓ Reminder saved · {formatTime(reminder.time)} · every {reminder.frequency} days</p>}</form>{nativeNav()}</>}
 {page===7&&<>{photo('Replace photo',6,19,88,13)}{['Yellow edges','Drooping','Spots'].map((s,i)=>choice('symptom',s,6+i*29,37,28,5))}{field('lastwater','When did you last water?',6,46,88,5,'About 3 days ago')}{field('light','What light does it get?',6,57,88,5,'Bright, indirect light')}{b('Explore possible causes',6,84,88,6,8)}{b('Try unclear photo',6,91,88,5,9)}</>}
 {page===8&&<>{b('Save care tips',6,83,88,6,()=>msg('Care tips saved for this session.'))}{b('Retry',6,90,42,6,7)}{b('Plant Expert',51,90,43,6,12)}</>}
 {page===9&&<>{b('More Info - add care details',6,65,88,6,7)}{b('Retry with a new photo',6,83,88,6,7)}{b('Plant Expert',6,90,88,6,12)}</>}
 {page===12&&<>{field('expertplant','Which plant needs help?',6,42,88,5,'Monstera')}{field('issue','Describe the issue',6,53,88,9,'Yellow leaf edges for a week.')}{photo('Add supporting photos',6,64,88,10)}{b('Review consultation',6,90,88,6,13)}</>}
 {page===13&&<>{b('Simulate payment again',6,53,88,6,()=>msg('Demo payment confirmed. No money charged.'))}{b('Continue to Plant Recovery',6,90,88,6,14)}</>}
 {page===14&&<>{photo('Add progress photo',80,43,14,5)}{field('message','Message',10,75,67,5,'Write a message…')}{b('Send demo message',80,75,14,5,()=>{msg('Demo message saved locally.');set('message','')})}{b('Save progress & follow-up',6,90,88,6,()=>msg('Progress saved for this session.'))}<button className="extra" onClick={()=>go(2)}>Home</button></>}
 {notice&&!native&&<div role="status" className={"notice "+(refined?'p4-notice':'')} >{notice}{help&&<p>{page===4?'Enter a plant name, then select Save plant.':'Choose a highlighted control to continue.'}</p>}<button onClick={()=>N('')}>Close</button></div>}{contrast&&<button className="contrast-reset" onClick={()=>{C(false);attempts.current[page]=0;uiAdaptation.apply({contrast:'default'})}}>Restore standard contrast</button>}{native&&nativeNav()}<DeleteDialog plant={deleteTarget} busy={deleting} error={deleteError} onCancel={()=>setDeleteTarget(null)} onDelete={performDeletion}/></main>
}
