const user={uid:'fixture-user'};
export const db={};
export async function connectFirebase(){return user}
export async function loadPlants(){return JSON.parse(localStorage.getItem('pd-test-plants')||'[]')}
export async function savePlant(plant){const id=crypto.randomUUID();const data=await loadPlants();localStorage.setItem('pd-test-plants',JSON.stringify([...data,{...plant,id}]));return {id}}
export async function deletePlant(id){if(sessionStorage.getItem('pd-test-delete-fail'))throw Error('fixture failure');localStorage.setItem('pd-test-plants',JSON.stringify((await loadPlants()).filter(p=>p.id!==id)))}
