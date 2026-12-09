import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
const base='http://127.0.0.1:8765/';
try{
 await mkdir('studio-preview',{recursive:true});
 for(const [width,height] of [[1440,900],[390,844],[768,1024]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference',hasTouch:width===390});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(base);await page.locator('.hero-machine').waitFor();
  assert.equal(await page.locator('.projects .project').count(),3);
  assert.equal(await page.locator('.lab-grid .lab-card').count(),7);
  assert.equal(await page.locator('#writing .article').count(),2);
  assert.equal(await page.locator('.instrument').count(),10);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'horizontal overflow at '+width);
  await page.screenshot({path:'studio-preview/'+width+'-hero.png'});
  await page.locator('#work').scrollIntoViewIfNeeded();await page.waitForTimeout(500);
  await page.screenshot({path:'studio-preview/'+width+'-work.png'});
  await page.locator('.motion-toggle').click();assert.equal(await page.locator('.motion-toggle').getAttribute('aria-pressed'),'true');
  await page.locator('#orbit-trigger').click();assert.equal(await page.locator('#orbit-arcade').evaluate(x=>x.open),true);
  await page.locator('#orbit-close').click();assert.equal(await page.locator('#orbit-arcade').evaluate(x=>x.open),false);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 await page.goto(base+'about/');
 const aboutAction=page.locator('a.button').first();
 const paint=await aboutAction.evaluate(el=>({ink:getComputedStyle(el).color,surface:getComputedStyle(el).backgroundImage}));
 assert.equal(paint.ink,'rgb(245, 255, 240)','About must have a light label on its dark glass button');
 assert.match(paint.surface,/linear-gradient/);
 assert.ok((await aboutAction.boundingBox()).height>=44);
 assert.equal(await page.locator('.studio-back').getAttribute('href'),'/');
 // Exercise the shared styles with the class structure used by the separately deployed Devsill site.
 await page.route(base+'devsill/',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><link rel="stylesheet" href="/studio-detail.css"><body class="studio-detail devsill-edition"><section class="section"><a class="primary" href="#install">Install in VS Code</a></section><div class="catalogue-shell"><button class="secondary">More results</button></div></body>'}));
 await page.goto(base+'devsill/');
 for(const action of await page.locator('.primary,.catalogue-shell .secondary').all()){
  assert.equal(await action.evaluate(el=>getComputedStyle(el).color),'rgb(245, 255, 240)');
  assert.match(await action.evaluate(el=>getComputedStyle(el).backgroundImage),/linear-gradient/);
 }
 await page.goto(base);await page.keyboard.type('unbuilt');await page.waitForURL('**/unbuilt/');assert.equal(await page.locator('h1').textContent(),'UNBUILT');

 const navigation=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
 const navErrors=[];navigation.on('pageerror',e=>navErrors.push(String(e)));
 // Serve a stand-in destination on the same origin; exercise actual portfolio click and browser Back.
 await navigation.route(base+'invisiscan/',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Project navigation fixture</title><a href="/?edition=glass-20261205">Back to portfolio</a>'}));
 await navigation.goto(base);
 await navigation.locator('.studio-ink').waitFor({state:'attached'});
 await navigation.mouse.move(150,200);
 await navigation.mouse.move(1050,270,{steps:35});
 await navigation.waitForTimeout(100);
 assert.equal(await navigation.locator('.studio-ink').evaluate(el=>{const p=el.getContext('2d').getImageData(0,0,el.width,el.height).data;for(let i=3;i<p.length;i+=4){if(p[i]>0)return true}return false}),true,'liquid ink did not render');
 await navigation.locator('.hero-machine-link').hover();await navigation.waitForTimeout(300);
 assert.equal(await navigation.locator('.hero-machine-link').evaluate(el=>el.classList.contains('is-warping')),true);
 await navigation.locator('.scan-card').click();
 await navigation.locator('canvas.device-handoff-ink').waitFor({state:'attached'});
 assert.equal(await navigation.locator('.device-handoff-object .instrument').count(),1);
 await navigation.waitForURL('**/invisiscan/');
 await navigation.goBack();await navigation.locator('.studio-hero').waitFor({state:'visible'});
 assert.equal(await navigation.locator('#curtain').evaluate(e=>e.hidden),true,'stale transition overlay after browser Back');
 assert.equal(await navigation.locator('body').getAttribute('aria-busy'),null);
 assert.equal(await navigation.locator('.studio-ink').count(),1,'duplicate cursor layer');
 assert.equal(await navigation.locator('.projects .project').count(),3);
 await navigation.locator('.scan-card').click();await navigation.waitForURL('**/invisiscan/');
 await navigation.getByText('Back to portfolio').click();await navigation.waitForURL('**/?edition=glass-20261205');
 assert.equal(await navigation.locator('.studio-hero').isVisible(),true);
 assert.deepEqual(navErrors,[]);
 console.log('PASS: liquid ink, hero warp, browser Back, explicit return link, transition reset.');
 await navigation.close();
 const history=await browser.newPage({reducedMotion:'reduce'});
 await history.goto(base+'#lab');
 await history.locator('a[href="/projects/file-integrity/"]').first().click();
 await history.waitForURL('**/projects/file-integrity/');
 await history.route(base+'portfolio-edition.json',route=>route.fulfill({json:{edition:'test-new-edition'}}));
 await history.goBack();
 await history.waitForURL('**/?edition=test-new-edition#lab');
 assert.equal(await history.locator('.studio-hero').isVisible(),true);
 assert.equal(await history.locator('#curtain').evaluate(el=>el.hidden),true);
 await history.close();
 console.log('PASS: stale home history entry upgrades to the deployed edition and preserves its section.');
 console.log('PASS: 10 project devices, 2 articles, 3 viewport sizes, no overflow, motion control, both easter eggs.');
}finally{await browser.close()}
