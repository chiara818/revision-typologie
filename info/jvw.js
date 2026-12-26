importScripts('jv.js');
const jt=c=>'import java.util.*;\nclass T__{\n'+c.map(([a],i)=>a==='out'?`static void t${i}() throws Exception{Main.main(new String[0]);}`:`static void t${i}() throws Exception{${/[;}]$/.test(a)?a:`System.out.println(${a});`}}`).join('\n')+'}';
onmessage=e=>{const {src,c}=e.data;try{const r=JV.compile(src,jt(c)),W=r.warn;if(r.errs.length)return postMessage({errs:r.errs.map(e=>({line:e.line,en:e.en,fr:e.fr,test:e.test,uns:e.uns})),warn:W});
 postMessage({warn:W,c:c.map(([a,b],i)=>{let o;try{o=r.run('T__','t'+i)}catch(q){if(q&&q.kill)return {g:'(trop de texte affiché : boucle infinie ?)',k:false};throw q}if(o.exc)return {k:b==='!'+o.name,x:{t:o.name,m:o.msg??'',l:o.line},o:o.out};const g=o.out.replace(/\n+$/,'');return {k:b[0]!=='!'&&g===b.replace(/\n+$/,''),g}})})}catch(q){postMessage({fail:String(q&&q.message||q).slice(0,200)})}};
postMessage('ok');
