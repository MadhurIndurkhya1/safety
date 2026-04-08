// ---------------- LOGIN ----------------
function login(){
let name=document.getElementById("name").value.trim();
let email=document.getElementById("email").value.trim();

if(name==="" || email===""){
document.getElementById("loginMsg").innerText="⚠ Fill all fields";
return;
}

localStorage.setItem("user",JSON.stringify({
name,email,time:Date.now()
}));

document.getElementById("loginScreen").classList.add("hidden");
document.getElementById("warningPopup").classList.remove("hidden");
}

function logout(){
localStorage.clear();
location.reload();
}

(function checkLogin(){
let data=JSON.parse(localStorage.getItem("user"));

if(!data){
document.getElementById("loginScreen").classList.remove("hidden");
return;
}

let diff=(Date.now()-data.time)/(1000*60*60*24);

if(diff>30){
localStorage.clear();
document.getElementById("loginScreen").classList.remove("hidden");
return;
}

document.getElementById("loginScreen").classList.add("hidden");
document.getElementById("warningPopup").classList.remove("hidden");
})();

// ---------------- WARNING ----------------
function closeWarning(){
document.getElementById("warningPopup").classList.add("hidden");
}

// ---------------- LOCATIONS ----------------
const locations={
"Rajwada":{coords:[22.7179,75.8540],risk:"high"},
"Vijay Nagar":{coords:[22.7533,75.8937],risk:"medium"},
"Palasia":{coords:[22.7285,75.8880],risk:"low"},
"Bhawarkuan":{coords:[22.6920,75.8675],risk:"medium"},
"Khajrana":{coords:[22.7335,75.9020],risk:"high"},
"MR 10":{coords:[22.7620,75.8900],risk:"low"},
"LIG Square":{coords:[22.7255,75.8850],risk:"medium"},
"Super Corridor":{coords:[22.7920,75.9050],risk:"low"},
"Scheme 78":{coords:[22.7485,75.9000],risk:"low"},
"Scheme 54":{coords:[22.7450,75.8900],risk:"medium"},
"Annapurna":{coords:[22.7005,75.8250],risk:"high"},
"Tower Square":{coords:[22.7210,75.8730],risk:"medium"},
"Navlakha":{coords:[22.7030,75.8710],risk:"medium"},
"Rau":{coords:[22.6300,75.8000],risk:"low"},
"Dewas Naka":{coords:[22.7700,75.8800],risk:"medium"},
"Banganga":{coords:[22.7400,75.8200],risk:"high"},
"Tilak Nagar":{coords:[22.7195,75.8960],risk:"low"},
"Sapna Sangeeta":{coords:[22.7090,75.8750],risk:"medium"},
"Chhota Bangarda":{coords:[22.7600,75.9100],risk:"low"},
"Musakhedi":{coords:[22.6900,75.8800],risk:"high"},
"Pardesipura":{coords:[22.7300,75.8600],risk:"medium"},
"Kanadia":{coords:[22.6900,75.9200],risk:"low"}
};

const area=document.getElementById("area");
const start=document.getElementById("start");
const end=document.getElementById("end");

for(let p in locations){
area.innerHTML+=`<option>${p}</option>`;
start.innerHTML+=`<option>${p}</option>`;
end.innerHTML+=`<option>${p}</option>`;
}

// ---------------- MAP ----------------
let map=L.map('map').setView([22.7196,75.8577],13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

for(let p in locations){

let d=locations[p];

let color=
d.risk==="high"?"#ef4444":
d.risk==="medium"?"#eab308":
"#22c55e";

L.circle(d.coords,{
color:color,
fillColor:color,
fillOpacity:0.4,
radius:300
}).addTo(map).bindPopup(`<b>${p}</b><br>${d.risk.toUpperCase()} RISK`);
}

// ---------------- ROUTE ----------------
let route;
function findRoute(){
if(route) map.removeLayer(route);

route=L.polyline([
locations[start.value].coords,
locations[end.value].coords
],{color:'green'}).addTo(map);
}

// ---------------- TRACK ----------------
let trackInt;
let marker;

function startTracking(){
clearInterval(trackInt);

let pos=[...locations["Palasia"].coords];

if(!marker) marker=L.marker(pos).addTo(map);

trackInt=setInterval(()=>{
pos=[pos[0]+(Math.random()-0.5)*0.001,pos[1]+(Math.random()-0.5)*0.001];
marker.setLatLng(pos);
document.getElementById("location").innerText="📍 Moving...";
},2000);
}

// ---------------- SHARE ----------------
let shareInt;

function startSharing(){
clearInterval(shareInt);

let c=document.getElementById("customContact").value || document.getElementById("contact").value;

shareInt=setInterval(()=>{
document.getElementById("locationStatus").innerText="📡 Sharing with "+c;
},2000);
}

function stopSharing(){
clearInterval(shareInt);
document.getElementById("locationStatus").innerText="Stopped";
}

// ---------------- RISK ----------------
function calculateRisk(){
let r=20;

if(document.getElementById("time").value==="Night") r+=30;
if(document.getElementById("situation").value.toLowerCase().includes("alone")) r+=20;

let ar=locations[area.value].risk;
if(ar==="high") r+=30;
if(ar==="medium") r+=15;

document.getElementById("result").innerText="Risk Score: "+r;
}

// ---------------- SOS ----------------
let sosInterval;

function triggerSOS(){
document.getElementById("sosPopup").classList.remove("hidden");

let count=3;
document.getElementById("sosTimer").innerText=count;
document.getElementById("sosStatus").innerText="Sending alert...";

clearInterval(sosInterval);

sosInterval=setInterval(()=>{
count--;
document.getElementById("sosTimer").innerText=count;

if(count<=0){
clearInterval(sosInterval);
document.getElementById("sosTimer").style.display="none";
document.getElementById("sosStatus").innerText="Connecting...";

setTimeout(()=>{
document.getElementById("sosStatus").innerText="🚨 Alert Sent!";
},2000);
}
},1000);
}

function closeSOS(){
clearInterval(sosInterval);
document.getElementById("sosPopup").classList.add("hidden");
document.getElementById("sosTimer").style.display="block";
document.getElementById("sosTimer").innerText="3";
document.getElementById("sosStatus").innerText="";
}

// ---------------- ESCAPE CALL ----------------
function fakeCall(){

let screen=document.createElement("div");

screen.style.cssText="position:fixed;top:0;left:0;width:100%;height:100%;background:black;color:white;display:flex;flex-direction:column;justify-content:center;align-items:center;z-index:2000;";

screen.innerHTML=`
<h1>MOM CALLING...</h1>
<p id="callStatus">Incoming Call</p>
<button onclick="acceptCall()" style="background:green;margin:10px;">Accept</button>
<button onclick="endCall()" style="background:red;margin:10px;">Reject</button>
`;

document.body.appendChild(screen);

window.acceptCall=function(){
document.getElementById("callStatus").innerText="Call Connected";
screen.innerHTML+=`<p>Mom: Where are you?</p>
<button onclick="endCall()" style="background:red;">End Call</button>`;
}

window.endCall=function(){
document.body.removeChild(screen);
}
}