// Testa a gravação no Google Drive com um Drive simulado e vários aparelhos. Uso: node scripts/testa-drive.js <app.html> (precisa do Playwright)
const {chromium}=require('playwright'),fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8').replace(/const GID='[^']*';/,"const GID='x.apps';").replace("DRV.painel();\n","DRV.painel();window.S=S;window.write=write;window.DRV=DRV;window.orcPut=orcPut;window.orcT=orcT;Object.defineProperty(window,'MD_MODE',{get:()=>MD_MODE});\n");
const O='https://allanandrada-dev.github.io/controle-financeiro-alan/app/controle-financeiro.html';
const D={files:{},n:0,rev:0,down:false,exp:false,log:[],hook:null};
const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
async function api(r){const q=r.request(),u=new URL(q.url()),m=q.method();if(m==='OPTIONS')return r.fulfill({status:204,headers:cors});
  const J=(o,s=200)=>r.fulfill({status:s,headers:cors,contentType:'application/json',body:JSON.stringify(o)});
  if(D.down)return r.abort();if(D.exp)return J({error:{errors:[{reason:'authError'}]}},401);
  D.log.push(m+' '+u.pathname);
  if(u.pathname.endsWith('/about'))return J({user:{emailAddress:'a@b.c',permissionId:'1'}});
  const nr=(f,b)=>{const id='r'+(++D.rev);f.revs.push({id,b});f.headRevisionId=id;return id};
  if(u.pathname.startsWith('/upload')){let id=u.pathname.split('/files/')[1],f;const b=q.postData();
    if(!id){id='f'+(++D.n);const p=b.split('\r\n\r\n');f=D.files[id]={id,createdTime:D.n,revs:[]};nr(f,p[2].slice(0,p[2].lastIndexOf('\r\n--')))}
    else{f=D.files[id];if(D.hook){const h=D.hook;D.hook=null;await h(f,nr)}nr(f,b)}return J({id,headRevisionId:f.headRevisionId})}
  const s=u.pathname.split('/files')[1];if(!s){return J({files:Object.values(D.files).filter(f=>!f.trashed).map(f=>({id:f.id,headRevisionId:f.headRevisionId}))})}
  const [,id,rv,rid]=s.split('/'),f=D.files[id];if(!f)return J({error:{}},404);
  if(m==='PATCH'){f.trashed=true;return J({})}
  if(rid)return r.fulfill({headers:cors,contentType:'application/json',body:f.revs.find(x=>x.id===rid).b});
  if(rv)return J({revisions:f.revs.map(x=>({id:x.id}))});return J({trashed:!!f.trashed,headRevisionId:f.headRevisionId})}
