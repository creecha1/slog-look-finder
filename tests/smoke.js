// Rauchtest (Playwright): node tests/smoke.js
// Benötigt: npm i playwright, ffmpeg im PATH.
const {chromium}=require('playwright'); const {execSync}=require('child_process'); const path=require('path'); const os=require('os'); const fs=require('fs');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'slog-')); const page_url='file://'+path.resolve(__dirname,'../index.html');
execSync(`ffmpeg -v error -y -f lavfi -i testsrc2=s=640x360:d=3:r=24 -c:v libvpx-vp9 -b:v 1M ${tmp}/t.webm`);
fs.writeFileSync(tmp+'/bad.mp4','garbage');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:1400,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  const ok=(c,m)=>{ console.log((c?'OK   ':'FEHLER ')+m); if(!c) process.exitCode=1; };
  await p.goto(page_url);
  // 1) Mathematik: 18 % Grau
  const g=await p.evaluate(()=>{const T=__t,o=[0,0,0];T.gradeFull(420/1023,420/1023,420/1023,{gr:1,gg:1,gb:1,L:{c:1,p:.46,sat:1,sh:[0,0,0],hi:[0,0,0],lift:0,white:1,gm:1,mono:0}},o);return {o,lin:T.slog3(420/1023)}});
  ok(Math.abs(g.lin-.18)<1e-6,'S-Log3 420 -> 0,18 linear'); ok(Math.abs(g.o[0]-.458)<.01,'Mittelgrau -> ~0,458 Display');
  // 1b) Kamera-Profile
  const cams=await p.evaluate(()=>__t.CAMERAS.map(c=>[c.id,c.p]));
  ok(cams.length>=24,'Kameraliste: '+cams.length+' Modelle');
  ok(cams.find(c=>c[0]==='a7ii')[1]==='slog2'&&cams.find(c=>c[0]==='a6700')[1]==='slog3cine','Profil-Zuordnung (a7 II = S-Log2, A6700 = S-Log3)');
  const g2=await p.evaluate(()=>{const q=__t.PROFILES.slog2; return [q.dec(347.3/1023), q.enc(q.dec(.5))-.5]});
  ok(Math.abs(g2[0]-.18)<.002&&Math.abs(g2[1])<1e-9,'S-Log2: Code 347 -> 0,18 und Rundlauf');
  // 2) Demo-Szene
  await p.click('#demoBtn'); await p.waitForTimeout(1000); ok(await p.locator('.rec').count()===3,'Demo: 3 Empfehlungen');
  // 3) kaputter Clip -> sichtbare Fehlermeldung
  await p.setInputFiles('#file',tmp+'/bad.mp4'); await p.waitForTimeout(2500);
  ok((await p.textContent('#loadStatus')).includes('nicht abspielen'),'Fehlermeldung sichtbar');
  // 4) Video laden, Reset
  await p.setInputFiles('#file',tmp+'/t.webm'); await p.waitForTimeout(8000);
  ok(await p.locator('.rec').count()===3,'Video geladen, Analyse da');
  await p.click('#resetVideo2'); await p.waitForTimeout(400);
  ok(await p.evaluate(()=>document.querySelectorAll('video').length===0&&!document.body.classList.contains('loaded')),'Reset entfernt Video');
  ok(errs.length===0,'keine JS-Fehler '+errs.join('|')); await b.close();
})();
