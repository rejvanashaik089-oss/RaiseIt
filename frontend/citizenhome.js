/* ============================================================
   Raise It — shared script.js (used by all pages)
   ============================================================ */

/* ---------------- TOPBAR DROPDOWNS (all pages) ---------------- */
function toggleDrop(id){
  const el = document.getElementById(id);
  if(!el) return;
  const wasOpen = el.classList.contains('show');
  closeAllDrops();
  if(!wasOpen) el.classList.add('show');
}
function closeAllDrops(){
  document.querySelectorAll('.dropdown').forEach(d=>d.classList.remove('show'));
}
document.addEventListener('click', e=>{
  if(!e.target.closest('.icon-btn')) closeAllDrops();
});

/* ============================================================
   RAISE COMPLAINT PAGE
   ============================================================ */
let photos = []; // data-urls of captured/selected images
let confirmedLocation = null;
function renderThumbs(){
  const grid = document.getElementById('thumbGrid');
  if(!grid) return;
  grid.innerHTML = photos.map((p,i)=>`
    <div class="thumb">
      <img src="${p}">
      <div class="rm" onclick="removePhoto(${i})">✕</div>
    </div>`).join('');
}
function removePhoto(i){ photos.splice(i,1); renderThumbs(); }

function handleFiles(fileList){
  [...fileList].forEach(f=>{
    const reader = new FileReader();
    reader.onload = e => { photos.push(e.target.result); renderThumbs(); };
    reader.readAsDataURL(f);
  });
}

/* ---------------- CAMERA ---------------- */
let camStream = null;
let facingMode = 'environment';

async function openCamera(){
  const overlay = document.getElementById('camOverlay');
  if(!overlay) return;
  overlay.classList.add('show');
  const msg = document.getElementById('camMsg');
  msg.style.display = 'flex';
  msg.textContent = 'Requesting camera access…';
  await startStream();
}
async function startStream(){
  stopStream();
  try{
    camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode }, audio:false });
    const video = document.getElementById('camVideo');
    video.srcObject = camStream;
    document.getElementById('camMsg').style.display = 'none';
  }catch(err){
    const msg = document.getElementById('camMsg');
    msg.style.display = 'flex';
    msg.textContent = 'Camera access denied or unavailable. Please allow camera permission in your browser, or use "Choose Photo" instead.';
  }
}
function stopStream(){
  if(camStream){ camStream.getTracks().forEach(t=>t.stop()); camStream = null; }
}
function flipCamera(){
  facingMode = facingMode === 'environment' ? 'user' : 'environment';
  startStream();
}
function toggleFlashUI(){
  const track = camStream && camStream.getVideoTracks()[0];
  if(track && track.getCapabilities && track.getCapabilities().torch){
    const settings = track.getSettings();
    track.applyConstraints({ advanced:[{torch: !settings.torch}] }).catch(()=>{});
  }
}
function capturePhoto(){
  const video = document.getElementById('camVideo');
  if(!video || !video.srcObject) return;
  const canvas = document.getElementById('camCanvas');
  canvas.width = video.videoWidth || 640;
  canvas.height = video.videoHeight || 480;
  canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
  photos.push(canvas.toDataURL('image/jpeg',0.9));
  renderThumbs();
  closeCamera();
}
function closeCamera(){
  stopStream();
  const overlay = document.getElementById('camOverlay');
  if(overlay) overlay.classList.remove('show');
}

/* ---------------- LIVE LOCATION ---------------- */

