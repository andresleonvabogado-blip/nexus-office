function mountStudio(document){
"use strict";
const $=id=>document.getElementById(id);
let pages=[], index=-1, history=[], future=[], zoom=1, busy=false, importing=false, previewSeq=0, previewURL=null, cropURL=null, points=[], job=null, stream=null, toastTimer, health={};
let pendingPreview;
function selectedPages(){
 const range=$("range").value.trim();
 if(!range)return pages;
 const chosen=[];
 for(const part of range.split(",")){
  const match=/^\s*(\d+)(?:\s*-\s*(\d+))?\s*$/.exec(part);
  if(!match)throw Error("Usa páginas como 1-4, 8, 15.");
  const a=Number(match[1]), b=Number(match[2]||match[1]);
  if(a<1||b<a||b>pages.length)throw Error("Elige páginas del 1 al "+pages.length+" en rangos ascendentes.");
  if(chosen.length+b-a+1>2000)throw Error("Máximo 2.000 páginas por exportación.");
  for(let n=a;n<=b;n++)chosen.push(pages[n-1]);
 }
 return chosen;
}
function describeRange(){
 const label=$("rangeHint");label.classList.remove("invalid");
 try{
  const total=selectedPages().length;
  label.textContent=total?total+" de "+pages.length+" · Según el orden indicado":"Importa un documento";
 }catch(e){label.textContent=e.message;label.classList.add("invalid")}
}
$("range").oninput=()=>{describeRange();$("download").hidden=true};
$("jump").onsubmit=e=>{e.preventDefault();select(Number($("jumpPage").value)-1)};
function more(list,label,to){
 const button=document.createElement("button");button.className="more";button.textContent=label;
 button.onclick=()=>select(to);list.append(button);
}
const current=()=>pages[index], clone=x=>JSON.parse(JSON.stringify(x));
const sources=new Map();
let lastURL='',aborted=false;
async function release(){
 if(lastURL)URL.revokeObjectURL(lastURL);lastURL='';
 for(let s of sources.values())if(s.pdf)await s.pdf.destroy();
 sources.clear()
}
async function loadInput(f){
 NX.ok(f.size>0&&[...sources.values()].reduce((t,s)=>t+s.f.size,f.size)<=135000000,'Usa hasta 135 MB por proyecto. Para archivos mayores usa Office completo.');
 const source=crypto.randomUUID(),s={f},kind=/\.pdf$/i.test(f.name)?'pdf':'image';let count=1;
 if(kind==='pdf'){s.pdf=await NX.pdf(await NX.U(f));count=s.pdf.numPages}
 else{let img=await createImageBitmap(f);img.close()}
 NX.ok(count+pages.length<=2000,'Máximo 2.000 páginas.');sources.set(source,s);
 return {pages:Array.from({length:count},(_,index)=>({source,index,id:crypto.randomUUID(),name:f.name,kind,rotation:0,deskew:0,crop:null,filter:'original'}))}
}
function rotate(c,angle){
 if(!angle)return c;
 let a=angle*Math.PI/180,s=Math.abs(Math.sin(a)),t=Math.abs(Math.cos(a));
 let o=NX.canvas(Math.round(c.width*t+c.height*s),Math.round(c.height*t+c.width*s));
 let g=o.getContext('2d');g.translate(o.width/2,o.height/2);g.rotate(a);g.drawImage(c,-c.width/2,-c.height/2);c.width=0;return o
}
function project(c,points){
 const z=points.map(([x,y])=>[x*(c.width-1),y*(c.height-1)]);
 for(let i=0;i<4;i++){
  const [a,b]=z[i],[x,y]=z[(i+1)%4],[l,t]=z[(i+2)%4];
  NX.ok((x-a)*(t-b)-(y-b)*(l-a)>4,'Reordena las cuatro esquinas del recorte.')
 }
 const dist=(a,b)=>Math.hypot(z[a][0]-z[b][0],z[a][1]-z[b][1]);
 const w=Math.round(Math.max(dist(0,1),dist(2,3))),h=Math.round(Math.max(dist(1,2),dist(3,0)));
 NX.ok(w>10&&h>10&&w*h<18000000,'Revisa el tamaño de recorte o usa un perfil de menor resolución.');
 const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=z,dx=x1-x2,dy=y1-y2,ex=x3-x2,ey=y3-y2,fx=x0-x1+x2-x3,fy=y0-y1+y2-y3,
 det=dx*ey-dy*ex,g=(fx*ey-fy*ex)/det,k=(dx*fy-dy*fx)/det,A=x1-x0+g*x1,D=y1-y0+g*y1,B=x3-x0+k*x3,E=y3-y0+k*y3;
 const out=NX.canvas(w,h),ctx=out.getContext('2d'),im=ctx.createImageData(w,h),dest=new Uint32Array(im.data.buffer),src=new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let u=x/(w-1),v=y/(h-1),d=g*u+k*v+1;
  dest[y*w+x]=src[Math.round((D*u+E*v+y0)/d)*c.width+Math.round((A*u+B*v+x0)/d)]
 }
 ctx.putImageData(im,0,0);c.width=0;return out
}
async function picture(p,dpi=110,raw=false){
 const source=NX.ok(sources.get(p.source));let c;
 if(source.pdf){
  let page=await source.pdf.getPage(p.index+1),v=page.getViewport({scale:1});
  c=await NX.render(source.pdf,p.index+1,Math.min(3500,v.width*dpi/72))
 }else{
  let b=await createImageBitmap(source.f),s=Math.min(1,(dpi*12)/Math.max(b.width,b.height));c=NX.canvas(b.width*s,b.height*s);c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close()
 }
 c=rotate(c,p.rotation);if(raw)return c;
 if(p.crop)c=project(c,p.crop);c=rotate(c,-p.deskew);
 if(p.filter!=='original'){
  const g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height),d=im.data;
  for(let i=0;i<d.length;i+=4){let t=.299*d[i]+.587*d[i+1]+.114*d[i+2];
   if(p.filter==='color'){for(let j=i;j<i+3;j++)d[j]=(d[j]-128)*1.24+128}
   else d[i]=d[i+1]=d[i+2]=p.filter==='clean'?(t-130)*1.65+150:p.filter==='bw'?(t>165?255:0):t
  }g.putImageData(im,0,0)
 }
 return c
}
function edges(c){
 let w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,l=w,r=0,t=h,b=0;
 for(let y=0;y<h;y+=3)for(let x=0;x<w;x+=3){let i=(y*w+x)*4;if(d[i]+d[i+1]+d[i+2]>550){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}}
 if((r-l)*(b-t)<.23*w*h||l>=r)return initial();return [[l/w,t/h],[r/w,t/h],[r/w,b/h],[l/w,b/h]]
}
async function api(path,body){
 if(path==='status')return {windows:false,ocr:true};
 if(path==='preview')return NX.toBlob(await picture(body.page,110,body.raw),'image/jpeg');
 if(path==='autocrop')return {crop:edges(await picture(body.page,50,true))};
 if(path==='reset')return release();
 throw Error('Función disponible en la edición completa de Windows.')
}
async function renderExport(list,o){
 const pdf=await PDFLib.PDFDocument.create(),rawPDF=new Map(),texts=[],jpgs={},mode=o.mode,dpi={light:150,standard:200,quality:300}[o.profile]||200;
 let worker,path,total=0;
 async function ocr(canvas){
  if(!worker){
   path=NX.url(new Blob([NX.asset('core'),'\n;\n',NX.asset('worker')]));
   worker=await Tesseract.createWorker(o.lang.split('+').map(code=>({code,data:NX.asset(code)})),1,{workerPath:path,workerBlobURL:false,gzip:false,cacheMethod:'none',errorHandler:()=>{}});
   await worker.setParameters({tessedit_pageseg_mode:String(o.psm),user_defined_dpi:String(dpi)});
   if(mode==='searchable')await worker.FS('writeFile',['/pdf.ttf',NX.asset('font')])
  }
  return (await worker.recognize(canvas,{pdfTitle:'Nexus'},{text:true,pdf:mode==='searchable'})).data
 }
 try{
  for(let [j,p] of list.entries()){
   NX.ok(!aborted,'Exportación cancelada.');let s=NX.ok(sources.get(p.source)),n=p.index+1;
   $('progressmsg').textContent='Página '+(j+1)+' de '+list.length;$('progressbar').style.width=((j+1)/list.length*100)+'%';
   let clean=s.pdf&&!p.rotation&&!p.deskew&&!p.crop&&p.filter==='original';
   let plain=clean&&!o.force&&mode!=='images'?await NX.pageText(s.pdf,n):'';
   if(plain&&['docx','text'].includes(mode)){texts.push(plain);continue}
   if(clean&&(mode==='pdf'||mode==='compressed'||(mode==='searchable'&&plain))){
    if(!rawPDF.has(p.source))rawPDF.set(p.source,await PDFLib.PDFDocument.load(await NX.U(s.f)));
    let [pg]=await pdf.copyPages(rawPDF.get(p.source),[p.index]);pdf.addPage(pg);continue
   }
   let c=await picture(p,dpi);
   try{
    if(['docx','text','searchable'].includes(mode)){
     const data=await ocr(c);texts.push(data.text.trim());
     if(mode==='searchable'){
      let a=await PDFLib.PDFDocument.load(data.pdf),[pg]=await pdf.copyPages(a,[0]);pdf.addPage(pg);total+=data.pdf.length
     }
    }else{
     let buf=await NX.U(await new Promise((r,j)=>c.toBlob(b=>b?r(b):j(Error('Imagen demasiado grande.')),'image/jpeg',mode==='compressed'?.64:o.profile==='quality'?.96:.87)));
     total+=buf.length;
     if(mode==='images')jpgs['Pagina-'+String(j+1).padStart(4,'0')+'.jpg']=buf;
     else{let img=await pdf.embedJpg(buf),w=c.width*72/dpi,h=c.height*72/dpi;pdf.addPage([w,h]).drawImage(img,{width:w,height:h})}
    }
   }finally{c.width=0}
   NX.ok(total<160000000,'La salida supera 160 MB. Reduce el intervalo o la calidad.');
   await new Promise(r=>setTimeout(r,0))
  }
  NX.ok(!aborted,'Exportación cancelada.');let ext='pdf',bytes;
  if(mode==='docx'||mode==='text'){
   NX.ok(texts.some(Boolean),'No se encontró texto. Comprueba el idioma, la rotación o el contraste.');
   if(mode==='docx'){ext='docx';bytes=NX.word('','','',[],{pages:texts,marks:[]})}
   else{ext='txt';bytes=NX.enc(texts.join('\n\n\f\n\n'))}
  }else if(mode==='images'){ext='zip';bytes=fflate.zipSync(jpgs,{level:0})}
  else bytes=await pdf.save({useObjectStreams:mode!=='pdf'});
  if(lastURL)URL.revokeObjectURL(lastURL);
  lastURL=NX.url(bytes,'application/octet-stream');
  let a=$('download');a.href=lastURL;a.download='Nexus-'+(o.title||'Documento').replace(/[^a-zA-Z0-9 áéíóúñ_-]/gi,'_').slice(0,100)+'.'+ext;
  a.textContent='↓ Descargar '+a.download;a.hidden=false;readyFile()
 }finally{if(worker)await worker.terminate();if(path)URL.revokeObjectURL(path)}
}


