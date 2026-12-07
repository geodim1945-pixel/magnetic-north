const $ = id => document.getElementById(id);
let latitude=null, longitude=null, declination=null, magneticHeading=null;
const norm = n => ((n % 360) + 360) % 360;
function setMessage(t){$('message').textContent=t}
function updateHeadings(){
  if(magneticHeading===null)return;
  $('magHeading').textContent=`${Math.round(magneticHeading)}°`;
  $('trueHeading').textContent=declination===null?'—°':`${Math.round(norm(magneticHeading+declination))}°`;
  $('needle').style.transform=`rotate(${magneticHeading}deg)`;
}
async function calculateDeclination(){
  if(latitude===null || longitude===null)return;
  $('declination').textContent='Calculating…';
  try{
    const date=new Date().toISOString().slice(0,10);
    const url=`https://randomapi.dev/api/magnetic-declination?lat=${encodeURIComponent(latitude)}&lng=${encodeURIComponent(longitude)}&date=${date}`;
    const response=await fetch(url,{headers:{'Accept':'application/json'}});
    if(!response.ok)throw new Error(`Declination service returned ${response.status}`);
    const json=await response.json();
    const d=json?.data?.declinationDegrees;
    if(typeof d!=='number')throw new Error('No declination value in response');
    declination=d;
    const dir=d>=0?'E':'W';
    $('declination').textContent=`${Math.abs(d).toFixed(2)}° ${dir}`;
    $('declinationNote').textContent=`${d>=0?'East':'West'} of true north · ${json.data.model||'WMM2025'}`;
    $('updated').textContent=new Date().toLocaleTimeString();
    updateHeadings();
  }catch(err){
    $('declination').textContent='Unavailable';
    $('declinationNote').textContent='Could not retrieve WMM2025 data.';
    setMessage(`Declination lookup failed: ${err.message}. Check your internet connection and try again.`);
  }
}
function locate(){
  if(!('geolocation' in navigator)){setMessage('This browser does not support GPS location.');return}
  setMessage('Requesting location permission…');
  navigator.geolocation.getCurrentPosition(async pos=>{
    latitude=pos.coords.latitude;longitude=pos.coords.longitude;
    $('coords').textContent=`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
    $('accuracy').textContent=`±${Math.round(pos.coords.accuracy)} m`;
    $('liveState').textContent='GPS FIX';
    setMessage('Location acquired. Calculating local magnetic declination…');
    await calculateDeclination();
  },err=>{
    setMessage(err.code===1?'Location permission was denied. Allow location access in Chrome site settings.':`Location error: ${err.message}`);
  },{enableHighAccuracy:true,timeout:20000,maximumAge:60000});
}
function convert(kind){
  const value=Number($('bearing').value);
  if(!Number.isFinite(value)||value<0||value>=360){$('conversion').textContent='Enter a bearing from 0 up to (but not including) 360.';return}
  if(declination===null){$('conversion').textContent='Get your location and declination first.';return}
  const out=kind==='mag'?norm(value+declination):norm(value-declination);
  $('conversion').textContent=`${kind==='mag'?'True':'Magnetic'} bearing: ${out.toFixed(1)}°`;
}
$('locate').addEventListener('click',locate);
$('magToTrue').addEventListener('click',()=>convert('mag'));
$('trueToMag').addEventListener('click',()=>convert('true'));
$('calibrate').addEventListener('click',()=>setMessage('Move the phone in a slow figure-eight motion, away from metal, magnets and electronics. Browser compass access depends on your phone and browser.'));
async function startCompass(){
  if(typeof DeviceOrientationEvent==='undefined'){setMessage('This browser does not expose a compass sensor.');return}
  try{
    if(typeof DeviceOrientationEvent.requestPermission==='function'){
      const permission=await DeviceOrientationEvent.requestPermission();
      if(permission!=='granted'){setMessage('Compass permission was not granted.');return}
    }
    window.addEventListener('deviceorientationabsolute',onOrientation,true);
    window.addEventListener('deviceorientation',onOrientation,true);
  }catch(e){setMessage(`Compass sensor unavailable: ${e.message}`)}
}
function onOrientation(event){
  let heading=null;
  if(typeof event.webkitCompassHeading==='number')heading=event.webkitCompassHeading;
  else if(event.absolute===true && typeof event.alpha==='number')heading=norm(360-event.alpha);
  if(heading===null)return;
  magneticHeading=heading;updateHeadings();
  $('liveState').textContent='COMPASS ON';
}
if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
$('locate').addEventListener('click',startCompass,{once:true});
