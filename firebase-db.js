/* JURAGAN: lapisan data Firebase (Firestore + Auth + media).
   Meniru bentuk pemanggilan lama (db.from(...).select().eq()...) agar kode halaman tetap sama. */
(function(){
const V="11.0.2",B="https://www.gstatic.com/firebasejs/"+V+"/";
window.firebaseDb=function(cfg,hooks){
 hooks=hooks||{};const F=cfg.FIREBASE||{},MED=cfg.MEDIA||{},L={};
 const load=n=>L[n]||(L[n]=import(B+"firebase-"+n+".js"));
 let appP,_fdb,_auth;const app=()=>appP||(appP=load("app").then(a=>a.initializeApp(F)));
 const ctx=async()=>{const [fs,a]=await Promise.all([load("firestore"),app()]);_fdb=_fdb||fs.getFirestore(a);return{fs,fdb:_fdb}};
 const actx=async()=>{const [au,a]=await Promise.all([load("auth"),app()]);_auth=_auth||au.getAuth(a);return{au,auth:_auth}};
 const iso=()=>new Date().toISOString(),COL={profiles:"users"};
 const clean=o=>{const r={};for(const k in o)if(o[k]!==undefined)r[k]=o[k];return r};
 const cmp=(a,b)=>{a=a??"";b=b??"";return a<b?-1:a>b?1:0};
 const msg=e=>(e&&e.message)||String(e);
 const uid=async()=>{const {auth}=await actx();await auth.authStateReady();return auth.currentUser&&auth.currentUser.uid};
 const busy=async(w,fn)=>{hooks.onStart&&hooks.onStart(w);try{return await fn()}catch(e){return{data:null,error:{message:msg(e)}}}finally{hooks.onEnd&&hooks.onEnd(w)}};
 class Q{
  constructor(t){this.t=t;this.f=[];this.o=null;this.l=null;this.op="select";this.pl=null;this.sel=false;this.one=false}
  select(){this.sel=true;return this}
  eq(k,v){this.f.push([k,v]);return this}
  order(k,o){this.o=[k,!(o&&o.ascending===false)];return this}
  limit(n){this.l=n;return this}
  insert(r){this.op="insert";this.pl=r;return this}
  update(r){this.op="update";this.pl=r;return this}
  delete(){this.op="delete";return this}
  upsert(r){this.op="upsert";this.pl=r;return this}
  single(){this.one=true;return this}
  maybeSingle(){this.one=true;return this}
  then(a,b){return busy(this.op!=="select",()=>this.exec()).then(a,b)}
  async exec(){
   const {fs,fdb}=await ctx(),t=this.t;
   if(t==="settings")return this.settings(fs,fdb);
   if(t==="permissions")return this.perms(fs,fdb);
   const cn=COL[t]||t,id=(this.f.find(x=>x[0]==="id")||[])[1];
   if(this.op==="insert"){const r=clean({created_at:iso(),...this.pl}),ref=await fs.addDoc(fs.collection(fdb,cn),r);return{data:this.sel?{id:ref.id,...r}:null,error:null}}
   if(this.op==="upsert"){const r=clean(this.pl),i=r.id;delete r.id;await fs.setDoc(fs.doc(fdb,cn,i),r,{merge:true});return{data:null,error:null}}
   if(this.op==="update"){if(!id)throw Error("id diperlukan");const r=clean(this.pl);if(cn==="products")r.updated_at=iso();await fs.updateDoc(fs.doc(fdb,cn,id),r);if(!this.sel)return{data:null,error:null};const s=await fs.getDoc(fs.doc(fdb,cn,id));return{data:{id,...s.data()},error:null}}
   if(this.op==="delete"){if(!id)throw Error("id diperlukan");if(cn==="products"){const m=await fs.getDocs(fs.query(fs.collection(fdb,"product_media"),fs.where("product_id","==",id)));for(const d of m.docs)await fs.deleteDoc(d.ref)}await fs.deleteDoc(fs.doc(fdb,cn,id));return{data:null,error:null}}
   return this.read(fs,fdb,cn,id)}
  async read(fs,fdb,cn,id){
   if(this.f.length===1&&this.f[0][0]==="id"){const s=await fs.getDoc(fs.doc(fdb,cn,id)),row=s.exists()?{id:s.id,...s.data()}:null;return{data:this.one?row:(row?[row]:[]),error:null}}
   const sv=!!(this.o&&this.l&&!this.f.length);let cons=this.f.map(([k,v])=>fs.where(k,"==",v));
   if(sv)cons=[fs.orderBy(this.o[0],this.o[1]?"asc":"desc"),fs.limit(this.l)];
   const s=await fs.getDocs(fs.query(fs.collection(fdb,cn),...cons));let rows=s.docs.map(d=>({id:d.id,...d.data()}));
   if(!sv&&this.o){const [k,asc]=this.o;rows.sort((a,b)=>cmp(a[k],b[k])*(asc?1:-1))}
   if(!sv&&this.l)rows=rows.slice(0,this.l);
   return{data:this.one?(rows[0]||null):rows,error:null}}
  async settings(fs,fdb){const ref=fs.doc(fdb,"settings","main");
   if(this.op==="upsert"){const o={};this.pl.forEach(r=>{o[r.key]=r.value});await fs.setDoc(ref,o,{merge:true});return{data:null,error:null}}
   const s=await fs.getDoc(ref),d=s.exists()?s.data():{};return{data:Object.entries(d).map(([key,value])=>({key,value})),error:null}}
  async perms(fs,fdb){const id=(this.f.find(x=>x[0]==="user_id")||[])[1],s=await fs.getDoc(fs.doc(fdb,"users",id)),p=(s.exists()&&s.data().perms)||{};
   return{data:Object.entries(p).map(([module,v])=>({module,can_view:!!v.view,can_create:!!v.create,can_edit:!!v.edit,can_delete:!!v.delete})),error:null}}
 }
 const rpc=(name,a)=>busy(true,async()=>{
  const {fs,fdb}=await ctx(),u=await uid(),H=()=>fs.doc(fs.collection(fdb,"stock_history")),P=id=>fs.doc(fdb,"products",id);
  const hist=(tx,pid,prev,cur,reason)=>tx.set(H(),{product_id:pid,previous_stock:prev,change_amount:cur-prev,current_stock:cur,reason,created_by:u||"",created_at:iso()});
  if(name==="adjust_stock")await fs.runTransaction(fdb,async tx=>{const s=await tx.get(P(a.pid));if(!s.exists())throw Error("Produk tidak ditemukan");const prev=s.data().stock||0,cur=prev+a.delta;if(cur<0)throw Error("Stok tidak boleh negatif");tx.update(P(a.pid),{stock:cur,updated_at:iso()});hist(tx,a.pid,prev,cur,a.reason||"Penyesuaian")});
  else if(name==="record_sale")await fs.runTransaction(fdb,async tx=>{
   if(a.st==="Berhasil"){const s=await tx.get(P(a.pid));if(!s.exists())throw Error("Produk tidak ditemukan");const prev=s.data().stock||0,cur=prev-a.qty;if(cur<0)throw Error("Stok tidak cukup");tx.update(P(a.pid),{stock:cur,updated_at:iso()});hist(tx,a.pid,prev,cur,"Penjualan "+(a.cname||""))}
   tx.set(fs.doc(fs.collection(fdb,"sales")),{customer_name:a.cname||"",customer_phone:a.cphone||"",product_id:a.pid,quantity:a.qty,total_price:a.total||0,status:a.st,notes:a.nt||"",sale_date:iso(),created_by:u||""})});
  else if(name==="cancel_sale")await fs.runTransaction(fdb,async tx=>{const sr=fs.doc(fdb,"sales",a.sid),ss=await tx.get(sr);if(!ss.exists())throw Error("Transaksi tidak ditemukan");const s=ss.data();let ps=null;if(s.status==="Berhasil")ps=await tx.get(P(s.product_id));
   if(ps&&ps.exists()){const prev=ps.data().stock||0,cur=prev+s.quantity;tx.update(P(s.product_id),{stock:cur,updated_at:iso()});hist(tx,s.product_id,prev,cur,"Pembatalan transaksi")}
   tx.update(sr,{status:"Batal"})});
  else throw Error("Fungsi tidak dikenal: "+name);
  return{data:null,error:null}});
 const urlMap={};
 return{
  from:t=>new Q(t),rpc,raw:ctx,
  auth:{
   async getUser(){const {auth}=await actx();await auth.authStateReady();const u=auth.currentUser;return{data:{user:u?{id:u.uid,email:u.email}:null}}},
   async signInWithPassword({email,password}){try{const {au,auth}=await actx();await au.signInWithEmailAndPassword(auth,email,password);return{data:{},error:null}}catch(e){return{data:null,error:{message:msg(e)}}}},
   async signOut(){const {au,auth}=await actx();await au.signOut(auth);return{error:null}}},
  storage:{from:()=>({
   upload:(path,file)=>busy(true,async()=>{
    if(MED.mode==="firebase"){const [st,a]=await Promise.all([load("storage"),app()]);await st.uploadBytes(st.ref(st.getStorage(a),"media/"+path),file,{contentType:file.type});urlMap[path]="https://firebasestorage.googleapis.com/v0/b/"+F.storageBucket+"/o/"+encodeURIComponent("media/"+path)+"?alt=media"}
    else{if(!MED.cloudName||!MED.uploadPreset||/^ISI_/.test(MED.cloudName))throw Error("Cloudinary belum diatur di config.js");
     const fd=new FormData();fd.append("file",file);fd.append("upload_preset",MED.uploadPreset);fd.append("folder","juragan");
     const r=await fetch("https://api.cloudinary.com/v1_1/"+MED.cloudName+"/auto/upload",{method:"POST",body:fd}),j=await r.json();
     if(!r.ok||!j.secure_url)throw Error((j.error&&j.error.message)||"Unggah gagal");
     urlMap[path]=file.type.startsWith("image/")?j.secure_url.replace("/upload/","/upload/f_auto,q_auto/"):j.secure_url}
    return{data:{path},error:null}}),
   getPublicUrl:p=>({data:{publicUrl:urlMap[p]||""}})})}
 };
};
})();
