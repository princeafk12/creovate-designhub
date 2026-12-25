import {firestoreAdminGetWithMeta, firestoreAdminCreate, firestoreAdminWrite} from '../_lib/firebase.js';
export async function onRequestPost({env}) {
  const day = new Date(Date.now()+3600000).toISOString().slice(0,10);
  const collection='site_visit_days', documentId=day;
  for(let attempt=0;attempt<5;attempt++) {
    try {
      const current=await firestoreAdminGetWithMeta({env,collection,documentId});
      if(!current) {
        const created=await firestoreAdminCreate({env,collection,documentId,fields:{day,views:1}});
        if(!created.created) continue;
      } else {
        await firestoreAdminWrite({env,collection,documentId,fields:{day,views:Number(current.data.views||0)+1},currentDocument:{updateTime:current.updateTime}});
      }
      return new Response(null,{status:204,headers:{'cache-control':'no-store'}});
    } catch(error) { if(attempt===4) return new Response(null,{status:503}); }
  }
  return new Response(null,{status:503});
}
