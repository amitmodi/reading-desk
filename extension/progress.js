const progressKey='learning-check-';
const readCheck=i=>JSON.parse(localStorage.getItem(progressKey+i)||'null');
function setCheck(i,value){
 const old=readCheck(i);
 if(!old||value.t>old.t)localStorage.setItem(progressKey+i,JSON.stringify(value))
}