function toast(s){$("toast").textContent=s;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,5000);}
function status(s){$("status").textContent=s;}
function snapshot(){return {pages:clone(pages),index};}
function remember(){$("download").hidden=true;history.push(snapshot());if(history.length>25)history.shift();future=[];}
function restore(s){$("download").hidden=true;pages=s.pages;index=s.index;render();}
function edit(fn){if(!current()||busy||importing)return;remember();fn(current());render();}
function select(i){if(i<0||i>=pages.length)return;index=i;zoom=1;render();}
function updateControls(){
 const locked=busy||importing, has=!!current();
 for(const id of ["import","emptyimport","camera","new","toWord"])$(id).disabled=locked;
 $("wia").disabled=locked||!health.windows;
 for(const id of ["left","right","deskew","crop","clearcrop","allfilter","duplicate","remove"])$(id).disabled=locked||!has;
 $("up").disabled=locked||index<=0;$("down").disabled=locked||index<0||index>=pages.length-1;
 $("prev").disabled=index<=0;$("next").disabled=index<0||index>=pages.length-1;
 $("undo").disabled=locked||!history.length;$("redo").disabled=locked||!future.length;
 $("export").disabled=locked||!has||(!health.ocr&&["searchable","text","docx"].includes($("format").value));
 for(const b of $("filters").querySelectorAll("button"))b.disabled=locked||!has;
 for(const id of ["lang","psm","profile","force","format","title","range"])$(id).disabled=locked;
 $("duplicate").disabled=locked||!has||pages.length>=2000;
}
function render(pre=true){
 const p=current(), list=$("pages");list.replaceChildren();
 const first=Math.floor(Math.max(index,0)/50)*50,end=Math.min(first+50,pages.length);
 if(first>0)more(list,"↑ Páginas anteriores",first-1);
 for(let i=first;i<end;i++){
  const pg=pages[i];
  const b=document.createElement("button");b.className="pageitem"+(i===index?" active":"");b.setAttribute("aria-current",i===index?"true":"false");
  const icon=document.createElement("span");icon.className="pageicon";icon.textContent=String(i+1).padStart(2,"0");
  const label=document.createElement("span");label.className="pageinfo";const name=document.createElement("b");name.textContent=pg.name;const small=document.createElement("small");small.textContent=pg.kind.toUpperCase()+" · pág. "+(pg.index+1);label.append(name,small);b.append(icon,label);b.onclick=()=>select(i);list.append(b);
 }
 if(end<pages.length)more(list,"Páginas siguientes ↓",end);
 $("jump").hidden=pages.length<2;
 $("jumpPage").max=pages.length;$("jumpPage").value=index+1;
 const active=list.querySelector(".active");
 if(active){
   const box=list.getBoundingClientRect(),item=active.getBoundingClientRect();
   if(item.top<box.top||item.bottom>box.bottom)list.scrollTop+=item.top-box.top-(box.height-item.height)/2;
 }
 describeRange();
 $("pagecount").textContent=pages.length;$("doccount").textContent=pages.length+" "+(pages.length===1?"página":"páginas");
 $("position").textContent=p?(index+1)+" / "+pages.length:"— / —";$("filename").textContent=p?p.name+" · página "+(p.index+1):"Ningún documento seleccionado";
 $("empty").hidden=!!p;$("paper").hidden=!p;$("deskew").value=p?.deskew||0;$("degree").textContent=(p?.deskew||0)+"°";
 for(const b of $("filters").querySelectorAll("button"))b.classList.toggle("selected",b.dataset.filter===(p?.filter||"original"));
 updateControls();
 clearTimeout(pendingPreview);
 if(pre){previewSeq++;$("loading").hidden= !p;pendingPreview=setTimeout(preview,pages.length>50?90:0)}
 applyZoom();
}
function applyZoom(){$("pageimage").style.transform="scale("+zoom+")";$("zoomlabel").textContent=Math.round(zoom*100)+"%";}
async function preview(){
 const p=current(), seq=++previewSeq;
 if(!p){$("loading").hidden=true;if(previewURL)URL.revokeObjectURL(previewURL);previewURL=null;$("pageimage").removeAttribute("src");return;}
 $("loading").hidden=false;
 try{const blob=await api("preview",{page:p},true);if(seq!==previewSeq)return;const url=URL.createObjectURL(blob);if(previewURL)URL.revokeObjectURL(previewURL);previewURL=url;$("pageimage").src=url;}
 catch(e){if(seq===previewSeq){$("pageimage").removeAttribute("src");toast(e.message);}}
 finally{if(seq===previewSeq)$("loading").hidden=true;}
}
async function addFiles(files){
 if(busy||importing||!files.length)return;importing=true;updateControls();let added=0;
 const saved=snapshot();for(const file of files){
  try{status("Importando "+file.name+"…");const data=await loadInput(file);pages.push(...data.pages);added+=data.pages.length;}
  catch(e){toast(file.name+": "+e.message);}
 }
 if(added){$("download").hidden=true;history.push(saved);if(history.length>25)history.shift();future=[];index=pages.length-added;if(saved.pages.length===0)$("title").value=files[0].name.replace(/\.[^.]+$/,"").slice(0,120);}
 importing=false;status(added+" páginas importadas");render();
}
$("import").onclick=$("emptyimport").onclick=()=>$("files").click();$("files").onchange=()=>{const f=Array.from($("files").files);$("files").value="";addFiles(f);};
for(const evt of ["dragenter","dragover"])$("drop").addEventListener(evt,e=>{e.preventDefault();$("drop").classList.add("drag");});
$("drop").addEventListener("dragleave",()=>$("drop").classList.remove("drag"));$("drop").addEventListener("drop",e=>{e.preventDefault();$("drop").classList.remove("drag");addFiles(Array.from(e.dataTransfer.files));});
$("prev").onclick=()=>select(index-1);$("next").onclick=()=>select(index+1);
$("zoomout").onclick=()=>{zoom=Math.max(.4,zoom-.2);applyZoom();};$("zoomin").onclick=()=>{zoom=Math.min(3,zoom+.2);applyZoom();};$("fit").onclick=()=>{zoom=1;applyZoom();};
$("left").onclick=()=>edit(p=>{p.rotation=(p.rotation+270)%360;p.crop=null;});$("right").onclick=()=>edit(p=>{p.rotation=(p.rotation+90)%360;p.crop=null;});
$("deskew").oninput=()=>$("degree").textContent=$("deskew").value+"°";$("deskew").onchange=()=>{const n=Number($("deskew").value);edit(p=>p.deskew=n);};
$("clearcrop").onclick=()=>edit(p=>p.crop=null);
$("filters").onclick=e=>{const b=e.target.closest("[data-filter]");if(b)edit(p=>p.filter=b.dataset.filter);};
$("allfilter").onclick=()=>edit(p=>pages.forEach(q=>q.filter=p.filter));
$("up").onclick=()=>edit(()=>{[pages[index-1],pages[index]]=[pages[index],pages[index-1]];index--;});
$("down").onclick=()=>edit(()=>{[pages[index+1],pages[index]]=[pages[index],pages[index+1]];index++;});
$("duplicate").onclick=()=>edit(p=>{const q=clone(p);q.id=crypto.randomUUID();pages.splice(++index,0,q);});
$("remove").onclick=()=>edit(()=>{pages.splice(index,1);index=Math.min(index,pages.length-1);});
$("undo").onclick=()=>{if(history.length){future.push(snapshot());restore(history.pop());}};
$("redo").onclick=()=>{if(future.length){history.push(snapshot());restore(future.pop());}};
$("new").onclick=async()=>{if(pages.length&&!confirm("¿Descartar esta sesión? Los archivos originales no se borrarán."))return;try{await api("reset",{});$("download").removeAttribute("href");pages=[];index=-1;$("range").value="";history=[];future=[];$("title").value="Documento sin título";$("download").hidden=true;render();status("Nuevo documento");}catch(e){toast(e.message);}};
const initial=()=>[[0,0],[1,0],[1,1],[0,1]];
function drawPoints(){$("polygon").setAttribute("points",points.map(([x,y])=>(x*1000)+","+(y*1000)).join(" "));document.querySelectorAll(".handle").forEach((b,i)=>{b.style.left=(points[i][0]*100)+"%";b.style.top=(points[i][1]*100)+"%";});}
$("crop").onclick=async()=>{if(!current())return;try{const blob=await api("preview",{page:current(),raw:true},true);if(cropURL)URL.revokeObjectURL(cropURL);cropURL=URL.createObjectURL(blob);points=clone(current().crop||initial());$("cropimage").src=cropURL;$("cropdialog").showModal();drawPoints();}catch(e){toast(e.message);}};
$("closecrop").onclick=()=>$("cropdialog").close();$("resetpoints").onclick=()=>{points=initial();drawPoints();};
$("autocrop").onclick=async()=>{try{const r=await api("autocrop",{page:current()});points=r.crop||initial();drawPoints();}catch(e){toast(e.message);}};
for(const b of document.querySelectorAll(".handle")){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);};b.onpointermove=e=>{if(!b.hasPointerCapture(e.pointerId))return;const r=$("cropframe").getBoundingClientRect();points[Number(b.dataset.point)]=[Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))];drawPoints();};b.onkeydown=e=>{const n=Number(b.dataset.point),d={ArrowUp:[0,-.01],ArrowDown:[0,.01],ArrowLeft:[-.01,0],ArrowRight:[.01,0]}[e.key];if(d){e.preventDefault();points[n]=points[n].map((v,i)=>Math.max(0,Math.min(1,v+d[i])));drawPoints();}};}
$("applycrop").onclick=async()=>{const p={...current(),crop:clone(points)};try{await api("preview",{page:p},true);$("cropdialog").close();edit(q=>q.crop=p.crop);}catch(e){toast(e.message);}};
$("cropdialog").onclose=()=>{if(cropURL)URL.revokeObjectURL(cropURL);cropURL=null;};
$("format").onchange=()=>{$("download").hidden=true;updateControls()};
const wordPick=document.createElement("input");wordPick.type="file";wordPick.accept=".pdf,.jpg,.jpeg,.png,.webp,.bmp";wordPick.hidden=true;wordPick.id="wordInput";document.body.appendChild(wordPick);
wordPick.onchange=async()=>{const files=[...wordPick.files];wordPick.value="";await addFiles(files);if(pages.length)generateWord()};
function generateWord(){
 $("format").value="docx";updateControls();
 if(!pages.length){wordPick.click();return}
 if($("export").disabled){toast("El reconocimiento de texto aún no está listo. Comprueba el OCR.");return}
 $("export").click()
}
$("toWord").onclick=generateWord;
function readyFile(){
 $("download").scrollIntoView({block:"nearest"});$("download").focus();
 status("Listo. Pulsa Descargar para guardar el archivo.");
}

