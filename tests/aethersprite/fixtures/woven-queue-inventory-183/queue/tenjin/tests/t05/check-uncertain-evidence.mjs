// A bounded snapshot comparator, not proof of independently held evidence.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {realpathSync} from 'node:fs';

export function parseUnique(text) {
  const stack=[];
  for(let i=0;i<text.length;i++) {
    if(text[i]==='"') {
      const begin=i++;
      while(i<text.length && text[i]!=='"') {if(text[i]==='\\') i++;i++;}
      assert.ok(i<text.length);
      let j=i+1;while(j<text.length && /\s/.test(text[j]))j++;
      if(stack.length && text[j]===':') {const key=JSON.parse(text.slice(begin,i+1));assert.ok(!stack.at(-1).has(key));stack.at(-1).add(key);}
    } else if(text[i]==='{') stack.push(new Set());
    else if(text[i]==='}') stack.pop();
  }
  return JSON.parse(text);
}
function keys(x, expected) {assert.ok(x && typeof x==='object' && !Array.isArray(x));assert.deepEqual(Object.keys(x).sort(),expected.sort());}
function positive(x) {return Number.isSafeInteger(x) && x>0;}
export function check(manifest,sender,receiver) {
  keys(manifest,['version','tenjin','aethersprite','delivery_ref','epoch','status']);
  keys(sender,['delivery_ref','epoch','status','authorized_sends','outcome','receipt','observed_at_ms','replay']);
  keys(receiver,['delivery_ref','epoch','status','send_count','effect_count','received_at_ms','effect_at_ms']);
  assert.equal(manifest.version,1);
  for(const pin of [manifest.tenjin,manifest.aethersprite])assert.match(pin,/^[0-9a-f]{40}$/);
  assert.match(manifest.delivery_ref,/^[0-9a-f]{64}$/);
  assert.ok(positive(manifest.epoch));
  assert.ok(Number.isSafeInteger(manifest.status) && (manifest.status===429 || (manifest.status>=500 && manifest.status<=599)));
  for(const item of [sender,receiver])for(const field of ['delivery_ref','epoch','status'])assert.equal(item[field],manifest[field]);
  assert.equal(sender.authorized_sends,1);assert.equal(sender.outcome,'uncertain');assert.equal(sender.receipt,'ambiguous');assert.equal(sender.replay,false);
  assert.equal(receiver.send_count,1);assert.ok(receiver.effect_count===0 || receiver.effect_count===1);
  assert.ok(positive(receiver.received_at_ms) && positive(sender.observed_at_ms));
  assert.ok(sender.observed_at_ms>=receiver.received_at_ms);
  if(receiver.effect_count===1)assert.ok(positive(receiver.effect_at_ms) && receiver.effect_at_ms>=receiver.received_at_ms && sender.observed_at_ms>=receiver.effect_at_ms);
  else assert.equal(receiver.effect_at_ms,null);
  return {event:'local_uncertain_snapshot_check',version:1,tenjin:manifest.tenjin,aethersprite:manifest.aethersprite,
    effect_count:receiver.effect_count,independent_custody_proven:false,continuous_quiescence_proven:false,qualification:false};
}
async function main() {
  const args=process.argv.slice(2);assert.equal(args.length,6);
  const objects=[];
  for(let i=0;i<6;i+=2) {assert.match(args[i+1],/^[0-9a-f]{64}$/);const raw=await readFile(args[i],'utf8');assert.equal(createHash('sha256').update(raw).digest('hex'),args[i+1]);objects.push(parseUnique(raw));}
  console.log(JSON.stringify(check(...objects)));
}
function mainModule() {
  try {return !!process.argv[1] && realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url));}
  catch {return false;}
}
if (mainModule()) main().catch(()=>{console.error('uncertain evidence rejected');process.exitCode=1;});
