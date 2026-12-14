// Optional browser integration check; Playwright is supplied by the test environment.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createPreviewServer} from '../sacha/serve.mjs';
const {chromium}=await import(process.env.SACHA_PLAYWRIGHT_MODULE||'playwright');
let clock=0;const payloads=[];
const server=createPreviewServer({env:{SACHA_AI_ENABLED:'1',SACHA_FREE_PLAN_CONFIRMED:'1',SACHA_GROQ_API_KEY:'test-key-not-real'},now:()=>clock+=61000,fetchImpl:async(url,options)=>{
 const payload=JSON.parse(options.body);payloads.push(payload);
 if(payload.messages.at(-1).content.includes('lenta'))await new Promise((resolve,reject)=>{const timer=setTimeout(resolve,5000);options.signal.addEventListener('abort',()=>{clearTimeout(timer);reject(Error('aborted'));});});
 const source=JSON.parse(payload.messages[1].content.split('\n').slice(1).join('\n'))[0];
 return new Response(JSON.stringify({choices:[{finish_reason:'stop',message:{content:JSON.stringify({text:'Compara las áreas con la guía 2A y registra una evidencia. ¿Qué diferencia observaste?',evidence:[{source:source.id,quote:source.text.slice(0,100)}]})}}]}));
}});
server.listen(0,'127.0.0.1');await once(server,'listening');
const browser=await chromium.launch({headless:true,...(process.env.SACHA_BROWSER_EXECUTABLE?{executablePath:process.env.SACHA_BROWSER_EXECUTABLE}:{}),args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
try{
 const origin='http://127.0.0.1:'+server.address().port;
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});page.setDefaultTimeout(60000);
 const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
 await page.goto(origin);await page.waitForFunction(()=>!document.getElementById('chat-consent').disabled);
 const ask=async text=>{await page.locator('#question').fill(text);await page.locator('#send-question').click();};
 await ask('guía 2A');assert.equal(payloads.length,0);assert.match(await page.locator('#reply').innerText(),/200–300/);
 await page.locator('#chat-consent').check();await ask('guía 2A fauna');await page.waitForFunction(()=>document.getElementById('reply').textContent.includes('¿Qué diferencia observaste?'));
 assert.equal(payloads.length,1);assert.ok(await page.locator('#sources a').count()>0);assert.equal(await page.locator('#voice').isChecked(),false);
 await ask('¿Qué evidencia de fauna necesito?');await page.waitForFunction(()=>document.getElementById('question-form').getAttribute('aria-busy')==='false');
 assert.equal(payloads.length,2);assert.ok(payloads[1].messages.some(m=>m.role==='assistant'));assert.equal(await page.locator('#chat-history p').count(),4);
 await page.locator('#clear-chat').click();assert.equal(await page.locator('#chat-history p').count(),0);assert.equal(await page.locator('#sources a').count(),0);assert.doesNotMatch(await page.locator('#reply').innerText(),/Compara las áreas/);
 await ask('guía 2A consulta lenta');await page.locator('#cancel-chat').waitFor({state:'visible'});await page.locator('#close').click();await page.locator('#reopen').click();assert.equal(await page.locator('#chat-consent').isChecked(),false);assert.equal(await page.locator('#chat-history p').count(),0);assert.doesNotMatch(await page.locator('#reply').innerText(),/Compara las áreas/);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(errors,[]);assert.ok(requests.every(url=>url.startsWith(origin)));
 console.log('Browser PASS: opt-in, generated reply with sources, follow-up history, clear, cancellation/close, mobile layout, no browser-to-provider requests. Provider simulated, not a live-model quality test.');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
