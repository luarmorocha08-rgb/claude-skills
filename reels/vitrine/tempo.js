// Tempos da narracao. quando('perdeu o cliente') = segundo em que a frase comeca.
// Escrever as cenas assim deixa tudo colado na voz, mesmo se a voz for refeita.
const D=await (await fetch('data.json')).json(),W=D.palavras;
const nz=s=>s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N} ]/gu,'').split(' ').filter(Boolean);
const F=W.map(w=>nz(w.t).join(''));
const acha=(f,n=1)=>{const q=nz(f);for(let i=0;i<=F.length-q.length;i++)if(q.every((x,k)=>F[i+k]===x)&&!--n)return[i,i+q.length-1];throw new Error(`quando(): "${f}" nao esta na narracao`)};
export const quando=(f,n=1)=>W[acha(f,n)[0]].s;
export const ate=(f,n=1)=>W[acha(f,n)[1]].e;
export const fim=D.fimCena;
