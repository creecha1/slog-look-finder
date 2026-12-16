// Gibt Dekodierwerte und Matrizen der App als JSON aus (für verify_profiles.py)
const {chromium}=require('playwright'); const path=require('path');
(async()=>{ const b=await chromium.launch(), p=await b.newPage(); await p.goto('file://'+path.resolve(__dirname,'../index.html'));
  const out=await p.evaluate(()=>{ const T=__t, r={}; for(const k in T.PROFILES){ const q=T.PROFILES[k]; r[k]={M:q.M,grey:q.grey,black:q.black,dec:[],enc:[]};
      for(let c=0;c<=1023;c+=3){ r[k].dec.push([c,q.dec(c/1023)]); } for(const y of [0,.01,.18,.5,1,2,6,13]) r[k].enc.push([y,q.enc(y)]); } return r; });
  console.log(JSON.stringify(out)); await b.close(); })();
