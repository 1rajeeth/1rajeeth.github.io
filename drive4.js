modules4.drive4=function(root){
root.innerHTML='<div class="road4"><canvas width="960" height="510"></canvas><canvas width="960" height="510"></canvas></div><output></output><div class="pads4">'+['◀','▶','Brake','Gas','− Gear','+ Gear','Rain','Night','Lights','Sound','Reset','Expand'].map((s,i)=>'<button class="tool" data-i="'+i+'">'+s+'</button>').join('')+'</div><small>Hold arrows or pedals. Shift with Q / E. Automatic clutch, manual gears. Stay on the tarmac. Tap the road to pause.</small>'
let [base,hud]=root.querySelectorAll('canvas'),g=hud.getContext('2d'),gl=base.getContext('webgl',{alpha:false,antialias:false}),running=true,raf,keys={},speed=0,km=0,gear=1,steer=0,x=0,wet=false,night=true,lamps=true,last=0,o,vol,manualPause=false
let loc,painter;try{if(!gl)throw Error("canvas");
let program=gl.createProgram()
function shader(k,src){let sh=gl.createShader(k);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(program,sh)}
shader(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')
shader(gl.FRAGMENT_SHADER,`precision highp float;
uniform float dist,offset,light,day;
float path(float z){return 10.*sin(.018*z)+6.*sin(.032*z);}
void main(){
vec2 uv=(gl_FragCoord.xy-vec2(480.,290.))/490.;
float h=.10+.045*sin(uv.x*8.+dist*.002)+.025*sin(uv.x*18.)+.009*cos(uv.x*43.);
vec3 col=mix(mix(vec3(.33,.19,.38),vec3(.025,.035,.14),uv.y*2.1),mix(vec3(1.,.77,.55),vec3(.22,.59,.92),uv.y*2.),day);
if(length(uv-vec2(.42,.26))<.055)col=vec3(1.,.94,.76);
if(uv.y<h)col=mix(vec3(.115,.103,.235),vec3(.29,.41,.52),day);
if(uv.y<h*.54+.01*sin(uv.x*75.))col=mix(vec3(.045,.055,.115),vec3(.11,.28,.24),day);
if(uv.y<0.){
float z=min(350.,-1.4/uv.y),w=uv.x*z+offset;
float curve=path(dist+z)-path(dist)-z*(.18*cos(.018*dist)+.192*cos(.032*dist));
float a=abs(w-curve);
float grain=fract(sin(dot(floor(vec2(w,z+dist)*23.),vec2(11.1,31.7)))*763.3);
vec3 road=a<3.7?vec3(.285,.30,.36):vec3(.09,.23,.18);
if(abs(a-3.42)<.085)road=vec3(.96);
if(a<.069&&mod(z+dist,6.)<3.5)road=vec3(1.,.71,.23);
if(a>3.7&&a<4.1)road=mod(z+dist,3.)<1.5?vec3(.84,.25,.25):vec3(.95);
road+=.045*grain;
float beam=(1.-smoothstep(.2,1.,abs(uv.x)))*(1.-smoothstep(9.,58.,z))*light;
road*=.22+.78*day+.8*beam;
if(a>4.1&&a<4.38&&mod(z+dist,10.)<.6)road=vec3(1.,.44,.17);
col=mix(road,col,smoothstep(23.,165.,z));
}
gl_FragColor=vec4(col,1.);
}` .replace('float path','float roadpath').replaceAll('=path','=roadpath').replaceAll('-path','-roadpath'))
gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('WebGL');gl.useProgram(program)
let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);let p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0)
loc=['dist','offset','light','day'].map(k=>gl.getUniformLocation(program,k))
}catch{
let alt=document.createElement('canvas');alt.width=960;alt.height=510;base.replaceWith(alt);painter=alt.getContext('2d')
}
function cpu4(){
let a=painter,grad=a.createLinearGradient(0,0,0,220);grad.addColorStop(0,night?'#0c1236':'#6ebafb');grad.addColorStop(1,night?'#984b79':'#ffc992');a.fillStyle=grad;a.fillRect(0,0,960,225)
a.fillStyle='#fff4bc';a.beginPath();a.arc(720,76,25,0,7);a.fill()
for(let j=0;j<2;j++)for(let i=0;i<960;i+=3){let y=135+40*j+22*Math.sin(i*.009+km*.002)+14*Math.cos(i*.025+j)+4*Math.sin(i*.14);a.fillStyle=j?(night?'#141b32':'#215050'):(night?'#322c55':'#7393af');a.fillRect(i,y,3,510-y)}
let curve=z=>10*Math.sin(.018*z)+6*Math.sin(.032*z)
for(let y=1;y<145;y++){let z=686/y,s=490/z,u=480+s*(curve(km+z)-curve(km)-z*(.18*Math.cos(.018*km)+.192*Math.cos(.032*km))-x),w=s*3.55
a.fillStyle=night?(lamps&&z<44?'#555673':'#242537'):'#636477';a.fillRect(u-w,220+y,w*2,1)
a.fillStyle=(km+z)%6<3?'#ff8864':'#fff';for(let j of [-1,1])a.fillRect(u+j*w,220+y,Math.max(1,s*.21),1)
if((km+z)%6<3){a.fillStyle='#ffc74f';a.fillRect(u,220+y,s*.11,1)}}
}
function clear(){keys={};if(vol)vol.gain.value=0}
function cmd(i){if(i===4)gear=Math.max(1,gear-1);if(i===5)gear=Math.min(6,gear+1);if(i===6)wet=!wet;if(i===7)night=!night;if(i===8)lamps=!lamps
if(i===9){if(o){o.stop();o=null;vol=null}else{let a=acOS();o=a.createOscillator();o.type='triangle';vol=a.createGain();vol.gain.value=.025;o.connect(vol).connect(a.destination);o.start()}}
if(i===10){speed=x=km=steer=0;gear=1;manualPause=false}
if(i===11)root.classList.toggle('wide4')}
root.querySelectorAll('[data-i]').forEach((b,i)=>{if(i>=4)b.onclick=()=>cmd(i);else{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[i]=true};b.onlostpointercapture=()=>keys[i]=false}})
hud.onclick=()=>{manualPause=!manualPause;clear()}
function key(e){if(e.key==='Escape')root.classList.remove('wide4');let i=['arrowleft','arrowright','arrowdown','arrowup','q','e'].indexOf(e.key.toLowerCase());if(i<0||e.target.matches('input,textarea,select')||!root.isConnected)return;e.preventDefault();keys[i]=e.type==='keydown';if(i>=4&&keys[i]&&!e.repeat)cmd(i)}
window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',clear)
function circle(x,y,r,color,width){g.beginPath();g.arc(x,y,r,0,7);g.lineWidth=width;g.strokeStyle=color;g.stroke()}
function frame(t){if(!running||!root.isConnected)return
let dt=manualPause?0:Math.min(.05,(t-last)/1000);last=t
let limit=[0,12,22,31,42,51,60][gear],rpm=Math.max(850,Math.min(7800,speed/limit*7300)),off=Math.abs(x)>3.45
steer+=((+!!keys[1]- +!!keys[0])-steer)*dt*6
speed=Math.max(0,speed+dt*((keys[3]&&speed<limit?7/Math.sqrt(gear):0)-(keys[2]?wet?6:10:0)-.45-speed*.019-(off?5:0)-(speed>limit?4:0)))
x=Math.max(-5,Math.min(5,x+dt*speed*(steer*.36+speed*(.00324*Math.sin(km*.018)+.006144*Math.sin(km*.032))*.45)));km+=dt*speed
if(o){o.frequency.value=rpm/30;vol.gain.value=manualPause?0:.025}
if(painter)cpu4();else{[km,x,+lamps,+!night].forEach((v,i)=>gl.uniform1f(loc[i],v));gl.drawArrays(gl.TRIANGLES,0,3)}
g.clearRect(0,0,960,510)
if(wet){g.lineWidth=1.5;g.strokeStyle='#c8e9ff99';for(let i=0;i<130;i++){let u=i*73%960,v=(t*.67+i*47)%390;g.beginPath();g.moveTo(u,v);g.lineTo(u-4,v+18);g.stroke()}}
g.fillStyle='#10121c';g.beginPath();g.moveTo(0,350);g.quadraticCurveTo(480,310,960,350);g.lineTo(960,510);g.lineTo(0,510);g.fill()
g.textAlign='center';for(let i of [-1,1]){let u=480+i*92;circle(u,415,65,'#8893aa',4);g.fillStyle='white';g.font='bold 30px system-ui';g.fillText(i<0?Math.round(speed*2.237):Math.round(rpm),u,418);g.font='16px system-ui';g.fillText(i<0?'MPH':'RPM',u,444);g.strokeStyle='#ff7751';g.lineWidth=6;g.beginPath();g.arc(u,415,56,2.5,2.5+4.4*(i<0?speed/60:rpm/8000));g.stroke()}
g.save();g.translate(480,526);g.rotate(steer*1.1);circle(0,0,215,'#393946',27);circle(0,0,215,'#101019',20);g.fillStyle='#fafafa';g.fillRect(-12,-224,24,18);g.restore()
g.font='bold 33px system-ui';g.fillStyle='white';g.fillText('G'+gear,755,430)
root.querySelector('output').textContent=(manualPause?'Paused':off?'Shoulder':'Pass')+' · '+(km/1000).toFixed(2)+' km · '+(lamps?'Lights on':'Lights off')+' · '+(wet?'Wet':'Dry')
raf=requestAnimationFrame(frame)}
raf=requestAnimationFrame(frame)
return ()=>{running=false;cancelAnimationFrame(raf);o?.stop();window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',clear);gl?.getExtension('WEBGL_lose_context')?.loseContext()}
}
