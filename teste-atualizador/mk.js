// app mínimo que usa o applyFast de verdade (antigo e novo) para trocar a versão 1 pela 2
const fs=require('fs'),path=require('path');const [,,which,out]=process.argv;const src=fs.readFileSync(which,'utf8');
const s=src.indexOf('function swapScript()');const a=s>=0?s:src.indexOf('function applyFast('),b=src.indexOf("ipcMain.handle('telao:update-install'");const code=src.slice(a,b);
for(const v of ['1','2']){const d=path.join(out,'src'+v);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/package.json',JSON.stringify({name:'t',version:v+'.0.0',main:'m.js'}));
fs.writeFileSync(d+'/m.js',`const {app,BrowserWindow}=require('electron');const fs=require('fs'),os=require('os'),path=require('path');const {spawn}=require('child_process');
const LOG=path.join(path.dirname(process.resourcesPath),'log.txt');const L=s=>fs.appendFileSync(LOG,Date.now()%1e7+' v${v} '+s+'\\n');
let ready;${code}
app.whenReady().then(()=>{new BrowserWindow({width:300,height:200});L('aberto runAsNode='+(process.env.ELECTRON_RUN_AS_NODE||'-'));
 if('${v}'==='2'){setTimeout(()=>app.exit(0),1500);return}
 const d=path.join(os.tmpdir(),'telao-update');fs.mkdirSync(d,{recursive:true});ready={file:path.join(d,'app-2.asar.new'),fast:true};
 require('original-fs').copyFileSync(path.join(path.dirname(process.resourcesPath),'v2.bin'),ready.file);
 applyFast(true);setTimeout(()=>{L('saindo');app.exit(0)},150)})`)}