function openLocation(){
  const overlay = document.getElementById('locOverlay');
  if(!overlay) return;
  overlay.classList.add('show');
  const mapZone = document.getElementById('mapZone');
  mapZone.className = 'loc-loading';
  mapZone.innerHTML = '<div class="spinner"></div>Fetching your current location…';
  document.getElementById('addrBox').style.display = 'none';
  document.getElementById('useLocBtn').disabled = true;
  document.getElementById('locStatus').innerHTML = '<span class="dot" style="background:#c2660a"></span> Locating…';

  if(!navigator.geolocation){
    showLocError('Geolocation is not supported by this browser.');
    return;
  }
  navigator.geolocation.getCurrentPosition(async pos=>{
    const {latitude:lat, longitude:lon} = pos.coords;
    const zone = document.getElementById('mapZone');
    zone.className = 'map-area';
    zone.style.backgroundImage = `url('https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lon}&zoom=16&size=380x180&markers=${lat},${lon},red-pushpin')`;
    zone.innerHTML = '';
    document.getElementById('locStatus').innerHTML = '<span class="dot"></span> Location found';

    let address = `Lat ${lat.toFixed(5)}, Lon ${lon.toFixed(5)}`;
    try{
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
      const data = await r.json();
      if(data && data.display_name) address = data.display_name;
    }catch(e){ /* keep coordinates as fallback */ }

    document.getElementById('addrText').textContent = address;
    document.getElementById('addrBox').style.display = 'block';
    document.getElementById('useLocBtn').disabled = false;
    confirmedLocation = address;
  }, err=>{
    console.log("Error Code:",err.code);
    console.log("Error Message:",err.message);
    alert(
        "Error Code: " + err.code +
        "\nError Message: " + err.message
    );
    showLocError(err.message);
  },
  {
    enableHighAccuracy: true,
    timeout: 30000,
    maximumAge: 0
  }
);

}
function showLocError(msg){
  const zone = document.getElementById('mapZone');
  zone.className = 'loc-loading';
  zone.innerHTML = msg;
  document.getElementById('locStatus').innerHTML = '<span class="dot" style="background:#e05353"></span> Location unavailable';
}
function closeLocation(){
  const overlay = document.getElementById('locOverlay');
  if(overlay) overlay.classList.remove('show');
}
function confirmLocation(){
  const box = document.getElementById('locResult');
  box.textContent = '📍 ' + confirmedLocation;
  box.classList.add('show');
  closeLocation();
}

/* ---------------- SUBMIT COMPLAINT ---------------- */
function submitComplaint(){

  const location =
      document.getElementById('manualLocation').value.trim();

  const description =
      document.getElementById('cDesc').value;

  // Check Manual Location OR Live Location
  if (!location && !confirmedLocation) {
      alert(
          "Please enter a location manually or use Live Location."
      );
      return;
  }

  // Check Photo Upload OR Camera Photo
  if (!photos || photos.length === 0) {
      alert(
          "Please upload a photo or capture one using the camera."
      );
      return;
  }
  const id = 'CMP' + Date.now().toString().slice(-8);
  const now = new Date();
  const when = now.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) + ', ' +
               now.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:true});

  document.getElementById('outId').textContent = id;
  document.getElementById('outTime').textContent = when;

  // Store details on the "View My Complaints" link so mycomplaints.html can list this new entry
  const link = document.getElementById('viewComplaintsLink');
  if(link){
    const params = new URLSearchParams({ id, location, description, when });
    link.href = 'mycomplaints.html?' + params.toString();
  }

  document.getElementById('view-form').classList.remove('active');
  document.getElementById('view-success').classList.add('active');
}
function resetForm() {
    document.getElementById('manualLocation').value = '';
    document.getElementById('cDesc').value = '';

    const locResult = document.getElementById('locResult');
    if (locResult) locResult.classList.remove('show');

    confirmedLocation = null;
    photos = [];
    renderThumbs();

    document.getElementById('view-success').classList.remove('active');
    document.getElementById('view-form').classList.add('active');
}
/* ============================================================
   MY COMPLAINTS PAGE — append a newly submitted complaint
   passed in via URL query params from raiseComplaint.html
   ============================================================ */
function loadNewComplaintFromURL(){
  const body = document.getElementById('tableBody');
  if(!body) return;
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if(!id) return;
  const location = params.get('location') || '';
  const description = params.get('description') || '';
  const row = document.createElement('tr');
  row.innerHTML = `
    <td>${id}</td>
    <td>${location}</td>
    <td>${description}</td>
    <td><span class="pill submitted">Submitted</span></td>
    <td>-</td>
    <td>${when}</td>
    <td><button class="eye-btn" onclick="alert('Complaint ${id}\\n${title}\\nCategory: ${cat}\\nStatus: Submitted')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg></button></td>`;
  body.prepend(row);
}

/* ============================================================
   HELP PAGE — accordion
   ============================================================ */
function toggleHelp(el){
  el.classList.toggle('open');
}






