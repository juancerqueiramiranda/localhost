// Fotos do Centro. node testes/centro.cjs [cel]
const cel=process.argv[2]==='cel',k=cel?'c_':'d_';require('./base.cjs')(cel).then(async({b,p,T,foto,livre,ir,st,set,erros})=>{
await p.click('text=Nova vida');for(let i=0;i<4;i++)await p.click('text=Próximo');await p.click('text=Começar a vida');await livre();
const vai=x=>p.evaluate(x=>{const s=jogo.estado;s.local='centro';s.h=x.h;s.pais=x.pais||'br';s.casa=2;jogo.recarregar();jogo.mundo.px=x.x;jogo.mundo.py=8;jogo.recarregar()},x);
let i=0;for(const x of cel?[{x:10,h:10},{x:38,h:20}]:[{x:14,h:10},{x:36,h:10},{x:58,h:10},{x:70,h:17},{x:36,h:21},{x:12,h:10,pais:'ca'},{x:32,h:10,pais:'ca'}]){await vai(x);await T(700);await foto(k+'centro'+i++)}
await p.evaluate(()=>{const s=jogo.estado;s.local='casa';s.pais='br';s.h=9;jogo.recarregar()});for(const a of ['','vagas','rede']){await p.click('#cel');if(a)await p.click('.a-'+a);await T(200);await foto(k+'app_'+a);if(a==='rede')for(const [n,t] of [['mural','Mural'],['pontes','Indicações'],['fora','Lá fora']]){await p.locator('.pil',{hasText:t}).click();await T(150);await foto(k+'app_'+n)}await p.click('.painel>header .fechar');await livre()}
console.log('erros',erros());await b.close()}).catch(e=>{console.log(e.message.slice(0,500));process.exit(1)});
