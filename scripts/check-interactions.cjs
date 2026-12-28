// Run from the repository root. External submissions are intercepted locally.
const fs=require('fs'),path=require('path'),assert=require('assert');
const output=process.env.AUDIT_OUTPUT || path.join(require('os').tmpdir(),'las-responsive-review');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});const c=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true});
await c.route('**/*',async r=>{const u=new URL(r.request().url());if(['fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname))return r.continue();if(u.hostname!=='las.test')return r.abort();let p=decodeURIComponent(u.pathname);if(p==='/')p='/index.html';if(!path.extname(p))p+='.html';if(/\.(pdf|mp4)$/.test(p))return r.abort();const f=path.join(process.cwd(),p);return fs.existsSync(f)?r.fulfill({path:f}):r.fulfill({status:404,body:'Missing'});});
let report=[];
for(const file of fs.readdirSync('.').filter(f=>f.endsWith('.html'))){let p=await c.newPage();await p.goto('http://las.test/'+file,{waitUntil:'load'});let item={file};
if(await p.locator('.menu-toggle').count()){
 const toggle=p.locator('.menu-toggle');await toggle.click();assert(await p.locator('.nav-links').isVisible());
 const sub=p.locator('.dropdown-toggle').first();await sub.click();assert.equal(await sub.getAttribute('aria-expanded'),'true');await p.keyboard.press('Escape');assert.equal(await sub.getAttribute('aria-expanded'),'false');assert(await sub.evaluate(e=>e===document.activeElement));
 await p.keyboard.press('Escape');assert.equal(await toggle.getAttribute('aria-expanded'),'false');assert(await toggle.evaluate(e=>e===document.activeElement));
 await toggle.click();await p.locator('main').click({position:{x:2,y:2},force:true});assert.equal(await toggle.getAttribute('aria-expanded'),'false');
 await toggle.click();await p.locator('.nav-links a').first().click();await p.waitForLoadState();assert(!await p.locator('.nav-links').isVisible());
 await p.goto('http://las.test/'+file,{waitUntil:'load'});await p.setViewportSize({width:1280,height:900});assert(await p.locator('.nav-links').isVisible());assert(!await p.locator('.menu-toggle').isVisible());
 for(const button of await p.locator('.dropdown-toggle').all()){await button.click();const id=await button.getAttribute('aria-controls');assert(await p.locator('#'+id).isVisible());await p.keyboard.press('Escape');}
 item.navigation='mobile open/close, outside click, link selection, Escape/focus return, desktop submenus passed';
}
await p.setViewportSize({width:320,height:700});await p.evaluate(()=>document.fonts.ready);item.surfaces=await p.evaluate(()=>[...document.querySelectorAll('.topbar,.cta-button,.submit-button,.guidebook-download-button,.guidebook-cta')].map(e=>({className:e.className,color:getComputedStyle(e).color})));for(const surface of item.surfaces)assert(surface.color.match(/\d+/g).slice(0,3).every(n=>Number(n)<=20),JSON.stringify({file,surface}));
if(await p.locator('form').count()){
 for(const input of await p.locator('input[type="file"]').all())await input.setInputFiles({name:'responsive-test.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 test')});
 item.forms=await p.evaluate(()=>[...document.forms].map(form=>{
 const initial=form.checkValidity();const radios=new Set();
 for(const e of form.elements){if(e.disabled||e.type==='hidden'||e.hidden||e.type==='file'||['submit','button'].includes(e.type))continue;
 if(e.type==='radio'){if(!radios.has(e.name)){e.checked=true;radios.add(e.name)}}else if(e.type==='checkbox')e.checked=true;
 else if(e.tagName==='SELECT'){e.value=[...e.options].find(o=>o.value&&!o.disabled)?.value||''}
 else e.value=e.type==='email'?'responsive@example.com':e.type==='tel'?'8562027494':e.type==='url'?'https://example.com':e.type==='date'?'2026-12-28':e.type==='number'?'2024':e.name.toLowerCase().includes('vin')?'1HGCM82633A004352':'Responsive test';
 e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}
 let submitted=false;form.addEventListener('submit',e=>{e.preventDefault();submitted=true},{once:true});form.requestSubmit();
 return {action:form.action,emptyRejected:!initial,valid:form.checkValidity(),submitEvent:submitted,invalid:[...form.querySelectorAll(':invalid')].map(e=>e.name),smallFields:[...form.querySelectorAll('input:not([type="hidden"]),select,textarea')].filter(e=>!e.hidden&&parseFloat(getComputedStyle(e).fontSize)<16).map(e=>e.id)};
}));for(const form of item.forms){assert(form.emptyRejected);assert(form.valid,JSON.stringify(form));assert(form.submitEvent);assert(!form.smallFields.length,JSON.stringify({file,form}));}
}
if(await p.locator('details').count()){const d=p.locator('details').last();const before=await d.getAttribute('open');await d.locator('summary').click();assert.notEqual(await d.getAttribute('open'),before);item.accordion='passed';}
if(file==='index.html'){const dots=p.locator('.testimonial-dot');await dots.nth(1).click();assert.equal(await dots.nth(1).getAttribute('aria-current'),'true');item.carousel='passed';}
report.push(item);await p.close();}
fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'interactions.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({pages:report.length,nav:report.filter(x=>x.navigation).length,forms:report.flatMap(x=>x.forms||[]).length,accordions:report.filter(x=>x.accordion).length,carousel:report.some(x=>x.carousel)},null,2));await b.close();})().catch(e=>{console.error(e);process.exit(1)});
