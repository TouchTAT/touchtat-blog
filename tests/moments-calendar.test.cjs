const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const text=fs.readFileSync(require('path').join(__dirname,'../src/pages/moments.astro'),'utf8');
const script=[...text.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('var META = filterMeta'));
let time='2026-11-04T12:00:00',interval;
const handlers={},docHandlers={};
const cls={toggle(){},remove(){},add(){}};
const title={textContent:'',classList:cls,addEventListener:(e,f)=>handlers.title=f};
const grid={replaceChildren(){},appendChild(){}};
const nodes={'[data-moments-cal-title]':title,'[data-moments-cal-grid]':grid};
for(const k of ['prev','next','today'])nodes[`[data-moments-cal-${k}]`]={addEventListener:(e,f)=>handlers[k]=f};
class Clock extends Date{constructor(...args){super(...(args.length?args:[time]));}}
const ctx={filterMeta:{currentMonth:'2026-10',countByDate:{'2026-10-27':1},countByMonth:{}},Date:Clock,console,window:{},setTimeout,clearTimeout,setInterval:f=>{interval=f;return 1;},clearInterval(){},AbortController,document:{hidden:false,querySelector:s=>nodes[s]||null,querySelectorAll:()=>[],getElementById:()=>null,createElement:()=>({className:'',classList:cls,addEventListener(){}}),addEventListener:(e,f)=>docHandlers[e]=f}};
vm.runInNewContext(script,ctx);
assert.equal(title.textContent,'2026 年 11 月','Calendar must use browsing date, not build month');
handlers.prev();assert.equal(title.textContent,'2026 年 10 月');
handlers.today();assert.equal(title.textContent,'2026 年 11 月','Today must use live date');
time='2026-12-01T00:01:00';if(interval)interval();
assert.equal(title.textContent,'2026 年 12 月','Open page must advance when month changes');
handlers.prev();time='2027-01-01T00:01:00';if(docHandlers.visibilitychange)docHandlers.visibilitychange();
assert.equal(title.textContent,'2026 年 11 月','Do not interrupt browsing historical months');
handlers.today();assert.equal(title.textContent,'2027 年 1 月');
console.log('PASS: live date, Today, month/year rollover and historical browsing');

