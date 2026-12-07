
const mandatory = [
["Informática I",1,5],["Álgebra y Geometría Analítica",1,10],["Análisis Matemático I",1,10],["Ingeniería y Sociedad",1,2],
["Análisis Matemático II",1,10],["Física I",1,10],["Diseño asistido por computadora",1,3],
["Informática II",2,5],["Análisis de Señales y Sistemas",2,6],["Química General",2,5],["Física II",2,10],["Probabilidad y Estadística",2,3],["Física Electrónica",2,10],["Inglés I",2,2],
["Teoría de los Circuitos I",3,6],["Técnicas Digitales I",3,4],["Dispositivos Electrónicos",3,5],["Legislación",3,2],["Electrónica Aplicada I",3,5],["Medios de Enlace",3,4],["Inglés II",3,2],
["Técnicas Digitales II",4,5],["Medidas Electrónicas I",4,5],["Teoría de los Circuitos II",4,5],["Máquinas e Instalaciones Eléctricas",4,4],["Sistemas de Comunicaciones",4,4],["Electrónica Aplicada II",4,5],["Seguridad, Higiene y Medio Ambiente",4,2],
["Técnicas Digitales III",5,5],["Medidas Electrónicas II",5,5],["Sistemas de Control",5,4],["Electrónica Aplicada III",5,5],["Tecnología Electrónica",5,5],["Electrónica de Potencia",5,4],["Organización Industrial",5,2],["Economía",5,6],["Proyecto Final",6,8]
];
const electives = ["Fundamentos de Robótica móvil","Control de Procesos","Tecnologías para la transmisión digital de Video","Software en Tiempo Real","Técnicas Digitales IV","Introducción a las Fibras ópticas. Arquitectura de redes","Sistemas de Telecomunicaciones","Equipos de Microondas","Sistemas de Comunicaciones II","Sistemas de Comunicaciones III","Bioelectrónica","Fundamentos de acústica y electroacústica","Visión por Computadora"];
const allSubjects = [...mandatory.map((x,i)=>({id:"m"+i,name:x[0],level:x[1],hours:x[2],type:"obligatoria"})),...electives.map((name,i)=>({id:"e"+i,name,level:"Electiva",hours:6,type:"electiva"})),{id:"pps",name:"Práctica Profesional Supervisada",level:6,hours:200,type:"obligatoria"}];
const KEY="utn-electronica-plan2023-v1";
let data=loadData(), currentId=null, draft=null;
function loadData(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}}
function saveData(){localStorage.setItem(KEY,JSON.stringify(data));}
function record(id){return data[id]||{status:"no",attempts:[]}}
function fmt(n){return n.length?(n.reduce((a,b)=>a+b,0)/n.length).toFixed(2).replace(".",","):"—"}
function numericGrades(s){return (s.attempts||[]).map(a=>Number(a.grade)).filter(n=>Number.isFinite(n)&&n>=0&&n<=10)}
function render(){
 const grades=allSubjects.flatMap(s=>numericGrades(record(s.id)));
 const passes=grades.filter(n=>n>=4);
 document.getElementById("avgAll").textContent=fmt(grades);
 document.getElementById("avgPass").textContent=fmt(passes);
 const approved=allSubjects.filter(s=>record(s.id).status==="aprobada");
 const regular=allSubjects.filter(s=>record(s.id).status==="regular");
 document.getElementById("approvedCount").textContent=approved.length;
 document.getElementById("regularCount").textContent=regular.length;
 const done=mandatory.map((_,i)=>record("m"+i).status==="aprobada").filter(Boolean).length;
 // La PPS se registra por separado y no integra las 37 asignaturas del plan.
 document.getElementById("progressText").textContent=done+" de 37 materias obligatorias aprobadas";
 document.getElementById("progressBar").style.width=(done/37*100)+"%";
 const q=document.getElementById("search").value.toLowerCase(), f=document.getElementById("filter").value, g=document.getElementById("group").value;
 const root=document.getElementById("subjects");root.innerHTML="";
 const levels=[1,2,3,4,5,6];
 function addSection(title,list){
  const filtered=list.filter(s=>s.name.toLowerCase().includes(q)&&(f==="todas"||record(s.id).status===f)&&(g==="todas"||(g==="obligatorias"&&s.type==="obligatoria")||g===s.type));
  if(!filtered.length)return;
  const h=document.createElement("h2");h.className="level";h.textContent=title;root.append(h);
  filtered.forEach(s=>{
   const r=record(s.id),grades=numericGrades(r);
   const div=document.createElement("div");div.className="subject "+(r.status==="aprobada"?"aprobada":r.status==="regular"?"regular":"");
   const name=document.createElement("div");name.innerHTML=`<div class="subject-name"></div><div class="meta"></div>`;name.querySelector(".subject-name").textContent=s.name;name.querySelector(".meta").textContent=(s.type==="electiva"?"Electiva":s.id==="pps"?"Práctica profesional":`Nivel ${s.level}`)+(s.hours?" · "+s.hours+" hs":"");
   const sel=document.createElement("select");sel.className="status";sel.innerHTML='<option value="no">No cursada</option><option value="regular">Regular</option><option value="aprobada">Aprobada</option>';sel.value=r.status;sel.addEventListener("change",()=>{data[s.id]=record(s.id);data[s.id].status=sel.value;saveData();render()});
   const info=document.createElement("div");info.className="grade-info";info.textContent=grades.length?"Notas: "+grades.join(" · "):"Sin notas";
   const btn=document.createElement("button");btn.className="secondary";btn.textContent="Editar";btn.onclick=()=>openModal(s);
   div.append(name,sel,info,btn);root.append(div);
  });
 }
 if(g!=="electivas")levels.forEach(l=>addSection("Nivel "+l,allSubjects.filter(s=>s.type==="obligatoria"&&s.level===l)));
 if(g!=="obligatorias")addSection("Materias electivas",allSubjects.filter(s=>s.type==="electiva"));
 if(!root.children.length)root.innerHTML='<div class="empty">No hay materias que coincidan con la búsqueda.</div>';
}
function openModal(s){
 currentId=s.id;draft=JSON.parse(JSON.stringify(record(s.id)));
 document.getElementById("modalTitle").textContent=s.name;
 document.getElementById("editStatus").value=draft.status;
 document.getElementById("attemptGrade").value="";
 renderAttempts();document.getElementById("modalBack").style.display="flex";
}
function renderAttempts(){
 const box=document.getElementById("attemptList");box.innerHTML="";
 if(!draft.attempts.length){box.innerHTML='<div class="meta">Todavía no hay notas cargadas.</div>';return}
 draft.attempts.forEach((a,i)=>{
  const row=document.createElement("div");row.className="attempt";
  const label=document.createElement("span");label.textContent="Nota "+a.grade;
  const del=document.createElement("button");del.className="danger";del.textContent="Quitar";del.onclick=()=>{draft.attempts.splice(i,1);renderAttempts()};
  row.append(label,del);box.append(row);
 });
}
document.getElementById("addAttempt").onclick=()=>{
 const grade=document.getElementById("attemptGrade").value;
 if(grade===""||!Number.isInteger(Number(grade))||Number(grade)<0||Number(grade)>10){alert("Ingresá una nota numérica entera entre 0 y 10.");return}
 draft.attempts.push({grade:Number(grade)});document.getElementById("attemptGrade").value="";renderAttempts();
};
document.getElementById("saveSubject").onclick=()=>{draft.status=document.getElementById("editStatus").value;data[currentId]=draft;saveData();closeModal();render()};
document.getElementById("clearSubject").onclick=()=>{if(confirm("¿Borrar el estado y todas las notas de esta materia?")){delete data[currentId];saveData();closeModal();render()}};
function closeModal(){document.getElementById("modalBack").style.display="none";draft=null;currentId=null}
document.getElementById("cancelModal").onclick=closeModal;
document.getElementById("modalBack").addEventListener("click",e=>{if(e.target.id==="modalBack")closeModal()});
["search","filter","group"].forEach(id=>document.getElementById(id).addEventListener(id==="search"?"input":"change",render));
document.getElementById("exportBtn").onclick=()=>{
 const blob=new Blob([JSON.stringify({app:"Mi carrera UTN FRC",version:1,data},null,2)],{type:"application/json"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="mi-historial-utn.json";a.click();URL.revokeObjectURL(a.href);
};
document.getElementById("importBtn").onclick=()=>document.getElementById("importFile").click();
document.getElementById("importFile").onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{const obj=JSON.parse(await file.text());const incoming=obj.data||obj;if(!incoming||typeof incoming!=="object")throw Error();if(confirm("¿Reemplazar los datos actuales por la copia seleccionada?")){data=incoming;saveData();render()}}catch{alert("No se pudo leer el archivo de copia.")}e.target.value="";
};
render();
