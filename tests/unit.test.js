import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rankPlants, greetingAt, contextMessage} from '../src/recommendations.js';
import {evaluateMetrics,displayMetric} from '../src/ux-metrics.js';
test('two user contexts return different plant suggestions and honor light and time',()=>{
 const a=rankPlants({light:'Low',effort:'5 min / week',experience:'New grower'});
 const b=rankPlants({light:'Sunny',effort:'15 min / week',experience:'Some practice'});
 assert.ok(a.length>0&&b.length>0);assert.notEqual(a[0].id,b[0].id);
 assert.ok(a.every(p=>p.light.includes('Low')&&p.effort==='5 min / week'));
 assert.ok(b.every(p=>p.light.includes('Sunny')));
});
test('saved plant name/type removed; incomplete input produces no rankings',()=>{
 const p={light:'Low',effort:'5 min / week',experience:'New grower'};
 assert.ok(!rankPlants(p,[{name:'Golden pothos'},{species:'Dracaena trifasciata'}]).some(p=>['pothos','snake'].includes(p.id)));
 assert.deepEqual(rankPlants({light:'Low'}),[]);
});
test('greeting and locally relevant context',()=>{
 assert.equal(greetingAt(new Date(2026,11,23,8)),'Good morning');
 assert.equal(greetingAt(new Date(2026,11,23,20)),'Good evening');
 assert.match(contextMessage([],null,{}),/first plant/);
 assert.match(contextMessage([],{},{}),/reminder/);
});
test('thresholds classify exact boundaries and exclude unfinished or unrelated events',()=>{
 const now=Date.now(),e=(type,seconds,screen=4)=>({type,screen,seconds,createdAt:now});
 const ev=[...Array(10).fill(e('task_start')),...Array(9).fill(e('task_complete',25)),e('task_abandon'),e('hesitation',0,2),e('repeated_error'),{type:'feedback',screen:0,sus:80,sentiment:'positive',createdAt:now}];
 const m=evaluateMetrics(ev,now,true).metrics;
 assert.equal(m[0].status,'Safe');assert.equal(m[1].status,'Safe');assert.equal(m[2].status,'Safe');assert.equal(m[3].value,1);assert.equal(m[4].value,0);assert.equal(m[6].value,10);
 assert.equal(m[6].status,'Safe');assert.equal(displayMetric(m[0]),'90%');
});
test('critical, warning, missing and stale data handled correctly',()=>{
 const now=Date.now(),e=(type,seconds)=>({type,screen:4,seconds,createdAt:now});
 const ev=[...Array(4).fill(e('task_start')),e('task_complete',35),...Array(2).fill(e('task_abandon')),e('repeated_error'),e('repeated_error'),{type:'feedback',screen:0,sus:70,sentiment:'negative',createdAt:now}, {...e('task_complete',3),createdAt:now-8*86400000}];
 const m=evaluateMetrics(ev,now,true).metrics;
 assert.equal(m[0].status,'Critical');assert.equal(m[1].status,'Warning');assert.equal(m[2].status,'Warning');assert.equal(m[3].status,'Critical');assert.equal(m[7].status,'Critical');
 assert.ok(evaluateMetrics(ev,now,false).metrics.every(m=>m.status==='No data'));
 assert.ok(evaluateMetrics([],now,true).metrics.every(m=>m.status==='No data'));
});
