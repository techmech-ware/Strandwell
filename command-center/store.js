/* Website demo storage: keeps data in this browser only (localStorage). No network, no email, no Claude. */
(()=>{window.WEB_DEMO=true;const KEY='strandwell-cc-demo-v1';let store={};
 try{store=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{store={}}
 const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}};
 const subs=new Set();const notify=()=>setTimeout(()=>subs.forEach(f=>f()),0);
 const clone=d=>d==null?d:JSON.parse(JSON.stringify(d));
 const snapDoc=(id,d)=>({id,exists:d!=null,data:()=>clone(d),metadata:{fromCache:false,hasPendingWrites:false}});
 function coll(path,o={}){const q={
  where(){return q},orderBy(f,dir){return coll(path,{...o,ord:[f,dir]})},limit(n){return coll(path,{...o,lim:n})},
  doc(id){return docRef(path+'/'+(id||Math.random().toString(36).slice(2)))},
  _docs(){const pre=path+'/';let ks=Object.keys(store).filter(k=>k.startsWith(pre)&&!k.slice(pre.length).includes('/'));
   let ds=ks.map(k=>snapDoc(k.slice(pre.length),store[k]));
   if(o.ord){const [f,dir]=o.ord;ds.sort((a,b)=>{const x=store[pre+a.id][f],y=store[pre+b.id][f];return (x>y?1:x<y?-1:0)*(dir==='desc'?-1:1)})}
   return o.lim?ds.slice(0,o.lim):ds},
  async get(){const d=q._docs();return{docs:d,size:d.length,empty:!d.length,metadata:{fromCache:false}}},
  onSnapshot(next){const f=()=>{const d=q._docs();next({docs:d,size:d.length,empty:!d.length,docChanges:()=>[],metadata:{fromCache:false}})};subs.add(f);setTimeout(f,0);return()=>subs.delete(f)}};return q}
 function docRef(path){return{id:path.split('/').pop(),path,
  async get(){return snapDoc(path.split('/').pop(),store[path])},
  async set(d){store[path]=clone(d);persist();notify()},
  async update(d){store[path]={...(store[path]||{}),...clone(d)};persist();notify()},
  async delete(){delete store[path];persist();notify()},
  async acquire(){return{acquired:true}},
  onSnapshot(next){const f=()=>next(snapDoc(path.split('/').pop(),store[path]));subs.add(f);setTimeout(f,0);return()=>subs.delete(f)}}}
 const db={doc:docRef,collection:p=>coll(p)};
 window.claude={use:async n=>n==='db'?db:null};
})();
