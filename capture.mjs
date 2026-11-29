// Browser-only photographs and input smoke tests; not part of the shipped game.
import {mkdir,readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || '/home/hatch/workspace/tools/render/node_modules/playwright/index.mjs');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH || '/home/hatch/workspace/.playwright-browsers/chromium_headless_shell-1193/chrome-linux/headless_shell',args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
page.on('request',request=>{if(!request.url().startsWith('http://127.0.0.1:8080/'))errors.push('External request: '+request.url())});
await mkdir('screenshots',{recursive:true});
const shots=JSON.parse(await readFile('shots.json','utf8'));
for(const shot of shots){
 await page.goto('http://127.0.0.1:8080/'+shot.url);await page.waitForFunction(()=>window.workshop);await page.evaluate(()=>window.workshop.render());
 const first=await page.screenshot({type:'jpeg',quality:88,path:'screenshots/'+shot.file});
 await page.reload();await page.waitForFunction(()=>window.workshop);await page.evaluate(()=>window.workshop.render());
 const second=await page.screenshot({type:'jpeg',quality:88});
 if(!first.equals(second))throw new Error('Nondeterministic screenshot '+shot.file);
 const info=await stat('screenshots/'+shot.file);if(info.size>262144)throw new Error('Screenshot cap');
 console.log(shot.file,info.size+' bytes',createHash('sha256').update(first).digest('hex').slice(0,16));
}
// Verify pause, spawn, rotate, erase, gravity, and all four presets without network.
await page.goto('http://127.0.0.1:8080/?shot=build&seed=1');await page.waitForFunction(()=>window.workshop);
await page.keyboard.press('Space');
const count=await page.evaluate(()=>window.workshop.state.world.bodies.length);
await page.mouse.move(505,365);await page.mouse.down();await page.keyboard.press('r');await page.mouse.up();
if(await page.evaluate(()=>window.workshop.state.world.bodies.length)!==count+1)throw new Error('Spawn failed');
await page.mouse.click(505,365,{button:'right'});
if(await page.evaluate(()=>window.workshop.state.world.bodies.length)!==count)throw new Error('Erase failed');
await page.keyboard.press('g');if(await page.evaluate(()=>window.workshop.state.world.gravity)>=0)throw new Error('Gravity flip failed');
for(const name of ['Tower','Bridge','Vehicle','Demolition']){
 const report=await page.evaluate(name=>{const app=window.workshop;app.buildPreset(name);for(let i=0;i<600;i++)app.state.world.step(1/120);const w=app.state.world;return{finite:w.bodies.every(b=>[b.x,b.y,b.a,b.vx,b.vy,b.av].every(Number.isFinite)),parts:w.bodies.length,score:w.score,maxSpeed:Math.max(...w.bodies.map(b=>Math.hypot(b.vx,b.vy))) }},name);
 console.log(name,report);if(!report.finite)throw new Error('Unstable '+name);
}
await browser.close();if(errors.length)throw new Error(errors.join('\n'));console.log('Offline browser checks passed.');
