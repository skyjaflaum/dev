// Local fixture deadline. A timeout does not prove that a remote effect stopped.
export async function localDeadline(ms, work) {
  const started=performance.now();
  const signal=AbortSignal.timeout(ms);
  let timer, onAbort;
  const expired=new Promise((_,reject)=>{
    const fail=()=>reject(new Error('local deadline exceeded'));
    onAbort=fail;
    if(signal.aborted) fail(); else signal.addEventListener('abort',fail,{once:true});
    timer=setTimeout(fail,ms);
  });
  try {
    const value=await Promise.race([Promise.resolve().then(()=>work(signal)),expired]);
    if(signal.aborted || performance.now()-started>=ms) throw Error('local deadline exceeded');
    return value;
  } finally {
    clearTimeout(timer);signal.removeEventListener('abort',onAbort);
  }
}
