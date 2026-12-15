(() => {
 const put=(id,v)=>{document.getElementById(id).textContent=v;};
 async function json(url){const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error(r.status);return r.json();}
 async function solar(){const {flux,kp}=await ParmaSolar.load();put('homeFlux',flux?flux.value.toFixed(0):'—');put('homeKp',kp?kp.value.toFixed(2):'—');put('solarUpdate',`NOAA retrieved: Flux ${ParmaSolar.label(flux)} • Kp ${ParmaSolar.label(kp)}`);}
 async function alerts(){const el=document.getElementById('localAlerts');try{const d=await json('https://api.weather.gov/alerts/active?point=41.4048,-81.7229');if(!Array.isArray(d.features))throw Error();el.replaceChildren();if(!d.features.length){el.textContent='No active NWS alerts for the selected Parma location.';return;}for(const f of d.features){const p=document.createElement('p');p.textContent=f.properties.headline||f.properties.event;el.append(p);}}catch{el.textContent='NWS alerts unavailable. Check NWS Cleveland directly.';}}
 solar();alerts();setInterval(solar,300000);setInterval(alerts,300000);
 const status=document.getElementById('weatherStatus');new MutationObserver(()=>status.dataset.state=status.textContent).observe(status,{childList:true,subtree:true});
})();
