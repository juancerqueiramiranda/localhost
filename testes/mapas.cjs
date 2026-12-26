// Fotografa cada lugar inteiro e confere se dá para chegar em tudo o que tem nome. Uso: node testes/mapas.cjs [filtro]
const fs=require('fs');(async()=>{const J=await require('./base.cjs')(),{p,T,D}=J,filtro=process.argv[2]||'';let ruins=0;
const sv=fs.readFileSync(__dirname+'/saves/rico.json','utf8');await p.evaluate(x=>localStorage.setItem('localhost.save.v2',x),sv);await p.reload();await T(1800);await p.click('text=Continuar');await T(600);for(let i=0;i<12&&!(await p.evaluate(()=>jogo.livre));i++){await p.evaluate(()=>{const b=document.querySelector('#caixa .op:not([disabled]),#veu button.forte');b&&b.click()});await T(250)}
const G=(n,id,rel,onde,idade0,look)=>({id,nome:n,sexo:'f',rel,onde,idade0,curso:'psicologia',forma:9999,carreira:-1,look:{pele:2,cabelo:8,cor:1,camisa:3,oculos:false,cilios:true,...look}});
const C=[];const add=(n,o)=>C.push([n,o]);
for(const [k,nome] of [[-1,'pais'],[0,'kitnet'],[1,'ape'],[2,'casa'],[3,'cobertura'],[4,'mansao']]) for(const h of [7,12.5,20,23.5]) add(`${nome}-${h}`,{local:'casa',casa:k,h,dia:6});
for(const h of [7,10,13,20]) add('escola-'+h,{local:'escola',h,dia:8,aulas:h===10});
for(const h of [8,12.5,17,19,21.8,23]) add('campus-'+h,{local:'escola',uni:true,h,dia:8});
for(const e of ['Nuvemzinha','RedeBoa Suporte']) for(const h of [9,12.5]) add((e[0]==='N'?'dev-':'ti-')+h,{local:'escritorio',emp:e,h,dia:8});
for(const l of ['cinema','lanchonete','restaurante','fliperama','parque','feira','praia','show']) add('p-'+l,{local:'passeio',lugar:l,h:l==='show'?20:16,dia:6});
for(const h of [7,12,18,21]) add('rua-'+h,{local:'rua',h,dia:8}); add('visita',{local:'pais',casa:2,h:12.5,dia:6});
for(const [n,o] of C){ if(filtro&&!n.includes(filtro))continue;
 const r=await p.evaluate(([o,GG])=>{const s=jogo.estado,m=jogo.mundo;s.pais='br';s.uni=!!o.uni;s.idade0=o.local==='escola'&&!o.uni?16:22;s.gente=GG;s.filhos=o.casa>=1&&o.local==='casa'?s.filhos0||(s.filhos0=[{nome:'Ada',nasceu:-400,look:{pele:2,cabelo:2,cor:1,camisa:3,oculos:false,cilios:true}},{nome:'Gil',nasceu:0,look:{pele:2,cabelo:0,cor:1,camisa:2,oculos:false}}]):[];
  s.par=o.casa>=1&&o.local==='casa'?'c1':null;s.fase=s.par?'casados':'solteiro';s.local=o.local;if('casa'in o)s.casa=o.casa;s.h=o.h;s.dia=o.dia;s.passeio=o.lugar?{lugar:o.lugar,com:'c1',tipo:'role',fez:[],chegou:0}:null;s.hoje.aulas=o.aulas?['medio']:[];if(o.emp)s.emprego={cargo:/N/.test(o.emp[0])?'jr':'ti1',empresa:o.emp,desde:1,remoto:false};
  m.montar(s);const cam=m.cameras.main;const ruins=[],vis=new Set([m.px+','+m.py]),f=[[m.px,m.py]];while(f.length){const[x,y]=f.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(m.pode(x,y,x+a,y+b)&&!vis.has((x+a)+','+(y+b))){vis.add((x+a)+','+(y+b));f.push([x+a,y+b])}}
  if(!m.ok(m.px,m.py))ruins.push('INICIO bloqueado');for(const a of m.alvos)if(a.tx>=0){const gente=[...m.gente.values()].some(g=>g.tx===a.tx&&g.ty===a.ty);if(!vis.has(a.tx+','+a.ty)&&!gente)ruins.push(a.id+'@'+a.tx+','+a.ty)}
  return{W:m.W,H:m.H,ruins,ids:m.alvos.map(a=>a.id)}},[o,[G('Isa','c0','irmao','escola',15,{cabelo:2}),G('Clara','c1','melhor','faculdade',22,{camisa:5}),G('Leo','c2','colega','trabalho',23,{cabelo:0,cilios:false})]]);
 await p.evaluate(()=>{const m=jogo.mundo,c=m.cameras.main;document.querySelectorAll('body>*:not(#tela)').forEach(e=>e.style.visibility='hidden');c.stopFollow();c.removeBounds();c.setZoom(Math.min(1280/(m.W*16),760/(m.H*16)));c.centerOn(m.W*8,m.H*8)});await T(260);await J.foto('m-'+n);if(r.ruins.length){ruins++;console.log(n,'fora de alcance:',r.ruins.join(' '))}}
console.log('lugares',C.length,'com problema',ruins,'erros',J.erros(),D);await J.b.close()})().catch(e=>{console.log(e);process.exit(1)});