const gsi=`window.google={accounts:{oauth2:{initTokenClient:c=>({requestAccessToken(){setTimeout(()=>c.callback({access_token:'t',expires_in:3600,scope:c.scope}),30)}})}}}`;
(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FALHOU',n,v?'':x)};
 const mk=async(seed)=>{const c=await b.newContext({viewport:{width:390,height:844}});if(seed)await c.addInitScript(s=>{if(!localStorage.getItem('seed')){localStorage.seed=1;localStorage['controleFinanceiroModelo.dados']=s}},JSON.stringify(seed));
  await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(O))return r.fulfill({contentType:'text/html',body:html});if(u.includes('accounts.google.com/gsi'))return r.fulfill({contentType:'text/javascript',body:gsi});if(u.includes('www.googleapis.com'))return api(r);if(u.endsWith('versao.json'))return r.fulfill({contentType:'application/json',body:'{"v":"1.5","data":"2026-12-26","itens":[]}'});return r.abort()});
  const p=await c.newPage();p.on('pageerror',e=>{errs.push(e.message);console.log('ERRO',e.stack.slice(0,400))});p.on('dialog',d=>d.accept());await p.goto(O);await p.waitForTimeout(500);return p};
 const login=async p=>{await p.evaluate(()=>document.getElementById('maisBtn').click());await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('[data-dv=liga]').click());await p.waitForTimeout(1500)};
 const W=(p,k,d)=>p.evaluate(([k,d])=>write(k,d),[k,d]),G=(p)=>p.evaluate(()=>JSON.parse(JSON.stringify({meses:S.meses,config:S.config}))),sync=async p=>{await p.evaluate(()=>DRV.sinc());await p.waitForTimeout(150)};
 const arq=()=>{const f=Object.values(D.files).filter(f=>!f.trashed)[0];return JSON.parse(f.revs.at(-1).b).dados};
 const st=p=>p.evaluate(()=>({t:DRV.texto(),n:DRV.pend(),sync:document.getElementById('sync').textContent}));
 const seed={meses:{'2026-12':{entradas:[{id:'e1',nome:'Sal',valor:100}],saidas:[{id:'s1',nome:'Luz',valor:10},{id:'s2',nome:'Agua',valor:5}]}},config:{}};
 const A=await mk(seed);ok('sem entrar: local, sem chamada ao Drive',D.log.length===0&&await A.evaluate(()=>MD_MODE)==='local');
 await A.evaluate(()=>document.getElementById('maisBtn').click());await A.waitForTimeout(300);await A.evaluate(()=>document.getElementById('drvSec').scrollIntoView());
 await login(A);let x=await st(A);ok('A levou os dados ao Drive',arq().meses['2026-12'].saidas.length===2&&x.n===0,JSON.stringify(x));
 ok('cópia local antiga removida após envio',await A.evaluate(()=>localStorage['controleFinanceiroModelo.dados']===undefined));
 const B=await mk();await login(B);ok('B vê os dados de A',(await G(B)).meses['2026-12']?.saidas.length===2);
 const add=async(p,id,v)=>{const m=(await G(p)).meses['2026-12'];m.saidas.push({id,nome:id,valor:v});await W(p,'meses/2026-12',m)};
 await add(A,'a3',1);await add(B,'b3',2);await sync(A);await sync(B);await sync(A);
 const ids=o=>o.meses['2026-12'].saidas.map(s=>s.id).sort().join();
 ok('junta lançamentos dos dois',ids(await G(A))==='a3,b3,s1,s2'&&ids(await G(B))==='a3,b3,s1,s2',ids(await G(A))+' | '+ids(await G(B)));
 // exclusão x alteração de outro item
 let m=(await G(A)).meses['2026-12'];m.saidas=m.saidas.filter(s=>s.id!=='s2');await W(A,'meses/2026-12',m);m=(await G(B)).meses['2026-12'];m.saidas.find(s=>s.id==='s1').valor=11;await W(B,'meses/2026-12',m);
 await sync(A);await sync(B);await sync(A);ok('exclusão + alteração juntas',ids(await G(A))==='a3,b3,s1'&&(await G(A)).meses['2026-12'].saidas.find(s=>s.id==='s1').valor===11);
 // conflito
 const val=async(p,v)=>{const m=(await G(p)).meses['2026-12'];m.saidas.find(s=>s.id==='s1').valor=v;await W(p,'meses/2026-12',m)};const v1=o=>o.meses['2026-12'].saidas.find(s=>s.id==='s1').valor;
 await val(A,20);await val(B,30);await sync(A);await sync(B);x=await st(B);ok('conflito avisa e não grava por cima',/dois aparelhos/.test(x.t)&&v1(arq())===20,JSON.stringify(x));
 await B.evaluate(()=>document.querySelector('[data-dv=conf]').click());await B.waitForTimeout(150);
 await B.selectOption('#drvO select','m');await B.evaluate(()=>document.getElementById('drvOk').click());await B.waitForTimeout(500);await sync(A);ok('escolha "deste" vale nos dois',v1(await G(A))===30&&v1(arq())===30,v1(arq()));
 await val(A,40);await val(B,50);await sync(A);await sync(B);await B.evaluate(()=>document.querySelector('[data-dv=conf]').click());await B.selectOption('#drvO select','r');await B.evaluate(()=>document.getElementById('drvOk').click());await B.waitForTimeout(500);ok('escolha "do outro"',v1(await G(B))===40&&v1(arq())===40);
 // lançamentos futuros e regras da Conciliação
 const conc=o=>o.config.conc,muCo=async(p,f)=>{const c=conc(await G(p))||{};c.sug=c.sug||{};f(c);await W(p,'config/conc',c)},fx=(d,l)=>({id:d+'#0',data:d,desc:d,valor:-9,...(l?{link:l}:{})});
 await sync(A);await sync(B);await muCo(A,c=>{c.fut={em:'2026-12-20',arq:'a.pdf',itens:[fx('2026-12-28'),fx('2026-12-29')]}});await sync(A);await sync(B);
 await muCo(A,c=>{c.fut.itens[0].link='s1';c.sug['s|um']={ok:'Casa'}});await muCo(B,c=>{c.fut.itens[1].link='a3';c.sug['s|dois']={ok:'Lazer'}});await sync(A);await sync(B);await sync(A);
 const cA=conc(await G(A)),cB=conc(await G(B)),lk=c=>c.fut.itens.map(x=>x.link).join();ok('junta ligações de futuros e regras dos dois',lk(cA)==='s1,a3'&&lk(cB)==='s1,a3'&&!!cA.sug['s|um']&&!!cA.sug['s|dois']&&(await st(B)).n===0,JSON.stringify([cA,cB]));
 await muCo(A,c=>{c.fut={em:'2026-12-22',arq:'b.pdf',itens:[fx('2026-12-30')]};c.sug['s|tres']={ok:'Casa'}});await muCo(B,c=>{c.fut={em:'2026-12-21',arq:'c.pdf',itens:[fx('2026-12-31')]};c.sug['s|quatro']={ok:'Casa'}});await sync(A);await sync(B);await sync(A);
 {const a=conc(await G(A)),b=conc(await G(B));ok('dois extratos: vale a lista do mais novo, com as regras dos dois',[a,b].every(c=>c.fut.em==='2026-12-22'&&c.sug['s|tres']&&c.sug['s|quatro']),JSON.stringify([a,b]))}
 // orçamento: teto antigo vira contas fixas + margem, e as mudanças dos dois aparelhos se juntam
 await sync(A);await sync(B);await W(A,'config/orcamento',{tetos:{Moradia:100,Lazer:50},tetosCart:{Mercado:80},entradas:[],saidas:[{id:'o1',nome:'Aluguel',categoria:'Moradia',valor:70},{id:'o2',nome:'Luz',categoria:'Moradia',valor:10}]});await sync(A);await sync(B);
 const tt=p=>p.evaluate(()=>{const T=orcT('2026-12');return [T['conta|Moradia'],T['conta|Lazer'],T['cart|Mercado']].join()});ok('orçamento antigo mantém os tetos',await tt(A)==='100,50,80'&&await tt(B)==='100,50,80',await tt(B));
 await A.evaluate(()=>orcPut(o=>{o.margem.Lazer=60}));await sync(A);await sync(B);await A.evaluate(()=>orcPut(o=>{o.saidas[0].valor=75}));await B.evaluate(()=>orcPut(o=>{o.margem.Moradia=30;o.saidas[1].meses=[12]}));await sync(A);await sync(B);await sync(A);
 ok('junta conta fixa de um com margem do outro',await tt(A)==='115,60,80'&&await tt(B)==='115,60,80'&&(await st(B)).n===0,await tt(A)+' | '+await tt(B)+JSON.stringify(await st(B)));
 // corrida: outro aparelho grava entre leitura e envio
 await sync(A);D.hook=async(f,nr)=>{const j=JSON.parse(f.revs.at(-1).b);j.dados.meses['2026-12'].saidas.push({id:'z9',nome:'z',valor:9});nr(f,JSON.stringify(j))};
 await add(A,'a4',4);await sync(A);await A.waitForTimeout(300);ok('gravação simultânea não se perde',/a4/.test(ids(arq()))&&/z9/.test(ids(arq())),ids(arq()));
 // offline, recarrega, volta
 await sync(B);D.down=true;await add(B,'off',7);await sync(B);x=await st(B);ok('sem rede: guarda e avisa',x.n===1&&/Sem contato/.test(x.t),JSON.stringify(x));
 await B.reload();await B.waitForTimeout(600);ok('recarregar sem rede mantém',/off/.test(ids(await G(B))));D.down=false;await sync(B);await sync(B);ok('volta a rede e envia',/off/.test(ids(arq())));
 // login vencido
 D.exp=true;await add(A,'exp',8);await sync(A);x=await st(A);ok('login vencido avisa',/Falta entrar/.test(x.t)&&x.n===1,JSON.stringify(x));await A.waitForTimeout(100);D.exp=false;await A.evaluate(()=>document.querySelector('#drvB [data-dv=entra]').click());await A.waitForTimeout(600);ok('entrar de novo envia',/exp/.test(ids(arq())));
 // arquivo corrompido
 const F=Object.values(D.files)[0];const good=F.revs.at(-1).b;F.revs.push({id:'bad',b:'{"x":1}'});F.headRevisionId='bad';await add(A,'cor',1);await sync(A);x=await st(A);ok('arquivo estranho: para e não grava',/alterado por fora/.test(x.t)&&F.headRevisionId==='bad',JSON.stringify(x));F.revs.push({id:'good',b:good});F.headRevisionId='good';await sync(A);ok('recupera',/cor/.test(ids(arq())));
 // sumiu
 F.trashed=true;await sync(A);x=await st(A);ok('arquivo na lixeira avisa',/não está mais/.test(x.t),JSON.stringify(x));await A.evaluate(()=>document.querySelector('[data-dv=recria]').click());await A.waitForTimeout(700);ok('criar de novo',/cor/.test(ids(arq())));
 // aparelho C com dados próprios
 const C=await mk({meses:{'2026-11':{entradas:[],saidas:[{id:'c1',nome:'c',valor:1}]}},config:{}});await login(C);ok('C: pergunta antes',await C.evaluate(()=>!!document.getElementById('drvSim')));await C.evaluate(()=>document.getElementById('drvSim').click());await C.waitForTimeout(1200);ok('C mostra os do Drive',/cor/.test(ids(await G(C)))&&!(await G(C)).meses['2026-11']&&!arq().meses['2026-11']);
 await C.evaluate(()=>document.getElementById('maisBtn').click());for(let i=0;i<2;i++){await C.evaluate(()=>document.querySelector('[data-dv=sai]').click());await C.waitForTimeout(500)}await C.waitForTimeout(500);ok('sair devolve os locais',!!(await G(C)).meses['2026-11']&&await C.evaluate(()=>MD_MODE)==='local'&&/cor/.test(ids(arq())));
 // apagar tudo
 await A.evaluate(()=>{document.getElementById('zrBtn').click();const i=document.getElementById('zrIn');i.value='APAGAR';i.dispatchEvent(new Event('input'));document.getElementById('zrOk').click()});await A.waitForTimeout(2200);ok('apagar tudo esvazia o Drive',Object.values(arq()).every(c=>!Object.keys(c).length),JSON.stringify(arq()).slice(0,200));
 ok('nenhum erro de página',!errs.length,errs.join(' / '));console.log(bad?bad+' falhas':'TUDO OK');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