$("export").onclick=async()=>{if(!pages.length||busy)return;let subset;
try{subset=selectedPages()}catch(e){toast(e.message);$("range").focus();return}
clearTimeout(toastTimer);$("toast").hidden=true;busy=true;$("download").hidden=true;$("progress").hidden=false;$("cancel").disabled=false;$("progressbar").style.width="0%";$("progressmsg").textContent="Preparando…";updateControls();aborted=false;
 try{await renderExport(subset,{mode:$("format").value,profile:$("profile").value,lang:$("lang").value,psm:Number($("psm").value),force:$("force").checked,title:$("title").value})}
 catch(e){toast(e.message);status("Comprueba el archivo y vuelve a intentarlo.")}
 finally{finish()}
};
function finish(){if($("download").hidden)$("progress").hidden=true;busy=false;job=null;$("cancel").disabled=true;updateControls();}
$("cancel").onclick=()=>{aborted=true;$("cancel").disabled=true;$("progressmsg").textContent="Cancelando tras esta página…"};
$("camera").onclick=async()=>{try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}},audio:false});$("video").srcObject=stream;$("camdialog").showModal();}catch(e){toast("No se pudo acceder a la cámara: "+e.message);}};
$("closecam").onclick=()=>$("camdialog").close();$("camdialog").onclose=()=>{if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;$("video").srcObject=null;};
$("capture").onclick=()=>{const v=$("video");if(!v.videoWidth)return;const c=document.createElement("canvas");c.width=v.videoWidth;c.height=v.videoHeight;c.getContext("2d").drawImage(v,0,0);c.toBlob(b=>{if(b){$("camdialog").close();addFiles([new File([b],"Captura-"+Date.now()+".jpg",{type:"image/jpeg"})]);}},"image/jpeg",.95);};
$("wia").onclick=async()=>{importing=true;updateControls();try{const r=await api("wia",{});remember();pages.push(...r.pages);index=pages.length-r.pages.length;render();}catch(e){toast(e.message);}finally{importing=false;updateControls();}};
$("theme").onclick=()=>{document.body.classList.toggle("light");$("theme").textContent=document.body.classList.contains("light")?"☾":"☼";};
 document.addEventListener("keydown",e=>{if(e.ctrlKey&&e.key.toLowerCase()==="o"){e.preventDefault();if(!busy&&!importing)$("files").click();}if(["INPUT","SELECT","TEXTAREA","BUTTON"].includes(e.target.tagName)||document.querySelector("dialog[open]"))return;if(e.key==="ArrowLeft")select(index-1);if(e.key==="ArrowRight")select(index+1);});
(async()=>{try{health=await api("status");$("ocrbadge").textContent=health.ocr?"Local · activo":"No disponible";$("ocrbadge").classList.toggle("ok",!!health.ocr);}catch(e){toast(e.message);$("ocrbadge").textContent="Error";}render(false);})();

 return {busy:()=>busy||importing||!!stream,changed:()=>pages.length>0,release:async()=>{if(previewURL)URL.revokeObjectURL(previewURL);if(cropURL)URL.revokeObjectURL(cropURL);await release()}}
}
let studioSession=null,autoData=null;
function studio(){
 $('extras').hidden=false;stage.hidden=true;
 let frame=$('studioFrame');
 if(!frame){
  frame=document.createElement('iframe');frame.id='studioFrame';frame.title='Nexus PDF Studio';frame.allow="camera";$('extras').appendChild(frame);
  let doc=frame.contentDocument;doc.open();doc.write(NX.dec(NX.asset('studio')));doc.close();studioSession=mountStudio(doc)
 }
 frame.hidden=false
}
window.addEventListener('beforeunload',e=>{if(live&&studioSession?.changed()){e.preventDefault();e.returnValue=''}});
