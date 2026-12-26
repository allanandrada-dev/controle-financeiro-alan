// Gera versao.json a partir da lista VERSOES do app. Com --check, só confere se está em dia.
const fs=require('fs'),path=require('path'),raiz=path.join(__dirname,'..'),alvo=path.join(raiz,'versao.json');
const m=fs.readFileSync(path.join(raiz,'app/controle-financeiro.html'),'utf8').match(/^const VERSOES=(\[.*\]);$/m);
if(!m)throw new Error('Não achei VERSOES no app');
const txt=JSON.stringify(JSON.parse(m[1])[0],null,2)+'\n';
if(process.argv.includes('--check')){
  if(!fs.existsSync(alvo)||fs.readFileSync(alvo,'utf8')!==txt){console.error('versao.json está desatualizado: rode node scripts/versao.js');process.exit(1)}
  console.log('versao.json em dia')
}else{fs.writeFileSync(alvo,txt);console.log('versao.json gravado:',JSON.parse(txt).v)}
