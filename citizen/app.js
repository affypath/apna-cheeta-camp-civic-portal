const $=s=>document.querySelector(s);
const estimates={"Street Light":"2–3 working days","Water Supply":"Depends on issue","Road / Pothole":"3–7 working days","Garbage / Waste":"24–48 hours","Drainage / Waterlogging":"Depends on severity","Parking / Traffic":"3–7 working days","Healthcare":"Depends on issue","Education / Community Space":"Depends on issue","Public Toilet":"2–5 working days","Other Problem":"To be assessed"};
const category=$("#category"),estimate=$("#estimate"),photo=$("#photo"),preview=$("#preview"),gps=$("#gps"),loc=$("#loc"),lat=$("#lat"),lng=$("#lng"),voiceBtn=$("#voiceBtn"),voiceState=$("#voiceState"),audioFile=$("#audioFile"),voicePreview=$("#voicePreview"),form=$("#form"),result=$("#result"),track=$("#track"),trackId=$("#trackId"),trackResult=$("#trackResult");
category.onchange=()=>estimate.textContent=estimates[category.value]?"Estimated: "+estimates[category.value]:"Estimated resolution time will appear here.";
photo.onchange=()=>{const f=photo.files[0];if(f){preview.src=URL.createObjectURL(f);preview.hidden=false}};
function secureHelp(feature){return `${feature} needs a secure HTTPS page on mobile. Local laptop testing over http://192.168... may be blocked by the browser.`}
gps.onclick=()=>{
 if(!window.isSecureContext && location.hostname!=="localhost" && location.hostname!=="127.0.0.1"){loc.textContent=secureHelp("Location");return;}
 if(!navigator.geolocation){loc.textContent="GPS is not supported in this browser.";return;}
 loc.textContent="Requesting location permission…";
 navigator.geolocation.getCurrentPosition(p=>{lat.value=p.coords.latitude;lng.value=p.coords.longitude;loc.textContent=`Location captured ✓ ${p.coords.latitude.toFixed(6)}, ${p.coords.longitude.toFixed(6)}`},e=>{const m={1:"Location permission denied. Allow Location for this site in browser settings.",2:"Location unavailable. Turn on phone GPS and try again.",3:"Location request timed out. Try again."};loc.textContent=m[e.code]||"Could not capture location."},{enableHighAccuracy:true,timeout:15000,maximumAge:0});
};
let recorder=null,chunks=[],recordingUrl=null;
voiceBtn.onclick=async()=>{
 if(recorder?.state==="recording"){recorder.stop();return;}
 if(!window.isSecureContext && location.hostname!=="localhost" && location.hostname!=="127.0.0.1"){voiceState.textContent=secureHelp("Microphone");return;}
 if(!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder==="undefined"){voiceState.textContent="Voice recording is not supported here. Use 'Upload audio' below.";return;}
 try{
  voiceState.textContent="Requesting microphone permission…";
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  recorder=new MediaRecorder(stream);chunks=[];
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  recorder.onstop=()=>{
    const type=recorder.mimeType||"audio/webm"; const blob=new Blob(chunks,{type});
    const ext=type.includes("mp4")?"m4a":type.includes("mpeg")?"mp3":"webm";
    const file=new File([blob],`voice-note.${ext}`,{type});
    const dt=new DataTransfer();dt.items.add(file);audioFile.files=dt.files;
    if(recordingUrl)URL.revokeObjectURL(recordingUrl);recordingUrl=URL.createObjectURL(blob);
    voicePreview.src=recordingUrl;voicePreview.hidden=false;
    voiceState.textContent="Voice note ready ✓ Preview below.";voiceBtn.textContent="🎙️ Record again";stream.getTracks().forEach(t=>t.stop());
  };
  recorder.start();voiceState.textContent="Recording… tap Stop when finished.";voiceBtn.textContent="⏹️ Stop recording";
 }catch(e){voiceState.textContent=(e.name==="NotAllowedError"?"Microphone permission denied. Allow microphone for this site in browser settings.":"Could not start microphone: "+e.message);}
};
$("#audioUpload").onchange=e=>{const f=e.target.files[0];if(!f)return;const dt=new DataTransfer();dt.items.add(f);audioFile.files=dt.files;if(recordingUrl)URL.revokeObjectURL(recordingUrl);recordingUrl=URL.createObjectURL(f);voicePreview.src=recordingUrl;voicePreview.hidden=false;voiceState.textContent="Audio attached ✓";};
form.onsubmit=async e=>{e.preventDefault();result.innerHTML="Submitting complaint…";try{const r=await fetch("/api/complaints",{method:"POST",body:new FormData(form)});const d=await r.json();if(!r.ok)throw Error(d.error);result.innerHTML=`<div class="success"><b>Complaint submitted successfully.</b><br>Complaint ID: <strong>${d.complaint.id}</strong><br>Estimated resolution: ${d.complaint.expected_days}<br><small>Is ID ko save karke rakhein.</small></div>`;form.reset();preview.hidden=true;voicePreview.hidden=true;lat.value="";lng.value="";loc.textContent="Not captured";voiceState.textContent="No recording";voiceBtn.textContent="🎙️ Start recording";}catch(e){result.innerHTML=`<div class="error">${e.message}</div>`}};
track.onclick=async()=>{const id=trackId.value.trim();if(!id)return;trackResult.textContent="Loading…";try{const r=await fetch("/api/complaints/"+encodeURIComponent(id));const c=await r.json();if(!r.ok)throw Error(c.error);trackResult.innerHTML=`<div class="success"><b>${c.id}</b><br>${c.category}<br>Status: <strong>${c.status}</strong><br>Estimated: ${c.expected_days}<br><small>Last updated: ${new Date(c.updated_at).toLocaleString()}</small></div>`;}catch(e){trackResult.innerHTML=`<div class="error">${e.message}</div>`}};
function scrollToId(id){document.getElementById(id)?.scrollIntoView({behavior:"smooth"})}
