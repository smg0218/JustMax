// 영어로 했을 때 화면에 한글이 남는지, 설명이 넘치는지
import { createRequire } from 'node:module';import { fileURLToPath } from 'node:url';import { serve } from './server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv=await serve(fileURLToPath(new URL('..',import.meta.url))),b=await chromium.launch();const H=/[ㄱ-ㅎ가-힣]/;let bad=0;
const c=await b.newContext({viewport:{width:390,height:700}});await c.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
await c.addInitScript(()=>{localStorage['justmax.v1']??=JSON.stringify({cleared:[50,100],skipped:[...Array(100)].map((_,i)=>i+1),extra:true,muted:true,lang:'en'})});
await Promise.all([0,1,2,3].map(async w=>{const p=await c.newPage();p.on('pageerror',e=>{bad++;console.log(p.url(),e.message)});
 for(const h of ['home','stages','stages-2',...[...Array(100)].map((_,i)=>'stage-'+(i+1))].filter((_,i)=>i%4===w)){await p.goto(srv.url+'#'+h);await p.waitForTimeout(150);
 if(h.startsWith('stage-')){await p.click('#hint');await p.locator('#hm').click({timeout:800}).catch(()=>{});await p.waitForTimeout(50)}
 const t=await p.evaluate(()=>{const o=[document.body.innerText,document.documentElement.lang,document.title];document.querySelectorAll('[aria-label]').forEach(e=>o.push(e.ariaLabel));return o.join('\n').replaceAll('한국어','')});
 const m=t.split('\n').filter(l=>H.test(l));if(m.length||!t.includes('\nen\n')){bad++;console.log(h,m.slice(0,4))}}}));
await b.close();srv.close();console.log(bad?'문제 '+bad:'영어 화면에 한글 없음');process.exit(bad?1:0);
