// Andhra Pradesh
var map = L.map('map').setView([15.9129,79.7400],7);

// OpenStreetMap
L.tileLayer(
'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
{
    attribution:'© OpenStreetMap'
}).addTo(map);


// Sample Data
const villages=[

{
name:"Guntur",
lat:16.3067,
lng:80.4365,
issues:3
},

{
name:"Vijayawada",
lat:16.5062,
lng:80.6480,
issues:7
},

{
name:"Kurnool",
lat:15.8281,
lng:78.0373,
issues:15
},

{
name:"Kadapa",
lat:14.4673,
lng:78.8242,
issues:10
},

{
name:"Rajahmundry",
lat:17.0005,
lng:81.8040,
issues:18
}

];


// Create Marker
villages.forEach(v=>{

let color;

if(v.issues<=5){

color="green";

}
else if(v.issues<=10){

color="orange";

}
else{

color="red";

}


const icon=L.divIcon({

className:"",

html:`
<div style="
font-size:35px;
color:${color};
text-shadow:0px 0px 4px white;
">
📍
</div>
`,

iconSize:[35,35],
iconAnchor:[18,35]

});


L.marker([v.lat,v.lng],{

icon:icon

})

.addTo(map)

.bindPopup(

"<b>"+v.name+"</b><br>" +

"Issues : "+v.issues+"<br>" +

"Status : "+(v.issues>10?"High":
v.issues>5?"Medium":"Low")

);

});