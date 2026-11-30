import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,step} from '../../src/engine.ts';
import {render} from '../../src/render.ts';

test('round HUD tracks real game transitions and pause overlay without mutating game',()=>{
 const text                              =[];
 const noop=()=>{};
 const ctx={
  clearRect:noop,fillRect:noop,strokeRect:noop,save:noop,restore:noop,translate:noop,rotate:noop,scale:noop,beginPath:noop,closePath:noop,moveTo:noop,lineTo:noop,stroke:noop,fill:noop,arc:noop,ellipse:noop,
  createLinearGradient:()=>({addColorStop:noop}),
  fillText:(label       ,x       ,y       )=>text.push([label,x,y]),
 }                                       ;
 const g=createGame(false);
 function frame(paused=false){
   const before=structuredClone(g);
   text.length=0;
   render(ctx,g,paused);
   assert.deepEqual(g,before);
 }
 frame();
 assert.ok(text.some(([label,,y])=>label==='ROUND 1'&&y===228));
 for(let i=0;i<90;i++)step(g);
 assert.notEqual(g.phase,'ready');
 frame();
 assert.equal(text.some(([, ,y])=>y===228),false);
 const timer=String(Math.ceil(g.clock/60)).padStart(2,'0');
 assert.ok(text.some(([label,,y])=>label===timer&&y===68));
 frame(true);
 assert.ok(text.some(([label])=>label==='LINK PAUSED'));
 assert.ok(text.some(([label])=>label==='ESC OR RESUME TO CONTINUE'));
});
