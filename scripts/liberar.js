// Transforma a versão de teste (teste/index.html) na versão oficial (app/controle-financeiro.html).
const fs=require('fs'),path=require('path'),r=path.join(__dirname,'..');
let s=fs.readFileSync(path.join(r,'teste/index.html'),'utf8');
if(/const GID='';/.test(s))throw new Error('Falta o ID do cliente do Google (GID) em teste/index.html');
s=s.replaceAll('controleFinanceiroTeste','controleFinanceiroModelo').replaceAll("'cfDriveTokenTeste'","'cfDriveToken'").replaceAll("'cfDriveTeste'","'cfDrive'").replaceAll('controle-financeiro-teste','controle-financeiro').replaceAll('controle-financeiro-TESTE.json','controle-financeiro-dados.json').replace('<title>TESTE ','<title>');
fs.writeFileSync(path.join(r,process.argv[2]||'app/controle-financeiro.html'),s);console.log('Pronto. Agora rode: node scripts/versao.js');
