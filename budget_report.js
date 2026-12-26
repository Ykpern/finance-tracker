function baseAnalyze({items,budget}){
  if(!Number.isFinite(budget)||budget<0) throw new Error("Budget must be nonnegative");
  const result={income:0,expenses:0,net:0,budget:Math.round(budget*100),largestExpenses:[],transactionCount:items.length};
  for(const item of items){
    if(!Number.isSafeInteger(item.cents)||item.cents<0) throw new Error("Invalid amount");
    if(item.kind==="income") result.income+=item.cents;
    else if(item.kind==="expense"){result.expenses+=item.cents;result.largestExpenses.push({description:item.description,cents:item.cents});}
    else throw new Error("Unknown transaction type");
  }
  result.net=result.income-result.expenses;
  result.remainingBudget=result.budget-result.expenses;
  result.largestExpenses.sort((a,b)=>b.cents-a.cents);
  result.largestExpenses=result.largestExpenses.slice(0,5);
  result.budgetUsedPercent=result.budget?Math.round(1000*result.expenses/result.budget)/10:null;
  return result;
}
function analyze(data) {
  const inspect = typeof module !== "undefined" ? require("./spending_insights.js").inspect : globalThis.projectInsight;
  return {...baseAnalyze(data), engineeringAnalysis: inspect(data)};
}
function readData(){return {items:JSON.parse(localStorage.getItem("ep-finance-v1")||"[]"),budget:Number(document.getElementById("advanced-value").value)};}

if(typeof module!=="undefined") module.exports={analyze};
if(typeof document!=="undefined"){
  const output=document.getElementById("advanced-report");
  const status=document.getElementById("advanced-status");
  const generate=document.getElementById("advanced-run");
  const download=document.getElementById("advanced-export");
  const history = typeof globalThis.ReportHistory === "function" ? new globalThis.ReportHistory() : null;
  let report=null;
  generate.addEventListener("click",()=>{
    try{
      report=analyze(readData());
      output.textContent=JSON.stringify(report,null,2);
      if (history) {
        history.record(report);
        document.getElementById("report-changes").textContent=history.entries.length<2?"Generate another report to compare.":JSON.stringify(history.latestChanges(),null,2);
      }
      status.textContent="Report generated locally.";
      download.disabled=false;
    }catch(error){
      status.textContent=error.message;
      output.textContent="";
      report=null;
      download.disabled=true;
    }
  });
  download.addEventListener("click",()=>{
    if(!report)return;
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));
    const link=document.createElement("a");
    link.href=url;
    link.download="analysis-report.json";
    link.click();
    URL.revokeObjectURL(url);
  });
}
