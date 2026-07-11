const starte1= document.getElementById("start")
const stope1= document.getElementById("stop")
const resete1= document.getElementById("reset")
const timere1= document.getElementById("timer")

let interval;
let timeLeft=1500;
function updateTimer() {
    let minutes=Math.floor(timeLeft/60);
    let seconds=timeLeft%60;
    let formattedTime=`${minutes.toString(). padStart(2,"0")}:${seconds.toString().padStart(2,"0")}`;
    timere1.innerHTML=formattedTime;
    
}

function startTimer() {
    interval=setInterval(()=>{
        timeLeft--;
        updateTimer();
        if(timeLeft===0){
            clearInterval(interval);
            alert("time's'up!");
            timeLeft=1500;
            updateTimer();
        }
    },1000);
  } 
function stopTimer() {
   clearInterval(interval);
    
    
}
function resetTimer() {
     clearInterval(interval); 
     timeLeft=1500;
     updateTimer();  
}

starte1.addEventListener("click",startTimer)
stope1.addEventListener("click",stopTimer)
resete1.addEventListener("click",resetTimer)