const questions=[
 {q:"Apakah maksud amanah dalam kehidupan seharian?",a:["Menjaga kepercayaan dan tanggungjawab","Mendapat pujian daripada orang lain","Mengelakkan semua tugasan sukar","Melakukan sesuatu hanya apabila dilihat"],correct:0,why:"Amanah bermaksud menunaikan tanggungjawab dan menjaga kepercayaan yang diberikan, sama ada ketika dilihat atau tidak."},
 {q:"Apakah tindakan yang lebih beradab apabila menerima berita yang belum pasti?",a:["Terus menyebarkannya","Menambah cerita supaya menarik","Menyemak kesahihan sebelum berkongsi","Menghukum orang yang disebut"],correct:2,why:"Islam mengajar kita menyelidik berita sebelum menerimanya atau menyebarkannya. Rujuk Surah al-Hujurat, ayat 6."},
 {q:"Antara berikut, yang manakah contoh ihsan kepada orang lain?",a:["Membantu hanya untuk mendapat hadiah","Bercakap dengan baik dan menjaga hak orang lain","Mengungkit setiap pertolongan","Mengabaikan orang yang memerlukan"],correct:1,why:"Ihsan mendorong kita melakukan kebaikan dengan sebaik-baiknya, termasuk menjaga tutur kata dan hak sesama manusia."}
];
let current=0,score=0,answered=false;
const $=s=>document.querySelector(s);
function renderQuestion(){
 const item=questions[current];answered=false;
 $("#questionNumber").textContent=String(current+1).padStart(2,"0");
 $("#questionText").textContent=item.q;
 $("#quizProgress").style.width=((current+1)/questions.length*100)+"%";
 $("#scoreLabel").textContent=score+" MATA";
 $("#quizFeedback").textContent="";
 $("#nextQuestion").disabled=true;
 $("#nextQuestion").innerHTML=current===questions.length-1?'Lihat keputusan <span>→</span>':'Soalan seterusnya <span>→</span>';
 $("#answers").innerHTML="";
 item.a.forEach((answer,index)=>{
  const button=document.createElement("button");button.className="answer-option";button.type="button";button.textContent=String.fromCharCode(65+index)+".  "+answer;
  button.addEventListener("click",()=>chooseAnswer(index));$("#answers").append(button);
 });
}
function chooseAnswer(index){
 if(answered)return;answered=true;
 const item=questions[current],buttons=[...document.querySelectorAll(".answer-option")];
 buttons.forEach((b,i)=>{b.disabled=true;if(i===item.correct)b.classList.add("correct");else if(i===index)b.classList.add("wrong")});
 if(index===item.correct){score+=10;$("#quizFeedback").textContent="Tepat! "+item.why}else{$("#quizFeedback").textContent="Belum tepat. "+item.why}
 $("#scoreLabel").textContent=score+" MATA";$("#nextQuestion").disabled=false;
}
$("#nextQuestion").addEventListener("click",()=>{
 if(!answered)return;
 if(current<questions.length-1){current++;renderQuestion()}
 else{$("#questionText").textContent="Alhamdulillah! Kamu telah menyelesaikan cabaran ini.";$("#answers").innerHTML="";$("#quizFeedback").textContent="Skor kamu: "+score+" daripada 30 mata. Teruskan belajar dan semak semula penerangan bagi setiap soalan." ;$("#nextQuestion").textContent="Cuba sekali lagi";$("#nextQuestion").disabled=false;$("#nextQuestion").onclick=()=>{current=0;score=0;$("#nextQuestion").onclick=null;renderQuestion()}}
});
const toggle=$("#menuToggle"),nav=$("#mainNav");
toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));toggle.textContent=open?"×":"☰"});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");toggle.textContent="☰"}));
$("#year").textContent=new Date().getFullYear();
renderQuestion();