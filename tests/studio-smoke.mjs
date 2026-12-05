import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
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
 await page.goto(base);await page.keyboard.type('unbuilt');await page.waitForURL('**/unbuilt/');assert.equal(await page.locator('h1').textContent(),'UNBUILT');
 console.log('PASS: 10 project devices, 2 articles, 3 viewport sizes, no overflow, motion control, both easter eggs.');
}finally{await browser.close()}
