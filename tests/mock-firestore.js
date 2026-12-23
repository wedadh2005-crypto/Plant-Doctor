export const collection=(...args)=>args;
export const query=(...args)=>args;
export const orderBy=(...args)=>args;
export const limit=n=>n;
export const serverTimestamp=()=>Date.now();
export async function addDoc(_,data){const list=JSON.parse(localStorage.getItem('pd-test-events')||'[]');localStorage.setItem('pd-test-events',JSON.stringify([...list,data]));return {id:crypto.randomUUID()}}
export function onSnapshot(_,opts,callback){const read=()=>callback({metadata:{fromCache:false},docs:JSON.parse(localStorage.getItem('pd-test-events')||'[]').map((data,i)=>({id:String(i),data:()=>data}))});read();window.addEventListener('storage',read);return ()=>window.removeEventListener('storage',read)}
