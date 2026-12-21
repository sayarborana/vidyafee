import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendPasswordResetEmail} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc,updateDoc,deleteDoc,collection,getDocs,query,where,onSnapshot,writeBatch,runTransaction} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const app=initializeApp({apiKey:"AIzaSyAC_zylYjAD6twycvASTk9MTj2cuvfpB34",authDomain:"vidyafee-4c7b0.firebaseapp.com",projectId:"vidyafee-4c7b0",storageBucket:"vidyafee-4c7b0.firebasestorage.app",messagingSenderId:"278003230231",appId:"1:278003230231:web:171f016fb9da0e9de9de52"});
const auth=getAuth(app),db=getFirestore(app),R=(c,i)=>doc(db,c,String(i)),er=e=>console.error(e);
window.FB={
onAuth:cb=>onAuthStateChanged(auth,cb),
signUp:(e,p)=>createUserWithEmailAndPassword(auth,e,p),
signIn:(e,p)=>signInWithEmailAndPassword(auth,e,p),
out:()=>signOut(auth),reset:e=>sendPasswordResetEmail(auth,e),me:()=>auth.currentUser,
get:async(c,i)=>{const s=await getDoc(R(c,i));return s.exists()?s.data():null},
set:(c,i,d)=>setDoc(R(c,i),d),upd:(c,i,d)=>updateDoc(R(c,i),d),del:(c,i)=>deleteDoc(R(c,i)),
batch:async o=>{const b=writeBatch(db);o.forEach(([c,i,d])=>b.set(R(c,i),d));await b.commit()},
staff:async()=>(await getDocs(query(collection(db,'users'),where('role','==','staff')))).docs.map(d=>({uid:d.id,...d.data()})),
watch:(c,cb)=>onSnapshot(collection(db,c),s=>cb(s.docs.map(d=>d.data())),er),
watchDoc:(c,i,cb)=>onSnapshot(R(c,i),s=>cb(s.exists()?s.data():null),er),
next:()=>runTransaction(db,async t=>{const r=R('meta','counter'),s=await t.get(r),n=(s.exists()?s.data().n:0)+1;t.set(r,{n});return n})
};
window.dispatchEvent(new Event('fbready'));
