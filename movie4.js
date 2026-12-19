modules4.movie4=function(root){
let images=state.gallery.filter(x=>x.src).slice(0,6).map(x=>{let im=new Image();im.src=x.src;return im}),lines=linesV().slice(0,10),running=true,raf,record,url,stream,ctx,dest
root.innerHTML='<canvas style="width:min(100%,260px);margin:auto;display:block" width="720" height="1280"></canvas><p>Statistics for '+esc(periodV)+' · backgrounds use up to six recent gallery photos from any date. The export stays on your device.</p><label><input type="checkbox" checked> Include photos</label><label><input type="checkbox"> Synth soundtrack</label><button class="tool add">Record one loop</button><output></output>'
let c=root.querySelector('canvas'),g=c.getContext('2d'),[pics,sound]=root.querySelectorAll('input'),button=root.querySelector('button'),out=root.querySelector('output'),start=performance.now(),duration=(lines.length+1)*2400
function frame(t){if(!running||!root.isConnected)return
let elapsed=Math.max(0,t-start),i=Math.floor(elapsed%duration/2400),f=elapsed%2400/2400,im=images[i%images.length],grad=g.createLinearGradient(0,0,720,1280)
grad.addColorStop(0,'#203357');grad.addColorStop(1,'#a95868');g.fillStyle=grad;g.fillRect(0,0,720,1280)
if(pics.checked&&im?.naturalWidth){let s=Math.max(720/im.width,1280/im.height)*(1+.12*f);g.drawImage(im,360-im.width*s/2,640-im.height*s/2,im.width*s,im.height*s);g.fillStyle='#090c29a6';g.fillRect(0,0,720,1280)}
g.fillStyle='white';g.font='bold 29px system-ui';g.fillText('EVERYDAY   /   '+periodV,52,96);g.fillText('0'+(i+1)+'   —   '+(lines.length+1),52,1190)
g.globalAlpha=Math.min(1,f*6,(1-f)*8);g.font='bold 82px system-ui';let text=i?lines[i-1]:'In motion',words=text.split(' ');g.fillText(words.shift(),52,625-f*30,610);g.font='bold 51px system-ui';g.fillText(words.join(' '),52,708-f*30,610);g.globalAlpha=1;g.fillRect(52,1224,616*(elapsed%duration)/duration,5)
if(record?.state==='recording'){out.textContent='Recording · '+Math.floor(elapsed/1000)+' s';if(elapsed>=duration)record.stop()}
raf=requestAnimationFrame(frame)}
function release(){stream?.getTracks().forEach(x=>x.stop());ctx?.close().catch(()=>{});ctx=null}
button.onclick=()=>{try{
if(url)URL.revokeObjectURL(url);out.textContent='';stream=c.captureStream(30)
if(sound.checked){ctx=new AudioContext();dest=ctx.createMediaStreamDestination();stream.addTrack(dest.stream.getAudioTracks()[0]);for(let j=0;j<duration/600;j++){let t=ctx.currentTime+j*.6,o=ctx.createOscillator(),v=ctx.createGain();o.frequency.value=[220,330,440,495,196,294,392,494][j%8];v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(.09,t+.03);v.gain.exponentialRampToValueAtTime(.001,t+1.1);o.connect(v).connect(dest);o.start(t);o.stop(t+1.2)}}
let type=['video/mp4','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));record=new MediaRecorder(stream,type?{mimeType:type}:{});let chunks=[];record.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
record.onstop=()=>{release();if(!running)return;button.disabled=false;if(!chunks.length){out.textContent='Recording unavailable. Use the recap card.';return}url=URL.createObjectURL(new Blob(chunks,{type:record.mimeType}));out.innerHTML='<a download="Everyday-'+periodV+(record.mimeType.includes('mp4')?'.mp4':'.webm')+'" href="'+url+'">Download private video</a>'}
start=performance.now();record.start();button.disabled=true
}catch{release();out.textContent='Video capture unavailable here. Use Download card instead.'}}
raf=requestAnimationFrame(frame)
return ()=>{running=false;cancelAnimationFrame(raf);if(record?.state==='recording')record.stop();else release();if(url)URL.revokeObjectURL(url)}
}
