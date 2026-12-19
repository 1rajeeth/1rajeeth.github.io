modules4.sky4=function(root){
root.innerHTML='<form class="flex">'+fieldOS('lat','Latitude','number',wx?.lat??35.68,'min="-90" max="90"')+fieldOS('lon','Longitude east','number',wx?.lon??139.69,'min="-180" max="180"')+'<label>Hours from now <input type="range" name="offset4" min="-24" max="24" value="0"></label></form>'+wrap(btn('Use location','this.closest("#lab4").locate()'.replaceAll('"',"'")),btn('Live','this.closest("#lab4").now4()'.replaceAll('"',"'")))+'<canvas width="820" height="820"></canvas><output></output><small>Tokyo by default unless weather coordinates are available. North up, east left. Selected bright stars and approximate planets above the horizon, refreshed every minute. Faint background stars are decorative. <a href="https://ssd.jpl.nasa.gov/planets/approx_pos.html" target="_blank" rel="noopener">JPL orbital elements</a></small>'
let f=root.querySelector('form'),g=root.querySelector('canvas').getContext('2d'),r=Math.PI/180,{sin:s,cos:c,atan2:at}=Math
const stars=[['Polaris',37.95,89.26],['Sirius',101.29,-16.72],['Vega',279.23,38.78],['Arcturus',213.92,19.18],['Betelgeuse',88.79,7.41],['Rigel',78.63,-8.2],['Bellatrix',81.28,6.35],['Saiph',86.94,-9.67],['Deneb',310.36,45.28],['Altair',297.7,8.87],['Dubhe',165.93,61.75],['Merak',165.46,56.38],['Phecda',178.46,53.69],['Megrez',183.86,57.03],['Alioth',193.51,55.96],['Mizar',200.98,54.93],['Alkaid',206.89,49.31],['Canopus',95.99,-52.7],['Spica',201.3,-11.16],['Capella',79.17,46],['Antares',247.35,-26.43],['Fomalhaut',344.41,-29.62],['Acrux',186.65,-63.1],['Gacrux',187.79,-57.11],['Procyon',114.82,5.22]]
let planets=[['Earth',1,.01671,0,100.46457,35999.37245,102.9377,0],['Mercury',.38710,.20564,7.005,252.2503,149472.6741,77.4578,48.33],['Venus',.72334,.00678,3.395,181.9791,58517.8154,131.6025,76.68],['Mars',1.52371,.09339,1.85,-4.55343,19140.30268,-23.944,49.56],['Jupiter',5.2029,.04839,1.304,34.39644,3034.74613,14.728,100.47],['Saturn',9.5367,.05386,2.486,49.95424,1222.49362,92.599,113.66]]
function draw(){
let date=new Date(Date.now()+f.offset4.value*3600000),d=date/86400000-10957.5,t=d/36525,l=+f.lat.value*r,L=(280.46061837+360.98564736629*d+Number(f.lon.value))*r
function orbit([name,a,e,i,m,v,p,o]){let M=(m+v*t-p)*r,E=M;for(let j=0;j<8;j++)E=M+e*s(E)
let A=at(Math.sqrt(1-e*e)*s(E),c(E)-e)+(p-o)*r,R=a*(1-e*c(E));o*=r;i*=r;return [R*(c(A)*c(o)-s(A)*s(o)*c(i)),R*(c(A)*s(o)+s(A)*c(o)*c(i)),R*s(A)*s(i)]}
let earth=orbit(planets[0]),points={},labels=[],visible=[]
let bg=g.createRadialGradient(410,410,0,410,410,410);bg.addColorStop(0,'#07091e');bg.addColorStop(.82,'#17234a');bg.addColorStop(1,'#654674');g.fillStyle=bg;g.fillRect(0,0,820,820)
function dot(x,y,n,color){g.beginPath();g.arc(x,y,n,0,7);g.fillStyle=color;g.fill()}
for(let i=0;i<950;i++){let a=i*2.4+L,h=365*Math.sqrt((i*73%951)/951);dot(410+h*c(a),410+h*s(a),i%3*.6,'#ffffff88')}
g.strokeStyle='#ffffff44';for(let n of [123,246,369]){g.beginPath();g.arc(410,410,n,0,7);g.stroke()}
g.textAlign='center';g.fillStyle='white';g.font='bold 23px system-ui';['N','E','S','W'].forEach((x,j)=>g.fillText(x,[410,20,410,800][j],[29,418,807,418][j]))
function sky(name,ra,dec,planet){let h=L-ra,alt=Math.asin(s(l)*s(dec)+c(l)*c(dec)*c(h)),az=at(-c(dec)*s(h),s(dec)*c(l)-c(dec)*s(l)*c(h));if(alt<0)return
let dist=369*(1-alt/(90*r)),x=410-dist*s(az),y=410-dist*c(az);points[name]=[x,y];let col=planet?'#ffcb80':'white';dot(x,y,planet?8:4,col);if(planet)visible.push(name+' '+Math.round(alt/r)+'°')
if(labels.every(([u,v])=>Math.abs(u-x)>96||Math.abs(v-y)>24)){labels.push([x,y]);g.fillStyle=col;g.font='20px system-ui';g.fillText(name,Math.min(750,Math.max(70,x)),y-12)}}
for(let p of planets.slice(1)){let [x,y,z]=orbit(p).map((v,i)=>v-earth[i]),e=23.439*r;sky(p[0],at(y*c(e)-z*s(e),x),at(y*s(e)+z*c(e),Math.hypot(x,y*c(e)-z*s(e))),true)}
stars.forEach(([n,x,y])=>sky(n,x*r,y*r,false))
for(let line of [[10,11,12,13,10],[13,14,15,16],[2,8,9,2],[4,6,5,7,4],[22,23]]){g.beginPath();let prev=false;for(let i of line){let p=points[stars[i][0]];if(p)prev?g.lineTo(...p):g.moveTo(...p);prev=p}g.stroke()}
root.querySelector('output').textContent=date.toLocaleString()+' · '+(visible.join(' · ')||'No featured planets above horizon')+' · Moon '+Math.round(50*(1-c(2*Math.PI*(d-5.26)/29.53059)))+'% illuminated (approx.)'}
root.locate=()=>navigator.geolocation?.getCurrentPosition(p=>{f.lat.value=p.coords.latitude.toFixed(2);f.lon.value=p.coords.longitude.toFixed(2);draw()},()=>toast('Enter coordinates manually'))
root.now4=()=>{f.offset4.value=0;draw()};f.oninput=draw;f.onsubmit=e=>e.preventDefault();draw();let timer=setInterval(draw,60000);return ()=>clearInterval(timer)}
