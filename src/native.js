// What the phone app adds to the pages: a daily sloka reminder, the share sheet, a gentle tap on page turns, the back button.
import {App} from '@capacitor/app';import {LocalNotifications as LN} from '@capacitor/local-notifications';import {Share} from '@capacitor/share';import {Haptics,ImpactStyle} from '@capacitor/haptics';import {SplashScreen} from '@capacitor/splash-screen';
const te=()=>document.documentElement.lang!='en',t=(a,b)=>te()?a:b,$=i=>document.getElementById(i);
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('gita-'+k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem('gita-'+k,JSON.stringify(v))}catch{}};
window.gitaShare=text=>Share.share({text}).catch(()=>{});
const dayNo=d=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
let st=get('remind',{on:false,at:'07:00'}),SL=null;
// the next 30 mornings, each with that day's sloka; refreshed whenever the app opens
const plan=async()=>{const p=await LN.getPending();if(p.notifications.length)await LN.cancel({notifications:p.notifications.map(n=>({id:n.id}))});if(!st.on)return;
 SL??=await fetch('slokas.json').then(r=>r.json());const [h,m]=st.at.split(':').map(Number),out=[];
 for(let i=0;i<31&&out.length<30;i++){const at=new Date();at.setDate(at.getDate()+i);at.setHours(h,m,0,0);if(at<=new Date())continue;const k=KEY[dayNo(at)%KEY.length],r=SL.find(x=>x.c==k[0]&&x.v==k[1]);if(!r)continue;
  out.push({id:1000+i,title:t('ఈ రోజు శ్లోకం','Sloka of the day')+' '+k[0]+'.'+k[1],body:te()?r.m:r.e,schedule:{at,allowWhileIdle:true},channelId:'daily'})}
 await LN.schedule({notifications:out})};
const box=document.createElement('section');box.className='band';box.id='remind';
const draw=()=>{box.innerHTML=`<div class="in"><h2>${t('రోజూ ఒక శ్లోకం','A sloka every day')}</h2><p>${st.on?t('రోజూ ఈ సమయానికి ఒక శ్లోకం, దాని అర్థం మీ ఫోన్‌కి వస్తుంది.','Each day at this time, a sloka and its meaning come to your phone.'):t('మీరు చెప్పిన సమయానికి ఒక శ్లోకం, దాని అర్థం పంపమంటారా?','Get one sloka and its meaning at a time you choose.')}</p><div class="row" style="margin-top:14px;align-items:center"><input type="time" id="rt" value="${st.at}" aria-label="${t('సమయం','Time')}" style="min-height:46px;border-radius:23px;border:1.5px solid var(--line);background:var(--bg);padding:4px 16px"><button class="${st.on?'line':'gold'}" id="rb">${st.on?t('ఆపండి','Turn off'):t('గుర్తు చేయండి','Remind me')}</button></div><p id="rm" class="ref" role="status"></p></div>`;
 $('rb').onclick=async()=>{if(!st.on){const p=await LN.requestPermissions();if(p.display!='granted'){$('rm').textContent=t('ఫోన్ సెట్టింగ్స్‌లో ఈ యాప్‌కి నోటిఫికేషన్లు ఆన్ చేయండి.','Turn on notifications for this app in your phone settings.');return}}st={...st,on:!st.on};put('remind',st);draw();plan().catch(()=>{})};
 $('rt').onchange=e=>{if(!e.target.value)return;st={...st,at:e.target.value};put('remind',st);plan().catch(()=>{})}};
addEventListener('DOMContentLoaded',()=>{$('today').parentElement.after(box);draw();new MutationObserver(()=>{draw();plan().catch(()=>{})}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 $('bk').addEventListener('click',tap);$('bn').addEventListener('click',tap);SplashScreen.hide().catch(()=>{});
 LN.createChannel?.({id:'daily',name:'Daily sloka',importance:3}).catch(()=>{});plan().catch(()=>{})});
const tap=()=>Haptics.impact({style:ImpactStyle.Light}).catch(()=>{});
LN.addListener('localNotificationActionPerformed',()=>{$('book').hidden||$('bx').click();location.hash='';$('today').scrollIntoView({block:'center'})});
App.addListener('backButton',({canGoBack})=>{if(!$('book').hidden)return $('bx').click();if(location.hash&&canGoBack)history.back();else App.minimizeApp()});
// leaving the app stops the voice and music
App.addListener('appStateChange',({isActive})=>{if(!isActive)document.querySelectorAll('audio').forEach(a=>a.pause())});
