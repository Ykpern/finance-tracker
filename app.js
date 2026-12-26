function totals(items){return items.reduce((t,item)=>{if(item.kind==='income')t.income+=item.cents;else t.expense+=item.cents;t.net=t.income-t.expense;return t;},{income:0,expense:0,net:0});}
function add(items, description, amount, kind, id){const cents=Math.round(Number(amount)*100);if(!description.trim()||!Number.isSafeInteger(cents)||cents<=0||!['income','expense'].includes(kind))throw Error('Enter a valid transaction');return [...items,{id,description:description.trim(),cents,kind}];}
if(typeof module!=='undefined')module.exports={totals,add};
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id),key='ep-finance-v1';let items=JSON.parse(localStorage.getItem(key)||'[]');
 const fmt=n=>(n/100).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
 function render(){const t=totals(items);$('balance').textContent=fmt(t.net);$('totals').textContent='Income '+fmt(t.income)+' · Expenses '+fmt(t.expense);$('items').replaceChildren();for(const item of items.slice().reverse()){const li=document.createElement('li'),span=document.createElement('span'),btn=document.createElement('button');span.textContent=item.description+' · '+(item.kind==='income'?'+':'-')+fmt(item.cents);btn.textContent='Remove';btn.className='danger';btn.onclick=()=>{items=items.filter(x=>x.id!==item.id);save();};li.append(span,btn);$('items').append(li);}if(!items.length)$('items').textContent='No transactions yet.';}
 function save(){localStorage.setItem(key,JSON.stringify(items));render();}
 $('form').onsubmit=e=>{e.preventDefault();try{items=add(items,$('description').value,$('amount').value,$('kind').value,Date.now()+'-'+Math.random());save();e.target.reset();}catch(err){alert(err.message);}};render();
}
