// Illustrative matching profiles for the university demonstration.
// A transparent ranking, not a trained diagnosis model or a seasonal algorithm.
export const PLANT_CATALOG = [
  {id:'pothos',name:'Golden pothos',species:'Epipremnum aureum',light:['Indirect','Low'],effort:'5 min / week',experience:'New grower',description:'An adaptable leafy option for an indoor space.'},
  {id:'snake',name:'Snake plant',species:'Dracaena trifasciata',light:['Low','Indirect'],effort:'5 min / week',experience:'New grower',description:'An upright foliage option for a simple care routine.'},
  {id:'monstera',name:'Monstera',species:'Monstera deliciosa',light:['Indirect'],effort:'15 min / week',experience:'Some practice',description:'A larger leafy option for a space with indirect light.'},
  {id:'spider',name:'Spider plant',species:'Chlorophytum comosum',light:['Indirect'],effort:'15 min / week',experience:'New grower',description:'A compact indoor foliage option.'},
  {id:'zz',name:'ZZ plant',species:'Zamioculcas zamiifolia',light:['Low','Indirect'],effort:'5 min / week',experience:'New grower',description:'A compact option for a simpler indoor routine.'},
  {id:'aloe',name:'Aloe vera',species:'Aloe vera',light:['Sunny'],effort:'5 min / week',experience:'Some practice',description:'A succulent option for a bright spot.'}
];
export const preferenceDefaults={light:'',effort:'',experience:''};
const normalized=v=>String(v||'').trim().toLowerCase();
export function rankPlants(preferences, garden=[]){
 if(!['Low','Indirect','Sunny'].includes(preferences?.light)||!['5 min / week','15 min / week'].includes(preferences?.effort)||!['New grower','Some practice'].includes(preferences?.experience))return [];
 const names=new Set(garden.flatMap(p=>[normalized(p.name),normalized(p.species)]).filter(Boolean));
 return PLANT_CATALOG.map(p=>{
  const lightMatch=p.light.includes(preferences.light);
  if(!lightMatch)return null;
  const exactLight=p.light[0]===preferences.light;
  const effortMatch=preferences.effort==='15 min / week'||p.effort==='5 min / week';
  if(!effortMatch)return null;
  const experienceMatch=preferences.experience==='Some practice'||p.experience==='New grower';
  const alreadyOwned=names.has(normalized(p.name))||names.has(normalized(p.species));
  if(alreadyOwned)return null;
  const score= (exactLight?50:42)+(effortMatch?25:0)+(experienceMatch?15:0);
  return {...p,score,reasons:[exactLight?'Matches your preferred light':'Can suit your selected light','Fits your available care time',experienceMatch?'Fits your experience':'May need more practice; review care needs','Not already named in your saved garden']};
 }).filter(Boolean).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name));
}
const storageKey=uid=>`plant-doctor-preferences-v1:${uid}`;
export function loadPreferences(uid){if(!uid)return {...preferenceDefaults};try{const p=JSON.parse(localStorage.getItem(storageKey(uid))||'null');return {...preferenceDefaults,...p}}catch{return {...preferenceDefaults}}}
export function savePreferences(uid,p){if(!uid)return false;try{localStorage.setItem(storageKey(uid),JSON.stringify(p));return true}catch{return false}}
export function greetingAt(date=new Date()){const hour=date.getHours();return hour<12?'Good morning':hour<18?'Good afternoon':'Good evening'}
export function contextMessage(garden,reminder,preferences){
 if(reminder)return 'Your care reminder is ready. Check soil moisture before watering.';
 if(!garden.length)return 'Start by adding your first plant. We will tailor suggestions to your garden.';
 if(preferences.light)return 'Your suggestions use your selected light, care time, experience and saved plants.';
 return 'Your garden is growing. Set your preferences for personalized suggestions.';
}
