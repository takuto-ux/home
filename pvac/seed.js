/* 見本（本物の記録ではない） */
setTimeout(()=>{const u=new URLSearchParams(location.search),c=u.get('s')||'seed';location.hash=u.get('r')||'ai';const SC={
 none:'',
 real:`q('chatgpt','h5',62,2.5,'auto');q('chatgpt','wk',41,80,'auto');q('claude','h5',30,-3,'auto',5);q('claude','wk',38,50,'auto',6);q('agr','gh5',88,4,'auto');q('agr','gwk',55,90,'auto');q('grok','wk',70,100,'hand',30);j('1','claude','Code','見本：図を作り直すスクリプトを書く','run');j('2','','','見本：測定結果のグラフを作る','wait');`,
 stale:`q('chatgpt','h5',62,-20,'auto',26);q('chatgpt','wk',41,60,'auto',26);q('claude','h5',30,-30,'auto',40);q('claude','wk',38,-2,'auto',40);q('agr','gh5',88,-22,'auto',26);q('agr','gwk',55,60,'auto',26);`,
 zero:`q('chatgpt','h5',0,1.5,'auto');q('chatgpt','wk',12,60,'auto');q('claude','h5',0,3,'hand');q('claude','wk',9,60,'hand');q('agr','gh5',8,2,'auto');q('agr','gwk',30,60,'auto');q('grok','wk',0,40);q('muse','wk',4,20);`,
 stop:`q('chatgpt','h5',62,2.5);q('chatgpt','wk',41,80);put('health',{t:'aia',id:'aia:chatgpt',st:'stop'});put('health',{t:'aia',id:'aia:claude',hide:1});`
};
if(c==='seed'){/* 見本（本物の記録ではない） */
{const N=Date.now(),H=36e5,r=(p,w,l,h)=>put('health',{t:'aiq',id:`aiq:${p}:${w}`,pool:p,left:l,reset:h?N+h*H:null,at:N-9e5});
r('muse','wk',null);r('chatgpt','h5',62,2.5);r('chatgpt','wk',41,80);r('claude','h5',14,1.2);r('claude','wk',4,50);r('gemp','h5',90,3);r('agr','gh5',18,4);r('agr','gwk',55,90);r('grok','wk',70,100);
put('health',{t:'aiq',id:'aiq:gapi:x1',cu:1,pool:'gapi',lb:'見本モデルA',per:'d1',n:180,cap:200,left:10,at:N-6e5});put('health',{t:'aiq',id:'aiq:gapi:x2',cu:1,pool:'gapi',lb:'見本モデルBの少し長い名前',per:'d1',left:null});
put('health',{t:'aia',id:'aia:claude',plan:'見本プラン',models:'見本モデル1・見本モデル2・見本モデル3',st:''});
put('health',{t:'aij',id:'aij:1',svc:'claude',use:'Code',ti:'見本：図を作り直すスクリプトを書く',st:'run',at:N,up:N-3e6});put('health',{t:'aij',id:'aij:2',svc:'chatgpt',use:'Codex',ti:'見本：変更案の確認',st:'ask',url:'https://example.com/',at:N,up:N-6e6});put('health',{t:'aij',id:'aij:3',svc:'grok',use:'Chat',ti:'見本：終わった調べもの',st:'done',at:N,up:N-9e6});put('health',{t:'aij',id:'aij:4',svc:'',ti:'見本：測定結果のグラフを作る',st:'wait',at:N,up:N-2e6});put('health',{t:'aij',id:'aij:5',svc:'claude',use:'Code',ti:'見本：測定結果グラフを作る',st:'wait',at:N,up:N-2e6});
put('health',{t:'aiq',id:'aiq:agr:gwk',pool:'agr',left:55,reset:N+90*H,at:N-3e5,how:'auto'});
const dd=i=>aicDadd(aicDay(N),-i);let a=95,b=88,c=100;for(let i=11;i>=0;i--){if(i===7)continue;const u=[6,14,9,22,3,11,18,8,15,5,12,9][i],v=[9,20,16,28,12,4,17,22,30,11,14,8][i];a-=u;b-=v;let g=0,k=0;if(a<5){a=100-u;g=1}if(b<4){b=100-v;k=1}put('health',{id:'aih:'+dd(i)+':pc',t:'aih',d:dd(i),w:{'chatgpt:wk':[a,a,u,0,1,g],'claude:wk':[b,b,v,0,1,k],'chatgpt:h5':[60,20+u,u*3,0,1,0],'agr:gwk':[c-=4,c,4,0,1,i===11?1:0]}})}
S.aicS={kd:'data'};render();}}else eval(`{const H=36e5,q=(p,k,l,r,how='hand',age=.25)=>put('health',{t:'aiq',id:'aiq:'+p+':'+k,pool:p,lb:'',per:/h5$/.test(k)?'h5':'wk',left:l,reset:Date.now()+r*H,at:Date.now()-age*H,how}),j=(i,svc,use,ti,st)=>put('health',{t:'aij',id:'aij:'+i,svc,use,ti,st,at:Date.now(),up:Date.now()-H});${SC[c]};render()}`);
const x=u.get('do');if(x==='why')setTimeout(()=>ACT.aicWhyS(),400);if(x==='nm')setTimeout(()=>{S.aicS={ti:'測定データのグラフを作る',kd:'data'};render()},400);if(x==='rec')setTimeout(()=>ACT.aicRec({dataset:{v:'claude'}}),400);if(x==='pub')document.body.classList.add('pubm');},900);