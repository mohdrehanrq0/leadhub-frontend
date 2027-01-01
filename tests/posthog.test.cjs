const {test}=require('node:test');
const assert=require('node:assert/strict');
const ts=require('typescript');
const source=require('fs').readFileSync(require('path').join(__dirname,'../lib/posthog.ts'),'utf8');
const compiled=ts.transpile(source,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS});
function storage(){
 const map=new Map();
 return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k),map}
}
function client(key='phc_test',region='us'){
 const api={},calls=[],local=storage(),session=storage();
 new Function('exports','process','window','location','localStorage','sessionStorage','fetch','crypto',compiled)(
 api,{env:{NEXT_PUBLIC_POSTHOG_KEY:key,NEXT_PUBLIC_POSTHOG_REGION:region}},{dispatchEvent(){}},{search:'?utm_source=linkedin&token=PRIVATE'},local,session,async (url,options)=>calls.push({url,...options,...JSON.parse(options.body)}),require('node:crypto'));
 return {api,calls,local,session};
}
test('disabled without a token or valid region',()=>{
 for(const c of [client(''),client('phc_test','invalid')]){c.api.choose('yes');c.api.pageView('/');assert.equal(c.calls.length,0)}
});
test('no capture before opt-in, on decline, or after withdrawal',()=>{
 const {api,calls,local,session}=client();api.pageView('/');api.choose('no');api.action('upgrade_clicked');assert.equal(calls.length,0);
 api.choose('yes');api.pageView('/');api.pageView('/');api.choose('no');api.action('extension_connected');
 assert.equal(calls.length,1);assert.equal(local.map.size,1);assert.equal(session.map.size,0)
});
test('protects sensitive values, sends to chosen region',()=>{
 const {api,calls}=client('phc_example','eu');api.choose('yes');
 api.pageView('/dashboard/campaigns/PRIVATE');api.apiEvent('get','/api/auth/verify-email?token=PRIVATE',200,true);
 api.apiEvent('post','/api/campaigns/PRIVATE/start',200,true);
 assert.equal(calls.length,3);assert.ok(!JSON.stringify(calls).includes('PRIVATE'));
 for(const c of calls){assert.equal(c.credentials,'omit');assert.equal(c.referrerPolicy,'no-referrer');assert.equal(c.properties.first_source,'linkedin');assert.ok(c.url.startsWith('https://eu.i.posthog.com/'))}
});
test('separates failures and ignores polling and unknown requests',()=>{
 const {api,calls}=client();api.choose('yes');api.apiEvent('get','/api/auth/me',200,true);api.apiEvent('post','/api/secret',200,true);
 api.apiEvent('post','/api/billing/subscription/start',409,false);api.apiEvent('post','/api/x-content/posts/id/schedule',200,true);
 assert.deepEqual(calls.map(x=>x.event),['action_failed','x_post_scheduled']);assert.equal(calls[0].properties.action,'checkout_started')
});
test('logout rotates the browser identity',()=>{
 const {api,calls}=client();api.choose('yes');api.pageView('/');api.apiEvent('post','/api/auth/logout',200,true);api.pageView('/');assert.notEqual(calls[0].distinct_id,calls[1].distinct_id)
});
test('tour analytics use consent and one-based progress',()=>{
 const {api,calls}=client();
 api.tourEvent('tour_started',0);assert.equal(calls.length,0);
 api.choose('yes');api.tourEvent('tour_action_selected',7,'lists');
 assert.equal(calls[0].properties.step,8);assert.equal(calls[0].properties.action,'lists');
});
