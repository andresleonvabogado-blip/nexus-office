'use strict';
const $=id=>document.getElementById(id), E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), val=id=>$(id)?.value||'', html=(id,h)=>$(id).innerHTML=h,
 stage=$('stage');
const icon={
 home:'M3 11 12 3l9 8v10h-6v-7H9v7H3Z',search:'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',reader:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',redact:'M4 13V3h10l6 6v4M14 3v6h6M3 16h18v5H3ZM7 9h3',
 lex:'M12 3v18M5 21h14M3 6h18M6 6l-4 9q4 5 8 0L6 6m12 0-4 9q4 5 8 0L18 6M2 15h8m4 0h8',draft:'M13 5H4v16h16v-9M9 12l10-10 3 3-10 10-4 1z',compare:'M9 3H3v18h6M15 3h6v18h-6M12 2v4m0 4v4m0 4v4',clips:'M8 5H5v16h14V5h-3M8 3h8v4H8ZM8 12h8m-8 4h6',audio:'M3 10v5m4-9v12m5-15v18m5-14v10m4-7v4',rename:'M5 5H2v14h3M19 5h3v14h-3M9 2h6M12 2v20m-3 0h6M6 10h2m8 0h2',
 clean:'M4 17 16 3l6 5L10 21H7ZM10 10l6 5m-4 6h10',backup:'M4 10a8 8 0 1 1 2 8M4 4v6h6M12 8v5l3 2',studio:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6M7 8h10v8H7ZM2 12h20',auto:'M13 2 4 14h7l-1 8 10-13h-8Z',focus:'M8 2h8M12 6v-4m7 6 2-2m-1 8a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-8-5v5l3 2',vault:'M5 10h14v11H5Zm3 0V7a4 4 0 1 1 8 0v3m-4 4v3',legal:'M3 6h18v14H3ZM9 6V3h6v3M3 12h18M10 12v2h4v-2',monitor:'M2 4h20v13H2zm5 17h10m-5-4v4M5 11h3l2-4 4 7 2-4h3',file:'M5 3h9l5 5v13H5ZM14 3v6h5M9 13h6m-6 4h4',arrow:'M5 12h14M13 6l6 6-6 6',plus:'M12 4v16M4 12h16',menu:'M3 5h18v14H3ZM9 5v14',trash:'M4 6h16M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',book:'M6 3h12v18l-6-4-6 4Z',down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',folder:'M3 5h7l2 3h9v12H3ZM3 10h18'};
const I=(k,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icon[k]||icon.file}"/></svg>`;
icon.anexos='M4 3h11l5 5v12H4ZM14 3v6h6M7 12h10M7 16h7';icon.actas='M5 5h14v16H5ZM9 5V2h6v3M8 11l2 2 5-5M8 17h8';icon.repaso='M3 5h15v11H3ZM6 19h15V8M7 10h7M10 7v6';
const groups=[['Espacio de trabajo',{home:'Inicio',search:'Biblioteca',reader:'Reader',notebook:'Cuaderno',redact:'Redact',compare:'Compare'}],['Escritura y estudio',{lex:'Lex',draft:'Draft',audio:'Audio',clips:'Portapapeles'}],['Archivos',{rename:'Renombrar',clean:'Duplicados',backup:'Respaldo'}],['Herramientas',{legal:'Legal y Files',studio:'PDF Studio',auto:'Automate',vault:'Vault',focus:'Deep Focus',monitor:'PC Monitor'}]];icon.notebook=icon.clips;
groups.splice(2,0,['Flujos de trabajo',{anexos:'Anexos',actas:'Actas',repaso:'Repaso'}]);
const titles=Object.assign({help:'Ayuda y privacidad'},...groups.map(g=>g[1])), old=[];
const btn=(act,label,cls='',data='',ic='')=>`<button class="${cls}" data-act="${act}" ${data}>${ic?I(ic):''}${label}</button>`,
 go=(k,l,cls='')=>`<button class="${cls}" data-go="${k}">${l}</button>`,
 row=(...els)=>`<div class="row">${els.join('')}</div>`,
 importB=(label='Importar',cls='primary')=>btn('import',label,cls,'','plus'),
 head=(title,desc,actions='')=>`<div class="between heading"><div><h1>${title}</h1><p>${desc}</p></div>${actions}</div>`,
 empty=(title,desc='',actions='',ic='file')=>`<div class="empty"><span class="symbol">${I(ic,24)}</span><h3>${title}</h3><p>${desc}</p>${actions}</div>`,
 field=(id,label,v='',type='text',extra='')=>`<label>${label}<input type="${type}" id="${id}" value="${E(v)}" ${extra}></label>`,
 area=(id,label,v='',r=6)=>`<label>${label}<textarea id="${id}" rows="${r}">${E(v)}</textarea></label>`,
 choice=(id,opts,sel='')=>`<select id="${id}">${opts.map(([k,v])=>`<option value="${E(k)}" ${k==sel?'selected':''}>${E(v)}</option>`).join('')}</select>`,
 asTime=t=>new Date(t).toLocaleDateString('es-CO',{day:'numeric',month:'short',year:'numeric'}),size=b=>b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB',
 fold=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
html('nav',groups.map(([title,g])=>`<section><small>${title}</small>${Object.entries(g).map(([k,v])=>go(k,I(k)+`<span>${v}</span>`)).join('')}</section>`).join(''));
html('hamb',I('menu',21));html('quick',I('search')+'<span>Buscar en documentos</span><kbd>Ctrl K</kbd>');
let S={docs:[],cards:[],batch:[]},screen='home',id='',pn=1,view='image',mode='',zoom=100,marks=[],content='',query='',busy=false,cancelled=false,dirty=false,activeCard='',tone=0,toastTimer,blob=[],seq=0,playing='',lastDoc='',navTarget='reader',currentPageKey='',live=false;
const doc=k=>S.docs.find(d=>d.id===(k||id)),visual=d=>d&&['pdf','png','jpg','jpeg','webp','bmp','tif','tiff'].includes(d.ext),data=()=>({id,page:pn});
function toast(t,error=false){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').className=error?'error':'';$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,error?8500:4600)}
const {ok,U,B,get,commit,pref,enc,dec,unpack,xml,nodes}=NX;
const Vault=(()=>{const MAGIC=new Uint8Array([78,88,86,65,85,76,84,1]), MAX=32*1024*1024, ITER=600000;
const te=new TextEncoder(),td=new TextDecoder('utf-8',{fatal:true});
async function derive(password,salt){const p=te.encode(password);try{const material=await crypto.subtle.importKey('raw',p,'PBKDF2',false,['deriveKey']);return await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITER,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}finally{p.fill(0)}}
function safeName(n){const value=n.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').replace(/^\.+|[. ]+$/g,'').slice(0,180).replace(/[. ]+$/g,'')||'archivo';return /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(value)?'_'+value:value}
async function encryptFile(data,name,password){if(password.length<16)throw Error('Usa al menos 16 caracteres.');if(data.byteLength>MAX)throw Error('Máximo 32 MiB por archivo.');let fn=te.encode(safeName(name));const payload=new Uint8Array(2+fn.length+data.byteLength);new DataView(payload.buffer).setUint16(0,fn.length);payload.set(fn,2);payload.set(data,2+fn.length);const header=new Uint8Array(36);header.set(MAGIC);header.set(crypto.getRandomValues(new Uint8Array(16)),8);header.set(crypto.getRandomValues(new Uint8Array(12)),24);const key=await derive(password,header.subarray(8,24));try{const cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:header.subarray(24),additionalData:header,tagLength:128},key,payload));const out=new Uint8Array(header.length+cipher.length);out.set(header);out.set(cipher,header.length);return out}finally{payload.fill(0)}}
async function decryptFile(data,password){if(data.length<54||data.length>MAX+1024||!MAGIC.every((v,i)=>data[i]===v))throw Error('Formato Nexus Vault inválido.');const header=data.subarray(0,36),key=await derive(password,header.subarray(8,24));let plain;try{plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:header.subarray(24),additionalData:header,tagLength:128},key,data.subarray(36)))}catch{throw Error('Contraseña incorrecta o archivo alterado.')}try{const n=new DataView(plain.buffer).getUint16(0);if(n<1||n>720||2+n>plain.length||plain.length-2-n>MAX)throw Error('Contenido inválido.');return {name:safeName(td.decode(plain.subarray(2,2+n))),data:plain.slice(2+n)}}finally{plain.fill(0)}}
return {encryptFile,decryptFile}})();
async function readTable(f,tab,skip){
 ok(f.size<25000000,'Selecciona un archivo menor de 25 MB.');let b=await U(f),rows=[],sheets=[],notes=[];
 if(/\.xlsx$/i.test(f.name)){
  let z=unpack(b,true);ok(z['xl/workbook.xml']);z=null;let wb=new ExcelJS.Workbook();await wb.xlsx.load(b);sheets=wb.worksheets.map(w=>w.name);let w=ok(wb.worksheets[tab],'Hoja inicial inválida.');ok(w.rowCount<=10101&&w.columnCount<=100&&w.columnCount*w.rowCount<=270000,'La tabla es demasiado grande.');
  let formula=0;
  for(let n=1;n<=w.rowCount;n++){let r=w.getRow(n),a=[];for(let j=1;j<=w.columnCount;j++){
   let c=r.getCell(j),v=c.value;
   if(c.type===ExcelJS.ValueType.Formula){formula++;v=c.result??''}
   a.push(v instanceof Date?v.toISOString().slice(0,10):typeof v==='object'&&v?c.text:String(v??''))
  }rows.push(a)}
  if(formula)notes.push(formula+' fórmulas. Solo se leen resultados guardados. Comprueba las celdas vacías.')
 }else{
  let str=dec(b);if(str.includes('�'))str=new TextDecoder('windows-1252').decode(b);
  let delim=f.name.endsWith('.tsv')?'\t':Papa.parse(str.split(/\r?\n/)[skip]||'',{delimitersToGuess:[',',';','\t','|']}).meta.delimiter; let r=Papa.parse(str,{delimiter:delim});
  ok(!r.errors.some(e=>e.type==='Quotes'),'Revisa las comillas en el CSV.');rows=r.data
 }
 let headers=ok(rows[skip],'Revisa la fila inicial.').map(x=>x.trim());while(headers.length&&!headers.at(-1))headers.pop();
 ok(headers.length&&headers.length<=100&&headers.every(x=>x.length&&!/[{}]/.test(x))&&new Set(headers.map(fold)).size===headers.length,'Revisa los encabezados vacíos o repetidos.');
 rows=rows.slice(skip+1).filter(r=>r.some(x=>x.trim()));
 ok(rows.length&&rows.length<=10000&&rows.length*headers.length<=250000,'Se necesitan entre 1 y 10.000 filas y hasta 250.000 celdas.');
 ok(rows.every(r=>!r.slice(headers.length).some(x=>x.trim())),'Hay columnas sin encabezado.');
 return {headers,rows:rows.map(r=>headers.map((_,i)=>r[i]??'')),sheets,notes}
}

function offer(data,name,type){let r=result(data,name,type);link(r.url,r.name)}
const pinFields=()=>field('passcode','Frase de 16 caracteres o más','','password','autocomplete="new-password" maxlength="512"')+field('passcheck','Confirma la frase','','password','autocomplete="new-password" maxlength="512"');
function readPin(){
 let pin=val('passcode');ok(pin.trim().length>=16&&pin===val('passcheck'),'Repite la misma frase de 16 caracteres o más.');return pin
}
function vaultView(){
 stage.innerHTML=head('Vault','Protege una copia de un archivo o comprueba una copia cifrada.')+
 `<div class="duo"><article><h2>Archivo local</h2><label>Operación${choice('vaultOp',[['encrypt','Cifrar archivo'],['verify','Verificar sin descargar'],['decrypt','Recuperar archivo']])}</label><label>Archivo · máximo 32 MiB<input type="file" id="vaultInput"></label>${pinFields()}${btn('doVault','Procesar','primary','','vault')}<p id="vaultNotice" role="status"></p></article><article><h2>Conserva tu frase</h2><p>Guárdala aparte. Prueba Verificar con tu archivo NXV antes de depender de la copia.</p><p>El cifrado AES-256-GCM protege la copia y su nombre interno. Tu archivo original sigue donde lo dejaste. Recuperar archivo descarga una copia sin cifrar.</p>${go('backup','Proteger una copia de Office','soft')}</article></div>`;
 $('vaultOp').onchange=()=>{$('passcheck').closest('label').hidden=val('vaultOp')!=='encrypt';$('passcode').value=$('passcheck').value='';$('vaultNotice').textContent=''}
}
async function doVault(){
 let mode=val('vaultOp'),pin=mode==='encrypt'?readPin():val('passcode'),f=ok($('vaultInput').files[0],'Selecciona un archivo.');ok(f.size<=33555456,'Máximo 32 MiB por archivo.');
 try{
  if(mode==='encrypt')offer(await Vault.encryptFile(await U(f),f.name,pin),'Nexus-'+Date.now()+'.nxv');
  else{let out=await Vault.decryptFile(await U(f),pin);if(mode==='decrypt')offer(out.data,out.name);out.data.fill(0)}
  $('vaultNotice').textContent=mode==='verify'?'Copia verificada. No se descargó el contenido.':'Revisa el archivo en Descargas.';$('vaultInput').value=''
 }finally{$('passcode').value=$('passcheck').value=''}
}
async function protectBackup(){
 let pin=readPin();
 try{
  let b=await backupZip(0,true);ok(b.length<=33554432,'Esta copia supera los 32 MiB de Vault. Descarga el ZIP y protégelo en una ubicación segura.');
  offer(await Vault.encryptFile(b,'Office-completo.zip',pin),'Respaldo-Office-'+Date.now()+'.nxv')
 }finally{$('passcode').value=$('passcheck').value=''}
}
async function restoreVault(file){
 let pin=val('unlockZip');$('unlockZip').value='';
 ok(file.size<33555457&&pin,'Escribe la frase de la copia y elige un respaldo NXV de Office.');
 if(!confirm('Se importarán las entradas nuevas o más recientes de esta copia. ¿Continuar?'))return;
 let r=await work('Verificando el respaldo cifrado',async()=>{
  let x=await Vault.decryptFile(await U(file),pin);try{return await restoreZip(B(x.data))}finally{x.data.fill(0)}
 });await sync();backup();toast('Restaurados '+r.added+' · Omitidos '+r.skipped)
}
function automate(){
 autoData=null;
 stage.innerHTML=head('Automate','Depura una tabla o genera un documento por fila. Los resultados se descargan como copias.')+
 `<div class="duo"><article><label>Excel o CSV · primera hoja<input id="autoFile" type="file" accept=".csv,.tsv,.xlsx"></label>
 <label class="check"><input id="cleanAuto" type="checkbox">Quitar espacios, filas repetidas y vacías</label>
 <label>Formato de salida${choice('autoFormat',[['docx','Documentos Word por fila en ZIP'],['txt','Documentos TXT por fila en ZIP'],['xlsx','Excel XLSX'],['csv','CSV para Excel']])}</label>
 <div id="autoTemplate"><div id="mergeFields"></div>${field('autoTitle','Asunto','Comunicación para {{Nombre}}')+area('autoBody','Plantilla','Cordial saludo, {{Nombre}}.\n\nConfirmamos la recepción de su solicitud.',7)}</div>
 ${btn('mergeZip','Procesar y descargar copia','primary','','down')}</article>
 <article><h2>Revisión</h2><p id="autoInfo">Usa una tabla con encabezados únicos. Hasta 10.000 filas en una hoja y 1.000 documentos por lote. Solo se leen los valores guardados.</p><div id="autoTable" style="overflow:auto"></div><div class="prose" id="autoPreview"></div></article></div>`;
 $('autoFile').onchange=async()=>{
  autoData=null;html('mergeFields','');html('autoTable','');html('autoPreview','');
  let f=$('autoFile').files[0];if(!f)return;
  try{
   let t=await work('Leyendo la tabla',()=>readTable(f,0,0));autoData=t;
   html('mergeFields',row(...t.headers.map((h,i)=>btn('insertVar',E(h),'soft',`data-page="${i}"`))));showPreview()
  }catch(e){fail(e)}
 };
 function showPreview(){
  let template=['docx','txt'].includes(val('autoFormat'));$('autoTemplate').hidden=!template;
  if(!autoData)return;
  const list=tableRows();
  $('autoInfo').textContent=autoData.rows.length+' filas de entrada · '+list.length+' de salida. Vista previa de hasta 5 filas y 8 columnas. '+autoData.notes.join(' ');
  html('autoTable','<table>'+[autoData.headers,...list.slice(0,5)].map((r,i)=>'<tr>'+r.slice(0,8).map(c=>'<td style="padding:8px;border-bottom:1px solid #d6e0e7">'+(i?E(String(c).slice(0,100)):'<b>'+E(c)+'</b>')+'</td>').join('')+'</tr>').join('')+'</table>');
  $('autoPreview').textContent=template&&list.length?generateRow(list[0]).join('\n\n'):''
 }
 for(let k of ['autoTitle','autoBody'])$(k).oninput=()=>{dirty=true;showPreview()};
 $('autoFormat').onchange=$('cleanAuto').onchange=showPreview
}
function tableRows(){
 if(!$('cleanAuto').checked)return autoData.rows;
 let seen=new Set();
 return autoData.rows.map(r=>r.map(v=>v.trim().replace(/[ \t]+/g,' '))).filter(r=>{
  if(!r.some(Boolean))return false;
  const key=JSON.stringify(r);if(seen.has(key))return false;seen.add(key);return true
 })
}
function generateRow(r,strict=false){
 return [val('autoTitle'),val('autoBody')].map(s=>s.replace(/\{\{\s*([^{}]+?)\s*\}\}/g,(m,k)=>{
  let j=autoData.headers.findIndex(x=>fold(x.trim())===fold(k.trim()));if(strict)ok(j>=0&&r[j].trim(),'Campo desconocido o vacío en la tabla · '+k);return r[j]??m
 }))
}
async function mergeZip(){
 ok(autoData,'Carga una tabla primero.');let rows=tableRows(),format=val('autoFormat');ok(rows.length,'La tabla está vacía.');
 if(format==='csv'){
  let csv=Papa.unparse([autoData.headers,...rows],{delimiter:';',quotes:true,escapeFormulae:/^[\s]*[=+\-@\t\r]/});
  return offer('\uFEFF'+csv,'Tabla.csv','text/csv;charset=utf-8')
 }
 if(format==='xlsx'){
  let wb=new ExcelJS.Workbook(),sheet=wb.addWorksheet('Tabla');sheet.addRows([autoData.headers,...rows]);sheet.views=[{state:'frozen',ySplit:1}];sheet.getRow(1).font={bold:true};
  sheet.columns.forEach(c=>c.width=23);return offer(await wb.xlsx.writeBuffer(),'Tabla.xlsx')
 }
 ok(val('autoTitle').trim()&&val('autoBody').trim(),'Revisa el asunto y la plantilla.');ok(rows.length<=1000,'Divide el lote en grupos de hasta 1.000.');
 let z={},t=0;for(let [i,r] of rows.entries()){
  progressAt(i+1,rows.length,'Preparando el lote');let [title,body]=generateRow(r,true);
  ok((t+=title.length+body.length)<25000000,'Divide el lote en grupos más pequeños.');
  z['Carta-'+String(i+1).padStart(4,'0')+'.'+format]=format==='docx'?NX.word(title,body):NX.enc(title+'\r\n\r\n'+body);
  if(i%10===0)await new Promise(done=>setTimeout(done,0))
 }
 offer(NX.zip(z),'Correspondencia.zip','application/zip');dirty=false
}


let blockTimer=null;
const meters=[];
function sampleMeter(){
 const memory=performance.memory;
 const m={time:new Date().toLocaleTimeString('es-CO'),bytes:S.docs.reduce((n,d)=>n+d.bytes,0),heap:memory?.usedJSHeapSize||0,cores:navigator.hardwareConcurrency||0};
 meters.unshift(m);if(meters.length>120)meters.pop();
 html('readings','<table><thead><tr><th>Hora</th><th>Biblioteca</th><th>Memoria JS estimada</th><th>Hilos visibles</th></tr></thead><tbody>'+meters.map(r=>'<tr><td>'+E(r.time)+'</td><td>'+size(r.bytes)+'</td><td>'+(r.heap?size(r.heap):'Sin dato')+'</td><td>'+(r.cores||'Sin dato')+'</td></tr>').join('')+'</tbody></table>')
}
function localStatus(){
 stage.innerHTML=head('PC Monitor · Navegador','Consulta las copias guardadas y libera los archivos temporales del lote.')+`<div class="duo"><article><h2>Biblioteca</h2><h1>${size(S.docs.reduce((n,d)=>n+d.bytes,0))}</h1><p>${S.docs.length} originales guardados · ${S.cards.length} fichas y registros</p>${go('backup','Crear respaldo','primary')}</article><article><h2>Archivos temporales</h2><h1>${size(S.batch.reduce((n,d)=>n+d.bytes,0))}</h1><p>${S.batch.length} archivos en Renombrar y Duplicados</p>${btn('releaseTemp','Vaciar lote y liberar PDF')}</article></div><article><h2>Muestras de esta sesión</h2><div class="row"><button id="meterAdd" class="primary">Tomar muestra</button><button id="meterCSV">Descargar CSV</button></div><div style="overflow:auto" id="readings"></div><p>Las cifras representan el tamaño de los archivos. El navegador no mide la RAM total de Windows ni los procesos de otras aplicaciones. Para la CPU, el disco y los procesos usa Office completo en Windows y abre PC Monitor.</p></article>`;
 $('meterAdd').onclick=sampleMeter;$('meterCSV').onclick=()=>offer('\uFEFF'+Papa.unparse([['Hora','Bytes biblioteca','Bytes JavaScript (estimación)','Hilos visibles'],...meters.map(r=>[r.time,r.bytes,r.heap||'',r.cores||''])],{delimiter:';'}),'Muestras.csv','text/csv;charset=utf-8');sampleMeter()
}

