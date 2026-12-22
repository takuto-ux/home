/* 見本（本物の記録ではない） */
(async()=>{const Z=n=>new Promise(r=>setTimeout(r,n)),q=new URLSearchParams(location.search),s=q.get('s')||'list',$1=x=>document.querySelector(x);await Z(900);
const set=(e,v)=>{e=$1(e);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},act=(a,d)=>ACT[a]({dataset:d||{},getAttribute:()=>'false'}),paste=(k,t)=>{if(!$1(`textarea[data-aiwd$=":${k}"]`))act('aiwOp',{k:k.slice(4)});set(`textarea[data-aiwd$=":${k}"]`,t);act('aiwIn',{v:k})};window.confirm=()=>true;
const mk=async(t,g,l)=>{location.hash='ai?wf';await Z(60);act('aiwEd');set('#aiwTi',t);set('#aiwGoal',g);set('#aiwLim',l);set('#aiwSh','pub');act('aiwEdS',{id:'',v:'go'});await Z(80)};
const PL='案件001・第1版・設計案\n\n1. 一言で\n見本の写真を、撮った月ごとのフォルダに分ける。\n\n2. 進め方\n(1) 写真の一覧を作る\n(2) 撮った日を読み取る\n(3) 月ごとのフォルダへコピーする\n(4) 数が合うか確かめる\n\n3. 使うもの\nパソコンと見本の写真だけ。\n\n4. 止め方・戻し方\n移さずにコピーするので、元の写真はそのまま残る。\n\n5. 確かめ方\n元の枚数とコピーした枚数を比べる。\n\n6. 決めきれていないこと\n撮った日が分からない写真の置き場所。';
if(s==='empty'){location.hash='ai?wf';return}
if(s==='ctl'){location.hash='ai';return}
if(s==='new'){location.hash='ai?wf';await Z(60);act('aiwEd');return}
await mk('見本：写真を月ごとに整理する','撮った写真を、月ごとのフォルダからすぐ見つけられるようにする','元の写真は消さない。お金をかけない');if(s==='design')return;if(s==='copyd'){act('aiwCp',{v:'plan',k:''});return}
paste('plan',PL);if(s==='review')return;if(s==='copy'){act('aiwCp',{v:'rev',k:'dot'});return}if(s==='copied'){act('aiwCp',{v:'rev',k:'dot'});navigator.clipboard.writeText=async()=>{};ACT.aiwCpD();return}if(s==='rv'){act('aiwRv');return}
if(s==='split'||s==='bad'){paste('rev-dot','よくできた設計だと思います。\n\n1. 数が合わなかったときにどうするかがありません。\nやり直しの手順を書いてください。\n\n2. 同じ名前の写真が重なると、上書きされます。');if(s==='split')$1('[data-act=aiwSplit]').click();return}
paste('rev-dot','案件001・第1版・Dot\n【指摘1】\n重大度：重大\n内容：同じ名前の写真が2枚あると、あとの写真で上書きされて消える\n直し方：名前が重なったら、うしろに番号を付ける\n【指摘2】\n重大度：中\n内容：枚数が合わなかったときの手順がない\n直し方：合わない写真の一覧を出して止まる');if(s==='rev1')return;
paste('rev-gemini','案件001・第1版・Gemini\n【指摘1】\n重大度：軽\n内容：月の名前を「2026-12」の形にすると、並び順がそろう\n直し方：フォルダ名の形を決める');if(s==='got'){act('aiwOp',{k:'dot'});return}
act('aiwMv');if(s==='merge')return;
paste('merge','案件001・第1版・まとめ\n【D1】\n採否：採用\n理由：手順の3に、名前が重なったときは番号を付けると書いた\n【D2】\n採否：採用\n理由：手順の4に、一覧を出して止まると書いた\n【G1】\n採否：不採用\n理由：今のフォルダが「12月」の形なので、合わせたままにする\n【最終案】\n'+PL.split('\n').slice(2).join('\n').replace('コピーする\n','コピーする。名前が重なったら、うしろに番号を付ける\n').replace('確かめる\n','確かめる。合わなければ、一覧を出して止まる\n'));if(s==='hj')return;
act('aiwHj',{id:aiwD(aiwCur()).F[0].id,v:'fix'});if(s==='appr')return;act('aiwOk',{v:aiwD(aiwCur()).sig});if(s==='ok')return;
if(s==='list'){await mk('見本：引っこしの手続きの順番を決める','手続きの漏れをなくす','');paste('plan','設計案');}
if(s==='done'){set('#aiwRes','ok');set('#aiwRt','見本の写真120枚を、12個のフォルダに分けた。数も合った。');set('#aiwRl','レビューは2つで足りた');act('aiwDone');return}
location.hash='ai?wf';})();