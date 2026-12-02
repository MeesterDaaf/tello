/* Kleine hulpjes die overal gebruikt worden. */
const $=s=>document.querySelector(s);
const store={get(k){try{return localStorage.getItem(k)}catch(_){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(_){}}};
