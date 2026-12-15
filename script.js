/* PIXELCODE - AVENTURA MEJORADA
   Conserva los 9 niveles y el progreso anterior. */

const MUNDOS = [
  { nombre:"El Bosque Digital", icono:"🌳", ambiente:"bosque", descripcion:"Explora un bosque encantado, supera obstáculos y aprende a construir secuencias.",
    niveles:[
      {nombre:"Nivel 1 - Primeros pasos",objetivo:"Llega a la bandera. Observa cómo una secuencia ordenada te ayuda a avanzar.",concepto:"Secuencias",inicio:[0,4],meta:[5,0],paredes:[[2,2],[4,4]]},
      {nombre:"Nivel 2 - Camino digital",objetivo:"Rodea los obstáculos y llega a la meta.",concepto:"Orden de instrucciones",inicio:[0,4],meta:[5,0],paredes:[[1,3],[2,3],[4,1],[2,1]]},
      {nombre:"Nivel 3 - El puente secreto",objetivo:"Planifica los giros para encontrar una ruta segura.",concepto:"Planificación y depuración",inicio:[0,4],meta:[5,0],paredes:[[1,2],[2,2],[4,2],[4,3]]}
    ]},
  {nombre:"El Océano Tecnológico",icono:"🌊",ambiente:"oceano",descripcion:"Sumérgete en un océano tecnológico y practica patrones, repeticiones y decisiones.",
    niveles:[
      {nombre:"Nivel 4 - Corriente marina",objetivo:"Sigue el camino entre los corales.",concepto:"Patrones",inicio:[0,4],meta:[5,0],paredes:[[1,3],[1,2],[3,2],[4,2]]},
      {nombre:"Nivel 5 - Laberinto coralino",objetivo:"Busca una ruta sin tocar los corales.",concepto:"Descomposición de problemas",inicio:[0,4],meta:[5,0],paredes:[[2,4],[2,3],[4,1],[3,1]]},
      {nombre:"Nivel 6 - Tesoro submarino",objetivo:"Combina avances y giros para llegar al tesoro.",concepto:"Secuencias y patrones",inicio:[0,4],meta:[5,0],paredes:[[1,2],[2,2],[3,2],[4,4],[4,1]]}
    ]},
  {nombre:"La Galaxia del Código",icono:"🚀",ambiente:"galaxia",descripcion:"Viaja por el espacio y resuelve desafíos avanzados con lógica y algoritmos.",
    niveles:[
      {nombre:"Nivel 7 - Ruta estelar",objetivo:"Encuentra el camino entre los meteoritos.",concepto:"Diseño de algoritmos",inicio:[0,4],meta:[5,0],paredes:[[1,4],[1,3],[3,3],[3,2],[4,1]]},
      {nombre:"Nivel 8 - Estación espacial",objetivo:"Planifica cada giro para alcanzar la estación.",concepto:"Prueba y corrección",inicio:[0,4],meta:[5,0],paredes:[[0,2],[1,2],[3,4],[3,3],[4,1]]},
      {nombre:"Nivel 9 - Gran desafío",objetivo:"Demuestra todo lo aprendido y llega a la bandera.",concepto:"Pensamiento computacional",inicio:[0,4],meta:[5,0],paredes:[[1,3],[2,3],[2,1],[3,1],[4,3]]}
    ]}
];

const TOTAL_NIVELES=9, PERSONAJES=["🤖","👾","🦊"], DIRECCIONES=[[0,-1],[1,0],[0,1],[-1,0]];
const ELEMENTOS_MUNDO=[
  {obstaculo:"🌲",decoracion:"🌿",meta:"🏁"},
  {obstaculo:"🪸",decoracion:"🐚",meta:"🏁"},
  {obstaculo:"☄️",decoracion:"⭐",meta:"🏁"}
];
const GEMAS_POR_NIVEL=[
  [[1,4],[3,1]],[[0,2],[3,4]],[[3,4],[5,2]],
  [[0,3],[2,1]],[[1,4],[5,3]],[[0,2],[5,1]],
  [[2,4],[5,2]],[[2,2],[5,4]],[[0,1],[5,3]]
];

let jugador={nombre:"",personaje:"🤖",estrellas:0,monedas:0,completados:[],gemasRecolectadas:[]};
let personajeElegido="🤖",mundoActual=0,nivelGlobal=0;
let x=0,y=4,direccion=0,comandos=[],ejecutando=false,nivelGanado=false;
let gemasNivel=[],gemasTomadas=[],sonidoActivo=true,audioCtx=null;

