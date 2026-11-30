import {test} from 'node:test';
import assert from 'node:assert/strict';
test('actual pilot controls pause on blur, keep settings, and record a finished match exactly once',async()=>{
 let now=0, next                 , saved='',writeCount=0;
 const buttons=new Map           (),handlers=new Map                       ();
 class El{
  textContent='';hidden=false;attrs                      ={};focused=false; onclick          ;
  focus(){this.focused=true}
  setAttribute(k       ,v       ){this.attrs[k]=v}
  getContext(){return new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})})}
 }
 const el=(id       )=>{if(!buttons.has(id))buttons.set(id,new El());return buttons.get(id) };
 Object.assign(globalThis,{HTMLButtonElement:class{},document:{getElementById:el},
  window:{addEventListener:(k       ,f    )=>handlers.set(k,f),localStorage:{getItem:()=>null,setItem(k       ,v       ){writeCount++;saved=v}}},
  requestAnimationFrame:(f    )=>{next=f;return 1}});
 Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>now}});
 await import('../../src/main.ts');
 const tick=(delta=100)=>{now+=delta;next(now)};
 const key=(code       ,repeat=false)=>handlers.get('keydown') ({code,repeat,preventDefault(){}});
 const click=(id       )=>el(id).onclick ();
 tick();assert.equal(el('status').textContent,'AWAITING PILOT');
 click('sound');assert.equal(JSON.parse(saved).muted,true);
 click('engage');assert.equal(el('overlay').hidden,true);assert.ok(el('game').focused);
 for(let i=0;i<25;i++)tick();
 assert.match(el('status').textContent,/COMBAT ACTIVE/);
 key('KeyW');tick(20);handlers.get('keyup') ({code:'KeyW'});assert.match(el('game').attrs['aria-label'],/airborne/);
 key('KeyA');tick(20);handlers.get('keyup') ({code:'KeyA'});
 key('Escape',true);assert.equal(el('overlay').hidden,true);
 handlers.get('blur') ();tick();assert.equal(el('status').textContent,'LINK PAUSED');
 click('engage');assert.equal(el('overlay').hidden,true);
 key('Escape');tick();assert.equal(el('status').textContent,'LINK PAUSED');key('Escape');
 for(let i=0;i<1500&&!el('engage').textContent.includes('REMATCH');i++)tick();
 assert.match(el('engage').textContent,/REMATCH/);
 assert.equal(el('overlay').hidden,false);
 const record=JSON.parse(saved);assert.equal(record.wins+record.losses,1);
 assert.equal(writeCount,2);
 for(let i=0;i<5;i++)tick();assert.equal(writeCount,2);
 click('engage');tick();assert.equal(el('overlay').hidden,true);
 for(let i=0;i<10;i++)tick();assert.match(el('status').textContent,/ROUND 1/);
});