const uid=()=>crypto.randomUUID().replaceAll('-',''),filesBatch=new Map(),allDocs=()=>get(null,'docs'),raw=k=>get(k,'raw'),getDoc=async k=>ok(await get(k,'docs'),'Vuelve a abrir el documento.');
let cached=null;
async function clearCached(){let c=cached;cached=null;if(c)try{await (await c.pdf).destroy()}catch{}}
async function getPDF(k){
 if(cached?.id!==k){await clearCached();cached={id:k,pdf:raw(k).then(U).then(NX.pdf)}}
 return cached.pdf
}
function progressAt(done,total,label){ok(!busy||!cancelled,'Operación cancelada.');if(busy){$('task').textContent=label+' · '+done+' / '+total;$('progress').value=done/total}}
function info(d){let {pages,marks,ocr,_rev,...rest}=d;return {...rest,marks:marks.length}}
function result(bytes,name,type){let url=NX.url(bytes,type||'application/octet-stream');setTimeout(()=>URL.revokeObjectURL(url),60000);return {url,name}}
async function pagesFor(b,ext){
 if(ext==='pdf'){
  let pdf=await NX.pdf(b),out=[],length=0;
  try{
   ok(pdf.numPages<=5000,'Divide el PDF en bloques de hasta 5.000 páginas.');
   for(let i=1;i<=pdf.numPages;i++){
    progressAt(i,pdf.numPages,'Leyendo PDF');let t=await NX.pageText(pdf,i);
    ok(t.length<=160000&&(length+=t.length)<=12000000,'Demasiado texto en el PDF. Divide el expediente.');out.push(t)
   }
   return out
  }finally{await pdf.destroy()}
 }
 if(['png','jpg','jpeg','webp','bmp'].includes(ext)){
  const img=await createImageBitmap(B(b));img.close();return ['']
 }
 let text;
 if(['docx','odt','pptx'].includes(ext)){
  let z=unpack(b,true),keys=ext==='docx'?['word/document.xml']:ext==='odt'?['content.xml']:Object.keys(z).filter(k=>/^ppt\/slides\/slide\d+\.xml$/.test(k)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
  text=keys.map(k=>[...xml(z[k]).getElementsByTagName('*')].filter(p=>['p','h'].includes(p.localName)).map(p=>ext==='docx'?nodes(p,'t').map(t=>t.textContent).join(''):p.textContent.trim()).join('\n')).join('\n')
 }else{
  ok(['txt','md','csv','log','html','htm'].includes(ext)&&b.length<=12000000,'Abre un PDF, DOCX, PPTX, ODT, TXT, HTML, CSV o una imagen compatible.');
  text=new TextDecoder().decode(b);if(text.includes('�'))text=new TextDecoder('windows-1252').decode(b);
  if(['html','htm'].includes(ext)){
   const tmp=document.createElement('template');tmp.innerHTML=text;
   tmp.content.querySelectorAll('script,style,svg,noscript,template').forEach(n=>n.remove());tmp.content.querySelectorAll('p,div,h1,h2,h3,br,li').forEach(n=>n.after('\n'));text=tmp.content.textContent
  }
 }
 ok(text.trim()&&text.length<=12000000,'Sin texto o más de 12 millones de caracteres.');let chars=Array.from(text),pages=[];for(let j=0;j<chars.length;j+=6000)pages.push(chars.slice(j,j+6000).join(''));return pages
}
async function importFile(f){
 ok(f.size>0&&f.size<=310000000,'El archivo está vacío o supera los 310 MB.');
 let b=await U(f),id=await NX.hash(b),name=f.name,ext=name.split('.').pop().toLowerCase();
 if(await get(id,'docs'))return {id,duplicate:true};
 let pages=await pagesFor(b,ext),d={id,name,ext,bytes:f.size,pages,count:pages.length,current:1,marks:[],stamp:Date.now(),ocr:[],_rev:uid()};
 await commit([['docs',id,d],['raw',id,B(b)]],['docs',id,undefined]);return {id}
}
async function saveDoc(d){let prev=d._rev;d._rev=uid();d.stamp=Date.now();await commit([['docs',d.id,d]],['docs',d.id,prev]);let meta=doc(d.id);if(meta)Object.assign(meta,info(d));return d.marks}
async function draw(d,n,w=1850){
 if(d.ext==='pdf')return NX.render(await getPDF(d.id),n,w);
 let image=await createImageBitmap(await raw(d.id)),factor=Math.min(w/image.width,4100/image.height),c=NX.canvas(image.width*factor,image.height*factor);c.getContext('2d').drawImage(image,0,0,c.width,c.height);image.close();return c
}
function checkMark(d,m,restore=false){
 const {kind,box,page,note}=m;ok(Number.isInteger(page)&&page>0&&page<=d.count&&typeof note==='string'&&note.length<=20000,'Revisa la página y la nota.');
 if(kind==='underline'){
  let [l,r,q]=box;ok(Number.isInteger(l)&&Number.isInteger(r)&&typeof q==='string'&&q.trim()&&l>=0&&r-l<=18000&&r-l===[...q].length);
  let s=d.pages[page-1];
  if(restore&&[...s].slice(l,r).join('')!==q&&s.includes(q)&&s.indexOf(q)===s.lastIndexOf(q)){l=[...s.slice(0,s.indexOf(q))].length;r=l+[...q].length;m.box=[l,r,q]}
  ok([...s].slice(l,r).join('')===q,'Una cita no coincide con el texto. Conserva la copia y revisa el documento en su versión de origen.');
  ok(!d.marks.some(x=>x.page===page&&x.kind==='underline'&&x.box[0]<r&&l<x.box[1]),'La selección se cruza con otro subrayado. Edita su nota o selecciona otra frase.')
 }else if(['redact','highlight'].includes(kind)){
  ok(visual(d)&&Array.isArray(box)&&box.length===4&&box.every(v=>Number.isFinite(v)&&v>=0&&v<=1)&&box[2]>0&&box[3]>0&&box[0]+box[2]<1.001&&box[1]+box[3]<1.001)
 }else ok(['note','bookmark'].includes(kind)&&box==null);
 d.marks.push({id:uid(),kind,box:m.box??null,doc:d.id,page,note})
}
async function flat(d,kind){
 let masks=d.marks.filter(m=>m.kind===kind);
 ok(visual(d)&&masks.length,'Primero marca una zona sobre la imagen.');ok(kind==='redact'||!d.marks.some(m=>m.kind==='redact'),'Usa Redact para proteger las zonas sensibles.');
 let out=await PDFLib.PDFDocument.create(),total=0;
 for(let i=1;i<=d.count;i++){
  progressAt(i,d.count,'Preparando PDF');let c=await draw(d,i,1700),ctx=c.getContext('2d');
  for(let m of masks.filter(x=>x.page===i)){
   let [x,y,w,h]=m.box;ctx.fillStyle=kind==='redact'?'#000':'rgba(255,210,25,.37)';
   ctx.fillRect(Math.floor(x*c.width)-2,Math.floor(y*c.height)-2,Math.ceil(w*c.width)+5,Math.ceil(h*c.height)+5)
  }
  let b=await U(await NX.toBlob(c,'image/jpeg'));ok((total+=b.length)<150000000,'El resultado supera 150 MB. Divide el PDF antes de exportar.');
  let img=await out.embedJpg(b),v=d.ext==='pdf'?(await (await getPDF(d.id)).getPage(i)).getViewport({scale:1}):{width:612,height:612*c.height/c.width};
  out.addPage([v.width,v.height]).drawImage(img,{x:0,y:0,width:v.width,height:v.height});c.width=0
 }
 return result(await out.save(),'Nexus-'+(kind==='redact'?'censurado':'marcas')+'.pdf','application/pdf')
}
function checkCard(c){
 ok(['lex','draft','audio','clips'].includes(c.kind)&&/^[a-f0-9]{32}$/.test(c.id)&&Number.isSafeInteger(c.updated)&&c.data&&Object.values(c.data).every(x=>typeof x==='string')&&JSON.stringify(c.data).length<3200000);
 ok(c.data.title?.trim()&&c.data.text?.trim(),'Completa el título y el texto.');ok(!c.data.related||/^[0-9a-f]{64}$/.test(c.data.related));return c
}
async function backupZip(since,encrypted=false){
 let ds=(await allDocs()).filter(d=>d.stamp>=since),cards=(await get(null,'cards')).filter(c=>c.updated>=since),z={},total=0;
 ok(ds.length+cards.length,'No hay cambios guardados para respaldar.');
 z['office.json']=enc(JSON.stringify({version:1,docs:ds.map(info),cards,since}));
 for(let [i,d] of ds.entries()){
  progressAt(i+1,ds.length,'Respaldando');ok((total+=d.bytes)<310000000,'La copia supera 310 MB. Descarga los cambios por fecha.');
  z['files/'+d.id]=[await U(await raw(d.id)),{level:0}];z['notes/'+d.id]=enc(JSON.stringify({marks:d.marks,ocr:d.ocr,pages:d.pages}))
 }
 ok(Object.values(z).reduce((n,x)=>n+(Array.isArray(x)?x[0]:x).length,0)<330000000,'La copia es demasiado grande para restaurarla en el navegador.');let bytes=fflate.zipSync(z,{level:3});ok(bytes.length<330000000,'Divide la biblioteca para que el ZIP no supere 330 MB.');if(encrypted)return bytes;return result(bytes,'Office-'+(since?'cambios':'completo')+'.zip','application/zip')
}
async function restoreZip(f){
 ok(f.size<330000000,'La copia supera el límite de esta edición.');let z=unpack(await U(f)),read=k=>JSON.parse(dec(ok(z[k]))),o=read('office.json'),changes=[],added=0,skipped=0;
 ok(o.version===1&&Array.isArray(o.docs)&&Array.isArray(o.cards));
 for(let [i,d] of o.docs.entries()){
  let k=d.id;progressAt(i+1,o.docs.length,'Verificando');
  ok(/^[a-f0-9]{64}$/.test(k)&&typeof d.name==='string'&&/^(pdf|png|jpg|jpeg|webp|bmp|docx|pptx|odt|txt|md|csv|log|html|htm)$/.test(d.ext)&&Number.isSafeInteger(d.stamp));
  if((await get(k,'docs'))?.stamp>=d.stamp){skipped++;continue}
  let b=ok(z['files/'+k]);ok(await NX.hash(b)===k,'La copia incluye un archivo modificado o incompleto.');
  let r=read('notes/'+k),pages=r.pages||await pagesFor(b,d.ext);
  ok(Array.isArray(pages)&&pages.length===d.count&&pages.length<=5000&&pages.every(t=>typeof t==='string'&&t.length<=160000)&&Number.isInteger(d.current)&&d.current>0&&d.current<=pages.length);
  for(let x of r.ocr){ok(Number.isInteger(x.page)&&x.page>0&&x.page<=d.count&&typeof x.text==='string'&&x.text.length<=160000);pages[x.page-1]=x.text}
  let item={id:k,name:d.name,ext:d.ext,count:pages.length,current:d.current,stamp:d.stamp,bytes:b.length,pages,marks:[],ocr:r.ocr,_rev:uid()};
  for(let m of r.marks)checkMark(item,m,true);
  changes.push(['docs',k,item],['raw',k,B(b)]);added++
 }
 for(let c of o.cards){
  checkCard(c);if((await get(c.id,'cards'))?.updated>=c.updated){skipped++;continue}
  changes.push(['cards',c.id,c]);added++
 }
 if(changes.length){await clearCached();await commit(changes)}return {added,skipped}
}

async function api(op,a={},file){
 if(op==='ping'||op==='cancel')return {};
 if(op==='guideStatus')return {guided:!!await get('guide15')};
 if(op==='guideDone')return pref('guide15',true);
 if(op==='close'){if(studioSession)await studioSession.release();clearInterval(blockTimer);filesBatch.clear();return clearCached()}
 if(op==='state')return {folder:'Perfil del navegador · IndexedDB · Nexus Office local',docs:(await allDocs()).map(info).sort((a,b)=>b.stamp-a.stamp),cards:(await get(null,'cards')).sort((a,b)=>b.updated-a.updated),batch:Array.from(filesBatch.values(),({file,...f})=>f)};
 if(op==='example')return importFile(new File([NX.asset('example')],'Ejemplo · Contrato de servicios.pdf'));
 if(op==='import')return importFile(file);
 if(op==='audio')return audioFile(file);
 if(op==='batch'){
  ok(file.size<=150000000,'Máximo 150 MB por archivo.');let key=uid();filesBatch.set(key,{key,file,bytes:file.size,name:file.name,hash:await NX.hash(await U(file))});return {key}
 }
 if(op==='clear')return filesBatch.clear();
 if(op==='batchzip'){
  let z=Object.create(null),total=0,seen=new Set();ok(a.ids.length,'Agrega archivos al lote.');
  for(let [i,k] of a.ids.entries()){
   let name=a.names[i],f=ok(filesBatch.get(k));
   ok(!/[\x00-\x1f<>:"/\\|?*]|[. ]$|^(con|prn|aux|nul|com\d|lpt\d)(\.|$)|^(__proto__|prototype|constructor)$/i.test(name)&&name.trim()&&!seen.has(fold(name)),'Revisa los nombres repetidos o no válidos para Windows.');seen.add(fold(name));
   ok((total+=f.bytes)<180000000,'Divide el lote en grupos de hasta 180 MB.');z[name]=await U(f.file)
  }
  return result(fflate.zipSync(z,{level:0}),'Archivos.zip','application/zip')
 }
 if(op==='backup')return backupZip(a.since);
 if(op==='restore')return restoreZip(file);
 if(op==='word'){ok(a.text.trim(),'El texto está vacío.');return result(NX.word('',a.text),'Documento.docx')}
 if(op==='card'){let c=checkCard({id:a.id||uid(),kind:a.kind,data:a.data,updated:Date.now()});await commit([['cards',c.id,c]]);return c}
 if(op==='delcard')return commit([['cards',a.id]]);
 if(op==='search'){
  let hits=[],q=fold(a.q.trim());ok(q,'Escribe una palabra.');
  for(let d of a.id?[await getDoc(a.id)]:await allDocs()){
   for(let m of d.marks)if(fold(m.note).includes(q))hits.push({doc:d.id,page:m.page,snippet:m.note});
   for(let [i,t] of d.pages.entries()){let j=fold(t).indexOf(q);if(j>=0)hits.push({doc:d.id,page:i+1,snippet:t.slice(Math.max(0,j-65),j+140)});if(hits.length>=150)return hits.slice(0,150)}
  }return hits
 }
 let d=await getDoc(a.id);
 if(op==='delete'){await clearCached();return commit([['docs',d.id],['raw',d.id]],['docs',d.id,d._rev])}
 if(op==='page'){ok(a.page>=1&&a.page<=d.count);if(d.current!==a.page){d.current=a.page;await saveDoc(d)}return {text:d.pages[a.page-1],marks:d.marks}}
 if(op==='text')return {text:d.pages.join('\n\n')};
 if(op==='image'){let u=URL.createObjectURL(await NX.toBlob(await draw(d,a.page,a.width)));blob.push(u);return u}
 if(op==='mark'){checkMark(d,a);return saveDoc(d)}
 if(['noteupdate','unmark'].includes(op)){let m=ok(d.marks.find(m=>m.id===a.mid));if(op==='unmark')d.marks=d.marks.filter(x=>x!==m);else{ok(a.note.length<=20000);m.note=a.note}return saveDoc(d)}
 if(op==='ocr'){
  let count=0;let list=d.pages.map((_,i)=>i+1).filter(i=>i>=a.page&&i<=a.to&&(a.force||!d.pages[i-1].trim()));
  ok(!list.some(i=>d.marks.some(m=>m.page===i&&m.kind==='underline')),'Esta página tiene subrayados. Se conserva el texto para mantenerlos vinculados.');
  if(list.length)await NX.withOCR(a.lang,async read=>{
   for(let [j,i] of list.entries()){
    progressAt(j+1,list.length,'Reconociendo la página '+i);let text=await read(await draw(d,i));if(!text)continue;
    ok(text.length<=160000);d.pages[i-1]=text;d.ocr=d.ocr.filter(x=>x.page!==i).concat({page:i,text});count++
   }
  });
  if(count&&!cancelled)await saveDoc(d);return {count:cancelled?0:count}
 }
 if(op==='diff'){
  let other=await getDoc(a.other),out=[];
  for(let i=0;i<Math.max(d.count,other.count)&&out.length<200;i++){
   let x=d.pages[i]??'',y=other.pages[i]??'';if(x===y&&i<d.count&&i<other.count)continue;
   let parts=Diff.diffLines(x,y,{timeout:500})||[{value:x,removed:true},{value:y,added:true}],lines=parts.filter(p=>p.added||p.removed).map(t=>(t.added?'+ ':'- ')+t.value.slice(0,2200));
   out.push({page:i+1,blank:!x||!y,lines:lines.slice(0,50),cut:lines.length>50||parts.some(p=>p.value.length>2200)})
  }return out
 }
 if(op==='study'){
  ok(!d.marks.some(m=>m.kind==='redact'),'Documento con zonas sensibles.');return result(NX.word('','','',[],d),'Lectura-anotada.docx')
 }
 if(op==='flat')return flat(d,a.kind);
 throw Error('Vuelve a abrir el módulo.')
}
function citation(d,m){return {label:d.name+' · pág. '+m.page,quote:m.kind==='underline'?m.box[2]:'',note:m.note}}
let notesList=[],shownNotes=[],noteLimit=40;
async function notebook(){
 let list=(await allDocs()).sort((a,b)=>b.stamp-a.stamp),privateCount=0;notesList=[];
 for(let d of list){
  if(d.marks.some(m=>m.kind==='redact')){privateCount++;continue}
  for(let m of d.marks.slice().sort((a,b)=>a.page-b.page))if(m.kind==='underline'||m.note)notesList.push({...citation(d,m),doc:d.id,name:d.name,mid:m.id,page:m.page})
 }
 if(screen!=='notebook')return;
 stage.innerHTML=head('Cuaderno','Busca en tus subrayados y notas. Abre una cita en su página o arma un Word con los resultados.',row(btn('toStudy','Practicar en Repaso','soft','','repaso'),btn('notesWord','Exportar a Word','primary','','down')))+
 `<article class="nx-filters">${field('findNotes','Palabra o frase','','search','placeholder="Buscar en citas y notas…"')}<label>Documento${choice('noteDoc',[['','Todos los documentos'],...[...new Map(notesList.map(n=>[n.doc,n.name]))]])}</label><label class="check"><input id="missingNote" type="checkbox">Sin explicación</label></article>
 ${privateCount?'<div class="nx-local">Por privacidad se excluyen '+privateCount+' documentos con marcas de Redact.</div>':''}
 <div id="notesResults"></div>`;
 for(let k of ['findNotes','noteDoc','missingNote'])$(k).oninput=()=>{noteLimit=40;filterNotes()};noteLimit=40;filterNotes()
}
function filterNotes(){
 let q=fold(val('findNotes').trim());
 shownNotes=notesList.filter(n=>(!val('noteDoc')||n.doc===val('noteDoc'))&&(!$('missingNote').checked||!n.note)&&fold([n.name,n.quote,n.note].join(' ')).includes(q));
 document.querySelector('[data-act=notesWord]').disabled=!shownNotes.length;
 html('notesResults',shownNotes.length?`<h3>${shownNotes.length} resultados</h3>`+shownNotes.slice(0,noteLimit).map(n=>`<article class="nx-result"><div class="between"><small>${E(n.label)}</small>${btn('goNote','Ir a la página','plain',`data-id="${n.doc}" data-page="${n.page}" data-mid="${n.mid}"`,'arrow')}</div>${n.quote?'<div class="nx-quote">'+E(n.quote)+'</div>':''}<p>${E(n.note)||'Aún sin explicación'}</p></article>`).join('')+(shownNotes.length>noteLimit?btn('moreNotes','Mostrar más'):''):empty('Sin resultados','Abre un documento en Reader, selecciona una frase y pulsa Subrayar y anotar.',go('reader','Ir a Reader','soft'),'reader'))
}
async function exportNotes(){
 let check=new Map((await allDocs()).map(d=>[d.id,d]));
 for(let n of shownNotes){let d=check.get(n.doc);ok(d&&!d.marks.some(m=>m.kind==='redact')&&d.marks.some(m=>m.id===n.mid&&m.note===n.note),'Los datos cambiaron. Vuelve a abrir el cuaderno.')}
 let r=result(NX.word('Cuaderno de lectura',shownNotes.length+' citas y notas · '+new Date().toLocaleDateString('es-CO'),'NEXUS OFFICE',shownNotes),'Cuaderno.docx');link(r.url,r.name)
}

async function sync(){S=await api('state');if(!doc())id=''}
function clearBlob(){blob.forEach(u=>URL.revokeObjectURL(u));blob=[]}
function link(url,name){const a=document.createElement('a');a.download=name;a.href=url;document.body.appendChild(a);a.click();a.remove()}
function save(t,name){const u=URL.createObjectURL(new Blob([t],{type:'text/plain;charset=utf-8'}));link(u,name);setTimeout(()=>URL.revokeObjectURL(u),10000)}
async function download(op,a){const x=await api(op,a);link(x.url,x.name)}
function fail(e){toast(e.message==='Failed to fetch'?'El motor local está cerrado. Vuelve a abrir la aplicación.':e.message||String(e),true)}
async function work(label,fn){
 if(busy)return;busy=true;cancelled=false;$('busytitle').textContent=label;$('progress').removeAttribute('value');$('task').textContent='Procesando en este equipo…';$('wait').showModal()
 const timer=setInterval(async()=>{try{let s=await api('ping');if(s.label){$('task').textContent=s.label+' · '+Math.floor(s.done*100/s.total)+' %';$('progress').value=s.done/s.total}}catch{}},550)
 try{return await fn()}finally{busy=false;clearInterval(timer);$('wait').close()}
}
$('wait').oncancel=e=>e.preventDefault();
const ready=()=>{if(studioSession?.busy()){toast('Termina la exportación o cierra la cámara de Studio antes de continuar.');return false}return !capturing&&(!dirty||confirm('Hay cambios sin guardar. ¿Continuar y descartarlos?'))};
function shell(k){autoData=null;if(!['reader','redact','compare'].includes(k))clearCached();
 
 dirty=false;clearBlob();seq++;currentPageKey='';screen=k;document.body.classList.remove('solo');
 if(playing){URL.revokeObjectURL(playing);playing=''}stage.hidden=old.includes(k);$('extras').hidden=!stage.hidden;
 document.querySelectorAll('aside button[data-go]').forEach(b=>b.classList.toggle('active',b.dataset.go===screen));
 $('crumb').textContent=titles[k];document.title=titles[k]+' · Nexus Office';stage.className=['reader','redact'].includes(k)?'reading':'';
 stage.scrollTop=0;stage.innerHTML='';document.querySelectorAll('iframe').forEach(f=>f.hidden=true);
}
async function navigate(k,skip=false){
 if(!skip&&!ready())return;
 shell(k);walkThrough(k);if(toSection(k)){showDesk(k);return}
 if(k==='home')home();
 if(k==='search')library();
 if(['reader','redact'].includes(k))await reader();
 if(k==='compare')compare();
 if(['lex','draft','clips','audio'].includes(k))editor();
 if(['rename','clean'].includes(k))batchView();
 if(k==='backup')backup();
 if(k==='help')help();
 if(k==='notebook')await notebook();
 if(k==='studio')studio();if(k==='vault')vaultView();if(k==='monitor')localStatus();if(k==='auto')automate();
}
function docRows(ds,canDelete=false){
 return ds.map(d=>`<div class="docrow"><button class="docname" data-act="open" data-id="${d.id}"><span class="type ${d.ext}">${E(d.ext.toUpperCase())}</span><div><b>${E(d.name)}</b><small>${d.count} ${d.count===1?'página':'páginas'} · ${size(d.bytes)} · ${d.marks} marcas</small></div></button><span class="date">${asTime(d.stamp)}</span>${btn('open','Pág. '+d.current+' '+I('arrow',15),'plain',`data-id="${d.id}"`)}${canDelete?btn('delete','','ghost',`data-id="${d.id}" title="Quitar de la biblioteca" aria-label="Quitar de la biblioteca"`,'trash'):''}</div>`).join('')
}
function home(){
 const ds=S.docs,first=ds[0];
 const art=`<svg class="art" viewBox="0 0 283 210" fill="none"><circle cx="155" cy="107" r="95" fill="#c1e9e1"/><circle cx="155" cy="107" r="83" stroke="#8ecbc0" stroke-dasharray="3 6"/><g transform="rotate(12 148 107)"><rect x="118" y="37" width="104" height="136" rx="7" fill="#0b756f"/><path d="M133 114h70v8h-70zm0 17h50v8h-50z" fill="#0c4448"/></g><g transform="rotate(-10 133 105)"><rect x="78" y="34" width="108" height="142" rx="6" fill="#659c99" opacity=".45"/><rect x="74" y="29" width="108" height="142" rx="6" fill="#fff"/><path d="M92 52h43" stroke="#143953" stroke-width="7"/><path d="M92 74h72M92 85h58M92 119h72M92 130h45M92 141h60" stroke="#adbeca" stroke-width="4"/><path d="M90 101h70" stroke="#ffda68" stroke-width="11"/><path d="M92 101h66" stroke="#94773a" stroke-width="2"/></g><circle cx="183" cy="125" r="29" fill="#ecfffc" fill-opacity=".76" stroke="#17364a" stroke-width="5"/><path d="m205 147 25 25" stroke="#17364a" stroke-linecap="round" stroke-width="10"/><path d="M172 124l8 8 14-16" stroke="#0a8777" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
 stage.innerHTML=`<div class="hero"><div class="herotext"><div class="eyebrow">NEXUS OFFICE &nbsp; / &nbsp; 1.5 &nbsp; · &nbsp; LOCAL</div><h1>${first?'Retoma tu lectura':'Tu mesa de trabajo'}</h1><p>${first?E(first.name)+' · página '+first.current+' de '+first.count:'Lee, anota y protege tus documentos desde un solo lugar.'}</p>${row(first?btn('open','Continuar lectura','primary',`data-id="${first.id}"`,'reader'):importB('Abrir documento'),first?importB('Importar',''):btn('example','Probar con ejemplo','soft'))}</div>${art}</div>
 <div class="nx-local">${go("notebook",I("notebook")+" Cuaderno","soft")} La biblioteca se guarda sin cifrar en este perfil del navegador. Descarga un ZIP desde Respaldo antes de borrar datos o cambiar de perfil.</div><div class="between"><h2>Accesos rápidos</h2>${'<button data-help="tour" class="plain">Tutorial de inicio '+I('arrow',14)+'</button>'}</div>
 <div class="tiles">${[['reader','Reader','Leer y subrayar'],['redact','Redact','Ocultar información'],['audio','Audio','Transcribir voz y video'],['studio','PDF Studio','PDF a Word y OCR']].map(([k,t,s])=>go(k,`<span class="symbol ${k}">${I(k,22)}</span><b>${t}</b><small>${s}</small>`,'tile')).join('')}</div>
 <div class="nx-jumps">${[['anexos','Anexos','Unir PDF con índice'],['actas','Actas','Word y calendario'],['repaso','Repaso','Estudiar mis citas'],['focus','Deep Focus','Plan y sesiones']].map(([k,name,desc])=>go(k,I(k,22)+'<span>'+name+'<small>'+desc+'</small></span>')).join('')}</div><div class="ng-shelf"><div><b>¿Qué quieres hacer?</b><small>Abre la guía con los pasos de tu tarea.</small></div><div class="ng-tools"><button data-help="reader">Anotar un PDF</button><button data-help="capture">Transcribir el PC</button><button data-help="compare">Comparar versiones</button></div></div>
 <div class="between"><h2>Documentos recientes</h2>${go('search','Ver biblioteca '+I('arrow',14),'plain')}</div><article class="list">${first?docRows(ds.slice(0,6)):empty('Empieza con un documento','Arrastra aquí tus PDF, imágenes, DOCX o TXT.',btn('folder','Importar una carpeta','','','folder'),'folder')}</article>`
}
function library(){
 stage.innerHTML=head('Biblioteca','Busca en los nombres, el texto extraído y tus notas.',row(btn('folder','Carpeta','','','folder'),importB()))+`<div class="searchbar">${I('search',21)}<input id="query" type="search" placeholder="Palabra, nombre o frase…" value="${E(query)}">${btn('find','Buscar','primary')}</div><div id="results"></div>`;
 $('query').oninput=()=>{if(!val('query')){query='';find()}};find().catch(fail)
}
async function find(){
 const stamp=++seq;query=val('query').trim();
 const ds=S.docs.filter(d=>fold(d.name).includes(fold(query)));
 const hits=query?await api('search',{q:query}):[];if(seq!==stamp)return;
 html('results',`<h2>${query?'Archivos por nombre':'Todos los documentos'} · ${ds.length}</h2>${ds.length?'<article class="list">'+docRows(ds,true)+'</article>':''}${query?`<h2>Coincidencias por página · ${hits.length}${hits.length===150?'+':''}</h2><article class="list">${hits.map(h=>btn('open',`<b>${E(doc(h.doc)?.name)} · Pág. ${h.page}</b><span>${E(h.snippet)}</span>`,'hit',`data-id="${h.doc}" data-page="${h.page}"`)).join('')}</article>`:''}${!hits.length&&!ds.length?empty('Sin resultados',query?'Si es un escaneo, ejecuta OCR en Reader.':'Importa documentos para consultarlos sin internet.',btn('example','Probar con ejemplo'),'search'):''}`)
}
async function openDoc(key,page,target='reader'){
 if(!ready())return;
 id=key;pn=Number(page)||doc()?.current||1;zoom=100;view='image';await navigate(target,true)
}
async function files(list,batch=false,dir=false){
 let entries=[...list];if(!entries.length||!ready())return
 if(dir){entries=entries.filter(f=>/\.(pdf|docx|txt|md|pptx|odt|csv|log|html?|png|jpe?g|webp|bmp)$/i.test(f.name));if(!entries.length)return toast('No hay documentos compatibles.');if(!confirm('Se copiarán '+entries.length+' archivos compatibles a tu biblioteca local. ¿Continuar?'))return}
 const target=screen;let first='',errors=[],duplicates=0,done=0;
 await work('Importando archivos',async()=>{
   for(let f of entries){
     if(cancelled)break;
     $('busytitle').textContent=`Archivo ${done+1} de ${entries.length}`;
     try{let r=await api(batch?'batch':'import',{},f);first=first||r.id;if(r.duplicate)duplicates++}catch(e){errors.push(f.name+' · '+e.message)}
     done++
   }
   await sync()
 });
 if(batch)batchView();else if(target==='compare')compare();else if(entries.length===1&&!first){}else if(entries.length===1&&first){dirty=false;await openDoc(first,0,target==='redact'?'redact':'reader')}else{query='';await navigate('search',true)}
 if(errors.length&&entries.length===1&&!batch&&target!=='compare'){$('readerError').textContent=errors[0];$('readerMsg').showModal()}
 else if(errors.length)toast(errors.length+' error(es). '+errors[0],true);else toast(`${done} archivo(s) procesados.${duplicates?' Ya existían '+duplicates+'.':''}`)
}


const openPdfButton=(cls='primary')=>btn('pdf','Abrir PDF',cls,'','file');
const opts=(key,ds,sel,title='Selecciona un documento')=>choice(key,[['',title],...ds.map(d=>[d.id,d.name])],sel);
const styleBox=box=>['left','top','width','height'].map((k,i)=>k+':'+box[i]*100+'%').join(';');
const tag={underline:'Cita',note:'Nota',highlight:'Subrayado',bookmark:'Marcador',redact:'Zona oculta'};
async function reader(){
 const redact=screen==='redact',ds=S.docs.filter(d=>!redact||visual(d));
 if(!doc()||!ds.some(d=>d.id===id)){
   if(ds.length){id=ds[0].id;pn=ds[0].current}
   else{stage.className='';stage.innerHTML=head(titles[screen],redact?'Oculta datos en PDF e imágenes.':'Subraya, agrega notas y guarda tu avance.')+'<article>'+empty(redact?'Abre un PDF o una imagen':'Lee PDF, escaneos y documentos',redact?'Marca con el ratón las zonas privadas y descarga una copia nueva.':'Selecciona una frase de Word, PDF o texto y anota por qué es importante. Para fotos y escaneos usa OCR.',row(openPdfButton(),importB('Otros archivos',''),btn('example','Probar con ejemplo','soft')),screen)+'</article>';return}
 }
 const d=doc(),img=visual(d);if(!img)view='text';if(redact)view='image';
 mode=redact?'redact':'';
 stage.innerHTML=`<div class="readtop"><div class="row">${opts('pick',ds,id)}${openPdfButton()}${importB('Otros archivos','')}${redact?go('reader',I('reader')+' Reader','soft'):img?go('redact',I('redact')+' Redact','soft'):''}</div>
 <div class="bar">${btn('prev','‹','step','aria-label="Página anterior"')}<input id="pageno" type="number" min="1" max="${d.count}" value="${pn}" aria-label="Página"> / ${d.count}${btn('next','›','step','aria-label="Página siguiente"')}<span class="divide"></span>${btn('less','−','step','aria-label="Reducir"')}${btn('fit',zoom+'%','ghost','id="zoom" title="Ajustar al ancho"')}${btn('more','+','step','aria-label="Ampliar"')}<span class="divide"></span>${redact?btn('draw','Marcar zona','ink','id="drawing"','redact'):(view==='text'?btn('linkText','Subrayar y anotar','primary','id="linkText"','draft'):btn('draw','Marcar zona','','id="drawing"','draft'))+(img?btn('view',view==='text'?'Ver página':'Seleccionar texto','soft','id="view"'):'')}${redact?'':btn('bookmark','Marcar página','ghost','','book')}${redact?'':btn('tone',['Papel','Sepia','Noche'][tone],'ghost','title="Cambiar tono de lectura"')+btn('solo','Enfoque','ghost','title="Lectura sin paneles"')}${btn('side','Panel','ghost','','menu')}</div></div>
 <div class="readinggrid" id="grid"><div id="paperbg"><div id="paper"></div></div><section id="inspector"></section></div>`;
 $('pick').onchange=()=>{let k=val('pick');$('pick').value=id;if(k)openDoc(k,0,screen).catch(fail)};
 $('pageno').onchange=()=>turn(Number(val('pageno'))).catch(fail);
 await loadPage();
}
async function turn(n){
 $('pageno').value=pn;
 if(!Number.isInteger(n)||n<1||n>doc().count||n===pn||!ready())return;
 dirty=false;pn=n;await loadPage()
}
async function loadPage(){
 
 let stamp=++seq,d=doc();currentPageKey='';clearBlob();html('paper','<div class="empty">Preparando página…</div>');html('inspector','');$('pageno').value=pn;
 const result=await api('page',data());if(seq!==stamp)return;
 marks=result.marks;content=result.text;d.current=pn;d.stamp=Date.now();S.docs.sort((a,b)=>b.stamp-a.stamp);
 if(visual(d)&&view==='image'){
  const url=await api('image',{...data(),width:Math.min(2400,Math.max(1400,zoom*11))});if(stamp!==seq)return
  html('paper',`<img id="pageimg" alt="Página ${pn}" draggable="false" src="${url}"><div id="overlay"></div>`);
  await $('pageimg').decode();if(stamp!==seq)return
  drawEvents()
 }else html('paper','<div class="prose" id="readtext"></div>');
 currentPageKey=id+'-'+pn;panel();resizePage();$('paperbg').scrollTo(0,0)
}
function resizePage(){
 if(!$('paper'))return;
 $('paperbg').className=screen==='reader'?['','sepia','night'][tone]:'';
 $('paper').style.width=(view==='text'?100:zoom)+'%';$('paper').style.fontSize=(zoom/100*18)+'px';$('zoom').textContent=zoom+'%';
 if($('drawing')){$('drawing').className=mode?(mode==='redact'?'ink':'yellow'):'';$('drawing').disabled=view==='text'}
 if($('overlay'))$('overlay').className=mode?'drawing':''
}
function drawEvents(){
 let start=null,preview=null,root=$('overlay'),bounds;
 const coords=e=>[Math.max(0,Math.min(1,(e.clientX-bounds.left)/bounds.width)),Math.max(0,Math.min(1,(e.clientY-bounds.top)/bounds.height))];
 const rect=e=>{let [a,b]=coords(e),[x,y]=start;return [Math.min(a,x),Math.min(b,y),Math.abs(a-x),Math.abs(b-y)]};
 root.onpointerdown=e=>{
   if(!mode||e.button!==0||!currentPageKey||start)return;
   bounds=root.getBoundingClientRect();start=coords(e);root.setPointerCapture(e.pointerId);
   preview=document.createElement('div');preview.className='box '+mode;root.appendChild(preview);e.preventDefault()
 };
 root.onpointermove=e=>{if(start)preview.style.cssText=styleBox(rect(e))};
 root.onpointercancel=()=>{start=null;preview?.remove()};
 root.onpointerup=e=>{
   if(!start)return;
   const box=rect(e);start=null;preview.remove();
   if(box[2]*bounds.width<4||box[3]*bounds.height<4)return toast('Arrastra para dibujar un rectángulo más grande.');
   if(mode==='highlight')noteDialog({kind:mode,box,page:pn,note:''});
   else addMark(mode,box,'').catch(fail)
 }
}
function panel(){
 const redact=screen==='redact',d=doc(),img=visual(d);
 const keep=marks.filter(m=>(m.kind==='redact')===redact);
 const masks=marks.filter(m=>m.kind==='redact');d.marks=marks.length;
 paintMarks(redact);
 let note=val('note');
 html('inspector',redact?`<h3>Ocultar datos</h3><p>Arrastra sobre cada dato y deja margen alrededor. Revisa todas las páginas.</p>${btn('flat','Exportar PDF censurado','primary wide',masks.length?'':'disabled','down')}<div class="warn">Solo la copia exportada queda censurada. El original, las notas y el texto de la biblioteca siguen intactos. El nuevo PDF será de imágenes.</div>`:
 `${img&&!content.trim()?`<div class="scan-tip"><b>Página escaneada</b><small>Extrae el texto para buscarlo o subrayarlo.</small>${btn('ocr','Reconocer página · OCR','primary wide')}</div>`:''}<h3>Mis anotaciones</h3><small class="phraseHelp">${view==='text'?'Selecciona una frase y pulsa Subrayar y anotar.':'Usa Marcar zona para dibujar o Seleccionar texto para subrayar una frase.'}</small>${area('note','Página '+pn,note,3)}${row(btn('note','Guardar nota','primary'),btn('notes','Notas TXT'))}
 <details><summary>Buscar en este documento</summary>${row('<input id="inside" type="search" placeholder="Buscar…">',btn('insearch','','','aria-label="Buscar"','search'))}<div id="insidehits"></div></details>
 ${img?`<details ${!content?'open':''}><summary>Reconocer texto · OCR</summary>${choice('lang',[['spa','Español'],['eng','Inglés'],['spa+eng','Español e inglés']])}${row(btn('ocr','Esta página'),btn('ocrall','Sin texto'))}<small>«Sin texto» analiza todas las páginas vacías.</small></details>`:''}
 ${!masks.length&&keep.some(m=>m.kind==='underline')?btn('study','Word con comentarios','soft wide','','down'):''}
 ${masks.length?'<div class="warn">Hay zonas de Redact. El texto de lectura conserva los datos originales.</div>':row(doc().ext==='pdf'?btn('toAnnex','Enviar a Anexos','soft','','anexos'):'',btn('txt','Texto TXT'),btn('wordReader','Word editable','soft','','down'),img?btn('flat','PDF subrayado','',keep.some(m=>m.kind==='highlight')?'':'disabled'):'')}`);
 if($('note'))$('note').oninput=()=>dirty=Boolean(val('note').trim());
 $('inspector').insertAdjacentHTML('beforeend',`<h4>${redact?'Zonas marcadas':'Todas las marcas'} · ${keep.length}</h4>${keep.map(m=>`<div class="markitem" id="note-${m.id}">${btn('locate',`<b>Pág. ${m.page} · ${tag[m.kind]}</b>${m.kind==='underline'?`<q>${E(m.box[2].slice(0,110))}</q>`:''}<small>${E(m.note)}</small>`,'hit',`data-mid="${m.id}"`)}<div>${['note','underline','highlight'].includes(m.kind)?btn('editLink','','ghost',`data-mid="${m.id}" aria-label="Editar explicación" title="Editar explicación"`,'draft'):''}${btn('unmark','×','ghost',`data-mid="${m.id}" aria-label="Eliminar marca y explicación"`)}</div></div>`).join('')||'<p>Sin marcas todavía.</p>'}`)

}
async function addMark(kind,box=null,note=''){
 const key=currentPageKey;if(!key||!kind)return;
 if(kind==='bookmark'&&marks.some(m=>m.kind===kind&&m.page===pn))return toast('Ya marcaste esta página.');
 let result=await api('mark',{...data(),kind,box,note});
 if(key!==currentPageKey||!$('inspector'))return;
 if(kind==='note'){$('note').value='';dirty=false}
 marks=result;panel()
}
async function exportPDF(){
 const cens=screen==='redact';
 if(cens&&!confirm('Se creará una copia sin texto seleccionable ni firmas digitales. Verifica los márgenes y todas las páginas antes de compartir. ¿Exportar?'))return;
 await work('Exportando PDF',()=>download('flat',{id,kind:cens?'redact':'highlight'}));toast(cens?'Copia generada. Ábrela y comprueba visualmente cada zona.':'Copia subrayada generada.')
}
async function recognize(all){
 if(!ready())return;dirty=false;
 if(!all&&content&&!confirm('El OCR reemplazará el texto de lectura de esta página si reconoce palabras. ¿Continuar?'))return;
 const r=await work('Reconociendo texto',()=>api('ocr',{id,page:all?1:pn,to:all?doc().count:pn,force:!all,lang:val('lang')}));
 if(r.count){view='text';mode='';await reader()}toast('Se reconoció texto en '+r.count+' página(s). Revisa el resultado.')
}
function compare(){
 stage.innerHTML=head('Compare','Compara por página el texto extraído de dos versiones.',importB())+
 `<article><div class="duo"><label>Original${opts('left',S.docs,id||S.docs[0]?.id)}</label><label>Revisión${opts('right',S.docs,S.docs.find(d=>d.id!==(id||S.docs[0]?.id))?.id)}</label></div>${row(btn('diff','Comparar textos','primary','','compare'),btn('preview','Ver lado a lado'),field('pairpage','Página',1,'number','min="1"'))}<p>Para imágenes y escaneos, usa OCR en Reader antes de comparar el texto. Un cambio de paginación puede generar muchas diferencias.</p></article><div id="changes"></div>`
}
async function diff(preview){
 const left=val('left'),right=val('right'),n=Number(val('pairpage'));
 if(!left||!right||left===right)return toast('Selecciona dos documentos distintos.',true);
 if(preview){
   clearBlob();html('changes','<div id="pair" class="duo"></div>');
   for(const k of [left,right]){
     let s='Esta página no existe.';
     if(n>=1&&n<=doc(k).count){
       if(visual(doc(k)))s=`<img class="preview" src="${await api('image',{id:k,page:n,width:1150})}" alt="Página de comparación">`;
       else s=`<div class="prose">${E((await api('page',{id:k,page:n})).text)}</div>`
     }
     $('pair').insertAdjacentHTML('beforeend','<article>'+s+'</article>')
   }return
 }
 const results=await work('Comparando documentos',()=>api('diff',{id:left,other:right}));
 html('changes',results.length?`<p>En verde, texto nuevo. En rojo, texto eliminado. Se muestran hasta 200 bloques de cambios.</p>${results.map(r=>`<article><h3>Página ${r.page}</h3>${r.blank?'<p>Hay una página vacía, ausente o sin OCR. Revisa la vista visual.</p>':r.lines.map(t=>`<div class="line ${t[0]==='+'?'added':t[0]==='-'?'removed':''}">${E(t)}</div>`).join('')+(r.cut?'<small>Vista abreviada</small>':'')}</article>`).join('')}`:empty('El texto coincide','Revisa la vista lado a lado para verificar las imágenes.','','compare'))
}


const cardTypes={
 lex:['Lex · Fichas jurídicas','Organiza tus referencias y vincúlalas con una página de la biblioteca.','Síntesis, hechos y criterio relevante'],
 clips:['Portapapeles','Guarda fragmentos reutilizables. Solo se conserva lo que pegues y guardes aquí.','Fragmento'],
 draft:['Draft · Plantillas','Usa campos como {{nombre}} y descarga un documento de Word.','Contenido de la plantilla'],
 audio:['Audio · Transcripción','Transcribe en español sin conexión. Verifica nombres, fechas y cifras antes de compartir.','Transcripción editable']
};
function editor(key='',preset={}){
 const [title,sub,label]=cardTypes[screen],rec=S.cards.find(c=>c.id===key)?.data||preset;activeCard=key;dirty=false;
 const draft=screen==='draft',lex=screen==='lex',audio=screen==='audio';
 stage.innerHTML=head(title,sub,btn('new','Nuevo','','','plus'))+`<div class="editing"><article id="form">
 ${audio?capturePanel():''}
 ${draft?row(btn('template','Ejemplo de oficio'),opts('usefile',S.docs,'','Usar texto de la biblioteca')):''}
 ${field('title','Título',rec.title,'text','maxlength="200"')}
 ${lex?`<div class="duo">${field('court','Corporación o despacho',rec.court)}${field('date','Fecha',rec.date,'date')}${field('case','Radicado o referencia',rec.case)}${field('tags','Temas',rec.tags)}</div>${field('source','Fuente',rec.source)}<div class="duo"><label>Documento${opts('related',S.docs,rec.related,'Sin vínculo')}</label>${field('refpage','Página',rec.refpage||1,'number','min="1"')}</div>${rec.related&&S.docs.some(d=>d.id===rec.related)?btn('open','Abrir página vinculada','plain',`data-id="${E(rec.related)}" data-page="${E(rec.refpage)}"`,'reader'):''}`:''}
 ${area('body',label,rec.text,draft||audio?12:7)}
 ${draft?'<div id="params" class="duo"></div><details><summary>Vista previa</summary><div id="draftpreview" class="prose"></div></details>':''}
 ${row(btn('save','Guardar'+(draft?' plantilla':''),'primary'),btn('copy','Copiar'),btn('exporttext','TXT'),screen!=='clips'?btn('docx','Word','','','down'):'',audio?btn('toActa','Pasar a Actas','soft','','actas'):'',audio?btn('toReader','Anotar en Reader','','','reader'):'',key?btn('delcard','Eliminar','danger'):'')}
 </article><article class="saved"><h3>Guardados · ${S.cards.filter(c=>c.kind===screen&&c.data.type!=='expediente').length}</h3><input id="filter" type="search" placeholder="Buscar en guardados…"><div id="entries"></div></article></div>`;
 $('form').oninput=()=>{dirty=true;if(draft)updatePreview()};
 $('filter').oninput=cardList;cardList();
 if(draft){
   $('body').oninput=fields;fields();
   $('usefile').onchange=async()=>{const k=val('usefile');if(!k||!ready())return;try{const t=await api('text',{id:k});if(!t.text.trim())return toast('No hay texto. Primero aplica OCR en Reader.');editor('',{title:doc(k).name,text:t.text});dirty=true;toast('Texto importado sin formato.')}catch(e){fail(e)}}
 }
}
function cardList(){
 let q=fold(val('filter'));const cs=S.cards.filter(c=>c.kind===screen&&c.data.type!=='expediente'&&fold(Object.values(c.data).join(' ')).includes(q));
 html('entries',cs.map(c=>btn('edit',`<b>${E(c.data.title)}</b><small>${asTime(c.updated)} · ${E(c.data.text.slice(0,78))}</small>`,'hit '+(activeCard===c.id?'selected':''),`data-key="${c.id}"`)).join('')||'<p>Sin registros.</p>')
}
function fields(){
 const old=parameters();
 const matches=[...new Set([...val('body').matchAll(/\{\{([^{}\n]{1,50})\}\}/g)].map(x=>x[1].trim()).filter(Boolean))].slice(0,80);
 html('params',matches.map((n,i)=>field('param'+i,E(n),old[n]||'','text',`data-key="${E(n)}"`)).join(''));updatePreview()
}
const parameters=()=>Object.fromEntries([...document.querySelectorAll('#params input')].map(i=>[i.dataset.key,i.value]));
function finalText(){
 const t=val('body');if(screen!=='draft')return t;
 const p=parameters();return t.replace(/\{\{([^{}\n]{1,50})\}\}/g,(m,k)=>Object.hasOwn(p,k.trim())&&p[k.trim()]||m)
}
function updatePreview(){$('draftpreview').textContent=finalText()}
function fullText(){
 const t=finalText();if(screen!=='lex')return t;
 return [val('title'),val('court'),val('date'),val('case'),val('tags'),val('source'),val('related')?doc(val('related'))?.name+' · página '+val('refpage'):'','',t].join('\n')
}
async function saveCard(){
 const data={title:val('title').trim(),text:val('body')};
 if(screen==='lex'){
   for(const k of ['court','date','case','tags','source','related','refpage'])data[k]=val(k);
   if(data.related&&(!Number.isInteger(+data.refpage)||+data.refpage<1||+data.refpage>doc(data.related).count))return toast('Página fuera del documento.',true)
 }
 const r=await api('card',{id:activeCard,kind:screen,data});await sync();if(screen==='lex'){editor(r.id);toast('Ficha guardada en este equipo.');return}activeCard=r.id;dirty=false;cardList();
 if(!document.querySelector('[data-act=delcard]'))document.querySelector('[data-act=save]').parentElement.insertAdjacentHTML('beforeend',btn('delcard','Eliminar','danger'));toast(screen==='draft'?'Plantilla guardada sin los valores de los campos.':'Guardado en este equipo.')
}
async function sound(file){
 if(!file||!ready())return;
 if(file.size>128*1024**2)return toast('Divide primero el archivo en partes de hasta 128 MB.',true);
 let chunks=await work('Transcribiendo archivo',()=>api('audio',{},file));
 if(playing)URL.revokeObjectURL(playing);playing=URL.createObjectURL(file);
 const text=chunks.map(c=>'['+new Date(c.start*1000).toISOString().slice(11,19)+'] '+c.text).join('\n\n');
 editor('',{title:file.name,text});dirty=true;toast('Revisa y guarda la transcripción. El audio no se guarda en la biblioteca.')
}
function batchView(){
 const rename=screen==='rename';
 stage.innerHTML=head(rename?'Renombrar en lote':'Detectar duplicados',rename?'Descarga copias con nombres nuevos. Se conserva la extensión.':'Identifica archivos idénticos por su contenido con SHA-256.',row(btn('batch','Añadir archivos','primary','','plus'),btn('clear','Vaciar lista')))+
 `<article>${rename?`<div class="duo">${field('prefix','Prefijo','Expediente-')+field('start','Numerar desde','1','number','min="0"')+field('match','Buscar en el nombre')+field('replacement','Sustituir por')}</div><label class="check"><input id="numbered" type="checkbox" checked>Incluir número consecutivo</label>`:'<p>La primera copia de cada grupo se conservará en el ZIP. Los originales quedan intactos.</p>'}<div class="between"><b id="batchcount"></b>${btn('batchzip',rename?'Descargar ZIP':'ZIP sin duplicados','primary',S.batch.length?'':'disabled','down')}</div><div id="batchrows"></div></article><p>Esta lista es temporal y se comparte entre Renombrar y Duplicados. Solo se procesan copias.</p>`;
 stage.oninput=()=>{if(['rename','clean'].includes(screen))batchPlan()};batchPlan()
}
function batchPlan(){
 const rename=screen==='rename',ids=[],names=[],seen=new Map(),used=new Set();let bytes=0;
 const lines=S.batch.map((f,i)=>{
   const pos=f.name.lastIndexOf('.'),stem=pos>0?f.name.slice(0,pos):f.name,ext=pos>0?f.name.slice(pos):'';
   let name=f.name;
   if(rename)name=val('prefix')+($('numbered').checked?String((Number(val('start'))||0)+i).padStart(3,'0')+' - ':'')+(val('match')?stem.split(val('match')).join(val('replacement')):stem)+ext;
   else if(used.has(name.toLowerCase())){let j=2;while(used.has((stem+' ('+j+')'+ext).toLowerCase()))j++;name=stem+' ('+j+')'+ext}
   const duplicate=!rename&&seen.has(f.hash);
   if(!duplicate){seen.set(f.hash,f.name);used.add(name.toLowerCase());ids.push(f.key);names.push(name)}else bytes+=f.bytes;
   return `<div class="pairline"><span>${E(f.name)} · ${size(f.bytes)}</span><b class="${duplicate?'danger':''}">${duplicate?'Igual a '+E(seen.get(f.hash)):E(name)}</b></div>`
 });
 html('batchrows',lines.join('')||empty('Añade archivos a la lista','Puedes arrastrarlos a esta sección.','','folder'));
 $('batchcount').textContent=rename?ids.length+' archivos':(S.batch.length-ids.length)+' duplicados · '+size(bytes)+' de copias repetidas';return {ids,names}
}
function backup(){
 stage.innerHTML=head('Respaldo','Crea una copia portátil de lo guardado en Nexus Office.')+
 `<div class="duo"><article><span class="symbol">${I('backup',24)}</span><h2>Crear copia</h2><p>${S.docs.length} documentos · ${S.cards.length} registros · ${size(S.docs.reduce((a,d)=>a+d.bytes,0))} en archivos</p>
 <p>Incluye las copias originales, OCR, notas, marcas, fichas, plantillas, fragmentos y transcripciones guardadas.</p>
 ${btn('backup','Descargar copia completa','primary','','down')}<hr>${field('since','Solo cambios desde','','datetime-local')}${btn('incremental','Descargar cambios')}
 <p>Conserva la copia completa y los cambios posteriores. Los cambios incluyen documentos completos modificados y no replican eliminaciones.</p></article>
 <article><span class="symbol draft">${I('folder',24)}</span><h2>Restaurar copia</h2><p>Usa solo archivos ZIP de Nexus Office de confianza. Primero restaura la copia completa y después los cambios, en orden.</p>
 <p>Se conserva la versión más reciente de cada registro según su fecha. No se combinan anotaciones de dos versiones.</p>${btn('restore','Elegir copia ZIP')}<div class="warn">El ZIP contiene datos originales sin censura y no está cifrado. Guárdalo en un lugar protegido. Las descargas se respaldan por separado.</div></article></div><div class="duo"><article><h2>Copia cifrada con Vault</h2><p>Hasta 32 MiB. Conserva la frase por separado. La biblioteca en este navegador seguirá sin cifrar.</p>${pinFields()+btn('protect','Descargar copia NXV','primary','','vault')}</article><article><h2>Restaurar con tu frase</h2>${field('unlockZip','Frase del respaldo','','password','autocomplete="off"')}<label>Selecciona una copia cifrada de Office<input type="file" id="loadVault" accept=".nxv"></label><p>El ZIP se abre en memoria. Para recuperar un archivo individual, usa Vault.</p></article></div><article><h3>Almacenamiento local</h3><code>${E(S.folder)}</code><p>Tu información queda en este perfil del navegador. Guarda copias antes de cambiar de navegador o borrar sus datos. Evita el modo privado. Límite por respaldo de 310 MB en originales.</p></article>`;$('loadVault').onchange=()=>{let f=$('loadVault').files[0];$('loadVault').value='';if(f)restoreVault(f).catch(fail)}
}
function help(){
 stage.innerHTML=head('Ayuda y privacidad','Nexus Office · 1.5 local para el navegador',row('<button data-help="tour">Repetir tutorial</button>',btn('example','Probar con ejemplo','primary')))+
 `<div class="duo"><article><h2>Leer y proteger</h2><p>Abre un PDF. Usa las flechas del teclado para cambiar de página. En Reader, pulsa Seleccionar texto, elige una frase y usa Subrayar y anotar. Para dibujar sobre una página usa Marcar zona. Puedes guardar notas por página y descargar un TXT.</p><p>En Redact, cubre el dato completo dejando margen. Pulsa Exportar PDF censurado. Abre la descarga y revisa todas las páginas antes de compartirla. Las firmas, enlaces y el texto seleccionable se pierden en la copia.</p><p>DOCX, TXT y Markdown se muestran como texto repartido en secciones. Para ocultar datos, exporta primero el Word a PDF. En Reader usa Ctrl + F para buscar, Papel para cambiar el tono y Enfoque para ocultar los paneles. Pulsa Esc para volver.</p></article>
 <article><h2>Datos en este equipo</h2><p>La biblioteca y el índice local no se cifran automáticamente. Almacenamiento local</p><code>${E(S.folder)}</code><p>Los originales seleccionados permanecen donde están. Quitar un documento elimina la copia, el texto y sus marcas en Office. Guarda las descargas en una carpeta que no se sincronice si deben permanecer solo en este equipo.</p>${go('backup','Hacer una copia','soft')}</article>
 <article><h2>Cuaderno de lectura</h2><p>Busca una frase por tema o documento, vuelve a su página o exporta la selección a Word. Los documentos con marcas de Redact se excluyen del cuaderno. Los originales siguen en tu biblioteca.</p>${go('notebook','Abrir cuaderno','soft')}</article><article><h2>Edición local de navegador</h2><p>Las herramientas de navegador tienen funciones propias. El escáner WIA y el monitor de procesos de Windows requieren las aplicaciones de escritorio. La app no accede a los datos de otras versiones. Puedes importar una copia ZIP compatible desde Respaldo.</p><p>Admite documentos de hasta 310 MB, con límites adicionales para el texto y las imágenes. En archivos extensos, trabaja por partes. Comprueba siempre las cifras, la transcripción y las zonas censuradas.</p></article></div>`
}
async function action(b){
 let a=b.dataset.act,k=b.dataset.id,pg=Number(b.dataset.page);
 if(capturing&&a!=='endPc'){toast('Primero pulsa Detener y revisar en Audio.');return}
 if(b.dataset.go)return navigate(b.dataset.go);
 switch(a){
 case 'collapse':document.body.classList.toggle('collapsed');break;
 
 case 'doVault':return work('Procesando archivo',doVault);
 case 'protect':return work('Cifrando respaldo',protectBackup);
 case 'insertVar':$('autoBody').setRangeText('{{'+autoData.headers[pg]+'}}',$('autoBody').selectionStart,$('autoBody').selectionEnd,'end');$('autoBody').dispatchEvent(new Event('input'));break;
 case 'mergeZip':return work('Creando cartas',mergeZip);
 case 'releaseTemp':await api('clear');await clearCached();await sync();localStatus();toast('Se liberaron los archivos temporales.');break;
 case 'toActa':return toActa();
 case 'toAnnex':return toAnnex();
 case 'toStudy':return toStudy();
 case 'goNote':await openDoc(k,pg);await locate(b.dataset.mid);break;
 case 'moreNotes':noteLimit+=40;filterNotes();break;
 case 'notesWord':await exportNotes();break;
 case 'quick':if(!ready())break;await navigate('search',true);$('query').focus();$('query').select();break;
 case 'import':$('files').click();break;
 case 'hideError':$('readerMsg').close();break;
 case 'retryPDF':$('readerMsg').close();$('pdfInput').click();break;
 case 'pdf':$('pdfInput').click();break;
 case 'linkText':selectPassage();break;
 case 'saveLink':await saveLink();break;
 case 'cancelLink':$('annotate').close();break;
 case 'locate':await locate(b.dataset.mid);break;
 case 'editLink':{const mark=marks.find(x=>x.id===b.dataset.mid);if(mark)noteDialog(mark);break}
 case 'study':if(confirm('Se exporta una copia de estudio con texto y comentarios de Word, sin las imágenes ni el diseño original. ¿Continuar?'))await work('Preparando Word',()=>download('study',{id}));break;
 case 'beginPc':await beginPc();break;
 case 'endPc':await endPc();break;
 case 'toReader':await sendToReader();break;
 case 'folder':case 'batch':case 'sound':case 'restore':$(a).click();break;
 case 'find':await find();break;
 case 'example':if(ready()){const r=await api('example');await sync();dirty=false;await openDoc(r.id,1)}break;
 case 'open':await openDoc(k,pg);break;
 case 'delete':if(confirm('¿Quitar esta copia junto con sus notas y marcas? El archivo original no se elimina.')){await api('delete',{id:k});await sync();library()}break;
 case 'next':case 'prev':case 'turn':await turn(a==='next'?pn+1:a==='prev'?pn-1:pg);break;
 case 'less':case 'more':case 'fit':zoom=a==='fit'?100:Math.max(50,Math.min(300,zoom+(a==='more'?15:-15)));resizePage();break;
 case 'draw':mode=mode?'':screen==='redact'?'redact':'highlight';resizePage();if(mode)toast('Arrastra sobre la página para marcar una zona.');break;
 case 'tone':tone=(tone+1)%3;b.textContent=['Papel','Sepia','Noche'][tone];resizePage();break;
 case 'solo':document.body.classList.toggle('solo');b.textContent=document.body.classList.contains('solo')?'Salir de enfoque':'Enfoque';break;
 case 'side':$('grid').classList.toggle('noside');break;
 case 'view':if(!ready())break;if(view==='image'&&!content.trim()){await recognize(false);break}dirty=false;view=view==='text'?'image':'text';await reader();break;
 case 'bookmark':await addMark('bookmark');break;
 case 'note':if(val('note').trim())await addMark('note',null,val('note').trim());else toast('Escribe la nota para guardarla.');break;
 case 'unmark':if(confirm('¿Eliminar esta marca?')){marks=await api('unmark',{id,mid:b.dataset.mid});panel()}break;
 case 'insearch':{let hits=await api('search',{id,q:val('inside')});html('insidehits',hits.map(h=>btn('turn','Pág. '+h.page+' · '+E(h.snippet.slice(0,100)),'hit',`data-page="${h.page}"`)).join('')||'<p>Sin coincidencias.</p>');break}
 case 'notes':save(marks.filter(m=>m.kind!=='redact').map(m=>`Pág. ${m.page} · ${tag[m.kind]}  ${m.kind==='underline'?'«'+m.box[2]+'»\n':''}${m.note}`).join('\n\n'),'Nexus-notas.txt');break;
 case 'wordReader':{
  if(marks.some(m=>m.kind==='redact'))throw Error('Por privacidad, esta lectura tiene zonas de Redact.');
  if(!ready())break;
  await work('Convirtiendo a Word',async()=>{
   let r=await api('text',{id});
   if(visual(doc())&&confirm('¿Reconocer también las páginas sin texto con OCR en español? Para elegir idiomas y páginas usa PDF Studio.')){
    await api('ocr',{id,page:1,to:doc().count,force:false,lang:'spa'});
    if(cancelled)return;r=await api('text',{id})
   }
   if(!r.text.trim())throw Error('No se detectó texto. Revisa el idioma y la calidad en PDF Studio.');
   await download('word',{text:r.text})
  });break}
 case 'txt':save((await api('text',{id})).text,'Nexus-texto.txt');break;
 case 'flat':await exportPDF();break;
 case 'ocr':case 'ocrall':await recognize(a==='ocrall');break;
 case 'diff':case 'preview':await diff(a==='preview');break;
 case 'save':await saveCard();break;
 case 'docx':if(!/\{\{.*?\}\}/.test(fullText())||confirm('Quedan campos sin completar. ¿Exportar de todas formas?'))await download('word',{text:fullText()});break;
 case 'exporttext':save(fullText(),'Nexus-'+screen+'.txt');break;
 case 'copy':await navigator.clipboard.writeText(fullText());toast('Texto copiado.');break;
 case 'new':case 'edit':if(ready()){if(playing){URL.revokeObjectURL(playing);playing=''}editor(b.dataset.key)}break;
 case 'template':if(ready()){editor('',{title:'Modelo de solicitud',text:'{{ciudad}}, {{fecha}}\n\nSeñores\n{{destinatario}}\n\nAsunto: {{asunto}}\n\nCordial saludo,\n\nPor medio de la presente solicito {{solicitud}}.\n\nAgradezco su atención.\n\n{{nombre}}\n{{contacto}}'});dirty=true}break;
 case 'delcard':if(confirm('¿Eliminar el registro guardado?')){await api('delcard',{id:activeCard});await sync();editor()}break;
 case 'batchzip':{let r=batchPlan();if(r.names.some(n=>n.length>190||/[<>:"\/\\|?*]/.test(n)))return toast('Elige nombres más cortos y sin caracteres reservados.',true);await work('Empaquetando archivos',()=>download('batchzip',r));break}
 case 'clear':await api('clear');await sync();batchView();break;
 case 'backup':case 'incremental':{let since=a==='backup'?0:Date.parse(val('since'));if(!Number.isFinite(since))return toast('Elige fecha y hora.');await work('Preparando respaldo',()=>download('backup',{since}));break}
 case 'closemodule':if(confirm('¿Cerrar esta sección? Guarda primero los cambios y descargas pendientes.')){await api('stop',{key:screen});$('frame-'+screen)?.remove();await navigate('home')}break;
 case 'cancel':cancelled=true;await api('cancel');$('task').textContent='Cancelando al finalizar el paso actual…';break;
 case 'exit':if(deskBusy()){toast('Espera a que termine la operación.');return}if(ready()&&confirm(deskChanges()?'Actas o Repaso tienen cambios sin descargar. ¿Salir y descartarlos?':'¿Cerrar Nexus Office y sus herramientas? Se descartarán las tareas temporales.')){await api('close');await shutdownDesks();live=false;dirty=false;document.body.innerHTML='<main><div class="empty"><h2>Nexus Office se cerró.</h2><p>Ya puedes cerrar esta pestaña.</p></div></main>'}break
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&(!busy||b.dataset.act==='cancel'))action(b).catch(fail)});
for(const k of ['pdfInput','files','folder','batch','sound','restore'])$(k).onchange=async()=>{
 let list=[...$(k).files];$(k).value='';if(!list.length)return;
 try{
   if(k==='restore'){
     if(!confirm('Usa una copia de confianza. Los registros más recientes de la copia reemplazarán los anteriores. ¿Continuar?'))return;
     let r=await work('Restaurando',()=>api('restore',{},list[0]));await sync();backup();toast('Restaurados '+r.added+' · Omitidos '+r.skipped)
   }else if(k==='sound')await sound(list[0]);else await files(list,k==='batch',k==='folder')
 }catch(e){fail(e)}
};
window.addEventListener('keydown',e=>{
 if(!live||busy||capturing||document.querySelector('dialog[open]'))return;
 if(e.key==='Escape'&&document.body.classList.contains('solo'))document.querySelector('[data-act=solo]').click();
 if(e.ctrlKey&&e.key.toLowerCase()==='f'&&$('inside')){e.preventDefault();document.body.classList.remove('solo');document.querySelector('[data-act=solo]').textContent='Enfoque';$('grid').classList.remove('noside');$('inside').closest('details').open=true;$('inside').focus();return}
 if(e.ctrlKey&&e.key.toLowerCase()==='k'){e.preventDefault();$('quick').click();return}
 if(e.key==='Enter'&&e.target.id==='query')find().catch(fail);
 if(e.key==='Enter'&&e.target.id==='inside')document.querySelector('[data-act="insearch"]').click();
 if(e.key==='Enter'&&e.target.id==='pageno')e.target.blur();
 if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
 if($('pageno')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(pn+(e.key==='ArrowRight'?1:-1)).catch(fail)}
});
window.addEventListener('beforeunload',e=>{if(dirty||busy||capturing){e.preventDefault();e.returnValue=''}});
window.addEventListener('dragover',e=>e.preventDefault());window.addEventListener('drop',e=>{e.preventDefault();if(!busy&&!capturing&&live&&e.dataTransfer.files.length){if(screen==='audio')sound(e.dataTransfer.files[0]).catch(fail);else files(e.dataTransfer.files,['rename','clean'].includes(screen)).catch(fail)}});
setInterval(()=>{if(live)api('ping').catch(()=>toast('Motor desconectado. Abre de nuevo Nexus Office.',true))},25000);

function makeGuide(ctx){
 const D=document, box=D.createElement('dialog'),svg=(path,w=19)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
 const right=svg('M5 12h14m-6-6 6 6-6 6'),left=svg('M19 12H5m6 6-6-6 6-6'),x=svg('M6 6l12 12M18 6 6 18'),book=svg('M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14'),tick=svg('m5 12 4 4L20 5'),lock=svg('M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4m-4 4v2'),glass=svg('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6');
 const sec=ctx.sec,list=ctx.topics,name=sec?'Nexus Secretaría':'Nexus Office',ver=sec?'2.2 local':'1.5 local',fold=t=>t.toLocaleLowerCase('es-CO').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const q=s=>box.querySelector(s),safe=t=>String(t).replace(/[<>&'"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&#39;','"':'&quot;'}[c]));
 const btn=(key,label,cl='',extra='')=>`<button type="button" data-step="${key}" class="${cl}" ${extra}>${label}</button>`;
 const art=(letter,kind='sheet')=>`<div class="ng-scene" aria-hidden="true"><div class="ng-back"></div><div class="ng-paper"><div class="ng-doc-title"><b>${letter}</b><i></i></div><div class="ng-lines ${kind}"><i></i><i></i><i></i><i></i></div></div><div class="ng-pop">${kind==='audio'?svg('M2 10v4m4-9v14m4-11v8m4-14v20m4-15v10m4-7v4',38):kind==='privacy'?lock:kind==='quote'?book:tick}</div></div>`;
 const intro=sec?[
  ['Tu nueva oficina','Empieza con datos de práctica','Ensaya con una lista ficticia antes de usar datos de tu empresa. La franja amarilla distingue la demostración de la oficina real.','En la demostración puedes probar sin crear una clave. Al salir, se borra el ejemplo.','XLSX','sheet'],
  ['Excel y CSV','Depura una lista en un clic','Hay tres contactos y un registro repetido. Pulsa el botón de la práctica para ver qué filas pasarían a Word.','En la mesa de Excel, revisa la clave elegida para detectar duplicados.','XLSX','sheet'],
  ['Cartas en lote','Escribe una vez, personaliza cada carta','Usa Pasar a Word y escribe {{Nombre}} en el saludo. La aplicación lo reemplaza con el dato de cada fila. Revisa un documento con Probar un Word.','Generar lote ZIP crea las cartas y, si lo eliges, los borradores de correo. Tú decides cuándo enviarlos.','DOCX','quote'],
  ['Seguridad','Guarda tu trabajo antes de salir','En la oficina real, crea una copia cifrada desde Mi oficina. Guarda la frase de la copia por separado. Las descargas de Word, Excel y PDF quedan fuera del cifrado.','El bloqueo automático se activa a los 10 minutos sin actividad. Descarga primero tus archivos temporales.','NXS','privacy']
 ]:[
  ['Tu espacio personal','Lee, anota y vuelve al punto exacto','Abre un PDF, un Word o una imagen en Reader. Si la página es un escaneo, pulsa Reconocer página para extraer el texto.','Tu información queda en este perfil del navegador. Guarda copias antes de cambiar de navegador o borrar sus datos. Evita el modo privado.','PDF','quote'],
  ['Reader','Conecta una frase con tu nota','Prueba con la frase resaltada. Elige una explicación y pulsa Guardar marca para ver cómo quedarán vinculadas.','En un PDF, usa Seleccionar texto. En Word, selecciona la frase directamente y pulsa Subrayar y anotar.','DOCX','quote'],
  ['Audio','Elige el origen del sonido','Usa Transcribir archivo para audio o video. En Iniciar captura, elige una pestaña o pantalla y activa Compartir audio. Finaliza con Detener y revisar.','Pide autorización antes de grabar. Revisa el texto y usa Anotar en Reader para estudiarlo.','AUDIO','audio'],
  ['Respaldo','Conserva tus anotaciones','Descarga una copia completa desde Respaldo. Guarda el ZIP en una carpeta protegida. La biblioteca y ese ZIP contienen documentos originales sin cifrar.','Para compartir un documento con datos ocultos, exporta otra copia desde Redact y revísala página por página.','ZIP','privacy']
 ];
 let slide=0,mode='tour',chosen=0,example=false,remember=false,done=false,pending=false,query='',note=0;
 box.id='nexusGuide';box.setAttribute('aria-labelledby','ngTitle');box.setAttribute('lang','es-CO');D.body.appendChild(box);
 const entry=D.querySelector('#ngOpen');entry.innerHTML=book+'<span>Guía</span>';entry.title='Guía de esta sección (F1)';entry.setAttribute('aria-label','Guía de esta sección');
 const brand=`<div class="ng-brand"><img src="${sec?'/logo.svg':'@@ICONO@@'}" alt="" width="28">${name}<small>${ver}</small></div>`;
 const closeB=btn('close',x,'ng-close','aria-label="Cerrar guía" title="Cerrar (Esc)"');
 const render=markup=>{
  box.innerHTML=markup;if(!box.open)box.showModal();box.scrollTop=0;
  const t=q('#ngTitle');t.tabIndex=-1;t.focus({preventScroll:true})
 };
 function practice(){
  if(sec)return `<div class="ng-demo"><div><b>Lista de ejemplo</b><span>${example?'3 de 4 filas':'4 filas'}</span></div><div class="ng-data">${['Lina Torres','Juan López','María Ríos','Lina Torres'].map((n,i)=>`<div class="${i===3&&example?'ng-out':''}"><span>0${i+1}</span><b>${n}</b><small>${i===3&&example?'Apartada':i===3?'Repetida':'✓'}</small></div>`).join('')}</div>${example?'<div class="ng-success" role="status">'+tick+' 3 contactos únicos para Word</div>':btn('try','Separar repetidos','ng-action')}</div>`;
  return `<div class="ng-demo"><div><b>Contrato de ejemplo</b><span>Pág. 1</span></div><p>El informe debe entregarse <mark>antes del viernes</mark>.</p>${example?'<div class="ng-success" role="status">'+tick+' Nota vinculada · '+(note?'Consultar con el equipo':'Confirmar plazo')+'</div>':'<label>¿Por qué es importante?<select id="ngNote"><option>Confirmar plazo</option><option>Consultar con el equipo</option></select></label>'+btn('try','Guardar marca','ng-action')}</div>`
 }
 function showSlide(n){
  mode='tour';slide=n;
  const [k,title,body,hint,letter,kind]=intro[n],last=n===intro.length-1;
  render(`<div class="ng-head">${brand}<div class="ng-head-actions">${btn('directory',book+' Consultar guías','ng-sub')}${closeB}</div></div>
  <div class="ng-grid"><div class="ng-board">${n===1?practice():art(letter,kind)}<span class="ng-caption">${n===1?'Práctica sin guardar':n===0?'Guía de inicio  ·  1 min':k}</span></div>
  <div class="ng-story"><div class="ng-label">${String(n+1).padStart(2,'0')} &nbsp; / &nbsp; ${k}</div><h2 id="ngTitle">${title}</h2><p>${body}</p><div class="ng-tip">${last?lock:book}<span>${hint}</span></div></div></div>
  <div class="ng-footer">${n?btn('prev',left+' Atrás','ng-sub'):btn('close','Omitir tutorial','ng-sub')}<div class="ng-progress" aria-label="Paso ${n+1} de 4">${intro.map((r,i)=>btn('jump-'+i,'<i></i>',i===n?'here':'','aria-label="Paso '+(i+1)+' · '+r[0]+'" '+(i===n?'aria-current="step"':''))).join('')}</div>
  <div class="ng-controls">${last?btn('close',sec&&!ctx.active()?'Ir al acceso':'Terminar','ng-sub')+btn('example',sec?'Probar Excel':'Abrir PDF de ejemplo','ng-action'):btn('next','Siguiente '+right,'ng-action')}</div></div>`)
 }
 function topic(i){
  chosen=i;const [key,label,title,steps,tip]=list[i];
  htmlPanel(`<div class="ng-label">${safe(label)}</div><h3>${safe(title)}</h3><ol>${steps.split('|').map(s=>'<li>'+safe(s)+'</li>').join('')}</ol>
   <div class="ng-tip">${book}<span>${safe(tip)}</span></div>
   <div class="ng-ctas">${btn('target',(!ctx.active()?'Ir al acceso':ctx.current()===key?'Volver a '+safe(label):'Abrir '+safe(ctx.label(key)))+' '+right,'ng-action')}${['home',sec?'xls':'reader'].includes(key)?btn('example',sec?'Probar Excel':'PDF de ejemplo','ng-sub'):''}</div>`)
 }
 function htmlPanel(markup){const p=q('#ngPanel');p.innerHTML=markup;p.scrollTop=0}
 function filter(){
  const words=fold(query).split(/\s+/).filter(Boolean);
  const hits=list.map((r,i)=>i).filter(i=>words.every(w=>fold(list[i].join(' ')).includes(w)));
  if(!hits.includes(chosen))chosen=hits[0]??-1;
  q('#ngMenu').innerHTML=hits.map(i=>btn('read-'+i,'<span>'+safe(list[i][1])+'</span>'+safe(list[i][2]),chosen===i?'selected':'',chosen===i?'aria-current="true"':'')).join('')||'<p>Sin coincidencias.</p>';
  if(chosen>=0){topic(chosen);const a=q('.selected');q('#ngMenu').scrollTop=a.offsetTop-8}
  else htmlPanel('<h3>Prueba otra palabra</h3><p>Busca por el nombre de una sección o una tarea.</p>'+btn('clear','Ver todas las guías'))
 }
 function directory(lesson=''){
  mode='directory';query='';chosen=Math.max(0,list.findIndex(r=>r[0]===ctx.current()));
  if(lesson==='capture')chosen=list.findIndex(r=>r[0]==='audio'&&r[2].includes('PC'));
  if(lesson==='reader'||lesson==='compare')chosen=list.findIndex(r=>r[0]===lesson);
  render(`<div class="ng-head"><h2 id="ngTitle">Guía de ${name}</h2><div class="ng-head-actions"><a class="ng-manual" href="@@MANUAL@@" download="Manual-${sec?'Secretaria-2.2':'Office-1.5'}.html">Descargar manual</a>${btn('restart','Repetir tutorial','ng-sub')}${closeB}</div></div><div class="ng-search">${glass}<input id="ngQuery" type="search" autocomplete="off" placeholder="Buscar entre ${list.length} guías. Ej. ${sec?'facturas, cartas, Excel':'subrayar, audio, copia'}" aria-label="Buscar una tarea"></div><div class="ng-library"><div id="ngMenu"></div><div id="ngPanel" aria-live="polite"></div></div>`);
  filter();q('#ngQuery').oninput=e=>{query=e.target.value;filter()}
 }
 function start(){example=false;note=0;showSlide(0)}
 function close(){
  box.close();box.replaceChildren();
  if(!remember&&!done){done=true;ctx.seen().catch(()=>ctx.message('No se guardó la preferencia del tutorial.'))}
 }
 async function handle(key){
  if(key==='close')return close();
  if(key==='directory')return directory();
  if(key==='restart')return start();
  if(key==='next'||key==='prev')return showSlide(Math.min(3,Math.max(0,slide+(key==='prev'?-1:1))));
  if(key.startsWith('jump-'))return showSlide(Number(key.slice(5)));
  if(key==='try'){example=true;note=q('#ngNote')?.selectedIndex||0;showSlide(1);q('[data-step=next]').focus();return}
  if(key==='clear')return directory();
  if(key.startsWith('read-')){
   const i=+key.slice(5);chosen=i;
   q('#ngMenu').querySelectorAll('button').forEach(b=>{const yes=b.dataset.step===key;b.classList.toggle('selected',yes);if(yes)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});topic(i);return
  }
  if(key==='target'||key==='example'){
    close();if(key==='example')return await ctx.sample();
    if(!ctx.active())return;
    const k=list[chosen][0];if(k!==ctx.current())await ctx.goto(k)
  }
 }
 const allowed=()=>!pending&&!box.open&&!D.querySelector('dialog[open]')&&ctx.allowed();
 box.addEventListener('cancel',e=>{e.preventDefault();close()});
 box.addEventListener('click',async e=>{
  e.stopPropagation();let b=e.target.closest('[data-step]');if(!b||pending)return;
  pending=true;try{await handle(b.dataset.step)}catch(err){ctx.message(err.message)}finally{pending=false}
 });
 D.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-help]');if(!trigger)return;
  e.preventDefault();e.stopPropagation();if(allowed()){if(trigger.dataset.help==='tour')start();else directory(trigger.dataset.help)}
 },true);
 D.addEventListener('keydown',e=>{
  if(e.key==='F1'){e.preventDefault();e.stopImmediatePropagation();if(allowed())directory();return}
  if(!box.open)return;
  e.stopImmediatePropagation();
  if(mode==='tour'&&e.target.tagName!=='SELECT'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();handle(e.key==='ArrowLeft'?'prev':'next')}
 },true);
 D.addEventListener('drop',e=>{if(box.open){e.preventDefault();e.stopImmediatePropagation()}},true);
 return {init(seen){remember=!!seen;if(!remember&&allowed())start();D.body.dataset.guide='ready'},lock(){if(box.open){box.close();box.replaceChildren()}}}
}


const walkTopics=[["home", "Inicio", "Organiza tu mesa de trabajo", "Abre un documento o pulsa Probar con ejemplo para importar un PDF de práctica.|Vuelve a Inicio para continuar una lectura o entra en la Biblioteca con Ctrl + K.|Usa Guía o F1 desde cualquier módulo. Guarda tus cambios antes de cerrar la pestaña.", "Tus documentos importados se copian a la biblioteca local. No se cifran de forma automática."], ["reader", "Reader", "Subraya una frase y explica por qué importa", "Pulsa Abrir PDF u Otros archivos para elegir un Word DOCX. También puedes practicar desde Guía.|En PDF pulsa Seleccionar texto. Si la página está escaneada, usa Reconocer página · OCR. En Word ya puedes seleccionar.|Arrastra sobre una frase y pulsa Subrayar y anotar. Escribe una nota, por ejemplo «Comprobar el plazo de entrega».|Guarda la marca. Haz clic en la nota para volver al pasaje o usa el lápiz para corregirla.|En Cuaderno busca la cita y pulsa Practicar en Repaso. En Reader, Word con comentarios conserva citas y explicaciones en una copia de texto.", "Word editable extrae el texto. Para trabajar con un PDF original en Anexos, pulsa Enviar a Anexos. Revisa el archivo antes de compartirlo."], ["reader", "Reader", "Lee un escaneo con OCR", "Abre el PDF o una imagen. En el panel derecho despliega Reconocer texto · OCR.|Elige Español y pulsa Esta página o Sin texto para analizar las páginas vacías.|Revisa el resultado, cambia a Seleccionar texto y busca un término con Ctrl + F.", "Los escaneos grandes requieren más tiempo. Si falta el panel, vuelve a mostrarlo con Panel."], ["notebook", "Cuaderno", "Reúne tus citas en Word", "Subraya un fragmento y añade una nota en Reader.|En Cuaderno, filtra por documento o palabra. Pulsa Ir a la página para volver a la fuente.|Exportar a Word reúne las citas visibles según los filtros y sus comentarios.|Pulsa Practicar en Repaso para estudiar los resultados filtrados que tengan cita y explicación.", "Las lecturas con zonas de Redact se excluyen de este cuaderno."], ["audio", "Audio", "Transcribe un audio o video", "Pulsa Transcribir archivo y elige un MP3, WAV, M4A, MP4 u otro formato admitido.|Espera el procesamiento local en español. Revisa nombres, fechas y cifras en el texto editable.|Pon un título, guarda o exporta a Word. Con Anotar en Reader puedes estudiar la transcripción.|Revisa la transcripción y pulsa Pasar a Actas. Si hay texto pendiente se guardará en Audio.", "Hasta una hora y 128 MB. El navegador debe poder decodificar el audio. Si falla un video, prueba con su pista en WAV."], ["audio", "Audio", "Transcribe lo que suena en el PC", "Con permiso de los participantes, pulsa Iniciar captura y elige una pestaña o pantalla con Compartir audio.|Espera a ver En vivo antes de reproducir el sonido.|Pulsa Detener y revisar y guarda el texto. Puedes enviarlo a Reader.", "Solo se transcribe el audio compartido. Las opciones dependen del sistema y del navegador."], ["redact", "Redact", "Oculta datos en un PDF", "Abre un PDF o una imagen. Para Word, exporta a PDF primero.|Cubre cada dato con el ratón dejando margen. Revisa todas las páginas.|Pulsa Exportar PDF censurado. Abre la copia y verifica cada zona antes de compartirla.", "La copia se convierte en imágenes y pierde firmas y enlaces. El original y las notas conservan el contenido."], ["search", "Biblioteca", "Encuentra una cita en tus archivos", "Pulsa Ctrl + K y escribe un nombre, término o frase.|Revisa los resultados por nombre y las coincidencias por página.|Pulsa el resultado para abrirlo. Usa Ctrl + F en Reader para buscar dentro del documento.", "Si el documento es una foto, extrae el texto con OCR antes de buscarlo."], ["compare", "Compare", "Compara dos versiones", "Importa las dos versiones y elige Original y Revisión.|Pulsa Comparar textos. Revisa lo añadido en verde y lo retirado en rojo.|Usa Ver lado a lado para revisar una página concreta.", "Si las páginas son imágenes, ejecuta antes el OCR en Reader."], ["lex", "Lex", "Crea una ficha jurídica", "Escribe título, corporación, fecha y referencia. Registra la fuente original.|Vincula el documento de la biblioteca y la página correspondiente.|Redacta tu síntesis, guarda y revisa la ficha en Guardados.", "Verifica siempre el criterio y la vigencia directamente en la fuente."], ["draft", "Draft", "Prepara una plantilla de Word", "Pulsa Ejemplo de oficio o escribe tu texto con campos como {{nombre}} y {{ciudad}}.|Completa los valores y revisa la vista previa.|Descarga Word para conservar la versión personalizada. Usa Guardar plantilla para reutilizar el modelo.", "Los valores de los campos no se guardan junto con la plantilla."], ["clips", "Portapapeles", "Reutiliza fragmentos", "Pulsa Nuevo, asigna título y pega el fragmento autorizado.|Guarda y busca el título en Guardados.|Selecciona el texto y usa Copiar para reutilizarlo.", "La aplicación conserva solo lo que pegas y guardas aquí. Evita almacenar claves."], ["rename", "Renombrar", "Numera anexos en lote", "Añade los archivos en el orden deseado.|Elige un prefijo y un número inicial. Revisa los nombres en la vista previa.|Pulsa Descargar ZIP y revisa el resultado antes de enviarlo.", "Los originales conservan sus nombres. La lista también se usa en Duplicados."], ["clean", "Duplicados", "Prepara un ZIP sin repetidos", "Añade los archivos que quieras revisar.|Comprueba las coincidencias por contenido, aunque los nombres sean distintos.|Usa ZIP sin duplicados. Se incluye la primera copia de cada grupo.", "Vaciar la lista deja intactos los archivos de origen."], ["backup", "Respaldo", "Conserva tus notas y documentos", "Pulsa Descargar copia completa. Guárdala en una ubicación protegida.|Para respaldos posteriores, selecciona Solo cambios desde y descarga los cambios.|Para recuperar usa Elegir copia ZIP. Carga primero la copia completa y después los cambios en orden.", "La copia ZIP contiene originales en claro. Guarda aparte los resultados de Actas, Anexos y el mazo de Repaso. Descarga también las copias de Legal y Deep Focus."], ["legal", "Legal y Files", "Registra un expediente y encuentra sus anexos", "Completa asunto y cliente. Añade el radicado, despacho y vencimiento manual y guarda el expediente.|En Actuaciones selecciona ese expediente, elige la fecha y describe el trámite realizado.|Elige una carpeta en tu equipo, asóciala al expediente y pulsa Indexar carpeta.|Busca una palabra o filtra por expediente. Revisa qué archivos coinciden y exporta tus registros a CSV.|Guarda también el respaldo de Legal. Para recuperar expedientes usa una biblioteca vacía.", "Comprueba los plazos por separado. No se calculan términos procesales. El índice contiene información sin cifrar. Usa la copia JSON local y vuelve a indexar las carpetas si cambias de PC."], ["studio", "PDF Studio", "Convierte un PDF a Word o a texto", "En PDF Studio pulsa PDF a Word y selecciona un documento. Si ya lo importaste, se usarán las páginas de la lista.|Elige páginas, por ejemplo 1-3, 6. Para escaneos revisa el idioma. Para otros formatos usa Preparar descarga.|Cuando termine pulsa Descargar. Abre el resultado y compara los nombres, números y páginas con el original.", "El DOCX contiene texto editable. El formato, las tablas, las imágenes y las firmas del original pueden perderse."], ["auto", "Automate", "Limpia una tabla o genera cartas", "Carga un CSV o XLSX con encabezados únicos.|Elige CSV o Excel para copiar valores o Word o texto para crear cartas con {{Nombre}}.|Revisa la vista previa antes de descargar el lote.", "Hasta 10.000 filas de datos o 1.000 cartas por lote. Se lee la primera hoja sin formato ni fórmulas."], ["vault", "Vault", "Cifra y verifica un archivo", "Elige un archivo de hasta 32 MiB. Escribe tu frase dos veces y pulsa Procesar.|Guarda el NXV y elige Verificar para comprobar la clave.|Para restaurar, selecciona Recuperar archivo e introduce la frase.", "Mantén tu frase por separado. La biblioteca de Office sigue sin cifrar."], ["focus", "Deep Focus", "Planifica una tarea y mide el tiempo", "En Enfoque añade una tarea y elige su nombre en el reloj.|Selecciona Concentración, Flujo libre o una pausa. Inicia el reloj y usa Pausar para interrumpirlo.|Usa el Planificador para asignar fecha, hora y duración. Descarga la agenda ICS para importarla al calendario.|Consulta Historial y Revisión. En Ajustes guarda una copia JSON antes de cambiar de equipo.", "La agenda ICS no envía invitaciones. Los avisos dependen del permiso del navegador."], ["monitor", "PC Monitor", "Consulta el espacio del navegador", "Revisa el tamaño de la biblioteca y del lote temporal.|Usa Tomar muestra para registrar el uso que indica el navegador y descarga el historial CSV.|Para medir los procesos, la RAM total y la CPU de Windows, abre la edición de escritorio con ABRIR.cmd y elige PC Monitor.", "Las estimaciones del navegador no representan la memoria total del sistema."], ["anexos", "Anexos", "Une documentos y crea el índice", "Elige varios PDF o envía un PDF abierto desde Reader con Enviar a Anexos.|Cambia los títulos y usa Subir o Bajar para ordenar los archivos. Los duplicados idénticos se omiten.|Comprueba el rango de cada documento y pulsa Descargar PDF con índice.|Descarga Inventario CSV si necesitas los nombres y las huellas digitales de los archivos.", "Hasta 90 MB por lote. La copia puede perder firmas y formularios. Si has ocultado datos, usa solo la copia censurada y verificada."], ["actas", "Actas", "Prepara el acta y agenda compromisos", "Escribe el título, la fecha y los asistentes o pulsa Usar ejemplo. También puedes usar Pasar a Actas desde Audio.|Pega las notas. Con + Acuerdo describe una decisión en una línea nueva.|Con + Tarea sustituye Responsable por el nombre, escribe la fecha en formato AAAA-MM-DD y completa la acción. Mantén las barras verticales.|Revisa los resultados. Descarga Word para el acta, TXT para las notas y Calendario ICS para las tareas.", "Solo se programan tareas etiquetadas y con fecha válida. El calendario no se sincroniza solo. Guarda tus descargas antes de cerrar Office."], ["repaso", "Repaso", "Estudia las explicaciones de tus citas", "Pulsa Practicar en Repaso desde Cuaderno o importa un DOCX con comentarios vinculados a texto.|Para añadir preguntas propias escribe una por línea y separa pregunta y respuesta con una barra vertical. Pulsa Añadir tarjetas.|Lee la cita, piensa por qué importa y pulsa Ver respuesta. Elige Repetir, Mañana o En 7 días.|Pulsa Guardar mazo JSON para conservar las tarjetas y fechas. Vuelve a importar el JSON en tu próxima sesión.", "Los recuadros visuales y las notas que no tienen cita escrita no se convierten en tarjetas. El mazo se descarga sin cifrado."], ["help", "Ayuda y privacidad", "Cuida tus archivos locales", "La biblioteca se guarda en el perfil de tu navegador.|Descarga una copia ZIP o NXV y guárdala en un lugar protegido.|Consulta Estado local para revisar el tamaño de tus archivos.", "Una carpeta sincronizada en Windows puede subir tus descargas a la nube. Comprueba su ubicación."]];
function walkThrough(k){
 const pane=document.getElementById('nxSteps'),top=walkTopics.find(x=>x[0]===k);
 if(!top||k==='home'||k==='help'){pane.hidden=true;return}
 pane.hidden=false;
 const parts=top[3].split('|');
 const escape=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let pos=0;
 function paint(){
  pane.innerHTML=`<div class="nx-step-line"><button class="nx-badge" data-help="context" type="button" title="Abrir la explicación completa">${escape(top[1])} · ${pos+1}/${parts.length}</button><span class="nx-step-copy">${escape(parts[pos])}</span><div class="nx-pager"><button id="nxPrev" title="Paso anterior" aria-label="Paso anterior" ${pos?'':'disabled'}>‹</button><button id="nxNext">${pos+1===parts.length?'Terminar':'Siguiente ›'}</button><button type="button" id="nxHide" title="Ocultar esta ayuda · puedes volver a Guía" aria-label="Ocultar ayuda">×</button></div></div>`;
  document.getElementById('nxPrev').onclick=()=>{pos--;paint()};
  document.getElementById('nxNext').onclick=()=>{if(++pos>=parts.length)pane.hidden=true;else paint()};
  document.getElementById('nxHide').onclick=()=>pane.hidden=true
 }
 paint()
}

const refreshOffice=()=>sync(),readOffice=(key,n)=>openDoc(key,n),notifyClock=t=>{let el=document.querySelector('header .status');if(el)el.textContent=t?'◷ '+t:'● Local'};
const desks={
anexos:{page:"<!doctype html><html lang=\"es-CO\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>Nexus Anexos</title><link rel=\"icon\" href=\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MCA0MCI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiByeD0iMTIiIGZpbGw9IiM1YmUwYzMiLz48cGF0aCBkPSJNOSAzMFYxMGg1bDEyIDE0VjEwaDV2MjBoLTVMMTQgMTZ2MTR6IiBmaWxsPSIjMTAyYTM3Ii8+PC9zdmc+Cg==\"><style>:root{font:16px/1.5 \"Segoe UI\",Arial,sans-serif;color:#152f43;background:#f3f6f6;--ink:#122e41;--accent:#12695f;--tint:#dcf3ea;--edge:#d7e2e6}\nbody.actas{--accent:#285798;--tint:#e5eefa}\nbody.repaso{--accent:#61489a;--tint:#f0eafa}\n*{box-sizing:border-box}\nbody{margin:0}\nheader{background:var(--ink);color:white}\nheader div,main,footer{width:min(1150px,93%);margin:auto}\nheader div,.row,.pair,.action{display:flex;gap:12px;align-items:center;flex-wrap:wrap}\nheader div{min-height:73px;font-size:20px;letter-spacing:-.5px}\nheader span{font-weight:400;color:#d4e1e8}\nheader small{margin-left:auto;color:#94efda;letter-spacing:.5px;font-size:13px}\nmain{padding:35px 0 20px}\nfooter{color:#546979;padding-bottom:25px;font-size:14px}\nfooter summary{cursor:pointer}pre{white-space:pre-wrap;overflow-wrap:anywhere}\n.grid{display:grid;grid-template-columns:minmax(0,1.04fr) minmax(0,1fr);gap:20px}\nsection,dialog{background:white;padding:clamp(17px,2vw,28px);border-radius:17px;border:1px solid var(--edge);box-shadow:0 4px 9px #203b5006;min-width:0}\ndialog{max-width:min(90%,560px);color:var(--ink)}\ndialog::backdrop{background:#09202db0}\nh1,h2,h3,p{margin:0 0 12px}\nh1{font-size:clamp(30px,3vw,40px);letter-spacing:-1.4px;line-height:1.17;margin:6px 0 10px}h2{font-size:21px;letter-spacing:-.6px}\np,.muted,small,li{color:#4d6474}\nli{padding:5px 0}\n.lead{margin-bottom:24px}\n.tag{font-size:12px;font-weight:750;color:var(--accent);letter-spacing:1.6px;text-transform:uppercase}\ninput,textarea,select,button{font:inherit;color:inherit;border-radius:9px;padding:10px 12px;border:1px solid #b9cbd4}\ninput,textarea,select{width:100%;display:block;margin:6px 0 0;font-weight:400;background:#fbfcfd;min-width:0}\ntextarea{resize:vertical;line-height:1.6;font-size:15px}\ninput[type=file]{padding:12px;border:1px dashed var(--accent);background:var(--tint);font-size:14px}\ninput::file-selector-button,button{border:0;font-weight:600;font-size:14px;cursor:pointer;color:var(--accent);background:var(--tint);min-height:41px}\ninput::file-selector-button{background:white;margin-right:8px;border-radius:7px;padding:7px 10px;min-height:34px}\nheader button{color:white;background:#244558}\n.primary{background:var(--accent);color:white}\nbutton:disabled{cursor:default;opacity:.48}\nbutton:hover:enabled{filter:brightness(.94)}\nbutton:active:enabled{transform:translateY(1px)}\n:focus-visible{outline:3px solid #1899c9;outline-offset:2px}\nlabel{display:block;font-size:14px;font-weight:600;margin:15px 0}\n.pair>*{flex:1;min-width:130px;margin:0}\n.action{border-top:1px solid var(--edge);margin-top:20px;padding-top:18px}\n.panel,.item{padding:17px;background:#f5f8fa;border-radius:12px;overflow-wrap:anywhere;white-space:pre-wrap;margin:10px 0}\n.panel{background:var(--tint);line-height:1.6}\n.item label{margin:0 0 10px}\n.item button{padding:6px 11px;min-height:34px;background:white;border:1px solid var(--edge)}\n.item b{display:block;margin-bottom:4px}\n#status{margin:15px 0 0;border-radius:10px;background:var(--tint);color:var(--accent);padding:12px 17px}\n#status:empty,[hidden]{display:none!important}\n#status.error{background:#fff0ea;color:#993607}\n#list{max-height:440px;overflow-y:auto}\n#question{font:600 24px/1.42 Georgia,serif;white-space:pre-wrap;overflow-wrap:anywhere;margin:18px 0}\n#show{padding:15px;width:100%}\n@media(max-width:800px){.grid{grid-template-columns:1fr}header small{display:none}header button{margin-left:auto}main{padding-top:23px}.lead{font-size:15px}}\nheader{display:none}main{padding:24px 0 12px}.lead{margin-bottom:16px}.tag{font-size:11px}h1{font-size:28px}section{padding:19px}footer{margin-top:12px}.item{padding:11px}#list{max-height:345px}</style></head><body class=\"anexos\">\n<header><div><img width=\"33\" src=\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MCA0MCI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiByeD0iMTIiIGZpbGw9IiM1YmUwYzMiLz48cGF0aCBkPSJNOSAzMFYxMGg1bDEyIDE0VjEwaDV2MjBoLTVMMTQgMTZ2MTR6IiBmaWxsPSIjMTAyYTM3Ii8+PC9zdmc+Cg==\" alt=\"\"><b>Nexus <span>Anexos</span></b><small>● &nbsp; Local · Sin conexión</small><button id=\"help\">Guía</button></div></header>\n<main><div class=\"tag\">Expedientes &nbsp; / &nbsp; 1.0</div><h1>Arma un expediente con índice</h1><p class=\"lead\">Organiza varios PDF en una copia y localiza cada anexo por su rango de páginas.</p><div class=\"grid\" id=\"workspace\"><section><h2>1 · Documentos</h2><label>Título del expediente<input id=\"title\" maxlength=\"80\" value=\"Índice de anexos\"></label>\n<label>Añadir uno o varios PDF<input id=\"files\" type=\"file\" accept=\".pdf\" multiple></label><div id=\"list\"></div><div class=\"row\"><small id=\"count\">Sin archivos · Hasta 90 MB en total</small></div></section>\n<section><h2>2 · Índice de la copia</h2><div class=\"tag\" id=\"total\"></div><div id=\"preview\" class=\"panel\"></div><p>Conserva los originales firmados. La copia puede perder firmas digitales y formularios. Revisa el resultado antes de compartirlo.</p><div class=\"action\"><button id=\"pdf\" class=\"primary\" disabled>Descargar PDF con índice</button><button id=\"csv\" disabled>Inventario CSV</button></div></section></div><div role=\"status\" id=\"status\"></div></main>\n<dialog id=\"guide\"><h2>Nexus Anexos</h2><ol><li>Añade PDF de confianza, sin contraseña, por un total de hasta 90 MB. Se omiten los archivos idénticos.</li><li>Cambia los títulos del índice, ajusta el orden y revisa la paginación. El índice se añade al principio sin estampar los originales.</li><li>Descarga el PDF y, si lo necesitas, el inventario CSV con los nombres de origen y sus huellas SHA-256. No lo reenvíes sin revisar los nombres.</li><li>Conserva los originales firmados. La copia puede perder firmas, formularios, enlaces o marcadores. No sirve para censurar. Verifica las páginas antes de enviarlas.</li></ol><button id=\"close\" class=\"primary\">Entendido</button></dialog><footer>Solo en esta pestaña · Descarga tu trabajo antes de cerrar. Las descargas se guardan sin cifrar.</footer></body></html>",run:function(document,window){
'use strict';
const $=id=>document.getElementById(id), E=NX.esc, check=NX.ok;
const val=id=>$(id).value.trim(), put=(id,x)=>$(id).textContent=x;
let busy=false,modified=false;
function statusNote(m='',error=false){
 put('status',m);$('status').classList.toggle('error',error);
 if(m&&window.innerWidth<800)$('status').scrollIntoView({block:'nearest'})
}
function on(id,fn,event='click'){
 $(id).addEventListener(event,async e=>{
  if(busy)return;
  busy=true;
  try{
   statusNote();const p=fn(e);
   if(p instanceof Promise){
    $('workspace').inert=true;
    await p;
   }
  }catch(err){statusNote(err.message||'No se pudo completar. Revisa el archivo.',true)}
  finally{busy=false;$('workspace').inert=false}
 })
}
function download(content,name,type){
 let url=NX.url(content,type),a=document.createElement('a');a.href=url;a.download=name;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 statusNote('Descarga preparada · '+name+'. Compruébala en la carpeta de descargas.')
}
function dateKey(days=0){
 const d=new Date();d.setDate(d.getDate()+days);
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function validDate(s){let t=Date.parse(s+'T00:00:00Z');return /^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(t)&&new Date(t).toISOString().startsWith(s)}
on('help',()=>$('guide').showModal());on('close',()=>$('guide').close());

'use strict';
let docs=[];
const max=90e6, per=24;
function index(){
 let n=Math.ceil(docs.length/per)+1;
 return docs.map(d=>{const p=n;n+=d.pages;return {...d,range:p===n-1?String(p):p+' – '+(n-1)}})
}
function preview(){
 const rows=index();
 put('total',rows.length?Math.ceil(rows.length/per)+rows.reduce((a,d)=>a+d.pages,0)+' páginas con índice':'Vista previa');
 put('preview',rows.map((d,i)=>(i+1)+'. '+(d.title||d.file.name)+' · pág. '+d.range).join('\n')||'Añade documentos para calcular la numeración de los anexos.');
 $('csv').disabled=$('pdf').disabled=!rows.length;
 put('count',docs.length+' archivos · '+(docs.reduce((a,d)=>a+d.file.size,0)/1e6).toFixed(1)+' de 90 MB')
}
function render(){
 $('list').innerHTML=docs.map((d,i)=>`<div class="item"><label>${i+1}. ${E(d.file.name)} · ${d.pages} pág.<input data-n="${i}" value="${E(d.title)}" maxlength="65"></label><div class="row"><button data-n="${i}" data-m="-1" ${i===0?'disabled':''}>↑ Subir</button><button data-n="${i}" data-m="1" ${i===docs.length-1?'disabled':''}>↓ Bajar</button><button data-n="${i}" data-m="0">Quitar</button></div></div>`).join('');
 preview()
}
on('files',async e=>{
 let files=Array.from(e.target.files);e.target.value='';
 check(docs.length+files.length<=150,'Usa hasta 150 documentos por lote.');
 check([...docs.map(d=>d.file),...files].reduce((a,f)=>a+f.size,0)<=max,'Usa hasta 90 MB por lote.');
 let repeated=0,copy=docs.slice();
 for(const file of files){
  statusNote('Comprobando '+file.name+'…');
  const bytes=await NX.U(file),hash=await NX.hash(bytes);
  if(copy.some(d=>d.hash===hash)){repeated++;continue}
  let pdf;
  try{pdf=await PDFLib.PDFDocument.load(bytes,{updateMetadata:false})}catch{throw Error('No se añadió el lote. Revisa el PDF o la contraseña de '+file.name)}
  const pages=pdf.getPageCount();check(pages>0&&copy.reduce((a,d)=>a+d.pages,0)+pages<=1500,'Revisa que los PDF tengan páginas y no superen 1.500 en total.');
  copy.push({file,hash,pages,title:file.name.replace(/\.pdf$/i,'').slice(0,65)})
 }
 docs=copy;render();statusNote('Añadidos · '+(files.length-repeated)+'   /   Idénticos omitidos · '+repeated)
},'change');
$('list').oninput=e=>{docs[e.target.dataset.n].title=e.target.value;preview()};
$('list').onclick=e=>{
 let b=e.target.closest('button');if(!b)return;
 let n=+b.dataset.n,m=+b.dataset.m;
 if(m)[docs[n],docs[n+m]]=[docs[n+m],docs[n]];else docs.splice(n,1);
 render()
};
on('csv',()=>{
 const cell=s=>'"'+(/^\s*[=+\-@\r\t]/.test(s)?"'":'')+s.replaceAll('"','""')+'"';
 const rows=[['Anexo','Archivo','Título','Páginas en la copia','SHA-256'],...index().map((d,i)=>[String(i+1),d.file.name,d.title||d.file.name,d.range,d.hash])];
 download('\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n'),'Inventario.csv','text/csv;charset=utf-8')
});
on('pdf',async()=>{
 const {PDFDocument,rgb,StandardFonts}=PDFLib;
 const out=await PDFDocument.create(),font=await out.embedFont(StandardFonts.Helvetica),bold=await out.embedFont(StandardFonts.HelveticaBold);
 const ink=rgb(.06,.19,.26),teal=rgb(.04,.4,.36);
 function fit(value,f,size,width){
  const chars=Array.from(value,x=>f.getCharacterSet().includes(x.codePointAt(0))?x:'?').slice(0,130);
  const full=chars.join('');if(f.widthOfTextAtSize(full,size)<=width)return full;
  while(chars.length&&f.widthOfTextAtSize(chars.join('')+'...',size)>width)chars.pop();
  return chars.join('')+'...'
 }
 let rows=index();
 for(let k=0;k<rows.length;k+=per){
  let page=out.addPage([595,842]);
  const text=(str,x,y,size=11,f=font,color=ink)=>page.drawText(str,{x,y,size,font:f,color});
  text('NEXUS   /   ANEXOS',42,784,10,bold,teal);
  text(fit(val('title')||'Índice de anexos',bold,22,515),42,741,22,bold);
  text('DOCUMENTO',42,697,10,bold,teal);text('PÁGINAS',475,697,10,bold,teal);
  rows.slice(k,k+per).forEach((d,i)=>{
   const y=666-25*i;
   text(String(k+i+1),42,y,10,bold,teal);text(fit(d.title||d.file.name,font,11,378),77,y);text(d.range,475,y,11,bold)
  });text('Índice   /   '+(1+k/per)+' de '+Math.ceil(rows.length/per),42,42,10,font,teal)
 }
 for(let d of rows){
  statusNote('Copiando '+d.file.name+'…');
  const bytes=await NX.U(d.file);check(await NX.hash(bytes)===d.hash,'El archivo cambió. Vuelve a añadirlo.');
  let src=await PDFDocument.load(bytes,{updateMetadata:false});
  (await out.copyPages(src,src.getPageIndices())).forEach(p=>out.addPage(p))
 }
 download(await out.save(),'Expediente-con-indice.pdf','application/pdf')
});
render();

return {busy:()=>busy,changed:()=>modified,receive(file){let bag=new DataTransfer();bag.items.add(file);$('files').files=bag.files;$('files').dispatchEvent(new window.Event('change',{bubbles:true}))}}
}},
actas:{page:"<!doctype html><html lang=\"es-CO\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>Nexus Actas</title><link rel=\"icon\" href=\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MCA0MCI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiByeD0iMTIiIGZpbGw9IiM1YmUwYzMiLz48cGF0aCBkPSJNOSAzMFYxMGg1bDEyIDE0VjEwaDV2MjBoLTVMMTQgMTZ2MTR6IiBmaWxsPSIjMTAyYTM3Ii8+PC9zdmc+Cg==\"><style>:root{font:16px/1.5 \"Segoe UI\",Arial,sans-serif;color:#152f43;background:#f3f6f6;--ink:#122e41;--accent:#12695f;--tint:#dcf3ea;--edge:#d7e2e6}\nbody.actas{--accent:#285798;--tint:#e5eefa}\nbody.repaso{--accent:#61489a;--tint:#f0eafa}\n*{box-sizing:border-box}\nbody{margin:0}\nheader{background:var(--ink);color:white}\nheader div,main,footer{width:min(1150px,93%);margin:auto}\nheader div,.row,.pair,.action{display:flex;gap:12px;align-items:center;flex-wrap:wrap}\nheader div{min-height:73px;font-size:20px;letter-spacing:-.5px}\nheader span{font-weight:400;color:#d4e1e8}\nheader small{margin-left:auto;color:#94efda;letter-spacing:.5px;font-size:13px}\nmain{padding:35px 0 20px}\nfooter{color:#546979;padding-bottom:25px;font-size:14px}\nfooter summary{cursor:pointer}pre{white-space:pre-wrap;overflow-wrap:anywhere}\n.grid{display:grid;grid-template-columns:minmax(0,1.04fr) minmax(0,1fr);gap:20px}\nsection,dialog{background:white;padding:clamp(17px,2vw,28px);border-radius:17px;border:1px solid var(--edge);box-shadow:0 4px 9px #203b5006;min-width:0}\ndialog{max-width:min(90%,560px);color:var(--ink)}\ndialog::backdrop{background:#09202db0}\nh1,h2,h3,p{margin:0 0 12px}\nh1{font-size:clamp(30px,3vw,40px);letter-spacing:-1.4px;line-height:1.17;margin:6px 0 10px}h2{font-size:21px;letter-spacing:-.6px}\np,.muted,small,li{color:#4d6474}\nli{padding:5px 0}\n.lead{margin-bottom:24px}\n.tag{font-size:12px;font-weight:750;color:var(--accent);letter-spacing:1.6px;text-transform:uppercase}\ninput,textarea,select,button{font:inherit;color:inherit;border-radius:9px;padding:10px 12px;border:1px solid #b9cbd4}\ninput,textarea,select{width:100%;display:block;margin:6px 0 0;font-weight:400;background:#fbfcfd;min-width:0}\ntextarea{resize:vertical;line-height:1.6;font-size:15px}\ninput[type=file]{padding:12px;border:1px dashed var(--accent);background:var(--tint);font-size:14px}\ninput::file-selector-button,button{border:0;font-weight:600;font-size:14px;cursor:pointer;color:var(--accent);background:var(--tint);min-height:41px}\ninput::file-selector-button{background:white;margin-right:8px;border-radius:7px;padding:7px 10px;min-height:34px}\nheader button{color:white;background:#244558}\n.primary{background:var(--accent);color:white}\nbutton:disabled{cursor:default;opacity:.48}\nbutton:hover:enabled{filter:brightness(.94)}\nbutton:active:enabled{transform:translateY(1px)}\n:focus-visible{outline:3px solid #1899c9;outline-offset:2px}\nlabel{display:block;font-size:14px;font-weight:600;margin:15px 0}\n.pair>*{flex:1;min-width:130px;margin:0}\n.action{border-top:1px solid var(--edge);margin-top:20px;padding-top:18px}\n.panel,.item{padding:17px;background:#f5f8fa;border-radius:12px;overflow-wrap:anywhere;white-space:pre-wrap;margin:10px 0}\n.panel{background:var(--tint);line-height:1.6}\n.item label{margin:0 0 10px}\n.item button{padding:6px 11px;min-height:34px;background:white;border:1px solid var(--edge)}\n.item b{display:block;margin-bottom:4px}\n#status{margin:15px 0 0;border-radius:10px;background:var(--tint);color:var(--accent);padding:12px 17px}\n#status:empty,[hidden]{display:none!important}\n#status.error{background:#fff0ea;color:#993607}\n#list{max-height:440px;overflow-y:auto}\n#question{font:600 24px/1.42 Georgia,serif;white-space:pre-wrap;overflow-wrap:anywhere;margin:18px 0}\n#show{padding:15px;width:100%}\n@media(max-width:800px){.grid{grid-template-columns:1fr}header small{display:none}header button{margin-left:auto}main{padding-top:23px}.lead{font-size:15px}}\nheader{display:none}main{padding:24px 0 12px}.lead{margin-bottom:16px}.tag{font-size:11px}h1{font-size:28px}section{padding:19px}footer{margin-top:12px}.item{padding:11px}#list{max-height:345px}</style></head><body class=\"actas\">\n<header><div><img width=\"33\" src=\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MCA0MCI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiByeD0iMTIiIGZpbGw9IiM1YmUwYzMiLz48cGF0aCBkPSJNOSAzMFYxMGg1bDEyIDE0VjEwaDV2MjBoLTVMMTQgMTZ2MTR6IiBmaWxsPSIjMTAyYTM3Ii8+PC9zdmc+Cg==\" alt=\"\"><b>Nexus <span>Actas</span></b><small>● &nbsp; Local · Sin conexión</small><button id=\"help\">Guía</button></div></header>\n<main><div class=\"tag\">Reuniones &nbsp; / &nbsp; 1.0</div><h1>De la reunión al seguimiento</h1><p class=\"lead\">Convierte tus notas en un acta de Word y lleva los compromisos al calendario.</p><div class=\"grid\" id=\"workspace\"><section><h2>1 · Notas de la sesión</h2><div class=\"pair\"><label>Reunión<input id=\"title\" maxlength=\"160\" placeholder=\"Comité de seguimiento\"></label><label>Fecha<input type=\"date\" id=\"date\"></label></div><label>Asistentes<input id=\"people\" maxlength=\"1000\" placeholder=\"Nombres o áreas\"></label><label>Transcripción opcional · TXT en UTF-8<input id=\"file\" type=\"file\" accept=\".txt,.md\"></label><label>Notas, decisiones y tareas<textarea rows=\"8\" id=\"notes\" maxlength=\"500000\" placeholder=\"Acuerdo | Revisar la propuesta&#10;Tarea | Ana | 2027-01-12 | Adjuntar el informe\"></textarea></label><div class=\"row\"><button id=\"decision\">+ Acuerdo</button><button id=\"task\">+ Tarea</button><button id=\"demo\">Usar ejemplo</button></div></section>\n<section><h2>2 · Revisión del acta</h2><div id=\"stats\" class=\"tag\"></div><div id=\"preview\" class=\"panel\"></div><div id=\"list\"></div><div class=\"action\"><button id=\"docx\" class=\"primary\">Descargar Word</button><button id=\"ics\">Calendario ICS</button><button id=\"txt\">Guardar notas TXT</button></div><p class=\"muted\">El calendario incluye solo las tareas fechadas. No envía invitaciones.</p></section></div><div role=\"status\" id=\"status\"></div></main>\n<dialog id=\"guide\"><h2>Nexus Actas</h2><ol><li>Pega tus notas o importa la transcripción TXT de Nexus Office. Las notas sin etiqueta se conservan como contexto.</li><li>Inicia una línea con Acuerdo | seguido de la decisión. Para cada compromiso utiliza Tarea | responsable | AAAA-MM-DD | acción. También puedes usar los botones debajo del texto.</li><li>Comprueba las fechas y los responsables. Descarga el acta Word o los eventos de día completo en formato ICS. Evita importarlos dos veces.</li><li>Los eventos quedan en un archivo. Solo se copian a tu calendario si decides importarlos. Verifica qué cuenta recibirá los datos.</li></ol><button id=\"close\" class=\"primary\">Entendido</button></dialog><footer>Solo en esta pestaña · Descarga tu trabajo antes de cerrar. Las descargas se guardan sin cifrar.</footer></body></html>",run:function(document,window){
'use strict';
const $=id=>document.getElementById(id), E=NX.esc, check=NX.ok;
const val=id=>$(id).value.trim(), put=(id,x)=>$(id).textContent=x;
let busy=false,modified=false;
function statusNote(m='',error=false){
 put('status',m);$('status').classList.toggle('error',error);
 if(m&&window.innerWidth<800)$('status').scrollIntoView({block:'nearest'})
}
function on(id,fn,event='click'){
 $(id).addEventListener(event,async e=>{
  if(busy)return;
  busy=true;
  try{
   statusNote();const p=fn(e);
   if(p instanceof Promise){
    $('workspace').inert=true;
    await p;
   }
  }catch(err){statusNote(err.message||'No se pudo completar. Revisa el archivo.',true)}
  finally{busy=false;$('workspace').inert=false}
 })
}
function download(content,name,type){
 let url=NX.url(content,type),a=document.createElement('a');a.href=url;a.download=name;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 statusNote('Descarga preparada · '+name+'. Compruébala en la carpeta de descargas.')
}
function dateKey(days=0){
 const d=new Date();d.setDate(d.getDate()+days);
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function validDate(s){let t=Date.parse(s+'T00:00:00Z');return /^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(t)&&new Date(t).toISOString().startsWith(s)}
on('help',()=>$('guide').showModal());on('close',()=>$('guide').close());

'use strict';
$('date').value=dateKey();
function parse(){
 const tasks=[],notes=[],decisions=[],errors=[];
 val('notes').split(/\r?\n/).forEach((raw,index)=>{
  const line=raw.trim();if(!line)return;
  const parts=line.split('|').map(x=>x.trim());
  if(/^tarea\s*\|/i.test(line)){
   const [,person,date,...rest]=parts,body=rest.join(' | ');
   if(!person||!body||!validDate(date))errors.push('Línea '+(index+1)+' · Usa Tarea | responsable | AAAA-MM-DD | acción.');
   else tasks.push({date,person,body})
  }else if(/^acuerdo\s*\|/i.test(line)){
   const body=parts.slice(1).join(' | ');if(!body)errors.push('Línea '+(index+1)+' · Falta el acuerdo.');else decisions.push(body)
  }else notes.push(raw)
 });
 tasks.sort((a,b)=>a.date.localeCompare(b.date));
 return {tasks,notes,decisions,errors}
}
function render(){
 let {tasks,decisions,notes,errors}=parse();
 put('stats',decisions.length+' acuerdos · '+tasks.length+' tareas');
 put('preview',errors.length?errors.slice(0,5).join('\n'):notes.length?'Notas · '+notes.join('\n').slice(0,480)+(notes.join('\n').length>480?'…':''):decisions.length||tasks.length?'Revisa las decisiones y fechas antes de descargar.':'Escribe las notas o pulsa Usar ejemplo para empezar.');
 $('list').innerHTML=[...decisions.slice(0,100).map((s,i)=>`<div class="item"><b>Acuerdo ${i+1}</b>${E(s)}</div>`),...tasks.slice(0,100).map(t=>`<div class="item"><b>${E(t.date)} · ${E(t.person)}</b>${E(t.body)}</div>`)].join('')+((tasks.length>100||decisions.length>100)?'<small>Se muestran hasta 100 por sección. La descarga incluye todas las entradas.</small>':'');
 $('ics').disabled=Boolean(errors.length||!tasks.length);$('docx').disabled=Boolean(errors.length||!val('notes'));$('txt').disabled=!val('notes')
}
function append(s){
 const t=$('notes');check(t.value.length+s.length+1<=500000,'Divide las notas en bloques de hasta 500.000 caracteres.');
 t.value=(val('notes')?val('notes')+'\n':'')+s;modified=true;render();t.focus();t.setSelectionRange(t.value.length,t.value.length)
}
on('decision',()=>append('Acuerdo | '));
on('task',()=>append('Tarea | Responsable | '+dateKey(1)+' | '));
on('file',async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 check(f.size<2000000,'Usa un TXT de hasta 2 MB.');
 const s=new TextDecoder('utf-8',{fatal:true}).decode(await NX.U(f));
 check(!s.includes('\0'),'Guarda la transcripción como texto UTF-8.');append(s)
},'change');
on('demo',()=>{
 if((val('notes')||val('title')||val('people'))&&!confirm('¿Reemplazar lo escrito por el ejemplo?'))return;
 $('title').value='Revisión del expediente';$('people').value='Camila y David';$('date').value=dateKey();$('notes').value='';
 append('Se revisó el inventario de documentos.\nAcuerdo | Conservar los originales firmados por separado.\nTarea | Camila | '+dateKey(1)+' | Verificar las fechas y los anexos\nTarea | David | '+dateKey(3)+' | Circular el borrador del acta')
});
for(const id of ['title','people','date','notes'])$(id).oninput=()=>{modified=true;render()};
on('txt',()=>download(val('notes'),'Notas.txt','text/plain;charset=utf-8'));
on('docx',()=>{
 check(validDate(val('date')),'Selecciona la fecha de la reunión.');
 const {tasks,notes,decisions}=parse();
 const part=(title,lines)=>lines.length?['','## '+title,...lines]:[];
 const text=['Fecha · '+val('date'),'Asistentes · '+(val('people')||'Sin registrar'),...part('Notas de la sesión',notes),...part('Acuerdos',decisions.map((s,i)=>(i+1)+'. '+s)),...part('Compromisos',tasks.map(t=>t.date+'   /   '+t.person+'   /   '+t.body))].join('\n');
 download(NX.word(val('title')||'Acta de reunión',text,'ACTA DE REUNIÓN'),'Acta-'+val('date')+'.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document');modified=false
});
function escapeICS(s){return s.replace(/[\u0000-\u001f\u007f]/g,' ').replace(/[\\,;]/g,'\\$&')}
function foldLine(line){
 let out='',len=0;
 for(const char of line){let n=NX.enc(char).length;if(len+n>75){out+='\r\n ';len=1}out+=char;len+=n}
 return out
}
on('ics',async()=>{
 const {tasks}=parse();check(tasks.length<=1000,'Usa hasta 1.000 tareas por calendario.');
 const now=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Nexus//Actas 1.0//ES','CALSCALE:GREGORIAN'];
 for(const [i,t] of tasks.entries()){
  const uid=await NX.hash(NX.enc(JSON.stringify([val('title'),val('date'),t,i])));
  lines.push('BEGIN:VEVENT','UID:'+uid+'@actas.nexus.invalid','DTSTAMP:'+now,'DTSTART;VALUE=DATE:'+t.date.replaceAll('-',''),'SUMMARY:'+escapeICS(t.person+' · '+t.body),'DESCRIPTION:'+escapeICS(val('title')||'Acta de reunión'),'TRANSP:TRANSPARENT','END:VEVENT')
 }
 lines.push('END:VCALENDAR','');
 download(lines.map(foldLine).join('\r\n'),'Compromisos.ics','text/calendar;charset=utf-8')
});
render();

return {busy:()=>busy,changed:()=>modified,hasNotes:()=>!!val('notes'),receive(title,text){if(!val('title'))$('title').value=title.slice(0,160);append(text);statusNote('Texto recibido de Audio. Usa + Acuerdo y + Tarea para organizarlo.')}}
}},
repaso:{page:"<!doctype html><html lang=\"es-CO\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>Nexus Repaso</title><link rel=\"icon\" href=\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MCA0MCI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiByeD0iMTIiIGZpbGw9IiM1YmUwYzMiLz48cGF0aCBkPSJNOSAzMFYxMGg1bDEyIDE0VjEwaDV2MjBoLTVMMTQgMTZ2MTR6IiBmaWxsPSIjMTAyYTM3Ii8+PC9zdmc+Cg==\"><style>:root{font:16px/1.5 \"Segoe UI\",Arial,sans-serif;color:#152f43;background:#f3f6f6;--ink:#122e41;--accent:#12695f;--tint:#dcf3ea;--edge:#d7e2e6}\nbody.actas{--accent:#285798;--tint:#e5eefa}\nbody.repaso{--accent:#61489a;--tint:#f0eafa}\n*{box-sizing:border-box}\nbody{margin:0}\nheader{background:var(--ink);color:white}\nheader div,main,footer{width:min(1150px,93%);margin:auto}\nheader div,.row,.pair,.action{display:flex;gap:12px;align-items:center;flex-wrap:wrap}\nheader div{min-height:73px;font-size:20px;letter-spacing:-.5px}\nheader span{font-weight:400;color:#d4e1e8}\nheader small{margin-left:auto;color:#94efda;letter-spacing:.5px;font-size:13px}\nmain{padding:35px 0 20px}\nfooter{color:#546979;padding-bottom:25px;font-size:14px}\nfooter summary{cursor:pointer}pre{white-space:pre-wrap;overflow-wrap:anywhere}\n.grid{display:grid;grid-template-columns:minmax(0,1.04fr) minmax(0,1fr);gap:20px}\nsection,dialog{background:white;padding:clamp(17px,2vw,28px);border-radius:17px;border:1px solid var(--edge);box-shadow:0 4px 9px #203b5006;min-width:0}\ndialog{max-width:min(90%,560px);color:var(--ink)}\ndialog::backdrop{background:#09202db0}\nh1,h2,h3,p{margin:0 0 12px}\nh1{font-size:clamp(30px,3vw,40px);letter-spacing:-1.4px;line-height:1.17;margin:6px 0 10px}h2{font-size:21px;letter-spacing:-.6px}\np,.muted,small,li{color:#4d6474}\nli{padding:5px 0}\n.lead{margin-bottom:24px}\n.tag{font-size:12px;font-weight:750;color:var(--accent);letter-spacing:1.6px;text-transform:uppercase}\ninput,textarea,select,button{font:inherit;color:inherit;border-radius:9px;padding:10px 12px;border:1px solid #b9cbd4}\ninput,textarea,select{width:100%;display:block;margin:6px 0 0;font-weight:400;background:#fbfcfd;min-width:0}\ntextarea{resize:vertical;line-height:1.6;font-size:15px}\ninput[type=file]{padding:12px;border:1px dashed var(--accent);background:var(--tint);font-size:14px}\ninput::file-selector-button,button{border:0;font-weight:600;font-size:14px;cursor:pointer;color:var(--accent);background:var(--tint);min-height:41px}\ninput::file-selector-button{background:white;margin-right:8px;border-radius:7px;padding:7px 10px;min-height:34px}\nheader button{color:white;background:#244558}\n.primary{background:var(--accent);color:white}\nbutton:disabled{cursor:default;opacity:.48}\nbutton:hover:enabled{filter:brightness(.94)}\nbutton:active:enabled{transform:translateY(1px)}\n:focus-visible{outline:3px solid #1899c9;outline-offset:2px}\nlabel{display:block;font-size:14px;font-weight:600;margin:15px 0}\n.pair>*{flex:1;min-width:130px;margin:0}\n.action{border-top:1px solid var(--edge);margin-top:20px;padding-top:18px}\n.panel,.item{padding:17px;background:#f5f8fa;border-radius:12px;overflow-wrap:anywhere;white-space:pre-wrap;margin:10px 0}\n.panel{background:var(--tint);line-height:1.6}\n.item label{margin:0 0 10px}\n.item button{padding:6px 11px;min-height:34px;background:white;border:1px solid var(--edge)}\n.item b{display:block;margin-bottom:4px}\n#status{margin:15px 0 0;border-radius:10px;background:var(--tint);color:var(--accent);padding:12px 17px}\n#status:empty,[hidden]{display:none!important}\n#status.error{background:#fff0ea;color:#993607}\n#list{max-height:440px;overflow-y:auto}\n#question{font:600 24px/1.42 Georgia,serif;white-space:pre-wrap;overflow-wrap:anywhere;margin:18px 0}\n#show{padding:15px;width:100%}\n@media(max-width:800px){.grid{grid-template-columns:1fr}header small{display:none}header button{margin-left:auto}main{padding-top:23px}.lead{font-size:15px}}\nheader{display:none}main{padding:24px 0 12px}.lead{margin-bottom:16px}.tag{font-size:11px}h1{font-size:28px}section{padding:19px}footer{margin-top:12px}.item{padding:11px}#list{max-height:345px}</style></head><body class=\"repaso\">\n<header><div><img width=\"33\" src=\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MCA0MCI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiByeD0iMTIiIGZpbGw9IiM1YmUwYzMiLz48cGF0aCBkPSJNOSAzMFYxMGg1bDEyIDE0VjEwaDV2MjBoLTVMMTQgMTZ2MTR6IiBmaWxsPSIjMTAyYTM3Ii8+PC9zdmc+Cg==\" alt=\"\"><b>Nexus <span>Repaso</span></b><small>● &nbsp; Local · Sin conexión</small><button id=\"help\">Guía</button></div></header>\n<main><div class=\"tag\">Lectura activa &nbsp; / &nbsp; 1.0</div><h1>Estudia tus subrayados</h1><p class=\"lead\">Usa la cita como pregunta y tu comentario como respuesta. Decide cuándo volver a verla.</p><div class=\"grid\" id=\"workspace\"><section><h2>1 · Prepara tu mazo</h2><label>Cuaderno de Office o mazo guardado<input type=\"file\" id=\"file\" accept=\".docx,.json\"></label><label>Una pregunta y su respuesta por línea<textarea rows=\"5\" id=\"pairs\" maxlength=\"250000\" placeholder=\"¿Qué debo verificar? | Fecha, fuente y versión.\"></textarea></label><div class=\"row\"><button id=\"add\" class=\"primary\">Añadir tarjetas</button><button id=\"demo\">Usar ejemplo</button></div><div class=\"action\"><button id=\"save\" disabled>Guardar mazo JSON</button><small id=\"count\"></small></div><p>Guarda el progreso antes de cerrar. El archivo incluye las citas y tus notas sin cifrar.</p></section>\n<section><h2>2 · Sesión de estudio</h2><div id=\"due\" class=\"tag\"></div><div id=\"question\"></div><div id=\"answer\" class=\"panel\" hidden></div><button id=\"show\" class=\"primary\" hidden>Ver respuesta</button><div id=\"grade\" class=\"action\" hidden><button id=\"repeat\">Repetir</button><button id=\"tomorrow\">Mañana</button><button id=\"week\">En 7 días</button></div><div class=\"action\"><button id=\"edit\" hidden>Editar tarjeta</button><button id=\"remove\" hidden>Quitar</button><button id=\"all\" hidden>Revisar todas hoy</button></div><div id=\"editor\" hidden><label>Pregunta<textarea id=\"q\"></textarea></label><label>Respuesta<textarea id=\"a\"></textarea></label><button id=\"apply\" class=\"primary\">Aplicar cambios</button> <button id=\"cancel\">Cancelar</button></div></section></div><div role=\"status\" id=\"status\"></div></main>\n<dialog id=\"guide\"><h2>Nexus Repaso</h2><ol><li>Importa un Cuaderno.docx de Nexus Office o un Word con comentarios vinculados a texto. Se omiten notas sin fragmento. También puedes escribir una pareja por línea, separada por |.</li><li>Revela la respuesta antes de puntuar. Repetir envía la tarjeta al final de la sesión. Mañana y En 7 días fijan la próxima revisión según la fecha del equipo.</li><li>Guarda tu mazo JSON al terminar. Para continuar otro día importa ese archivo. Las tarjetas idénticas conservan la fecha del mazo que ya está abierto.</li><li>Los mazos incluyen citas y comentarios en texto claro. Para protegerlos puedes usar Nexus Vault.</li></ol><button id=\"close\" class=\"primary\">Entendido</button></dialog><footer>Solo en esta pestaña · Descarga tu trabajo antes de cerrar. Las descargas se guardan sin cifrar.</footer></body></html>",run:function(document,window){
'use strict';
const $=id=>document.getElementById(id), E=NX.esc, check=NX.ok;
const val=id=>$(id).value.trim(), put=(id,x)=>$(id).textContent=x;
let busy=false,modified=false;
function statusNote(m='',error=false){
 put('status',m);$('status').classList.toggle('error',error);
 if(m&&window.innerWidth<800)$('status').scrollIntoView({block:'nearest'})
}
function on(id,fn,event='click'){
 $(id).addEventListener(event,async e=>{
  if(busy)return;
  busy=true;
  try{
   statusNote();const p=fn(e);
   if(p instanceof Promise){
    $('workspace').inert=true;
    await p;
   }
  }catch(err){statusNote(err.message||'No se pudo completar. Revisa el archivo.',true)}
  finally{busy=false;$('workspace').inert=false}
 })
}
function download(content,name,type){
 let url=NX.url(content,type),a=document.createElement('a');a.href=url;a.download=name;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 statusNote('Descarga preparada · '+name+'. Compruébala en la carpeta de descargas.')
}
function dateKey(days=0){
 const d=new Date();d.setDate(d.getDate()+days);
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function validDate(s){let t=Date.parse(s+'T00:00:00Z');return /^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(t)&&new Date(t).toISOString().startsWith(s)}
on('help',()=>$('guide').showModal());on('close',()=>$('guide').close());

'use strict';
let deck=[],current=null;
const key=c=>JSON.stringify([c.q,c.a]);
function card(q,a,due=dateKey()){
 check(typeof q==='string'&&typeof a==='string'&&q.trim()&&a.trim()&&q.length<=24000&&a.length<=24000&&typeof due==='string'&&validDate(due),'Revisa la pregunta, la respuesta y la fecha de cada tarjeta. Máximo 24.000 caracteres por campo.');
 return {q:q.trim(),a:a.trim(),due}
}
function render(){
 const now=dateKey(),due=deck.filter(x=>x.due<=now);current=due[0]||null;
 $('save').disabled=!deck.length;$('all').hidden=!deck.length||deck.length===due.length;
 put('count',deck.length+' en el mazo');put('due',due.length+' pendientes para hoy');
 put('question',current?current.q:deck.length?'Sesión al día. Próximo repaso el '+deck.map(x=>x.due).sort()[0]+'.':'Añade tus primeras tarjetas');
 put('answer','');$('editor').hidden=$('answer').hidden=$('grade').hidden=true;
 $('show').hidden=$('edit').hidden=$('remove').hidden=!current
}
function add(cards){
 const used=new Set(deck.map(key)),fresh=[];
 for(const c of cards)if(!used.has(key(c))){used.add(key(c));fresh.push(c)}
 const joined=[...deck,...fresh];check(joined.length<=4000&&NX.enc(JSON.stringify(joined)).length<5000000,'Divide el mazo en grupos de hasta 4.000 tarjetas y 5 MB.');
 deck=joined;if(fresh.length)modified=true;
 render();statusNote('Nuevas · '+fresh.length+'   /   Duplicadas omitidas · '+(cards.length-fresh.length))
}
function fromWord(bytes){
 const zip=NX.unpack(bytes,true);
 check(zip['word/comments.xml'],'Este Word no contiene comentarios. En Office usa Word con comentarios o exporta el Cuaderno con citas anotadas.');
 const comments=NX.xml(zip['word/comments.xml']),text=NX.xml(zip['word/document.xml']);
 const id=x=>x.getAttribute('w:id')??x.getAttributeNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main','id');
 const notes=new Map(NX.nodes(comments,'comment').map(n=>[id(n),NX.nodes(n,'p').map(p=>NX.nodes(p,'t').map(x=>x.textContent).join('')).join('\n')]));
 let quotes=new Map(),cards=[];
 for(const el of text.getElementsByTagName('*')){
  const k=id(el);
  if(el.localName==='commentRangeStart'&&notes.has(k)){
   check(quotes.size<50,'Demasiados comentarios solapados. Divide el documento.');quotes.set(k,'')
  }else if(el.localName==='commentRangeEnd'&&quotes.has(k)){
   const title=quotes.get(k),note=notes.get(k);
   if(title.trim()&&note.trim())cards.push(card(title,note));
   quotes.delete(k)
  }else if(['t','br','tab'].includes(el.localName))for(const [n,s] of quotes){
   const quote=s+(el.localName==='t'?el.textContent:' ');check(quote.length<=24000,'Hay un comentario con una cita demasiado larga.');quotes.set(n,quote)
  }
 }
 check(cards.length,'No se encontraron subrayados con una nota vinculada a texto.');return cards
}
on('file',async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 check(f.size<=15000000,'Usa un archivo de hasta 15 MB.');
 if(/\.docx$/i.test(f.name))add(fromWord(await NX.U(f)));
 else{
  const data=JSON.parse(await f.text());check(data.format==='NexusRepaso1'&&Array.isArray(data.cards)&&data.cards.length<=4000,'Selecciona un mazo JSON de Nexus Repaso.');
  add(data.cards.map(x=>card(x.q,x.a,x.due)))
 }
},'change');
on('add',()=>{
 check(val('pairs'),'Escribe una pregunta y una respuesta separadas por |.');
 add(val('pairs').split(/\r?\n/).filter(x=>x.trim()).map(line=>{
  const i=line.indexOf('|');check(i>0,'Separa cada pregunta de su respuesta con |.');return card(line.slice(0,i),line.slice(i+1))
 }));$('pairs').value=''
});
on('demo',()=>add([card('¿Cómo puedo volver a una cita?','En Cuaderno pulsa Ir a la página.'),card('¿Cómo documento por qué me importa un párrafo?','Selecciona la frase en Reader y pulsa Subrayar y anotar.')]));
on('show',()=>{put('answer',current.a);$('show').hidden=true;$('answer').hidden=$('grade').hidden=false});
for(const [id,n] of [['repeat',0],['tomorrow',1],['week',7]])on(id,()=>{
 deck=deck.filter(c=>c!==current);current.due=dateKey(n);deck.push(current);modified=true;render()
});
on('edit',()=>{$('editor').hidden=false;$('q').value=current.q;$('a').value=current.a;$('q').focus()});
on('cancel',()=>{$('editor').hidden=true});
on('apply',()=>{
 let c=card(val('q'),val('a'),current.due);
 check(!deck.some(x=>x!==current&&key(x)===key(c)),'Esta tarjeta ya existe.');
 check(NX.enc(JSON.stringify(deck.map(x=>x===current?c:x))).length<5000000,'El mazo supera los 5 MB.');
 Object.assign(current,c);modified=true;render()
});
on('remove',()=>{if(confirm('¿Quitar esta tarjeta del mazo abierto?')){deck=deck.filter(x=>x!==current);modified=true;render()}});
on('all',()=>{if(confirm('¿Mover todas las revisiones de este mazo a hoy?')){for(let c of deck)c.due=dateKey();modified=true;render()}});
on('save',()=>{
 check(!val('pairs')&&$('editor').hidden,'Añade tus tarjetas pendientes y confirma los cambios antes de guardar.');
 download(JSON.stringify({format:'NexusRepaso1',cards:deck}),'Mazo-'+dateKey()+'.json','application/json');modified=false
});
$('pairs').oninput=()=>{modified=true};
render();

return {busy:()=>busy,changed:()=>modified,receive(list){add(list.map(n=>card(n.quote,n.note)))}}
}},
focus:{page:"<!doctype html><html lang=\"es-CO\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"nexus-token\" content=\"NEXUS_TOKEN\"><title>Nexus Deep Focus</title><link rel=\"icon\" href=\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3QgeD0iMiIgeT0iMiIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiByeD0iMTUiIGZpbGw9IiNhNmU1YmUiLz48Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIxOSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMTUzOTJhIiBzdHJva2Utd2lkdGg9IjUiLz48cGF0aCBkPSJNMzIgMTl2MTNsMTAgNiIgc3Ryb2tlPSIjMTUzOTJhIiBzdHJva2Utd2lkdGg9IjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgZmlsbD0ibm9uZSIvPjxjaXJjbGUgY3g9IjMyIiBjeT0iMzIiIHI9IjMiIGZpbGw9IiMxNTM5MmEiLz48L3N2Zz4K\"><style>:root{color-scheme:dark;--bg:#101815;--panel:#18231e;--panel2:#1e2b24;--text:#f3f6f1;--muted:#9baa9f;--line:#304039;--accent:#a6e5be;--accent-ink:#173324;--danger:#f5a89f;--shadow:0 12px 34px #0002;--track:#31433a}body.light{color-scheme:light;--bg:#eef3ed;--panel:#fff;--panel2:#eef4ee;--text:#14291d;--muted:#576d5f;--line:#d4e0d6;--accent:#23754a;--accent-ink:#fff;--danger:#be3e38;--shadow:0 12px 34px #284a3912;--track:#dbe6de}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:14px/1.45 \"Segoe UI\",Arial,sans-serif;min-height:100vh}button,input,select{font:inherit;color:inherit}button{cursor:pointer;background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:10px 15px;font-weight:600;white-space:nowrap}button:hover:not(:disabled){border-color:var(--accent);filter:brightness(1.05)}button:disabled{opacity:.4;cursor:not-allowed}.primary{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:750}.outline{background:transparent}.linklike{background:transparent;border:0;color:var(--accent);padding:5px}.top{height:72px;padding:0 max(24px,calc((100vw - 1320px)/2));display:flex;align-items:center;gap:28px;background:var(--panel);border-bottom:1px solid var(--line);justify-content:space-between}.brand{display:flex;align-items:center;gap:11px;white-space:nowrap;letter-spacing:.5px;font-size:15px;font-weight:500}.brand img{width:40px;height:40px}.brand small{display:block;color:var(--muted);font-size:9px;letter-spacing:1.2px}.top nav{display:flex;gap:6px}.nav{background:transparent;border-color:transparent;color:var(--muted);padding:9px 15px}.nav.active{background:var(--panel2);color:var(--text);border-color:var(--line)}.top-right{display:flex;align-items:center;gap:16px}.local{font-size:12px;color:var(--muted);white-space:nowrap}.local i{height:7px;width:7px;border-radius:50%;background:var(--accent);display:inline-block;margin-right:6px}main{max-width:1320px;margin:0 auto;padding:28px 24px 24px}.heading{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:22px}.heading h1{font-size:30px;letter-spacing:-1px;margin:0 0 3px;font-weight:700}.date{font-size:12px;letter-spacing:.5px;color:var(--accent);margin:0 0 5px;font-weight:600}.subtitle{margin:0;color:var(--muted)}.dashboard{display:grid;grid-template-columns:minmax(380px,1.35fr) minmax(300px,1fr);gap:16px}.card{background:var(--panel);border-radius:15px;border:1px solid var(--line);padding:18px 20px;box-shadow:var(--shadow);min-width:0}.card h2{font-size:17px;margin:0 0 3px;font-weight:700;letter-spacing:-.2px}.card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:14px}.muted{color:var(--muted);font-size:12px;margin:0}.chip{font-size:11px;color:var(--accent);border:1px solid var(--line);background:var(--panel2);padding:5px 9px;border-radius:20px;white-space:nowrap}.timer{display:flex;flex-direction:column;min-height:365px}.timer-head{display:flex;justify-content:space-between;align-items:center;gap:8px}.tabs{display:flex;gap:4px;background:var(--bg);padding:4px;border-radius:10px}.tabs button{background:transparent;border:0;color:var(--muted);padding:8px 10px;font-size:12px}.tabs .active{color:var(--accent);background:var(--panel2)}.timer-inner{flex:1;display:flex;align-items:center;justify-content:center;padding:12px}.dial{position:relative;display:grid;place-items:center;width:226px;height:226px}.dial svg{width:100%;height:100%;position:absolute;inset:0;fill:transparent;stroke-width:8}.track{stroke:var(--track)}.arc{stroke:var(--accent);stroke-linecap:round;stroke-dasharray:678.584;stroke-dashoffset:0;transition:stroke-dashoffset .35s linear}.dial-center{text-align:center;position:relative;z-index:1}.dial-center #timerlabel{font-size:12px;color:var(--accent);font-weight:650}.dial-center #clock{font-size:51px;line-height:1.2;font-weight:700;letter-spacing:-3px;font-variant-numeric:tabular-nums}.dial-center #timerstate{font-size:11px;color:var(--muted)}.timer-actions{display:flex;justify-content:center;gap:8px}.timer-actions .primary{min-width:155px}.selection{display:flex;align-items:center;gap:10px;margin-top:14px;border-top:1px solid var(--line);padding-top:12px}.selection span{white-space:nowrap}.selection select{flex:1;min-width:0}.tasklist{margin-top:12px;max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:6px}.taskrow{display:flex;align-items:center;gap:9px;padding:9px 7px;border-bottom:1px solid var(--line)}.taskrow .tasktext{flex:1;min-width:0}.tasktext b{display:block;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tasktext small{font-size:11px;color:var(--muted)}.taskrow.done b{text-decoration:line-through;color:var(--muted)}.taskrow button{padding:5px 7px;font-size:12px}.taskrow .remove,.note-row button{background:transparent;border:0;color:var(--muted)}input,select{background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:10px 11px;outline:none;min-width:0}input:focus,select:focus,button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}input[type=checkbox]{accent-color:var(--accent);height:17px;width:17px;flex:none}#taskform input{width:100%}.addrow{display:flex;gap:7px;margin-top:7px}.addrow input{flex:1}.empty{color:var(--muted);font-size:12px;text-align:center;padding:26px 4px}.metrics{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin:14px 0 18px}.metrics div{padding:9px;background:var(--panel2);border-radius:9px}.metrics strong{display:block;font-size:24px;letter-spacing:-.8px;line-height:1.2}.metrics small{font-size:11px;color:var(--muted)}.goal-row{display:flex;align-items:center;justify-content:space-between;color:var(--muted);font-size:12px;margin:7px 0}.goal-row b{color:var(--text)}.progress{height:7px;border-radius:20px;background:var(--track);overflow:hidden}.progress span{display:block;background:var(--accent);height:100%;width:0;border-radius:20px}.notes form{display:flex;gap:6px}.notes input{flex:1}.notelist{max-height:100px;overflow:auto;margin-top:8px}.note-row{display:flex;align-items:center;gap:6px;padding:5px 4px;border-top:1px solid var(--line);font-size:12px}.note-row span{flex:1;overflow-wrap:anywhere}.history-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px}.week{display:grid;grid-template-columns:repeat(7,1fr);gap:9px;align-items:end;margin:20px 0 10px;height:160px}.bar{display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end}.bar .amount{font-size:10px;color:var(--muted)}.bar .stick{background:var(--accent);border-radius:5px 5px 2px 2px;width:65%;min-height:3px}.bar small{font-size:11px;color:var(--muted)}.categories{margin-top:20px;display:flex;flex-direction:column;gap:13px}.catlabel{display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px}.logcard{margin-bottom:16px}.session-row{display:grid;grid-template-columns:1fr 130px 90px 100px;gap:10px;padding:12px 0;border-bottom:1px solid var(--line);font-size:13px;align-items:center}.session-row small{display:block;color:var(--muted);font-size:11px}.settings-form{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px}.settings-form label{display:flex;flex-direction:column;gap:5px;font-size:12px;color:var(--muted)}.settings-form .checkbox{flex-direction:row;align-items:center}.backup{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 14px}.privacybox{background:var(--panel2);padding:14px;margin-top:18px;border-radius:10px}.privacybox p{font-size:12px;color:var(--muted);margin:8px 0 0}footer{max-width:1320px;padding:0 24px 20px;margin:auto;display:flex;justify-content:space-between;color:var(--muted);font-size:11px}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}[hidden]{display:none!important}#toast{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:var(--panel2);border:1px solid var(--accent);border-radius:10px;padding:12px 18px;color:var(--text);box-shadow:var(--shadow);z-index:10;max-width:90vw}.focus-only .top,.focus-only .heading,.focus-only .tasks,.focus-only .stats,.focus-only .notes,.focus-only footer{display:none}.focus-only .dashboard{display:grid;grid-template-columns:1fr}.focus-only main{max-width:920px;padding:30px}.focus-only .timer{min-height:80vh}.focus-only .dial{width:350px;height:350px}.focus-only .dial-center #clock{font-size:80px}.focus-only #focus-exit{display:block}.focus-only .timer-head{justify-content:center}.focus-only .selection{justify-content:center}.focus-only .selection select{max-width:450px}@media(max-width:790px){.top{flex-wrap:wrap;gap:8px;height:auto;padding:12px}.top nav{order:3;width:100%;justify-content:center}.local{display:none}.dashboard,.history-grid{grid-template-columns:1fr}.heading h1{font-size:24px}.heading{align-items:flex-start}.heading button{font-size:11px;padding:9px}.timer-head{flex-wrap:wrap}.session-row{grid-template-columns:1fr 85px 65px;font-size:12px}.session-row .complete{display:none}main{padding:18px 12px}.settings-form{grid-template-columns:1fr}.focus-only .dial{width:260px;height:260px}}\n\n.focus-exit{display:none}.focus-only .focus-exit{display:block}\n/* v1.1: planificador, agenda y análisis */\n.planner-summary{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:16px}.mini{display:flex;flex-direction:column;gap:6px;box-shadow:none}.mini span{font-size:12px;color:var(--muted)}.mini strong{font-size:26px;letter-spacing:-.5px}.planner-card{min-height:340px}.planner-tools{display:flex;gap:10px;justify-content:space-between;align-items:center;padding:10px 0 14px}.plan-tabs{display:flex;gap:4px;flex-wrap:wrap}.plan-tabs button{padding:7px 10px;background:transparent;color:var(--muted);border-color:transparent}.plan-tabs button.active{background:var(--panel2);border-color:var(--line);color:var(--accent)}.planner-tools input{max-width:230px;width:100%}.plan-row{display:grid;grid-template-columns:26px minmax(150px,1.35fr) minmax(95px,.55fr) minmax(110px,.8fr) 100px auto;gap:10px;padding:12px 0;border-top:1px solid var(--line);align-items:center}.plan-row.done{opacity:.65}.plan-row.done .plan-title{text-decoration:line-through}.plan-main{min-width:0}.plan-title{font-size:14px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.plan-main small,.plan-date small{display:block;color:var(--muted);font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.plan-date{font-size:12px}.priority{display:inline-flex;font-size:11px;padding:3px 8px;border-radius:20px;border:1px solid var(--line);width:max-content;align-items:center;gap:5px}.priority:before{content:\"\";width:7px;height:7px;border-radius:50%;background:var(--muted)}.priority.high{color:var(--danger)}.priority.high:before{background:var(--danger)}.priority.low:before{background:var(--accent)}.overdue{color:var(--danger)}.plan-actions{display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end}.plan-actions button{padding:6px 8px;font-size:11px}.plan-actions .danger{color:var(--danger)}.plan-time{font-size:12px;font-variant-numeric:tabular-nums}.plan-time small{display:block;color:var(--muted);font-size:10px}.plan-time .progress{height:4px;margin-top:6px}.heatmap{display:grid;grid-template-columns:repeat(14,1fr);gap:6px;margin-top:20px}.heatcell{height:25px;border-radius:5px;position:relative;background:var(--track);border:1px solid var(--line)}.heatcell[data-level=\"1\"],.heat-legend i[data-level=\"1\"]{background:color-mix(in srgb,var(--accent) 30%,var(--track))}.heatcell[data-level=\"2\"],.heat-legend i[data-level=\"2\"]{background:color-mix(in srgb,var(--accent) 52%,var(--track))}.heatcell[data-level=\"3\"],.heat-legend i[data-level=\"3\"]{background:color-mix(in srgb,var(--accent) 76%,var(--track))}.heatcell[data-level=\"4\"],.heat-legend i[data-level=\"4\"]{background:var(--accent)}.heat-legend{display:flex;gap:5px;align-items:center;justify-content:flex-end;margin-top:12px;color:var(--muted);font-size:10px}.heat-legend i{display:block;width:12px;height:12px;border-radius:3px;background:var(--track)}.insights .categories{max-height:185px;overflow:auto}.session-row{grid-template-columns:1fr 130px 80px 100px 40px}.session-row button{padding:4px 8px;background:transparent;color:var(--muted)}#taskdialog{width:min(540px,95vw);background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:16px;padding:24px;box-shadow:0 20px 70px #0008}#taskdialog::backdrop{background:#0009}#taskdialog label{display:flex;flex-direction:column;gap:5px;margin-bottom:12px;color:var(--muted);font-size:12px}#taskdialog input,#taskdialog textarea,#taskdialog select{width:100%;font:inherit}#taskdialog textarea{background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:10px;resize:vertical}#taskdialog .edit-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}.dialog-actions{display:flex;gap:8px;justify-content:flex-end}.top nav{gap:2px}.nav{padding:8px 11px}.timer-head .tabs button{padding:7px 8px}.timer-head .tabs{flex-wrap:wrap}.taskrow small{line-height:1.3}.note-row button{font-size:11px;padding:5px 6px}\n@media(max-width:1000px){.plan-row{grid-template-columns:20px 1fr 70px 100px auto;gap:7px}.plan-time{display:none}.plan-actions button{padding:5px}.top{gap:12px}.top-right{gap:7px}.brand small{display:none}}@media(max-width:760px){.planner-summary{grid-template-columns:1fr 1fr}.planner-tools{flex-direction:column;align-items:flex-start}.plan-row{grid-template-columns:20px 1fr 80px;gap:6px}.plan-row .plan-date,.plan-row .plan-actions{grid-column:2/4}.plan-row .plan-actions{justify-content:flex-start}.plan-actions button{padding:7px}.session-row{grid-template-columns:1fr 75px 60px 32px}.heatmap{grid-template-columns:repeat(7,1fr)}.timer-head .tabs button{font-size:11px}}\n.preset-row{display:flex;justify-content:center;align-items:center;gap:7px;margin-top:12px}.preset-row button{font-size:11px;padding:5px 8px;background:transparent}.preset-row button.active{color:var(--accent);border-color:var(--accent)}.conflict-banner{background:var(--panel2);border:1px solid var(--danger);color:var(--danger);border-radius:9px;padding:10px 12px;margin-bottom:7px;font-size:12px}.plan-row.conflict{border-left:3px solid var(--danger);padding-left:7px}.review-layout{display:grid;grid-template-columns:minmax(260px,.8fr) minmax(320px,1.2fr);gap:16px}.review-summary>input{width:100%;margin:14px 0}.review-metrics{display:grid;gap:9px;margin-bottom:18px}.review-metrics div{background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:12px}.review-metrics strong{display:block;font-size:24px}.review-metrics small{font-size:12px;color:var(--muted)}.review-summary h3{margin:22px 0 8px;font-size:13px}.review-summary .notelist{max-height:235px}.review-editor form label{display:flex;flex-direction:column;gap:5px;color:var(--muted);font-size:12px;margin-bottom:12px}.review-editor textarea{width:100%;resize:vertical;min-height:64px;background:var(--bg);border:1px solid var(--line);border-radius:8px;color:var(--text);font:inherit;padding:10px}.review-editor textarea:focus{outline:2px solid var(--accent)}.review-editor select{max-width:220px}.review-item{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 3px;border-top:1px solid var(--line)}.review-item button{padding:6px 10px}.review-item span{font-size:12px;color:var(--muted)}.plan-row .plan-actions{max-width:290px}.timer{min-height:388px}.top nav{gap:0}.nav{padding:8px 9px}@media(max-width:790px){.review-layout{grid-template-columns:1fr}.nav{font-size:11px;padding:6px 8px}.review-editor{padding:16px}.preset-row{gap:4px}}\n</style></head><body>\n<header class=\"top\"><div class=\"brand\"><img src=\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3QgeD0iMiIgeT0iMiIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiByeD0iMTUiIGZpbGw9IiNhNmU1YmUiLz48Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIxOSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMTUzOTJhIiBzdHJva2Utd2lkdGg9IjUiLz48cGF0aCBkPSJNMzIgMTl2MTNsMTAgNiIgc3Ryb2tlPSIjMTUzOTJhIiBzdHJva2Utd2lkdGg9IjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgZmlsbD0ibm9uZSIvPjxjaXJjbGUgY3g9IjMyIiBjeT0iMzIiIHI9IjMiIGZpbGw9IiMxNTM5MmEiLz48L3N2Zz4K\" alt=\"\"><span>NEXUS <b>DEEP FOCUS</b><small>ESPACIO DE CONCENTRACIÓN</small></span></div><nav aria-label=\"Navegación\"><button class=\"nav active\" data-view=\"focus\">Enfoque</button><button class=\"nav\" data-view=\"planner\">Planificador</button><button class=\"nav\" data-view=\"history\">Historial</button><button class=\"nav\" data-view=\"review\">Revisión</button><button class=\"nav\" data-view=\"settings\">Ajustes</button></nav><div class=\"top-right\"><span class=\"local\"><i></i> Datos locales</span><button hidden id=\"exit\" title=\"Cerrar el motor local\">Salir</button></div></header>\n<main>\n<section id=\"focus-view\"><div class=\"heading\"><div><p class=\"date\" id=\"date\"></p><h1>Tu tiempo, tu enfoque.</h1><p class=\"subtitle\">Dale espacio a lo que importa.</p></div><button id=\"fullscreen\" class=\"outline\">⛶ Modo enfoque</button></div>\n<div class=\"dashboard\">\n<article class=\"timer card\"><div class=\"timer-head\"><div class=\"tabs\" id=\"modes\"><button data-mode=\"focus\" class=\"active\">Concentración</button><button data-mode=\"flow\">Flujo libre</button><button data-mode=\"short\">Pausa corta</button><button data-mode=\"long\">Pausa larga</button></div><span id=\"cycle\" class=\"muted\">Ciclo 1 / 4</span><button id=\"focus-exit\" class=\"focus-exit\">Salir de enfoque</button></div>\n<div class=\"timer-inner\"><div class=\"dial\"><svg viewBox=\"0 0 240 240\" aria-hidden=\"true\"><circle cx=\"120\" cy=\"120\" r=\"108\" class=\"track\"/><circle cx=\"120\" cy=\"120\" r=\"108\" class=\"arc\" id=\"arc\" transform=\"rotate(-90 120 120)\"/></svg><div class=\"dial-center\"><div id=\"timerlabel\">Concentración</div><div id=\"clock\" role=\"timer\" aria-live=\"off\">25:00</div><div id=\"timerstate\">Listo para empezar</div></div></div></div>\n<div class=\"timer-actions\"><button id=\"start\" class=\"primary\">▶ Iniciar sesión</button><button id=\"reset\" title=\"Restablecer\">↻</button><button id=\"finish\" title=\"Terminar y registrar tiempo\">Finalizar</button></div><div class=\"preset-row\"><span class=\"muted\">Sesión rápida</span><button data-preset=\"25\">25 min</button><button data-preset=\"50\">50 min</button><button data-preset=\"90\">90 min</button></div><div class=\"selection\"><span class=\"muted\">Enfoque actual</span><select id=\"taskselect\" aria-label=\"Tarea de enfoque\"></select></div>\n</article>\n<article class=\"tasks card\"><div class=\"card-head\"><div><h2>Tu lista de tareas</h2><p class=\"muted\" id=\"taskcount\">0 pendientes</p></div><button class=\"linklike\" data-view=\"planner\">Gestionar ›</button><span class=\"chip\" id=\"completed\">0 listas</span></div>\n<form id=\"taskform\"><label for=\"tasktitle\" class=\"sr\">Nueva tarea</label><input id=\"tasktitle\" maxlength=\"120\" placeholder=\"¿Qué vas a trabajar?\" required><div class=\"addrow\"><input id=\"category\" maxlength=\"60\" placeholder=\"Área (ej. Derecho)\"><button class=\"primary\" type=\"submit\">＋ Añadir</button></div></form><div id=\"tasklist\" class=\"tasklist\"></div></article>\n<article class=\"stats card\"><div class=\"card-head\"><div><h2>Hoy</h2><p class=\"muted\">Tu progreso de concentración</p></div><button class=\"linklike\" data-view=\"history\">Ver historial ›</button></div><div class=\"metrics\"><div><strong id=\"todaymin\">0</strong><small>Minutos</small></div><div><strong id=\"todaycount\">0</strong><small>Sesiones</small></div><div><strong id=\"streak\">0</strong><small>Días de racha</small></div></div><div class=\"goal-row\"><span>Meta diaria</span><b id=\"goaltext\">0 / 120 min</b></div><div class=\"progress\"><span id=\"goalbar\"></span></div></article>\n<article class=\"notes card\"><div class=\"card-head\"><div><h2>Estacionar distracciones</h2><p class=\"muted\">Anota lo que surge y vuelve al trabajo.</p></div></div><form id=\"noteform\"><input id=\"notetext\" placeholder=\"Algo para revisar después…\" maxlength=\"400\" required><button class=\"primary\" type=\"submit\">Guardar</button></form><div id=\"notelist\" class=\"notelist\"></div></article>\n</div></section>\n<section id=\"planner-view\" hidden><div class=\"heading\"><div><p class=\"date\">Organiza tu jornada</p><h1>Planifica antes de empezar.</h1><p class=\"subtitle\">Prioriza tus tareas, estima el tiempo y reserva un bloque de trabajo.</p></div><button class=\"primary\" id=\"newtask\">＋ Nueva tarea</button></div>\n<div class=\"planner-summary\"><div class=\"card mini\"><span>Pendientes para hoy</span><strong id=\"plan-today\">0</strong></div><div class=\"card mini\"><span>Tiempo estimado hoy</span><strong id=\"plan-estimate\">0 min</strong></div><div class=\"card mini\"><span>Vencidas</span><strong id=\"plan-overdue\">0</strong></div><div class=\"card mini\"><span>Completadas</span><strong id=\"plan-done\">0</strong></div></div>\n<article class=\"card planner-card\"><div class=\"card-head\"><div><h2>Agenda de trabajo</h2><p class=\"muted\">Los bloques son locales; puedes exportar las citas a tu calendario.</p></div><button id=\"ics\">↓ Exportar calendario (.ics)</button></div><div class=\"planner-tools\"><div class=\"plan-tabs\" id=\"planfilter\"><button class=\"active\" data-filter=\"today\">Hoy</button><button data-filter=\"upcoming\">Próximas</button><button data-filter=\"inbox\">Sin fecha</button><button data-filter=\"all\">Todas</button><button data-filter=\"done\">Listas</button></div><input id=\"plansearch\" type=\"search\" placeholder=\"Buscar tarea o área\" aria-label=\"Buscar tareas\"></div><div id=\"conflicts\" class=\"conflict-banner\" hidden></div><div id=\"planlist\"></div></article>\n<dialog id=\"taskdialog\"><form id=\"editform\"><div class=\"card-head\"><div><h2 id=\"editheading\">Nueva tarea</h2><p class=\"muted\">Define el trabajo y su prioridad.</p></div><button id=\"closeedit\" type=\"button\" aria-label=\"Cerrar\">×</button></div><label>Tarea<input id=\"edit-title\" maxlength=\"120\" required></label><div class=\"edit-grid\"><label>Área<input id=\"edit-category\" maxlength=\"60\" placeholder=\"Derecho, estudio, personal\"></label><label>Prioridad<select id=\"edit-priority\"><option value=\"normal\">Normal</option><option value=\"high\">Alta</option><option value=\"low\">Baja</option></select></label><label>Vencimiento<input id=\"edit-due\" type=\"date\"></label><label>Duración prevista (min)<input id=\"edit-estimate\" type=\"number\" min=\"5\" max=\"720\" required></label><label>Fecha de trabajo<input id=\"edit-plan\" type=\"date\"></label><label>Hora (opcional)<input id=\"edit-time\" type=\"time\"></label></div><label>Notas<textarea id=\"edit-notes\" maxlength=\"1200\" rows=\"3\" placeholder=\"Próximo paso, referencia, instrucciones…\"></textarea></label><div class=\"dialog-actions\"><button type=\"button\" id=\"editcancel\">Cancelar</button><button type=\"submit\" class=\"primary\">Guardar tarea</button></div></form></dialog></section>\n<section id=\"history-view\" hidden><div class=\"heading\"><div><p class=\"date\">Tu actividad</p><h1>Constancia y progreso</h1><p class=\"subtitle\">Sesiones registradas en este equipo.</p></div><button class=\"outline\" id=\"csv\">↓ Exportar CSV</button></div><div class=\"history-grid\"><article class=\"card\"><h2>Últimos 7 días</h2><div id=\"week\" class=\"week\"></div><p class=\"muted\" id=\"weektotal\"></p></article><article class=\"card\"><h2>Tiempo por área · últimos 7 días</h2><div id=\"categories\" class=\"categories\"></div></article></div><div class=\"history-grid insights\"><article class=\"card\"><div class=\"card-head\"><div><h2>Constancia · 28 días</h2><p class=\"muted\">Más intensidad indica más tiempo concentrado.</p></div><span class=\"chip\" id=\"monthtotal\">0 min</span></div><div class=\"heatmap\" id=\"heatmap\"></div><div class=\"heat-legend\"><span>Menos</span><i data-level=\"0\"></i><i data-level=\"1\"></i><i data-level=\"2\"></i><i data-level=\"3\"></i><i data-level=\"4\"></i><span>Más</span></div></article><article class=\"card\"><h2>Tiempo por tarea · 7 días</h2><div id=\"taskinsights\" class=\"categories\"></div></article></div><article class=\"card logcard\"><div class=\"card-head\"><h2>Sesiones recientes</h2><select id=\"historyfilter\" aria-label=\"Filtrar historial\"><option value=\"7\">7 días</option><option value=\"30\">30 días</option><option value=\"all\">Todo</option></select></div><div id=\"sessionlist\"></div></article></section>\n<section id=\"review-view\" hidden><div class=\"heading\"><div><p class=\"date\">Cierre de jornada</p><h1>Revisa lo que avanzaste.</h1><p class=\"subtitle\">Registra resultados, obstáculos y el siguiente paso, sin salir de tu espacio de trabajo.</p></div><button id=\"review-export\" class=\"outline\">↓ Exportar resumen</button></div>\n<div class=\"review-layout\"><article class=\"card review-summary\"><h2>Resumen del día</h2><label class=\"sr\" for=\"review-date\">Fecha</label><input id=\"review-date\" type=\"date\"><div class=\"review-metrics\"><div><strong id=\"review-min\">0 min</strong><small>Tiempo concentrado</small></div><div><strong id=\"review-sessions\">0</strong><small>Sesiones registradas</small></div><div><strong id=\"review-tasks\">0 / 0</strong><small>Tareas del día listas actualmente</small></div></div><p class=\"muted\" id=\"review-goal\"></p><div class=\"progress\"><span id=\"review-progress\"></span></div><h3>Revisiones guardadas</h3><div id=\"review-list\" class=\"notelist\"></div></article>\n<article class=\"card review-editor\"><div class=\"card-head\"><div><h2>Tu revisión</h2><p class=\"muted\">Solo se guarda cuando pulsas Guardar.</p></div></div><form id=\"review-form\"><label>Valoración de la jornada<select id=\"review-rating\"><option value=\"1\">1 · Difícil</option><option value=\"2\">2 · irregular</option><option value=\"3\">3 · normal</option><option value=\"4\">4 · buena</option><option value=\"5\">5 · excelente</option></select></label><label>¿Qué lograste?<textarea id=\"review-wins\" rows=\"3\" maxlength=\"2000\" placeholder=\"Escribe los resultados concretos…\"></textarea></label><label>¿Qué te distrajo o bloqueó?<textarea id=\"review-blockers\" rows=\"3\" maxlength=\"2000\"></textarea></label><label>Próximo paso<textarea id=\"review-next\" rows=\"3\" maxlength=\"2000\" placeholder=\"Primera acción para mañana…\"></textarea></label><div class=\"dialog-actions\"><button type=\"button\" id=\"review-delete\">Eliminar revisión</button><button class=\"primary\" type=\"submit\">Guardar revisión</button></div></form></article></div></section>\n<section id=\"settings-view\" hidden><div class=\"heading\"><div><p class=\"date\">Personalización</p><h1>Tu ritmo de trabajo</h1><p class=\"subtitle\">Configura las sesiones y protege tu historial.</p></div></div><div class=\"history-grid\"><article class=\"card\"><h2>Temporizador</h2><p class=\"muted\">Los cambios de duración se aplican a la siguiente sesión.</p><form id=\"settingsform\" class=\"settings-form\"><label>Concentración (min)<input id=\"focus_minutes\" type=\"number\" min=\"1\" max=\"180\" required></label><label>Límite de flujo libre (min)<input id=\"flow_minutes\" type=\"number\" min=\"15\" max=\"180\" required></label><label>Pausa corta (min)<input id=\"short_minutes\" type=\"number\" min=\"1\" max=\"60\" required></label><label>Pausa larga (min)<input id=\"long_minutes\" type=\"number\" min=\"1\" max=\"120\" required></label><label>Pausa larga cada (sesiones)<input id=\"long_every\" type=\"number\" min=\"2\" max=\"12\" required></label><label>Meta diaria (min)<input id=\"daily_goal\" type=\"number\" min=\"15\" max=\"720\" required></label><label>Tema<select id=\"theme\"><option value=\"dark\">Oscuro</option><option value=\"light\">Claro</option></select></label><label class=\"checkbox\"><input type=\"checkbox\" id=\"sound\"> Aviso sonoro al terminar</label><button type=\"submit\" class=\"primary\">Guardar ajustes</button><button id=\"notifyperm\" type=\"button\" class=\"outline\">Activar notificaciones</button></form></article><article class=\"card\"><h2>Datos y privacidad</h2><p class=\"muted\">Tu historial y tus tareas se guardan localmente. No se requiere cuenta ni conexión.</p><div class=\"backup\"><button id=\"backup\">↓ Descargar copia JSON</button><button id=\"restore\">↑ Restaurar copia JSON</button><input id=\"restorefile\" type=\"file\" accept=\".json,application/json\" hidden></div><p class=\"muted\">El respaldo contiene tus tareas y notas. Guárdalo en un lugar privado. Restaurar reemplaza el historial actual.</p><div class=\"privacybox\"><b>Modo ligero</b><p>Sin dependencias de terceros, sin llamadas externas, sin servicios al iniciar Windows. Usa el navegador que ya tienes.</p><p>El plan y la hora del reloj se guardan en este perfil de navegador. Descarga una copia JSON antes de cambiar de equipo.</p></div></article></div></section>\n</main><footer><span>Deep Focus · v1.3.0</span><span id=\"connection\">Motor local activo</span></footer><div id=\"toast\" role=\"status\" hidden></div></body></html>\n",run:function(document,window){
"use strict";
const $=id=>document.getElementById(id), token=document.querySelector('meta[name="nexus-token"]').content;
let state=null, syncAt=0, pending=false, paused=false, toastTimer, audioContext=null, lastSettings="", view="focus", lastDay="";
const modes={focus:"Concentración",flow:"Flujo libre",short:"Pausa corta",long:"Pausa larga"};
let plannerFilter="today",editing=null,loadedReviewDate="";const priorityNames={high:"Alta",normal:"Normal",low:"Baja"};
function toast(s){$("toast").textContent=s;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,5000);}
const storageKey='focus15',kinds={focus:'focus_minutes',short:'short_minutes',long:'long_minutes',flow:'flow_minutes'};
const fresh=()=>({version:3,settings:{focus_minutes:25,flow_minutes:180,short_minutes:5,long_minutes:15,long_every:4,daily_goal:120,sound:true,theme:'light'},tasks:[],sessions:[],distractions:[],reviews:[],cycle:0,timer:{mode:'focus',status:'idle',remaining:1500,duration:1500,end:null,task:null,started:null}});
const int=(x,a,b)=>{NX.ok(Number.isInteger(x)&&x>=a&&x<=b,'Número fuera del intervalo permitido.');return x};
function dateOK(x){
 if(!x)return '';
 NX.ok(typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&new Date(x+'T00:00:00Z').toISOString().startsWith(x),'Fecha incorrecta.');return x
}
function str(x,n,req=false){NX.ok(typeof x==='string'&&x.length<=n&&(!req||x.trim()),'Revisa el contenido de los campos.');return x.trim()}
function taskFields(o){
 const a={category:'General',priority:'normal',due:'',plan:'',time:'',estimate:25,notes:'',...o};
 NX.ok(['high','normal','low'].includes(a.priority)&&(!a.time||/^([01]\d|2[0-3]):[0-5]\d$/.test(a.time)),'Verifica la prioridad o la hora.');
 return {title:str(a.title,120,true),category:str(a.category,60)||'General',priority:a.priority,plan:dateOK(a.plan),due:dateOK(a.due),time:a.plan?a.time:'',estimate:int(a.estimate,5,720),notes:str(a.notes,1200)}
}
function valid(d){
 NX.ok(d?.version===3&&d.settings&&d.timer,'Se requiere una copia de Deep Focus versión 3.');
 const s=d.settings,t=d.timer;
 for(const [k,lo,hi] of [['focus_minutes',1,180],['flow_minutes',15,180],['short_minutes',1,60],['long_minutes',1,120],['long_every',2,12],['daily_goal',15,720]])int(s[k],lo,hi);
 NX.ok(typeof s.sound==='boolean'&&['light','dark'].includes(s.theme));int(d.cycle,0,1000000);
 for(let [key,max] of [['tasks',500],['sessions',25000],['reviews',3660],['distractions',5000]]){
  let list=d[key];NX.ok(Array.isArray(list)&&list.length<=max,'Límite de registros o formato incorrecto.');let ids=new Set();
  for(const v of list){
   let k=key==='reviews'?dateOK(v.date):str(v.id,80,true);
   NX.ok(k&&!ids.has(k)&&/^[a-z0-9_-]+$/i.test(k),'Registro repetido o inválido.');ids.add(k);
   if(key==='tasks'){NX.ok(typeof v.done==='boolean');Object.assign(v,taskFields(v))}
   if(key==='reviews'){for(let a of ['wins','blockers','next'])str(v[a],2000);int(v.rating,1,5)}
   if(key==='distractions'){str(v.text,400,true);NX.ok(Number.isFinite(v.at))}
   if(key==='sessions'){str(v.title,120);str(v.category,60);NX.ok(['focus','flow'].includes(v.mode)&&Number.isFinite(v.start)&&Number.isFinite(v.end)&&v.start>=0&&v.end>=v.start&&v.end<=4102444800&&v.seconds>0&&v.seconds<=10800&&typeof v.complete==='boolean')}
  }
 }
 NX.ok(Object.hasOwn(kinds,t.mode)&&['idle','running','paused'].includes(t.status)&&(t.task===null||d.tasks.some(v=>v.id===t.task)));
 int(t.duration,60,10800);int(t.remaining,0,t.duration);
 NX.ok(t.status==='running'?Number.isFinite(t.end)&&t.end>=t.started&&t.end<4102444800:t.end===null);
 NX.ok(t.status==='idle'||(Number.isFinite(t.started)&&t.started>=0));
 NX.ok(NX.enc(JSON.stringify(d)).length<15000000,'Historial demasiado grande. Guarda una copia antes de continuar.');return d
}
async function call(path,body){
 let row=await NX.get(storageKey),rev=row?._rev||0,d=row?.data||fresh(),t=d.timer,now=Date.now()/1000,write=false;
 const rem=()=>t.status==='running'?Math.min(t.duration,Math.max(0,Math.ceil(t.end-now))):t.remaining;
 const reset=(mode=t.mode,task=t.task)=>{let len=d.settings[kinds[mode]]*60;t=d.timer={mode,status:'idle',task,duration:len,remaining:len,end:null,started:null}};
 const end=complete=>{
  let task=d.tasks.find(a=>a.id===t.task),seconds=t.duration-(complete?0:rem()),mode=t.mode;
  if(['focus','flow'].includes(mode)&&seconds>0){
   d.sessions.push({id:uid(),start:Math.min(t.started,now),end:complete?t.end:now,seconds,task:t.task,title:task?.title||'Enfoque libre',category:task?.category||'General',complete:complete||mode==='flow',mode});
   d.sessions=d.sessions.slice(-25000);if(mode==='focus'&&complete)d.cycle=(d.cycle+1)%1000000
  }
  reset(mode==='flow'?(seconds>=3600?'long':'short'):mode==='focus'&&complete?(d.cycle%d.settings.long_every===0?'long':'short'):'focus');write=true
 };
 if(t.status==='running'&&now>=t.end)end(true);
 if(body&&body.revision!==rev)throw Object.assign(Error('Los datos cambiaron. Revisa y vuelve a intentar.'),{status:409});
 let restore=false;
 if(body&&!write){
  const {kind,payload:p}=body,task=d.tasks.find(x=>x.id===p.id),check=NX.ok;
  const addTask=o=>d.tasks.push({id:uid(),done:false,...taskFields(o)});
  switch(kind){
   case 'start':check(t.status!=='running'&&t.remaining>0);t.started??=now;t.end=now+t.remaining;t.status='running';break;
   case 'pause':check(t.status==='running');t.remaining=rem();t.status='paused';t.end=null;break;
   case 'reset':reset();break;
   case 'finish':check(t.status!=='idle');end(false);break;
   case 'mode':check(t.status==='idle');reset(p.mode);break;
   case 'select':check(t.status==='idle'&&(!p.id||task));t.task=p.id||null;break;
   case 'settings':{let prev=d.settings[kinds[t.mode]];Object.assign(d.settings,p);if(t.status==='idle'&&prev!==d.settings[kinds[t.mode]])reset();break}
   case 'add_task':addTask(p);break;
   case 'edit_task':case 'plan_task':check(task);Object.assign(task,taskFields({...task,...p}));break;
   case 'move_task':{check(task);const i=d.tasks.indexOf(task),j=i+p.delta;if(d.tasks[j])[d.tasks[i],d.tasks[j]]=[d.tasks[j],d.tasks[i]];break}
   case 'toggle_task':check(task);task.done=!task.done;break;
   case 'duplicate_task':check(task);addTask({...task,plan:p.plan||'',time:p.time||'',due:p.due||''});break;
   case 'delete_task':check(task);if(t.task===p.id){check(t.status==='idle','Termina el bloque primero.');t.task=null}d.tasks=d.tasks.filter(x=>x!==task);break;
   case 'review':d.reviews=d.reviews.filter(x=>x.date!==p.date);d.reviews.push(p);break;
   case 'delete_review':d.reviews=d.reviews.filter(x=>x.date!==p.date);break;
   case 'note':d.distractions.push({id:uid(),text:str(p.text,400,true),at:now});break;
   case 'note_to_task':{let n=check(d.distractions.find(x=>x.id===p.id));addTask({title:n.text.slice(0,120),notes:n.text,category:'Bandeja'})}
   case 'delete_note':d.distractions=d.distractions.filter(x=>x.id!==p.id);break;
   case 'delete_session':d.sessions=d.sessions.filter(x=>x.id!==p.id);break;
   case 'restore':check(t.status==='idle','Restablece el reloj antes de restaurar.');d=valid(p.data);t=d.timer;restore=true;break;
   default:throw Error('Acción desconocida.')
  }
  write=true
 }
 if(write){
  const updates=[['meta',storageKey,{data:valid(d),_rev:rev+1}]];
  if(restore&&row)updates.push(['meta','focusAntes',row]);
  await NX.commit(updates,['meta',storageKey,row?._rev]);rev++
 }
 if(screen!=='focus'&&t.status==='running')document.getElementById('connection').textContent='Sesión en curso';
 return {revision:rev,remaining:rem(),server_now:now,...(path==='state?revision='+rev?{}:{data:d})}
}

const fmin=s=>Math.round(s/60), fmt=n=>String(n).padStart(2,"0");
function dayKey(t){let d=new Date(t*1000);return d.getFullYear()+"-"+fmt(d.getMonth()+1)+"-"+fmt(d.getDate());}
function days(n){let d=new Date();d.setHours(0,0,0,0);let r=[];for(let i=n-1;i>=0;i--){let x=new Date(d);x.setDate(d.getDate()-i);r.push(x);}return r;}
function recent(n){const first=dayKey(days(n)[0].getTime()/1000);return state.data.sessions.filter(x=>dayKey(x.end)>=first);}
function minutes(list){return list.reduce((s,x)=>s+x.seconds,0);}
function dateStr(t){return new Date(t*1000).toLocaleString("es-CO",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"});}
function el(tag,cls,text){let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function empty(id,text){$(id).replaceChildren(el("div","empty",text));}
function primeSound(){try{if(!audioContext){const C=window.AudioContext||window.webkitAudioContext;if(C)audioContext=new C();}audioContext?.resume().catch(()=>{});}catch{}}
function bell(){if(!state.data.settings.sound||!audioContext)return;try{let o=audioContext.createOscillator(),g=audioContext.createGain();o.frequency.value=660;o.type="sine";g.gain.setValueAtTime(.04,audioContext.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.6);o.connect(g);g.connect(audioContext.destination);o.start();o.stop(audioContext.currentTime+.6);}catch{}}
function adopt(s,notify=false){const old=state?.data.timer;state=s;syncAt=performance.now();$("connection").textContent="Motor local activo";render();if(notify&&old?.status==="running"&&s.data.timer.status==="idle"){bell();toast("Sesión terminada. "+modes[s.data.timer.mode]+" lista.");if("Notification" in window&&Notification.permission==="granted"){try{new Notification("Nexus Deep Focus",{body:"Sesión terminada. "+modes[s.data.timer.mode]+" lista."});}catch{}}}}
let refreshing=null;
async function refresh(){
 if(pending||paused||refreshing)return;
 refreshing=call(state?.revision!=null?"state?revision="+state.revision:"state");
 try{
   const snapshot=await refreshing;
   if(snapshot.data)adopt(snapshot,true);
   else{state={...state,...snapshot};syncAt=performance.now();$("connection").textContent="Motor local activo";tick()}
}catch(e){$("connection").textContent="Revisa el espacio libre y el acceso a los datos almacenados.";toast(e.message);}finally{refreshing=null;}}
async function act(kind,payload={}){
 if(refreshing)try{await refreshing}catch{}
 if(paused)return false;
 if(pending){toast("La acción anterior aún se está guardando.");return false;}
pending=true;try{adopt(await call("action",{kind,payload,revision:state?.revision}));return true;}catch(e){
 if(e.status===409){
  try{adopt(await call("state"),true)}catch{toast("No se pudo actualizar. Vuelve a abrir la aplicación.");return false}
 }
 toast(e.message);return false;
}finally{pending=false;}}
function tick(){if(!state||paused)return;const t=state.data.timer;let rem=t.status==="running"?Math.max(0,state.remaining-Math.floor((performance.now()-syncAt)/1000)):state.remaining;const shown=t.mode==="flow"?t.duration-rem:rem;$("clock").textContent=fmt(Math.floor(shown/60))+":"+fmt(shown%60);$("arc").style.strokeDashoffset=String(678.584*(t.mode==="flow"?rem/t.duration:1-rem/t.duration));notifyClock(t.status==='running'?$("clock").textContent:'');document.title=$("clock").textContent+" · Nexus Deep Focus";if(t.status==="running"&&rem===0)refresh();if(dayKey(Date.now()/1000)!==lastDay){lastDay=dayKey(Date.now()/1000);if(view==="focus")renderStats();else if(view==="planner")renderPlanner();else if(view==="history")renderHistory();}}
function render(){const d=state.data,t=d.timer;document.body.classList.toggle("light",d.settings.theme==="light");$("date").textContent=new Date().toLocaleDateString("es-CO",{weekday:"long",day:"numeric",month:"long",year:"numeric"});$("timerlabel").textContent=modes[t.mode];$("timerstate").textContent=t.status==="running"?"Sesión en curso":t.status==="paused"?"Sesión pausada":"Listo para empezar";$("start").textContent=t.status==="running"?"⏸ Pausar":t.status==="paused"?"▶ Continuar":"▶ Iniciar sesión";$("finish").disabled=t.status==="idle";$("finish").textContent=t.mode==="flow"?"Terminar flujo":"Finalizar";$("reset").disabled=t.status==="idle";$("cycle").textContent="Ciclo "+(d.cycle%d.settings.long_every+1)+" / "+d.settings.long_every;
 for(const b of document.querySelectorAll("[data-preset]")){b.disabled=t.status!=="idle";b.classList.toggle("active",t.mode==="focus"&&t.duration/60===Number(b.dataset.preset));}
 for(const b of document.querySelectorAll("[data-mode]")){b.classList.toggle("active",b.dataset.mode===t.mode);b.disabled=t.status!=="idle";}
 const sel=$("taskselect");sel.replaceChildren();let free=el("option",null,"Enfoque libre");free.value="";sel.append(free);for(const task of d.tasks.filter(x=>!x.done||x.id===t.task)){const op=el("option",null,task.title);op.value=task.id;sel.append(op);}sel.value=t.task||"";sel.disabled=t.status!=="idle";
 if(view==="focus"){renderTasks();renderNotes();renderStats();}else if(view==="history"){renderHistory();}else if(view==="planner"){renderPlanner();}else if(view==="review"){renderReview();}else if(view==="settings"){renderSettings();}tick();}
function renderTasks(){const tasks=state.data.tasks, target=$("tasklist");const count=tasks.filter(x=>!x.done).length;$("taskcount").textContent=count+" pendientes";$("completed").textContent=(tasks.length-count)+" listas";target.replaceChildren();if(!tasks.length){empty("tasklist","Añade tu primera tarea y elige en qué concentrarte.");return;}
 for(const t of [...tasks].sort((a,b)=>Number(a.done)-Number(b.done))){const row=el("div","taskrow"+(t.done?" done":""));const cb=el("input");cb.type="checkbox";cb.checked=t.done;cb.setAttribute("aria-label","Marcar "+t.title);cb.onchange=()=>act("toggle_task",{id:t.id});const tx=el("div","tasktext");tx.append(el("b",null,t.title),el("small",null,t.category+" · "+priorityNames[t.priority]+(t.plan?" · "+t.plan:"")));const use=el("button",null,state.data.timer.task===t.id?"Activa":"Enfocar");use.disabled=state.data.timer.status!=="idle"||t.done;use.onclick=()=>act("select",{id:t.id});const del=el("button","remove","×");del.title="Quitar tarea";del.onclick=()=>{if(confirm("¿Quitar esta tarea? Las sesiones anteriores se conservarán."))act("delete_task",{id:t.id});};row.append(cb,tx,use,del);target.append(row);}}
function renderNotes(){const all=state.data.distractions,target=$("notelist");target.replaceChildren();if(!all.length){target.append(el("div","empty","No has anotado distracciones."));return;}
 for(const n of [...all].reverse().slice(0,30)){const r=el("div","note-row"),txt=el("span",null,n.text),b=el("button",null,"×");b.title="Eliminar nota";b.onclick=()=>act("delete_note",{id:n.id});const to=el("button",null,"→ Tarea");to.title="Convertir nota en tarea";to.onclick=()=>act("note_to_task",{id:n.id});r.append(txt,to,b);target.append(r);}}
function renderStats(){if(!state)return;const list=state.data.sessions, today=dayKey(Date.now()/1000), cur=list.filter(x=>dayKey(x.end)===today), total=minutes(cur), goal=state.data.settings.daily_goal; $("todaymin").textContent=fmin(total);$("todaycount").textContent=cur.length;let logged=new Set(list.filter(x=>x.seconds>=60).map(x=>dayKey(x.end))),d=new Date();if(!logged.has(today))d.setDate(d.getDate()-1);let streak=0;while(logged.has(dayKey(d.getTime()/1000))){streak++;d.setDate(d.getDate()-1);}$("streak").textContent=streak;$("goaltext").textContent=fmin(total)+" / "+goal+" min";$("goalbar").style.width=Math.min(100,total/60/goal*100)+"%";}
function renderHistory(){let list=recent(7), d=days(7), vals=d.map(x=>minutes(list.filter(s=>dayKey(s.end)===dayKey(x.getTime()/1000)))/60), max=Math.max(state.data.settings.daily_goal,...vals,1), week=$("week");week.replaceChildren();d.forEach((x,i)=>{const b=el("div","bar"), v=el("span","amount",Math.round(vals[i])+"m"), stick=el("div","stick");stick.style.height=Math.max(2,vals[i]/max*115)+"px";b.append(v,stick,el("small",null,x.toLocaleDateString("es-CO",{weekday:"short"})));week.append(b);});$("weektotal").textContent=Math.round(minutes(list)/60)+" min concentrados en los últimos 7 días.";const category=Object.create(null);list.forEach(x=>{category[x.category]=(category[x.category]||0)+x.seconds;});const cat=$("categories");cat.replaceChildren();let sorted=Object.entries(category).sort((a,b)=>b[1]-a[1]);if(!sorted.length)empty("categories","Tus áreas aparecerán tras la primera sesión.");for(const [name,val] of sorted.slice(0,12)){const row=el("div"),label=el("div","catlabel");label.append(el("span",null,name),el("b",null,fmin(val)+" min"));const track=el("div","progress"),fill=el("span");fill.style.width=100*val/sorted[0][1]+"%";track.append(fill);row.append(label,track);cat.append(row);}
 renderInsights();const filter=$("historyfilter").value, sessions=filter==="all"?state.data.sessions:recent(Number(filter)), target=$("sessionlist");target.replaceChildren();if(!sessions.length){empty("sessionlist","Aún no hay sesiones en este periodo.");return;}for(const s of [...sessions].reverse().slice(0,200)){const row=el("div","session-row"),name=el("div");name.append(el("b",null,s.title),el("small",null,s.category));const del=el("button",null,"×");del.title="Eliminar sesión";del.onclick=()=>{if(confirm("¿Eliminar esta sesión del historial?"))act("delete_session",{id:s.id});};row.append(name,el("span",null,dateStr(s.end)),el("b",null,fmin(s.seconds)+" min"),el("span","complete muted",s.mode==="flow"?"Flujo libre":s.complete?"Completada":"Parcial"),del);target.append(row);}}
function renderSettings(){const s=state.data.settings,key=JSON.stringify(s);if(lastSettings===key)return;lastSettings=key;for(const k of ["focus_minutes","flow_minutes","short_minutes","long_minutes","long_every","daily_goal","theme"])$(k).value=s[k];$("sound").checked=s.sound;}
function show(which){view=which;for(const v of ["focus","planner","history","review","settings"])$(v+"-view").hidden=v!==which;for(const n of document.querySelectorAll(".nav"))n.classList.toggle("active",n.dataset.view===which);if(state)render();}
function renderInsights(){const recent28=recent(28),d=days(28),heat=$("heatmap"),goal=state.data.settings.daily_goal;heat.replaceChildren();$("monthtotal").textContent=fmin(minutes(recent28))+" min";for(const date of d){const key=dayKey(date.getTime()/1000),sec=minutes(recent28.filter(s=>dayKey(s.end)===key)),cell=el("div","heatcell");cell.dataset.level=String(sec===0?0:Math.min(4,Math.ceil(sec/60/goal*4)));cell.title=date.toLocaleDateString("es-CO")+" · "+fmin(sec)+" min";cell.setAttribute("aria-label",cell.title);heat.append(cell);}
 const map=Object.create(null);for(const x of recent(7)){const k=x.task||"free";map[k]=map[k]||{name:x.title,seconds:0};map[k].seconds+=x.seconds;}const sorted=Object.values(map).sort((a,b)=>b.seconds-a.seconds),target=$("taskinsights");target.replaceChildren();if(!sorted.length){empty("taskinsights","Aún no hay sesiones por tarea.");return;}for(const x of sorted.slice(0,12)){let row=el("div"),label=el("div","catlabel"),track=el("div","progress"),fill=el("span");label.append(el("span",null,x.name),el("b",null,fmin(x.seconds)+" min"));fill.style.width=100*x.seconds/sorted[0].seconds+"%";track.append(fill);row.append(label,track);target.append(row);}}
function renderPlanner(){if(!state)return;const timeByTask=new Map();for(const s of state.data.sessions){timeByTask.set(s.task,(timeByTask.get(s.task)||0)+s.seconds);}const taskTime=id=>timeByTask.get(id)||0;const tasks=state.data.tasks,today=dayKey(Date.now()/1000),todo=tasks.filter(t=>!t.done),isToday=t=>(t.plan&&t.plan<=today)||(t.due&&t.due<=today),isOver=t=>!!t.due&&t.due<today;let current=todo.filter(isToday);$("plan-today").textContent=current.length;$("plan-estimate").textContent=current.reduce((n,t)=>n+Math.max(0,t.estimate-fmin(taskTime(t.id))),0)+" min";$("plan-overdue").textContent=todo.filter(isOver).length;$("plan-done").textContent=tasks.filter(t=>t.done).length;
 const q=$("plansearch").value.trim().toLowerCase(),filtered=tasks.filter(t=>{let include=plannerFilter==="done"?t.done:plannerFilter==="all"?true:!t.done&&(plannerFilter==="today"?isToday(t):plannerFilter==="upcoming"?((t.plan&&t.plan>today)||(t.due&&t.due>today))&&!isToday(t):!t.plan&&!t.due);return include&&(!q||[t.title,t.category,t.notes].some(s=>s.toLowerCase().includes(q)));});
 const conflicts=scheduleConflicts(tasks);$("conflicts").hidden=!conflicts.size;$("conflicts").textContent=conflicts.size+" tareas con bloques superpuestos. Revisa sus horas para evitar cruces.";const target=$("planlist");target.replaceChildren();if(!filtered.length){empty("planlist",plannerFilter==="today"?"No hay tareas para hoy. Crea una o planifícala desde Todas.":"No hay tareas en esta vista.");return;}
 for(const t of filtered){const row=el("div","plan-row"+(t.done?" done":"")+(conflicts.has(t.id)?" conflict":"")),cb=el("input");cb.type="checkbox";cb.checked=t.done;cb.setAttribute("aria-label","Marcar "+t.title);cb.onchange=()=>act("toggle_task",{id:t.id});const tx=el("div","plan-main");tx.append(el("b","plan-title",t.title),el("small",null,t.category+(t.notes?" · "+t.notes:"")));const pri=el("span","priority "+t.priority,priorityNames[t.priority]);const date=el("div","plan-date");date.append(el("b",null,t.plan?t.plan+(t.time?" "+t.time:""):"Sin bloque"),el("small",isOver(t)&&!t.done?"overdue":"",t.due?"Vence "+t.due:"Sin vencimiento"));const time=el("div","plan-time"),used=fmin(taskTime(t.id)),progress=el("div","progress"),fill=el("span");time.append(el("b",null,used+" / "+t.estimate+" min"),el("small",null,"Real / estimado"));fill.style.width=Math.min(100,100*used/t.estimate)+"%";progress.append(fill);time.append(progress);
 const buttons=el("div","plan-actions");const edit=el("button",null,"Editar");edit.onclick=()=>openTask(t);const plan=el("button",null,"Hoy");plan.title="Planificar para hoy";plan.disabled=t.done||t.plan===today;plan.onclick=()=>act("plan_task",{id:t.id,plan:today,time:t.time});const start=el("button",null,"Enfocar");start.disabled=t.done||state.data.timer.status!=="idle";start.onclick=async()=>{if(await act("select",{id:t.id}))show("focus");};const up=el("button",null,"↑"),down=el("button",null,"↓");up.title="Subir en la lista";down.title="Bajar en la lista";up.onclick=()=>act("move_task",{id:t.id,delta:-1});down.onclick=()=>act("move_task",{id:t.id,delta:1});const del=el("button","danger","×");del.title="Eliminar tarea";del.onclick=()=>{if(confirm("¿Eliminar esta tarea? Sus sesiones históricas se conservan."))act("delete_task",{id:t.id});};const dup=el("button",null,"Mañana +");dup.title="Crear copia para mañana (sin vencimiento original)";dup.onclick=()=>{const date=new Date();date.setDate(date.getDate()+1);act("duplicate_task",{id:t.id,plan:dayKey(date.getTime()/1000),time:t.time});};buttons.append(start,plan,edit,dup,up,down,del);row.append(cb,tx,pri,date,time,buttons);target.append(row);}}
function scheduleConflicts(tasks){const items=tasks.filter(t=>!t.done&&t.plan&&t.time).map(t=>{const start=new Date(t.plan+"T"+t.time+":00").getTime();return {id:t.id,start,end:start+t.estimate*60000};}).filter(t=>Number.isFinite(t.start)).sort((a,b)=>a.start-b.start),bad=new Set();for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length&&items[j].start<items[i].end;j++){bad.add(items[i].id);bad.add(items[j].id);}return bad;}
function reviewStats(date){const sessions=state.data.sessions.filter(s=>dayKey(s.end)===date),tasks=state.data.tasks.filter(t=>t.plan===date||t.due===date);return {seconds:minutes(sessions),sessions:sessions.length,total:tasks.length,done:tasks.filter(t=>t.done).length};}
function reviewDraft(){return {date:$("review-date").value,rating:Number($("review-rating").value),wins:$("review-wins").value,blockers:$("review-blockers").value,next:$("review-next").value};}
function renderReview(force=false){if(!state)return;if(!$("review-date").value)$("review-date").value=dayKey(Date.now()/1000);const date=$("review-date").value,summary=reviewStats(date),goal=state.data.settings.daily_goal;$("review-min").textContent=fmin(summary.seconds)+" min";$("review-sessions").textContent=summary.sessions;$("review-tasks").textContent=summary.done+" / "+summary.total;$("review-goal").textContent=fmin(summary.seconds)+" de "+goal+" min de meta actual";$("review-progress").style.width=Math.min(100,summary.seconds/60/goal*100)+"%";const found=state.data.reviews.find(r=>r.date===date);if(force||loadedReviewDate!==date){loadedReviewDate=date;for(const k of ["wins","blockers","next"])$("review-"+k).value=found?.[k]||"";$("review-rating").value=String(found?.rating||3);}$("review-delete").disabled=!found;const list=$("review-list");list.replaceChildren();if(!state.data.reviews.length){empty("review-list","Todavía no hay revisiones guardadas.");return;}for(const r of [...state.data.reviews].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,40)){const row=el("div","review-item"),b=el("button",null,r.date);b.onclick=()=>{$("review-date").value=r.date;renderReview(true);};row.append(b,el("span",null,r.rating+"/5"));list.append(row);}}
$("review-date").onchange=()=>renderReview(true);
$("review-form").onsubmit=async e=>{e.preventDefault();if(await act("review",reviewDraft())){renderReview(true);toast("Revisión guardada.");}};
$("review-delete").onclick=async()=>{if(confirm("¿Eliminar esta revisión?")&&await act("delete_review",{date:$("review-date").value}))renderReview(true);};
$("review-export").onclick=()=>{const d=reviewDraft(),v=reviewStats(d.date);download("Nexus-Revision-"+d.date+".txt",["NEXUS DEEP FOCUS · REVISIÓN",d.date,"Tiempo concentrado: "+fmin(v.seconds)+" min","Sesiones: "+v.sessions,"Tareas del día listas actualmente: "+v.done+"/"+v.total,"Valoración: "+d.rating+"/5","","LOGROS",d.wins,"","OBSTÁCULOS",d.blockers,"","PRÓXIMO PASO",d.next].join("\r\n"),"text/plain;charset=utf-8");};
function openTask(t){editing=t?.id||null;$("editheading").textContent=t?"Editar tarea":"Nueva tarea";const defaults={title:"",category:"",priority:"normal",due:"",plan:dayKey(Date.now()/1000),time:"",estimate:25,notes:""};for(const k of Object.keys(defaults))$("edit-"+k).value=t?.[k]??defaults[k];$("taskdialog").showModal();$("edit-title").focus();}
function icsEscape(v){return String(v).replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,");}
function icsDate(d){return d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");}
function foldLine(s){const enc=new TextEncoder();let out="",line="",bytes=0;for(const ch of s){const n=enc.encode(ch).length;if(bytes+n>75){out+=line+"\r\n";line=" ";bytes=1;}line+=ch;bytes+=n;}return out+line;}
function calendarText(tasks){const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Nexus Deep Focus//Agenda local//ES","CALSCALE:GREGORIAN","METHOD:PUBLISH"];for(const t of tasks){if(t.done||!t.plan||!t.time)continue;const start=new Date(t.plan+"T"+t.time+":00"),end=new Date(start.getTime()+t.estimate*60000);if(isNaN(start))continue;lines.push("BEGIN:VEVENT","UID:"+t.id+"@nexus-deep-focus","DTSTAMP:"+icsDate(new Date()),"DTSTART:"+icsDate(start),"DTEND:"+icsDate(end),"SUMMARY:"+icsEscape(t.title),"DESCRIPTION:"+icsEscape(t.category+(t.notes?"\n"+t.notes:"")),"END:VEVENT");}lines.push("END:VCALENDAR");return lines.map(foldLine).join("\r\n")+"\r\n";}
$("newtask").onclick=()=>openTask(null);$("editcancel").onclick=$("closeedit").onclick=()=>$("taskdialog").close();$("editform").onsubmit=async e=>{e.preventDefault();const p={};for(const k of ["title","category","priority","due","plan","time","notes"])p[k]=$("edit-"+k).value;p.estimate=Number($("edit-estimate").value);if(editing)p.id=editing;if(await act(editing?"edit_task":"add_task",p)){$("taskdialog").close();toast("Tarea guardada.");}};
$("plansearch").oninput=renderPlanner;$("planfilter").onclick=e=>{const b=e.target.closest("[data-filter]");if(!b)return;plannerFilter=b.dataset.filter;for(const n of $("planfilter").querySelectorAll("button"))n.classList.toggle("active",n===b);renderPlanner();};
$("ics").onclick=()=>{if(!state||!state.data.tasks.some(t=>!t.done&&t.plan&&t.time)){toast("Añade fecha y hora a tus bloques antes de exportar.");return;}download("Nexus-Deep-Focus-Agenda.ics",calendarText(state.data.tasks),"text/calendar;charset=utf-8");};
$("notifyperm").onclick=async()=>{if(!("Notification" in window)){toast("El navegador no admite avisos de escritorio.");return;}try{const p=await Notification.requestPermission();toast(p==="granted"?"Notificaciones activadas.":"Notificaciones no permitidas.");}catch{toast("El navegador no permite avisos locales.");}};
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>show(b.dataset.view));
document.querySelectorAll("[data-preset]").forEach(b=>b.onclick=async()=>{if(state?.data.timer.status!=="idle")return;if(await act("settings",{focus_minutes:Number(b.dataset.preset)})){await act("mode",{mode:"focus"});toast("Sesión de "+b.dataset.preset+" minutos preparada.");}});
document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>act("mode",{mode:b.dataset.mode}));
$("start").onclick=()=>{if(!state)return;primeSound();act(state.data.timer.status==="running"?"pause":"start");};
$("reset").onclick=()=>{if(confirm("¿Restablecer? Se descartará el tiempo de la sesión actual."))act("reset");};
$("finish").onclick=()=>{if(confirm("¿Finalizar la sesión y guardar el tiempo transcurrido?"))act("finish");};
$("taskselect").onchange=()=>act("select",{id:$("taskselect").value||null});
$("taskform").onsubmit=async e=>{e.preventDefault();if(await act("add_task",{title:$("tasktitle").value,category:$("category").value,plan:dayKey(Date.now()/1000)})){e.target.reset();$("tasktitle").focus();}};
$("noteform").onsubmit=async e=>{e.preventDefault();if(await act("note",{text:$("notetext").value}))e.target.reset();};
$("historyfilter").onchange=renderHistory;
$("settingsform").onsubmit=async e=>{e.preventDefault();let p={};for(const k of ["focus_minutes","flow_minutes","short_minutes","long_minutes","long_every","daily_goal"])p[k]=Number($(k).value);p.sound=$("sound").checked;p.theme=$("theme").value;if(await act("settings",p))toast("Ajustes guardados.");};
function download(name,s,type){let u=URL.createObjectURL(new Blob([s],{type})),a=el("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);}
const quote=s=>{let t=String(s);if(/^(?:[\t\r\n]|\s*[=+@-])/.test(t))t="'"+t;return '"'+t.replaceAll('"','""')+'"';};
$("csv").onclick=()=>{if(!state)return;let h=["Fecha","Tarea","Área","Segundos","Estado"],rows=state.data.sessions.map(s=>[new Date(s.end*1000).toISOString(),s.title,s.category,s.seconds,s.mode==="flow"?"Flujo libre":s.complete?"Completada":"Parcial"]);download("Nexus-Deep-Focus-Sesiones.csv","\ufeff"+[h,...rows].map(x=>x.map(quote).join(";")).join("\r\n"),"text/csv;charset=utf-8");};
$("backup").onclick=()=>state&&download("Nexus-Deep-Focus-Copia.json",JSON.stringify(state.data),"application/json");
$("restore").onclick=()=>$("restorefile").click();$("restorefile").onchange=async()=>{let file=$("restorefile").files[0];$("restorefile").value="";if(!file)return;if(file.size>15*1024*1024){toast("Copia demasiado grande.");return;}try{const d=JSON.parse(await file.text());if(confirm("¿Reemplazar todos los datos actuales por esta copia? Exporta un respaldo antes si lo necesitas.")){if(await act("restore",{data:d}))toast("Copia restaurada.");}}catch(e){toast("Copia inválida: "+e.message);}};
$("focus-exit").onclick=()=>document.body.classList.remove("focus-only");$("fullscreen").onclick=()=>{document.body.classList.add("focus-only");toast("Pulsa Esc para salir del modo enfoque.");};document.addEventListener("keydown",e=>{if(e.key==="Escape")document.body.classList.remove("focus-only");if(e.code==="Space"&&!["INPUT","SELECT","TEXTAREA","BUTTON"].includes(e.target.tagName)&&view==="focus"){e.preventDefault();$("start").click();}});
$("exit").onclick=()=>navigate('home');
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
window.setInterval(()=>{if(state?.data.timer.status==="running"||dayKey(Date.now()/1000)!==lastDay)tick()},1000);window.setInterval(refresh,30000);refresh();

return {busy:()=>pending,refresh,close(){paused=true;audioContext?.close()}}
}},
legal:{page:"<!doctype html><html lang=\"es\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"nexus-token\" content=\"TOKEN_PLACEHOLDER\"><title>Nexus Legal & Files</title><style>:root{font-family:Segoe UI,system-ui,sans-serif;color:#e9eef6;background:#111821;--panel:#192430;--border:#2b3a49;--muted:#a3b2c2;--accent:#5ed0b3}*{box-sizing:border-box}body{margin:0}button,input,textarea,select{font:inherit}button,a{cursor:pointer}button,a.tiles{color:inherit}button{border:1px solid var(--border);border-radius:8px;background:#223243;padding:10px 15px;text-align:left}button:hover,a:hover{filter:brightness(1.16)}button:disabled{opacity:.5;cursor:wait}.shell{display:grid;grid-template-columns:230px minmax(0,1fr);min-height:100vh}aside{background:#14202b;border-right:1px solid var(--border);padding:28px 17px;display:flex;flex-direction:column;position:sticky;top:0;height:100vh}.brand{display:flex;gap:11px;font-size:19px;font-weight:800;letter-spacing:2px;align-items:center;margin:0 0 38px 6px}.mark{background:var(--accent);color:#112a2a;font-size:25px;line-height:42px;text-align:center;width:42px;border-radius:10px}.brand small{display:block;color:var(--muted);font-size:10px;font-weight:600;letter-spacing:2px}nav{display:grid;gap:7px}nav button,nav a{display:block;border:0;background:transparent;color:#bcc8d7;padding:13px 12px;text-decoration:none;border-radius:7px}nav .active{background:#253e43;color:var(--accent);font-weight:600}.sidefoot{margin-top:auto;font-size:11px;color:var(--muted);line-height:2}.sidefoot button{margin-top:9px;width:100%}main{padding:30px clamp(18px,4vw,52px);max-width:1440px;width:100%}header{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:26px}h1{font-size:32px;margin:6px 0;font-weight:700}h2{font-size:21px;margin:0 0 16px}h3{font-size:16px;margin:18px 0 12px}.eyebrow{font-size:11px;font-weight:700;letter-spacing:1.7px;color:var(--accent)}.online{font-size:12px;color:var(--accent);white-space:nowrap}.hero{background:linear-gradient(105deg,#1d3c42,#203247);border:1px solid #36525c;border-radius:16px;padding:36px;margin-bottom:20px}.hero h2{font-size:36px;line-height:1.15;margin:15px 0}.hero p{max-width:550px;color:#c8d4df;line-height:1.7}.primary{background:var(--accent);color:#112824;border-color:transparent;font-weight:700;text-align:center}.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px}.tiles button,.tiles a{display:flex;flex-direction:column;gap:9px;min-height:115px;align-items:flex-start;text-decoration:none;border:1px solid var(--border);border-radius:12px;padding:20px;background:var(--panel);color:inherit}.tiles strong{font-size:17px}.tiles span,.muted{color:var(--muted);font-size:13px;line-height:1.6}.view[hidden], [hidden]{display:none!important}article{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:22px;margin-bottom:16px}.split{display:grid;grid-template-columns:1fr 1fr;gap:16px}.metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin-bottom:16px}.metrics>div{background:#203040;border:1px solid var(--border);padding:16px;border-radius:10px}.metrics small{display:block;color:var(--muted);font-size:11px}.metrics strong{display:block;margin-top:8px;font-size:27px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:10px}label{display:flex;flex-direction:column;gap:6px;margin-bottom:12px;color:#c9d4e1;font-size:13px}input,textarea,select{width:100%;background:#101923;border:1px solid #405163;border-radius:7px;color:#edf2f7;padding:10px;min-width:0}input:focus,textarea:focus,select:focus{outline:2px solid var(--accent);outline-offset:1px}.check{display:flex;flex-direction:row;align-items:center}.check input{width:auto}.buttons,.between{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.between{justify-content:space-between}.buttons input,.buttons select{flex:1;min-width:130px}.records{display:grid;gap:7px;max-height:420px;overflow:auto;margin-top:12px}.record{display:block;border:1px solid var(--border);border-radius:7px;padding:11px;background:#15202b;overflow-wrap:anywhere}.record b{display:block}.record small{color:var(--muted);display:block;line-height:1.5}.record button{margin-top:9px}.status{color:var(--accent)}#message:not(:empty){background:#263b43;border:1px solid #42616a;padding:13px;border-radius:8px;margin-bottom:14px}#message.error{background:#522c34;border-color:#a45763}.vault{max-width:740px;margin:auto;padding:30px 15px}li{margin:10px 0;line-height:1.5}.warning{border-left:3px solid #eabf73;padding:10px 15px;background:#3b342a;color:#f1d9a4}.progress{height:8px;border-radius:8px;background:#14202a;overflow:hidden}.progress span{display:block;background:var(--accent);height:100%}@media(max-width:850px){.shell{grid-template-columns:1fr}aside{height:auto;position:static;padding:15px}.brand{margin:0 0 12px}nav{display:flex;flex-wrap:wrap}.sidefoot{margin-top:12px}.split{grid-template-columns:1fr}header{align-items:flex-start;flex-direction:column}.hero{padding:23px}.hero h2{font-size:28px}}\n\n#message:not(:empty){position:sticky;top:8px;z-index:4;box-shadow:0 4px 16px #0003}\n.between,.buttons{flex-wrap:wrap;gap:8px}\ninput,select,textarea,.pair>*{min-width:0}\n.sampleTable{overflow-x:auto;margin-block:12px}\n.sampleTable table{border-collapse:collapse;width:100%;text-align:left}\n.sampleTable td,.sampleTable th{border-bottom:1px solid var(--border);font-size:13px;padding:10px;max-width:215px;overflow-wrap:anywhere}\n.sampleTable th{color:var(--accent)}\n#autoResult button{margin:3px;overflow-wrap:anywhere;max-width:100%}\n#rangeHint, #ramTrend, #vstatus {line-height:1.5}\n#vstatus:not(:empty){margin:14px 0}\n#result a{display:inline-block;padding:12px;border-radius:9px;text-decoration:none}\n#cases .record{overflow-wrap:anywhere}\nbutton:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:2px solid var(--accent);outline-offset:3px}\n</style><style>aside{display:none!important}.shell{display:block!important}main{margin:0!important;width:100%!important;padding:18px!important}</style></head><body><div class=\"shell\"><aside><div class=\"brand\"><span class=\"mark\">N</span><div>NEXUS<small>LEGAL & FILES</small></div></div><nav><button class=\"active\">Nexus Legal & Files</button></nav><div class=\"sidefoot\">LOCAL · 1.5<br><button hidden id=\"close\">Cerrar motor</button></div></aside><main><header><div><div class=\"eyebrow\">ESPACIO DE TRABAJO PERSONAL</div><h1 id=\"title\">Nexus Legal & Files</h1></div><span class=\"online\">● Sin conexión externa</span></header><div id=\"message\" role=\"status\"></div><section id=\"legal\" class=\"view\"><div class=\"metrics\"><div><small>EXPEDIENTES</small><strong id=\"caseCount\">0</strong></div><div><small>ACTIVOS</small><strong id=\"activeCount\">0</strong></div><div><small>VENCIDOS / HOY</small><strong id=\"dueCount\">0</strong></div></div><div class=\"split\"><article><div class=\"between\"><h2>Expediente</h2><div class=\"buttons\"><button id=\"backup\">Respaldo JSON</button><button id=\"exportCases\">Exportar CSV</button></div></div><form id=\"caseForm\"><input type=\"hidden\" name=\"id\"><label>Asunto<input required name=\"title\" maxlength=\"200\"></label><label>Cliente<input required name=\"client\" maxlength=\"200\"></label><div class=\"pair\"><label>Radicado<input maxlength=\"100\" name=\"radicado\"></label><label>Despacho<input maxlength=\"200\" name=\"court\"></label></div><div class=\"pair\"><label>Estado<select name=\"status\"><option>Activo</option><option>En espera</option><option>Cerrado</option></select></label><label>Vencimiento manual<input name=\"due\" type=\"date\"></label></div><label>Documento de Biblioteca<select id=\"related\" name=\"related\"></select></label><button type=\"button\" id=\"readLinked\">Leer documento vinculado</button><label>Notas<textarea maxlength=\"8000\" name=\"notes\" rows=\"3\"></textarea></label><div class=\"buttons\"><button class=\"primary\">Guardar expediente</button><button type=\"reset\">Nuevo</button></div></form></article><article><div class=\"between\"><h2>Expedientes</h2><button id=\"recover\" type=\"button\" hidden>Recuperar copia</button></div><input id=\"recoveryFile\" type=\"file\" accept=\".json\" hidden><div class=\"pair\"><input type=\"search\" placeholder=\"Cliente, asunto o radicado\" aria-label=\"Filtrar expedientes\" id=\"filterCases\"><select id=\"dueFilter\" aria-label=\"Vencimientos\"><option value=\"all\">Todos</option><option value=\"pending\">Vencidos y hoy</option><option value=\"week\">Próximos 7 días</option><option value=\"open\">Sin cerrar</option></select></div><div id=\"cases\" class=\"records\"></div><h3>Actuaciones</h3><form id=\"actionForm\"><label>Expediente<select id=\"actionCase\" name=\"case_id\" required></select></label><label>Fecha<input type=\"date\" name=\"day\"></label><label>Actuación<textarea required maxlength=\"8000\" name=\"note\" rows=\"2\"></textarea></label><button class=\"primary\">Registrar actuación</button></form><div id=\"actions\" class=\"records\"></div></article></div><article><h2>Biblioteca de documentos</h2><p class=\"muted\">Indexa carpetas elegidas por ti sin mover ni modificar sus archivos. El índice contiene texto no cifrado. No selecciones la carpeta de Vault ni datos confidenciales que no quieras indexar.</p><form id=\"indexForm\"><label>Seleccionar carpeta · hasta 600 archivos<input id=\"folder\" type=\"file\" webkitdirectory multiple required></label><label>Asociar al expediente<select id=\"indexCase\" name=\"case_id\"></select></label><button class=\"primary\">Indexar carpeta</button></form><form id=\"searchForm\" class=\"buttons\"><input name=\"q\" placeholder=\"Buscar nombre, ruta o contenido\"><select id=\"searchCase\" name=\"case_id\"></select><button>Buscar</button></form><button type=\"button\" id=\"clearIndex\">Vaciar índice de archivos</button><div id=\"files\" class=\"records\"></div></article></section></main></div></body></html>",run:function(document,window){
'use strict';
const $=id=>document.getElementById(id), token=document.querySelector('meta[name=nexus-token]').content;
const titles={home:'Tu espacio de trabajo',legal:'Legal & Files',auto:'Nexus Automate',monitor:'Nexus PC Monitor',pdf:'PDF & Scan Studio'};
function msg(t,e=false){$('message').textContent=t;$('message').classList.toggle('error',e)}
const fileKey='legalIndex15';
function checkDate(s){NX.ok(!s||(/^\d{4}-\d\d-\d\d$/.test(s)&&new Date(s+'T00:00Z').toISOString().startsWith(s)),'Fecha no válida.');return s}
function fromCard(c){
 let a=c.data;
 return {id:c.id,title:a.title,client:a.client||'',court:a.court||'',radicado:a.case||'',due:a.date||'',status:a.status||'Activo',notes:a.notes??a.text,related:a.related||''}
}
function entries(c){return JSON.parse(c.data.entries||'[]')}
function cardOf(o,actions){
 const {title,client,court,radicado,due,status,notes,related}=o;
 NX.ok(/^[a-f0-9]{32}$/.test(o.id)&&['Activo','En espera','Cerrado'].includes(status)&&[title,client,court,radicado,due,notes,related].every(s=>typeof s==='string')&&title.trim()&&checkDate(due)===due&&Array.isArray(actions),'Expediente inválido.');
 for(let v of actions)NX.ok(typeof v.note==='string'&&v.note.trim()&&v.day&&typeof v.day==='string'&&checkDate(v.day),'Hay una actuación incompleta.');
 let text=[notes,...actions.map(a=>a.day+' · '+a.note)].filter(Boolean).join('\n')||title;
 const data={type:'expediente',title,client,case:radicado,court,date:due,status,text,notes,related,refpage:'1',entries:JSON.stringify(actions)};
 return checkCard({id:o.id,kind:'lex',data,updated:Date.now()})
}
async function allCases(){return (await NX.get(null,'cards')).filter(c=>c.kind==='lex'&&c.data.type==='expediente')}
async function api(p,d={}){
 const cards=await allCases(),find=k=>cards.find(c=>c.id===k);
 if(p==='cases')return cards.map(fromCard).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'));
 if(p==='actions')return entries(NX.ok(find(d.id))).sort((a,b)=>b.day.localeCompare(a.day));
 if(p==='save'||p==='action'){
  let old=find(d.case_id||d.id);
  if(d.case_id||d.id)NX.ok(old,'Este registro ya no existe.');
  let o=p==='save'?{...d,id:d.id||uid(),related:d.related||''}:fromCard(old);
  if(p==='save')NX.ok(d.client.trim()&&d.title.trim(),'Revisa el asunto y el cliente.');
  let a=old?entries(old):[];
  if(p==='action')a.push({day:d.day||isoToday(),note:d.note.trim()});
  let c=cardOf(o,a);
  await NX.commit([['cards',c.id,c]]);await refreshOffice();return c
 }
 if(p==='recover'){
  NX.ok(!cards.length&&d.format==='NexusLegal15'&&Array.isArray(d.cases)&&d.cases.length<=20000&&d.cases.length,'Necesitas una copia JSON de Legal y una biblioteca sin expedientes.');
  const seen=new Set((await NX.get(null,'cards')).map(c=>c.id)),ops=[];let actions=0;
  for(const entry of d.cases){
   const c=cardOf(entry,entry.actions);NX.ok(!seen.has(c.id),'Identificador repetido. No se guardaron cambios.');seen.add(c.id);
   ops.push(['cards',c.id,c]);actions+=entry.actions.length
  }
  await NX.commit(ops);await refreshOffice();return {cases:ops.length,actions}
 }
 if(p==='clear-index'){await NX.pref(fileKey,[]);return}
 const rows=await NX.get(fileKey)||[];
 if(p==='search'){
  const counts=new Map();
  for(let r of rows)if(r.hash)counts.set(r.hash,(counts.get(r.hash)||0)+1);
  return rows.filter(r=>(!d.case_id||r.case_id===d.case_id)&&foldCase(r.path+' '+r.text).includes(foldCase(d.q))).slice(0,300).map(r=>({...r,copies:counts.get(r.hash)||1,preview:r.text.slice(0,180)}))
 }
 if(p==='index'){
  const list=Array.from($('folder').files), map=new Map(rows.map(x=>[x.path,x]));let indexed=0,skipped=0;
  NX.ok(list.length,'Selecciona la carpeta.');let used=rows.reduce((n,r)=>n+r.text.length,0);
  for(let f of list.slice(0,600)){
   msg('Indexando · '+(indexed+skipped+1)+' de '+Math.min(600,list.length));let path=f.webkitRelativePath||f.name;
   if(!f.size||f.size>100*1024**2){skipped++;continue}
   try{
    const bytes=await NX.U(f),hash=await NX.hash(bytes),ext=f.name.toLowerCase().split('.').pop();let text='';
    if(f.size<25*1024**2&&['pdf','txt','md','csv','docx','odt','pptx'].includes(ext)){
     try{
      if(ext==='pdf'){
       const pdf=await NX.pdf(bytes);
       try{for(let i=1;i<=Math.min(20,pdf.numPages)&&text.length<250000;i++)text+=await NX.pageText(pdf,i)+'\n'}finally{await pdf.destroy()}
      }else text=(await pagesFor(bytes,ext)).join(' ')
     }catch{}
    }
    const old=map.get(path);used-=old?.text.length||0;
    text=text.slice(0,Math.min(250000,Math.max(0,12000000-used)));used+=text.length;
    map.set(path,{path,name:f.name,hash,text,case_id:d.case_id||old?.case_id||'',size:f.size});indexed++
   }catch{skipped++}
  }
  await NX.pref(fileKey,[...map.values()]);$('folder').value='';
  return {indexed,skipped,truncated:list.length>600}
 }
 throw Error('Acción no disponible.')
}
function isoToday(){const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
function refillDocs(){
 let select=$('related'),old=select.value;select.replaceChildren(new Option('Sin vincular',''));for(const d of S.docs)select.append(new Option(d.name,d.id));select.value=old
}
refillDocs();
$('readLinked').onclick=()=>{if($('related').value)readOffice($('related').value,0).catch(e=>msg(e.message,true));else msg('Elige un documento de Biblioteca.')};
$('backup').onclick=async()=>{
 try{
  const cards=await allCases();
  NX.ok(cards.length,'Crea un expediente primero.');
  let b=JSON.stringify({format:'NexusLegal15',cases:cards.map(c=>({...fromCard(c),actions:entries(c)}))});
  NX.ok(NX.enc(b).length<40000000,'Usa el respaldo general para este volumen.');
  download(b,'Nexus-Legal.json');msg('Copia JSON sin cifrar. Incluye expedientes y actuaciones. Reindexa las carpetas al cambiar de equipo.')
 }catch(e){msg(e.message,true)}
};
$('exportCases').onclick=async()=>{
 try{
  let cols=['title','client','radicado','court','status','due','notes'],list=await api('cases');
  let csv=Papa.unparse([['Asunto','Cliente','Radicado','Despacho','Estado','Vencimiento','Notas'],...list.map(c=>cols.map(k=>c[k]))],{delimiter:';',quotes:true,escapeFormulae:/^[\s]*[=+\-@\t\r]/});
  download('\uFEFF'+csv,'Expedientes.csv')
 }catch(e){msg(e.message,true)}
};

function form(f){return Object.fromEntries(new FormData(f))}
function make(tag,text,cls){let e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
function record(parent,heading,lines,action){const e=make('div','','record');e.append(make('b',heading));for(const line of lines)e.append(make('small',line));if(action){const b=make('button','Editar');b.onclick=action;e.append(b)}parent.append(e)}
function bind(id,fn){$(id).addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('button[type=submit],button:not([type])');if(b)b.disabled=true;try{msg('Procesando…');await fn(e.target)}catch(err){msg(err.message,true)}finally{if(b)b.disabled=false}})}
let cases=[];
const foldCase=s=>String(s||'').toLocaleLowerCase('es-CO').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function drawCases(){
 const filter=$('dueFilter').value,q=foldCase($('filterCases').value.trim());
 const date=new Date(),iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const today=iso(date);date.setDate(date.getDate()+7);const end=iso(date);
 const filtered=cases.filter(c=>{
  if(q&&![c.client,c.title,c.radicado,c.court].some(v=>foldCase(v).includes(q)))return false;
  if(filter==='all')return true;
  if(c.status==='Cerrado')return false;
  if(filter==='open')return true;
  return c.due&&(filter==='pending'?c.due<=today:c.due>today&&c.due<=end);
 });
 $('cases').replaceChildren();
 for(const c of filtered)record($('cases'),c.title,[c.client+' · '+c.status,(c.radicado||'Sin radicado')+' · '+(c.due||'Sin vencimiento')],()=>{for(const [k,v] of Object.entries(c)){const e=$('caseForm').elements.namedItem(k);if(e)e.value=v??''}$('actionCase').value=c.id;loadActions().catch(e=>msg(e.message,true))});
 if(!filtered.length)$('cases').append(make('p',cases.length?'No hay coincidencias.':'Todavía no tienes expedientes.','muted'));
}
$('filterCases').oninput=drawCases;$('dueFilter').onchange=drawCases;
$('recover').onclick=()=>$('recoveryFile').click();
$('recoveryFile').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';
 if(!f||!confirm('¿Recuperar expedientes y actuaciones en esta biblioteca vacía? Se omite el índice de documentos. Vuelve a indexar las carpetas de este equipo.'))return;
 $('recover').disabled=true;
 try{
  NX.ok(f.size<40000000,'Copia demasiado grande.');const result=await api('recover',JSON.parse(await f.text()));
  $('filterCases').value='';$('dueFilter').value='all';await loadCases();
  msg('Recuperación completa · '+result.cases+' expedientes · '+result.actions+' actuaciones.');
 }catch(err){msg(err.message,true)}finally{$('recover').disabled=false}
};
async function loadCases(){cases=await api('cases');const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');$('caseCount').textContent=cases.length;$('activeCount').textContent=cases.filter(c=>c.status==='Activo').length;$('dueCount').textContent=cases.filter(c=>c.due&&c.due<=today&&c.status!=='Cerrado').length;$('cases').replaceChildren();
 $('recover').hidden=cases.length>0;drawCases();
 for(const id of ['actionCase','indexCase','searchCase']){const s=$(id),old=s.value;s.replaceChildren();if(id!=='actionCase')s.append(new Option(id==='searchCase'?'Todos':'Sin asociación',''));for(const c of cases)s.append(new Option(c.title,c.id));if([...s.options].some(o=>o.value===old))s.value=old}
 await loadActions()
}
let actionsVersion=0;
async function loadActions(){const version=++actionsVersion,id=$('actionCase').value;$('actions').replaceChildren();if(!id)return;const items=await api('actions',{id});if(version!==actionsVersion)return;for(const a of items)record($('actions'),a.day,[a.note])}
$('actionCase').onchange=()=>loadActions().catch(e=>msg(e.message,true));
$('caseForm').addEventListener('reset',()=>{$('caseForm').elements.namedItem('id').value=''});
$('clearIndex').onclick=async()=>{
 if(!confirm('¿Vaciar todo el índice local y sus asociaciones? Se conservan los expedientes y los archivos originales.'))return;
 try{await api('clear-index');$('files').replaceChildren();msg('Índice vaciado.')}catch(e){msg(e.message,true)}
};
bind('caseForm',async f=>{const saved=await api('save',form(f));f.reset();await loadCases();$('actionCase').value=saved.id;await loadActions();msg('Expediente guardado.')});
bind('actionForm',async f=>{await api('action',form(f));f.elements.note.value='';await loadActions();msg('Actuación registrada.')});
async function search(){const rows=await api('search',form($('searchForm')));$('files').replaceChildren();for(const f of rows)record($('files'),f.name,[f.path,Math.round(f.size/1024)+' KB'+(f.copies>1?' · '+f.copies+' copias idénticas':''),f.preview||'Sin texto indexado']);if(!rows.length)$('files').append(make('p','Sin coincidencias.','muted'));return rows.length}
bind('indexForm',async f=>{const r=await api('index',form(f));await search();msg(r.indexed+' archivos indexados · '+r.skipped+' omitidos'+(r.truncated?' · Límite de 600 archivos alcanzado.':''))});
bind('searchForm',async()=>msg((await search())+' resultados (máximo 300).'));
$('close').onclick=async()=>{if(!confirm('¿Cerrar el motor de Nexus?'))return;try{await api('close');msg('Motor cerrado. Puedes cerrar esta pestaña.')}catch(e){msg(e.message,true)}};

function download(b,name){const u=URL.createObjectURL(new Blob([b]));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000)}
loadCases().catch(e=>msg(e.message,true));

return {refresh(){refillDocs();loadCases().catch(e=>msg(e.message,true))}}
}},
};
const workspaces=Object.create(null);
const toSection=(k)=>Object.hasOwn(desks,k);
function showDesk(k){
 stage.hidden=true;$('extras').hidden=false;
 const bar=$('modbar');if(bar)bar.hidden=true;
 let desk=workspaces[k];
 if(!desk){
  const frame=document.createElement('iframe');
  frame.title=titles[k];frame.id='desk-'+k;frame.className='nx-embed';
  $('extras').append(frame);
  let doc=frame.contentDocument;
  doc.open();doc.write(desks[k].page);doc.close();
  let ui;
  try{ui=desks[k].run(doc,frame.contentWindow)}catch(e){frame.remove();throw e}
  desk=workspaces[k]={ui,frame};
  doc.addEventListener('keydown',e=>{if(e.key==='F1'){e.preventDefault();$('ngOpen').click()}},true)
 }
 desk.frame.hidden=false;
 desk.ui.refresh?.();
 return desk.ui
}
function deskBusy(){return Object.values(workspaces).some(x=>x.ui.busy?.())}
function deskChanges(){return Object.values(workspaces).some(x=>x.ui.changed?.())}
async function shutdownDesks(){
 for(let [k,x] of Object.entries(workspaces)){x.ui.close?.();x.frame.remove();delete workspaces[k]}
}
window.addEventListener('beforeunload',e=>{if(live&&(deskChanges()||deskBusy())){e.preventDefault();e.returnValue=''}});
async function toActa(){
 const text=val('body').trim(),title=val('title').trim();
 ok(text,'Transcribe un archivo o pega las notas en Audio antes de enviarlas a Actas.');
 ok(text.length<=500000,'Envía la transcripción en partes de hasta 500.000 caracteres.');
 if(workspaces.actas?.ui.hasNotes()&&!confirm('Se añadirán las notas al final del acta abierta. ¿Continuar?'))return;
 if(dirty){
  if(!val('title').trim())$('title').value='Transcripción';
  await saveCard();
  ok(!dirty,'Guarda la transcripción antes de pasar a Actas.')
 }
 await navigate('actas');workspaces.actas.ui.receive(title,text)
}
async function toStudy(){
 const list=shownNotes.slice();let wanted=list.filter(n=>n.quote&&n.note);
 ok(wanted.length,'Selecciona una frase, pulsa Subrayar y anotar y guarda una explicación. Los marcadores y notas sin cita no forman tarjetas.');
 const liveDocs=new Map((await allDocs()).map(d=>[d.id,d]));
 for(const n of wanted){
  let d=liveDocs.get(n.doc);
  ok(d&&!d.marks.some(m=>m.kind==='redact')&&d.marks.some(m=>m.id===n.mid&&m.note===n.note&&m.box[2]===n.quote),'Una cita cambió. Vuelve a Cuaderno y revisa los resultados.')
 }
 await navigate('repaso');workspaces.repaso.ui.receive(wanted)
}
async function toAnnex(){
 const d=doc();ok(d?.ext==='pdf'&&d.bytes<=90000000,'Selecciona un PDF de hasta 90 MB.');
 if(!ready())return;
 ok(!marks.some(m=>m.kind==='redact'),'Hay marcas de censura. Exporta el PDF censurado y añade solo esa copia.');
 if(!confirm('Se copiará el PDF original, sin las marcas ni notas de Reader, a Anexos. ¿Continuar?'))return;
 const input=await getOriginal(d);
 await navigate('anexos',true);workspaces.anexos.ui.receive(input)
}
async function getOriginal(d){let record=await getDoc(d.id);ok(!record.marks.some(m=>m.kind==='redact'),'Usa solo una copia censurada.');return new File([await raw(d.id)],d.name,{type:'application/pdf'})}
const guide=makeGuide({sec:false,topics:walkTopics
,
 active:()=>live,current:()=>screen,label:k=>titles[k],
 allowed:()=>!busy&&live&&!capturing,seen:()=>api('guideDone'),message:t=>toast(t,true),goto:async k=>navigate(k),
 sample:async()=>{
   if(!ready())return;
   const r=await api('example');await sync();dirty=false;await openDoc(r.id,1);if(screen!=='reader'||!$('inspector'))return;
   if(view!=='text'){view='text';await reader()}
   if(!$('inspector')||screen!=='reader')return;
   $('inspector').insertAdjacentHTML('afterbegin','<section class="ng-hint"><div><b>Practica con este PDF</b><p>Selecciona una frase del contrato y pulsa «Subrayar y anotar». Escribe tu motivo y guarda la marca.</p></div><button id="ngChoose" class="soft">Seleccionar una frase</button><button id="ngEnd" class="plain">Entendido</button></section>');
   $('ngEnd').onclick=()=>$('ngEnd').closest('section').remove();
   $('ngChoose').onclick=()=>{
    const area=$('readtext');if(!area)return;
    const walker=document.createTreeWalker(area,NodeFilter.SHOW_TEXT);
    let node;while((node=walker.nextNode())){
     if(node.parentElement.closest('mark')||node.length<7||!node.data.trim())continue;
     let ix=node.data.search(/\S/),phrase=node.data.slice(ix).match(/^[^\r\n]{4,55}/)?.[0].trimEnd();
     if(!phrase)continue;
     let r=document.createRange();r.setStart(node,ix);r.setEnd(node,ix+phrase.length);
     const selection=getSelection();selection.removeAllRanges();selection.addRange(r);selectPassage();return
    }
    toast('Selecciona un fragmento que aún no esté subrayado.')
   }
 }});


sync().then(async()=>{live=true;await navigate('home');guide.init((await api('guideStatus')).guided)}).catch(e=>stage.textContent=e.message);


let pendingLink=null;
function paintMarks(redact){
 if($('readtext')){
   const area=$('readtext');area.replaceChildren();
   let offset=0;const chars=Array.from(content);
   const notes=marks.filter(m=>m.kind==='underline'&&m.page===pn).sort((a,b)=>a.box[0]-b.box[0]);
   for(let m of notes){
     const [x,y,quote]=m.box;
     if(chars.slice(x,y).join('')!==quote)continue;
     area.append(document.createTextNode(chars.slice(offset,x).join('')));
     const el=document.createElement('mark');el.textContent=quote;el.id='mark-'+m.id;el.tabIndex=0;
     el.title=m.note||'Editar explicación';el.dataset.mid=m.id;el.setAttribute('role','button');
     area.append(el);offset=y
   }
   area.append(document.createTextNode(chars.slice(offset).join('')||(!content?'No hay texto. Prueba el OCR.':'')));
   area.onclick=e=>{if(e.target.dataset.mid&&window.getSelection().isCollapsed)noteDialog(marks.find(m=>m.id===e.target.dataset.mid))};
   area.onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.mid)noteDialog(marks.find(m=>m.id===e.target.dataset.mid))};
   $('linkText').onmousedown=e=>e.preventDefault()
 }
 if($('overlay')){
   html('overlay',marks.filter(m=>m.page===pn&&['redact','highlight'].includes(m.kind)&&(!redact||m.kind==='redact')).map(m=>`<div id="mark-${m.id}" data-mid="${m.id}" class="box ${m.kind}" title="${E(m.note)}" style="${styleBox(m.box)}"></div>`).join(''));
   $('overlay').onclick=e=>{if(!mode&&e.target.classList.contains('highlight'))noteDialog(marks.find(m=>m.id===e.target.dataset.mid))}
 }
}
function noteDialog(mark){
 if(!mark||!currentPageKey)return;
 pendingLink={mark,key:currentPageKey};
 $('sourcePage').textContent='READER  /  PÁGINA '+mark.page;
 $('quote').textContent=mark.kind==='underline'?mark.box[2]:mark.kind==='highlight'?'Zona marcada en la página '+mark.page:'Nota de página';
 $('why').value=mark.note||'';$('annotationError').textContent='';
 $('annotate').querySelector('h2').textContent=mark.id?'Editar nota':'Subrayado y nota';
 $('annotate').showModal();$('why').focus()
}
function selectPassage(){
 const sel=getSelection(),root=$('readtext');
 if(!root||!sel.rangeCount||sel.isCollapsed||!root.contains(sel.anchorNode)||!root.contains(sel.focusNode))return toast('Selecciona una frase con el ratón y pulsa Subrayar y anotar.');
 const r=sel.getRangeAt(0),prefix=document.createRange();prefix.selectNodeContents(root);prefix.setEnd(r.startContainer,r.startOffset);
 const t=r.toString(),quote=t.trim();if(!quote)return toast('Selecciona al menos una palabra.');
 const start=Array.from(prefix.toString()+t.slice(0,t.indexOf(quote))).length,stop=start+Array.from(quote).length;
 if(stop-start>18000)return toast('Selecciona un fragmento más corto.',true);
 noteDialog({kind:'underline',page:pn,box:[start,stop,quote],note:''})
}
async function saveLink(){
 if(!pendingLink||currentPageKey!==pendingLink.key)return;
 const m=pendingLink.mark,note=val('why').trim(),button=$('annotate').querySelector('.primary');
 if(m.kind==='note'&&!note){$('annotationError').textContent='Escribe una nota.';return}
 button.disabled=true;
 try{
   const prev=new Set(marks.map(x=>x.id));
   const result=await api(m.id?'noteupdate':'mark',m.id?{id,mid:m.id,note}:{...data(),kind:m.kind,box:m.box,note});
   if(!pendingLink||pendingLink.key!==currentPageKey)return;
   marks=result;
   const mark=m.id?m:result.find(x=>!prev.has(x.id));
   $('annotate').close();getSelection().removeAllRanges();pendingLink=null;
   panel();if(mark)$('note-'+mark.id)?.scrollIntoView({block:'nearest'});
   toast(note?'Nota vinculada. Pulsa la marca para volver al fragmento.':'Subrayado guardado. Puedes añadir una explicación cuando quieras.')
 }catch(e){$('annotationError').textContent=e.message}
 finally{button.disabled=false}
}
async function locate(mid){
 const m=marks.find(m=>m.id===mid);if(!m)return;
 const target=m.kind==='underline'?'text':['highlight','redact'].includes(m.kind)?'image':view;
 if(m.page!==pn||view!==target){
   if(!ready())return;
   dirty=false;pn=m.page;view=target;await reader()
 }
 const el=$('mark-'+mid);if(el){
   el.scrollIntoView({block:'center',inline:'center'});el.classList.remove('arrived');void el.offsetWidth;el.classList.add('arrived');
   if(m.note)toast(m.note.slice(0,230))
 }
 $('note-'+mid)?.scrollIntoView({block:'nearest'})
}


let capturing=null;
const clock=t=>new Date(Math.max(0,t)*1000).toISOString().slice(11,19);
function capturePanel(){
 return `<div class="sources">
  <div><span class="symbol">${I('file',21)}</span><h3>Audio o video</h3><small>WAV, MP3 y audio de videos compatibles. Hasta 1 hora y 128 MB.</small>${btn('sound','Transcribir archivo','primary')}</div>
  <div><span class="symbol draft">${I('audio',23)}</span><h3>Audio del computador</h3><small>Elige una pestaña o pantalla y activa Compartir audio. Depende de los permisos del navegador.</small>${btn('beginPc','Iniciar captura','soft')}</div>
 </div>
 <small class="policy">Solo transcribe contenido autorizado. El sonido del PC se procesa en memoria, sin guardar una grabación.</small>
 <div id="signal" hidden><div class="between"><b id="sourceLine">Preparando el motor…</b><span id="elapsed">00:00:00</span></div><meter id="vu" min="0" max="100" value="0"></meter><p id="interim" aria-live="polite"></p><p id="dropWarn" hidden>Se perdieron muestras. Comprueba la transcripción.</p>${btn('endPc','Detener y revisar','danger','id="endPc"')}</div>
 ${playing?`<audio controls preload="metadata" src="${playing}"></audio>`:''}`
}
function lockLive(yes){
 document.querySelectorAll('#form .sources button,#form .row button,#form input,#form textarea,.heading button,.saved button').forEach(b=>b.disabled=yes);
 $('signal').hidden=!yes;$('endPc').disabled=false
}
async function voice(){
 const src=NX.url(NX.asset('voice')),worker=new Worker(src);let serial=Promise.resolve(),stop=false;
 function ask(action,fields={},transfer=[]){return new Promise((resolve,reject)=>{
  let t=setTimeout(()=>reject(Error('El motor de voz tardó demasiado. Cierra otras pestañas e inténtalo otra vez.')),90000);
  worker.onerror=e=>{clearTimeout(t);reject(Error(e.message||'No se pudo usar el motor de voz.'))};
  worker.onmessage=e=>{clearTimeout(t);let m=e.data;m?.event==='error'?reject(Error(m.error||'Error del motor de voz.')):resolve(m?.result||{})};
  worker.postMessage({action,recognizerId:'es',sampleRate:16000,...fields},transfer)
 })}
 function close(){stop=true;worker.terminate();URL.revokeObjectURL(src)}
 try{
  let bytes=NX.asset('model').buffer;
  worker.postMessage({action:'set',key:'logLevel',value:-1});
  await ask('load',{modelUrl:'modelo',bytes},[bytes]);await ask('create');
  worker.postMessage({action:'set',key:'words',value:true,recognizerId:'es'});
  return {close,async feed(frame){
   if(stop)return {};
   const data=frame?.map(v=>Math.max(-32768,Math.min(32767,v*32768)));
   return serial=serial.then(()=>data?ask('audioChunk',{data},[data.buffer]):ask('retrieveFinalResult'))
  }}
 }catch(e){close();throw e}
}
async function audioFile(file){
 NX.ok(file.size<=128*1024**2,'Divide el audio en partes de hasta 128 MB.');
 let ctx=new AudioContext({sampleRate:16000}),buf;
 try{buf=await ctx.decodeAudioData(await file.arrayBuffer())}catch{throw Error('El navegador no pudo leer esta pista. Usa un WAV, MP3 o un video con audio compatible.')}finally{await ctx.close()}
 NX.ok(buf.duration>0&&buf.duration<=3600,'Usa fragmentos de hasta una hora.');let chunks=[],engine;
 try{
  $('task').textContent='Iniciando reconocimiento local en español…';engine=await voice();
  let samples=buf.getChannelData(0);
  if(buf.numberOfChannels>1){let right=buf.getChannelData(1);for(let i=0;i<samples.length;i++)samples[i]=(samples[i]+right[i])/2}
  let start=0;
  for(let i=0;i<samples.length+8000;i+=8000){
   NX.ok(!cancelled,'Transcripción cancelada.');let last=i>=samples.length;
   let r=await engine.feed(last?null:samples.subarray(i,i+8000));
   if(r.text?.trim()){chunks.push({text:r.text,start:r.result?.[0]?.start??start});start=(i+8000)/16000}
   $('task').textContent='Transcribiendo · '+clock(Math.min(i/16000,buf.duration))+' de '+clock(buf.duration);$('progress').value=Math.min(1,i/samples.length)
  }
  NX.ok(chunks.length,'No se reconoció voz en español. Revisa la pista de audio.');return chunks
 }finally{engine?.close()}
}
function stopTracks(s){s.node?.disconnect();s.input?.disconnect();s.stream?.getTracks().forEach(t=>t.stop());if(s.ctx&&s.ctx.state!=='closed')s.ctx.close().catch(()=>{})}
async function beginPc(){
 if(capturing||!ready())return;
 NX.ok(navigator.mediaDevices?.getDisplayMedia,'Esta versión del navegador no permite capturar audio. Usa Transcribir archivo.');
 if(!confirm('Usa solo contenido autorizado. Elige una pestaña o pantalla y activa Compartir audio. Se procesa solo el sonido. ¿Continuar?'))return;
 if(playing){URL.revokeObjectURL(playing);playing=''}
 editor('',{title:'Audio del PC · '+new Date().toLocaleString('es-CO')});
 const state=capturing={closing:false,seconds:0,pending:0};lockLive(true);$('endPc').disabled=true;
 try{
  let s=state.stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true,systemAudio:'include',selfBrowserSurface:'exclude'});
  NX.ok(s.getAudioTracks().length,'No se compartió sonido. Elige una pestaña y marca Compartir audio.');
  let c=state.ctx=new AudioContext({sampleRate:16000});await c.resume();state.engine=await voice();
  NX.ok(s.getAudioTracks()[0].readyState==='live','La captura ya terminó.');
  let input=state.input=c.createMediaStreamSource(new MediaStream(s.getAudioTracks())),node=state.node=c.createScriptProcessor(8192,1,1);
  input.connect(node);node.connect(c.destination);$('sourceLine').textContent='En vivo · solo audio compartido';$('endPc').disabled=false;
  const add=state.add=r=>{
   if(r.text){$('body').value+=($('body').value?'\n\n':'')+'['+clock(r.result?.[0]?.start??state.seconds)+'] '+r.text;dirty=true}
   $('interim').textContent=r.partial||''
  };
  node.onaudioprocess=e=>{
   if(state.closing)return;
   let audio=e.inputBuffer.getChannelData(0);state.seconds+=audio.length/16000;
   $('elapsed').textContent=clock(state.seconds);$('vu').value=Math.min(100,420*Math.sqrt(audio.reduce((s,v)=>s+v*v,0)/audio.length));
   if(state.pending>=25){$('dropWarn').hidden=false;return}
   state.pending++;state.engine.feed(audio).then(add).catch(e=>{fail(e);endPc()}).finally(()=>state.pending--)
  };
  for(let t of s.getTracks())t.onended=()=>endPc()
 }catch(e){stopTracks(state);state.engine?.close();capturing=null;lockLive(false);toast(e.name==='NotAllowedError'?'Captura cancelada o sin permiso. También puedes usar un archivo.':e.message,true)}
}
async function endPc(){
 let s=capturing;if(!s||s.closing||!s.engine)return;s.closing=true;stopTracks(s);$('endPc').disabled=true;$('sourceLine').textContent='Terminando la última frase…';
 try{s.add(await s.engine.feed());toast(!val('body')?'No se detectó voz. Comprueba que se comparta sonido.':!$('dropWarn').hidden?'Se perdieron muestras. Verifica el texto.':'Revisa la transcripción y pulsa Guardar.')}
 catch(e){fail(e)}finally{s.engine.close();capturing=null;lockLive(false)}
}
window.addEventListener('pagehide',()=>{if(capturing){stopTracks(capturing);capturing.engine?.close()}});

async function sendToReader(){
 if(!val('body').trim())return toast('Transcribe algo primero.');
 const file=new File([val('body')],(val('title').trim()||'Transcripción').slice(0,145)+'.txt',{type:'text/plain'});
 if(dirty){if(!val('title').trim())$('title').value='Transcripción';await saveCard()}
 await files([file])
}