function obtenerNivel(i){return MUNDOS[Math.floor(i/3)].niveles[i%3];}
function mundoDesbloqueado(i){return i===0||jugador.completados.includes(i*3-1);}
function nivelDesbloqueado(i){return i===0||jugador.completados.includes(i-1);}
function esperar(ms){return new Promise(r=>setTimeout(r,ms));}

function guardarDatos(){
  try{localStorage.setItem("pixelcode_datos",JSON.stringify(jugador));}
  catch(e){console.warn("No se pudo guardar el progreso.",e);}
}
function cargarDatos(){
  try{
    const d=JSON.parse(localStorage.getItem("pixelcode_datos")||"null");
    if(!d||typeof d.nombre!=="string"||!Array.isArray(d.completados))return;
    jugador={
      nombre:d.nombre.slice(0,18),personaje:PERSONAJES.includes(d.personaje)?d.personaje:"🤖",
      estrellas:Math.max(0,Math.floor(Number(d.estrellas)||0)),
      monedas:Math.max(0,Math.floor(Number(d.monedas)||0)),
      completados:[...new Set(d.completados.filter(n=>Number.isInteger(n)&&n>=0&&n<TOTAL_NIVELES))],
      gemasRecolectadas:Array.isArray(d.gemasRecolectadas)?d.gemasRecolectadas.filter(Number.isInteger):[]
    };
  }catch(e){console.warn("No se pudo recuperar el progreso.",e);}
}
function mostrarPantalla(id){
  document.querySelectorAll(".pantalla").forEach(p=>p.classList.remove("activa"));
  const destino=document.getElementById(id);if(destino)destino.classList.add("activa");
  if(id==="menu"||id==="progreso")actualizarEstadisticas();
  if(id==="mundos")dibujarMundos();
  if(id==="instrucciones"||id==="menu")document.body.dataset.world="0";
  window.scrollTo({top:0,behavior:"smooth"});
}
function seleccionarPersonaje(p,b){
  if(!PERSONAJES.includes(p))return;personajeElegido=p;
  document.querySelectorAll(".personaje").forEach(el=>el.classList.remove("seleccionado"));
  b.classList.add("seleccionado");sonar("select");
}
function crearJugador(){
  const nombre=document.getElementById("nombre").value.trim();
  if(!nombre){alert("Escribe tu nombre para continuar.");return;}
  jugador.nombre=nombre.slice(0,18);jugador.personaje=personajeElegido;
  guardarDatos();actualizarIdentidad();mostrarPantalla("menu");sonar("win");
}
function actualizarIdentidad(){
  document.getElementById("saludo").textContent=`¡Hola, ${jugador.nombre||"jugador"}!`;
  document.getElementById("avatarMenu").textContent=jugador.personaje;
}
function actualizarEstadisticas(){
  const mundos=jugador.completados.length>=6?3:jugador.completados.length>=3?2:1;
  ["estrellas","estrellasProgreso"].forEach(id=>document.getElementById(id).textContent=jugador.estrellas);
  document.getElementById("completados").textContent=jugador.completados.length;
  document.getElementById("nivelesProgreso").textContent=jugador.completados.length;
  document.getElementById("mundosProgreso").textContent=mundos;
  ["monedasMenu","monedasJuego","monedasProgreso"].forEach(id=>{const e=document.getElementById(id);if(e)e.textContent=jugador.monedas;});
  const resumen=document.getElementById("resumenProgreso");
  if(resumen)resumen.innerHTML=MUNDOS.map((m,i)=>{
    const n=m.niveles.filter((_,j)=>jugador.completados.includes(i*3+j)).length;
    return `<p>${m.icono} <b>${m.nombre}</b><br>⭐ ${n}/3 niveles completados ${n===3?" · 🌀 Portal abierto":""}</p>`;
  }).join("");
}
function crearArteMundo(i){
  const p=[
    '<span class="scene-cloud">☁️</span><span class="scenery-piece piece-one">🌲</span><span class="scenery-piece piece-two">🍄</span><span class="scenery-piece piece-three">🌳</span><span class="pixel-firefly">✨</span>',
    '<span class="scene-cloud">🫧</span><span class="scenery-piece piece-one">🪸</span><span class="scenery-piece piece-two">🐠</span><span class="scenery-piece piece-three">🐚</span><span class="pixel-firefly">🐬</span>',
    '<span class="scene-cloud">✨</span><span class="scenery-piece piece-one">🪐</span><span class="scenery-piece piece-two">🚀</span><span class="scenery-piece piece-three">☄️</span><span class="pixel-firefly">🌟</span>'
  ];
  return `<div class="arte-mundo arte-${["bosque","oceano","galaxia"][i]}">${p[i]}</div>`;
}
function dibujarMundos(){
  const cont=document.getElementById("tarjetasMundos");cont.innerHTML="";
  MUNDOS.forEach((m,i)=>{
    const abierto=mundoDesbloqueado(i),hechos=m.niveles.filter((_,j)=>jugador.completados.includes(i*3+j)).length;
    const b=document.createElement("button");b.className=`mundo mundo-${i}`+(abierto?"":" bloqueado");b.disabled=!abierto;
    b.innerHTML=`${crearArteMundo(i)}<span class="icono-mundo">${m.icono}</span><span class="pixel-label">MUNDO ${i+1}</span><b>${m.nombre}</b><small>${abierto?`⭐ ${hechos}/3 misiones · ${hechos===3?"🌀 PORTAL ABIERTO":"Explorar mundo"}`:"🔒 Portal cerrado · completa el mundo anterior"}</small><span class="barra-progreso-mundo"><i style="width:${hechos/3*100}%"></i></span>`;
    if(abierto)b.onclick=()=>{sonar("select");mostrarNiveles(i);};cont.appendChild(b);
  });
}
function cambiarAmbiente(i){
  mundoActual=Math.max(0,Math.min(2,i));document.body.dataset.world=String(mundoActual);
  const m=MUNDOS[mundoActual],a=document.getElementById("iconoMundoNivel"),b=document.getElementById("iconoJuego");
  if(a)a.textContent=m.icono;if(b)b.textContent=m.icono;
  actualizarEscenarioJuego();
}
function actualizarEscenarioJuego(){
  const e=document.getElementById("escenarioJuego");if(!e)return;
  const p=[
    '<span class="scene-cloud">☁️</span><span class="scenery-piece piece-one">🌲</span><span class="scenery-piece piece-two">🍄</span><span class="scenery-piece piece-three">🌳</span>',
    '<span class="scene-cloud">🫧</span><span class="scenery-piece piece-one">🪸</span><span class="scenery-piece piece-two">🐠</span><span class="scenery-piece piece-three">🐚</span>',
    '<span class="scene-cloud">✨</span><span class="scenery-piece piece-one">🪐</span><span class="scenery-piece piece-two">🚀</span><span class="scenery-piece piece-three">☄️</span>'
  ];
  e.className=`escenario-juego ${["bosque-art","oceano-art","galaxia-art"][mundoActual]}`;e.innerHTML=p[mundoActual];
}
function mostrarNiveles(i=mundoActual){
  if(typeof i==="number")mundoActual=i;if(!mundoDesbloqueado(mundoActual))return;
  const m=MUNDOS[mundoActual];cambiarAmbiente(mundoActual);
  document.getElementById("tituloMundo").textContent=m.nombre.toUpperCase();
  document.getElementById("descripcionMundo").textContent=m.descripcion;
  const lista=document.getElementById("listaNiveles");lista.innerHTML="";
  m.niveles.forEach((n,j)=>{
    const g=mundoActual*3+j,abierto=nivelDesbloqueado(g),hecho=jugador.completados.includes(g);
    const b=document.createElement("button");b.className="nivel"+(hecho?" completado":"")+(abierto&&!hecho?" disponible":"");b.disabled=!abierto;
    b.innerHTML=`<span class="nivel-icono">${hecho?"🏆":abierto?"🗝️":"🔒"}</span><b>NIVEL ${g+1}</b><small>${n.nombre.replace(/^Nivel \\d+ - /,"")}</small><em>${hecho?"✓ MISIÓN SUPERADA":abierto?"▶ COMENZAR":"BLOQUEADO"}</em>`;
    if(abierto)b.onclick=()=>iniciarNivel(g);lista.appendChild(b);
  });
  if(jugador.completados.includes(mundoActual*3+2)){
    const portal=document.createElement("div");portal.className="portal-abierto";portal.innerHTML="🌀 ¡PORTAL ACTIVADO! Has conquistado este mundo.";lista.appendChild(portal);
  }
  mostrarPantalla("niveles");
}
function iniciarNivel(n){
  if(!Number.isInteger(n)||n<0||n>=TOTAL_NIVELES||!nivelDesbloqueado(n))return;
  nivelGlobal=n;mundoActual=Math.floor(n/3);cambiarAmbiente(mundoActual);
  const nivel=obtenerNivel(n);
  document.getElementById("nombreNivel").textContent=nivel.nombre;
  document.getElementById("objetivo").textContent=nivel.objetivo;
  document.getElementById("conceptoNivel").textContent=`Concepto: ${nivel.concepto}`;
  document.getElementById("textoMision").textContent="Llega a la bandera. ¡Las gemas son un reto extra!";
  document.getElementById("puntosJuego").textContent=jugador.estrellas;
  gemasNivel=GEMAS_POR_NIVEL[n].map(p=>p.slice());gemasTomadas=[];
  reiniciar();mostrarPantalla("juego");sonar("select");
}
function dibujarTablero(){
  const t=document.getElementById("tablero"),n=obtenerNivel(nivelGlobal),el=ELEMENTOS_MUNDO[mundoActual];t.innerHTML="";
  for(let fila=0;fila<5;fila++)for(let col=0;col<6;col++){
    const c=document.createElement("div");c.className="celda";
    const pared=n.paredes.some(p=>p[0]===col&&p[1]===fila),meta=n.meta[0]===col&&n.meta[1]===fila,yo=x===col&&y===fila;
    const gema=gemasNivel.some((p,i)=>p[0]===col&&p[1]===fila&&!gemasTomadas.includes(i));
    if(pared){c.classList.add("pared");c.textContent=el.obstaculo;}
    else if(yo){c.classList.add("jugador-celda");c.textContent=jugador.personaje;c.title="Tu personaje";}
    else if(meta){c.classList.add("meta");c.textContent=el.meta;}
    else if(gema){c.classList.add("gema-celda");c.textContent="💎";}
    else if((col+fila)%2===0)c.classList.add("casilla-clara");
    t.appendChild(c);
  }
  const gc=document.getElementById("gemasContador");if(gc)gc.textContent=`${gemasTomadas.length}/${gemasNivel.length}`;
}
const nombresComandos={avanzar:"⬆ Avanzar",derecha:"↻ Girar derecha",izquierda:"↺ Girar izquierda",repetir:"🔁 Repetir último bloque"};
function agregarComando(tipo){
  if(ejecutando||nivelGanado||!Object.hasOwn(nombresComandos,tipo))return;
  if(comandos.length>=30){mensaje("Has llegado al máximo de 30 bloques. Ejecuta o borra algunos.");return;}
  comandos.push(tipo);actualizarSecuencia();sonar("select");
}
function actualizarSecuencia(){
  document.getElementById("contadorPasos").textContent=`Bloques: ${comandos.length}`;
  document.getElementById("secuencia").textContent=comandos.length?comandos.map((c,i)=>`${i+1}. ${nombresComandos[c]}`).join("  |  "):"Agrega tus instrucciones aquí.";
}
function mensaje(t){document.getElementById("mensaje").textContent=t;}
function borrarSecuencia(){if(ejecutando||nivelGanado)return;comandos=[];actualizarSecuencia();mensaje("Programa borrado. ¡Inténtalo de nuevo!");}
function moverRobot(){
  const [dx,dy]=DIRECCIONES[direccion],nx=x+dx,ny=y+dy,n=obtenerNivel(nivelGlobal);
  if(nx<0||nx>=6||ny<0||ny>=5||n.paredes.some(p=>p[0]===nx&&p[1]===ny))return false;
  x=nx;y=ny;
  gemasNivel.forEach((p,i)=>{if(p[0]===x&&p[1]===y&&!gemasTomadas.includes(i)){gemasTomadas.push(i);sonar("gem");mensaje("💎 ¡Gema encontrada! ¡Buen trabajo!");}});
  return true;
}
function aplicarComando(c){
  if(c==="avanzar")return moverRobot();
  if(c==="derecha")direccion=(direccion+1)%4;
  if(c==="izquierda")direccion=(direccion+3)%4;
  return true;
}
function llegoALaMeta(){const m=obtenerNivel(nivelGlobal).meta;return x===m[0]&&y===m[1];}
async function ejecutar(){
  if(ejecutando||nivelGanado)return;
  if(!comandos.length){mensaje("Primero agrega algunos bloques a tu programa.");return;}
  ejecutando=true;const programa=[...comandos];let ultimo=null,error=false;
  mensaje("🤖 ¡Ejecutando tu algoritmo!");sonar("start");
  for(const c of programa){
    let acciones=[];
    if(c==="repetir"){if(!ultimo){mensaje("Agrega un bloque antes de REPETIR.");error=true;break;}acciones=[ultimo,ultimo];}
    else{ultimo=c;acciones=[c];}
    for(const a of acciones){
      if(!aplicarComando(a)){mensaje("🧱 ¡Encontraste un obstáculo o saliste del camino! Reinicia y prueba otra secuencia.");sonar("error");error=true;break;}
      dibujarTablero();await esperar(300);
      if(llegoALaMeta()){nivelGanado=true;ejecutando=false;completarNivel();return;}
    }
    if(error)break;
  }
  if(!error)mensaje("Todavía no llegas a la bandera. Ajusta tu secuencia y vuelve a intentarlo.");
  ejecutando=false;
}
function lanzarConfeti(){
  const capa=document.createElement("div");capa.className="confeti-capa";
  for(let i=0;i<48;i++){const p=document.createElement("i");p.style.left=Math.random()*100+"%";p.style.animationDelay=Math.random()*.8+"s";p.style.setProperty("--giro",(Math.random()*720-360)+"deg");capa.appendChild(p);}
  document.body.appendChild(capa);setTimeout(()=>capa.remove(),3200);
}
function completarNivel(){
  const nuevo=!jugador.completados.includes(nivelGlobal),gemas=gemasTomadas.length;
  let monedasGanadas=0;
  if(nuevo){jugador.completados.push(nivelGlobal);jugador.estrellas+=3;monedasGanadas=10+gemas*5;jugador.monedas+=monedasGanadas;}
  else if(gemas){monedasGanadas=gemas*5;jugador.monedas+=monedasGanadas;}
  guardarDatos();
  document.getElementById("felicitacion").textContent=`¡Excelente trabajo, ${jugador.nombre||"programador"}!`;
  document.getElementById("recompensa").textContent=nuevo?"⭐ +3 ESTRELLAS":"⭐ NIVEL SUPERADO";
  document.getElementById("detalleRecompensa").textContent=nuevo?"¡Has abierto el siguiente tramo de tu aventura!": "Ya habías recibido las estrellas de este nivel.";
  document.getElementById("recompensaExtra").textContent=`🪙 +${monedasGanadas} monedas · 💎 ${gemas}/${gemasNivel.length} gemas encontradas`;
  document.getElementById("cofreRecompensa").textContent=gemas===gemasNivel.length?"🎁✨":"🧰";
  document.getElementById("puntosJuego").textContent=jugador.estrellas;
  actualizarEstadisticas();mostrarPantalla("resultados");lanzarConfeti();sonar("win");
}
function siguienteNivel(){
  if(nivelGlobal<TOTAL_NIVELES-1&&nivelDesbloqueado(nivelGlobal+1))iniciarNivel(nivelGlobal+1);
  else if(nivelGlobal===TOTAL_NIVELES-1)mostrarPantalla("progreso");
  else mostrarNiveles(mundoActual);
}
function reiniciar(){
  const a=obtenerNivel(nivelGlobal).inicio;x=a[0];y=a[1];direccion=0;comandos=[];nivelGanado=false;gemasTomadas=[];
  actualizarSecuencia();dibujarTablero();mensaje("¡Prepara tu secuencia de instrucciones!");
}
function salirDelNivel(){if(ejecutando)return;mostrarNiveles(mundoActual);}
function alternarSonido(){
  sonidoActivo=!sonidoActivo;const b=document.getElementById("sonidoBtn");
  b.textContent=sonidoActivo?"🔊 SONIDO: SÍ":"🔇 SONIDO: NO";if(sonidoActivo)sonar("select");
}
function sonar(tipo){
  if(!sonidoActivo)return;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    audioCtx=audioCtx||new AC();if(audioCtx.state==="suspended")audioCtx.resume();
    const notas={select:[520],start:[330,440],gem:[660,880],error:[190,150],win:[523,659,784,1046]};
    const arr=notas[tipo]||[440];arr.forEach((f,i)=>{
      const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type="square";o.frequency.value=f;
      g.gain.setValueAtTime(.0001,audioCtx.currentTime+i*.11);g.gain.exponentialRampToValueAtTime(.08,audioCtx.currentTime+i*.11+.02);
      g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+i*.11+.14);
      o.connect(g);g.connect(audioCtx.destination);o.start(audioCtx.currentTime+i*.11);o.stop(audioCtx.currentTime+i*.11+.15);
    });
  }catch(e){/* El juego funciona aunque el navegador bloquee el audio. */}
}
function iniciar(){
  cargarDatos();cambiarAmbiente(0);
  if(jugador.nombre){personajeElegido=jugador.personaje;actualizarIdentidad();mostrarPantalla("menu");}
  else mostrarPantalla("inicio");
  actualizarEstadisticas();
}
iniciar();