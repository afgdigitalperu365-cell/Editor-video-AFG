// Variables globales
const videoInput = document.getElementById('videoInput');
const uploadButton = document.getElementById('uploadVideo');
const videoPreview = document.getElementById('videoPreview');
const noVideoMessage = document.getElementById('noVideoMessage');
const downloadButton = document.getElementById('downloadVideo');

// Elementos de edición
const trimBtn = document.getElementById('trimBtn');
const startTimeInput = document.getElementById('startTime');
const endTimeInput = document.getElementById('endTime');

// Elementos de filtros
const brightnessInput = document.getElementById('brightness');
const contrastInput = document.getElementById('contrast');
const saturationInput = document.getElementById('saturation');
const grayscaleInput = document.getElementById('grayscale');
const resetFiltersBtn = document.getElementById('resetFilters');

// Elementos de audio
const volumeInput = document.getElementById('volume');
const muteBtn = document.getElementById('muteBtn');

// Elementos de velocidad
const playbackSpeedSelect = document.getElementById('playbackSpeed');

// Elementos de timeline
const timelineCanvas = document.getElementById('timelineCanvas');
const timelineScrubber = document.getElementById('timelineScrubber');
const playBtn = document.getElementById('playBtn');
const pauseBtn = document.getElementById('pauseBtn');
const timeDisplay = document.getElementById('timeDisplay');

// Elementos de información
const durationSpan = document.getElementById('duration');
const resolutionSpan = document.getElementById('resolution');
const fileSizeSpan = document.getElementById('fileSize');

// Variables de estado
let videoFile = null;
let isMuted = false;
let originalVideoData = null;

// Event Listeners
uploadButton.addEventListener('click', () => videoInput.click());
videoInput.addEventListener('change', handleVideoUpload);
downloadButton.addEventListener('click', downloadVideo);
trimBtn.addEventListener('click', trimVideo);
resetFiltersBtn.addEventListener('click', resetFilters);
muteBtn.addEventListener('click', toggleMute);

// Filtros
brightinessInput.addEventListener('input', (e) => {
    document.getElementById('brightnessValue').textContent = e.target.value + '%';
    applyFilters();
});

contrastInput.addEventListener('input', (e) => {
    document.getElementById('contrastValue').textContent = e.target.value + '%';
    applyFilters();
});

saturationInput.addEventListener('input', (e) => {
    document.getElementById('saturationValue').textContent = e.target.value + '%';
    applyFilters();
});

grayscaleInput.addEventListener('input', (e) => {
    document.getElementById('grayscaleValue').textContent = e.target.value + '%';
    applyFilters();
});

// Audio
volumeInput.addEventListener('input', (e) => {
    document.getElementById('volumeValue').textContent = e.target.value + '%';
    if (videoPreview) {
        videoPreview.volume = e.target.value / 100;
    }
});

// Velocidad
playbackSpeedSelect.addEventListener('change', (e) => {
    if (videoPreview) {
        videoPreview.playbackRate = parseFloat(e.target.value);
    }
});

// Timeline
playBtn.addEventListener('click', () => videoPreview && videoPreview.play());
pauseBtn.addEventListener('click', () => videoPreview && videoPreview.pause());

// Timeline scrubber
timelineCanvas.addEventListener('click', (e) => {
    if (!videoPreview) return;
    const rect = timelineCanvas.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    videoPreview.currentTime = percent * videoPreview.duration;
});

// Actualizar timeline mientras se reproduce
if (videoPreview) {
    videoPreview.addEventListener('timeupdate', updateTimeline);
    videoPreview.addEventListener('loadedmetadata', updateVideoInfo);
}

// Funciones
function handleVideoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    videoFile = file;
    const url = URL.createObjectURL(file);

    videoPreview.src = url;
    videoPreview.style.display = 'block';
    noVideoMessage.style.display = 'none';

    // Habilitar botones
    downloadButton.disabled = false;
    trimBtn.disabled = false;

    // Mostrar tamaño del archivo
    const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
    fileSizeSpan.textContent = fileSizeMB + ' MB';

    // Resetear filtros
    resetFilters();
}

function updateVideoInfo() {
    if (!videoPreview) return;

    const duration = videoPreview.duration;
    durationSpan.textContent = formatTime(duration);
    endTimeInput.value = duration.toFixed(1);
    endTimeInput.max = duration.toFixed(1);

    // Resolución
    const width = videoPreview.videoWidth;
    const height = videoPreview.videoHeight;
    resolutionSpan.textContent = `${width}x${height}px`;

    // Dibujar timeline
    drawTimeline();
}

function drawTimeline() {
    if (!videoPreview || !timelineCanvas) return;

    const canvas = timelineCanvas;
    const ctx = canvas.getContext('2d');
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    // Configurar canvas
    canvas.width = width;
    canvas.height = height;

    // Fondo
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, width, height);

    // Líneas de tiempo
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 1;

    for (let i = 0; i <= 10; i++) {
        const x = (width / 10) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
    }

    // Línea de progreso
    const progress = (videoPreview.currentTime / videoPreview.duration) * width;
    timelineScrubber.style.left = progress + 'px';
}

function updateTimeline() {
    if (!videoPreview) return;

    const current = formatTime(videoPreview.currentTime);
    const duration = formatTime(videoPreview.duration);
    timeDisplay.textContent = `${current} / ${duration}`;

    drawTimeline();
}

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function applyFilters() {
    if (!videoPreview) return;

    const brightness = brightnessInput.value;
    const contrast = contrastInput.value;
    const saturation = saturationInput.value;
    const grayscale = grayscaleInput.value;

    const filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) grayscale(${grayscale}%)`;
    videoPreview.style.filter = filter;
}

function resetFilters() {
    brightnessInput.value = 100;
    contrastInput.value = 100;
    saturationInput.value = 100;
    grayscaleInput.value = 0;

    document.getElementById('brightnessValue').textContent = '100%';
    document.getElementById('contrastValue').textContent = '100%';
    document.getElementById('saturationValue').textContent = '100%';
    document.getElementById('grayscaleValue').textContent = '0%';

    videoPreview.style.filter = 'none';
}

function toggleMute() {
    if (!videoPreview) return;

    isMuted = !isMuted;
    videoPreview.muted = isMuted;
    muteBtn.textContent = isMuted ? '🔊 Dessilenciar' : '🔇 Silenciar';
    muteBtn.classList.toggle('active');
}

function trimVideo() {
    if (!videoPreview || !videoFile) return;

    const startTime = parseFloat(startTimeInput.value);
    const endTime = parseFloat(endTimeInput.value);

    if (startTime >= endTime) {
        alert('El tiempo de inicio debe ser menor que el tiempo final');
        return;
    }

    alert(`Recorte configurado:\nInicio: ${formatTime(startTime)}\nFin: ${formatTime(endTime)}\n\nNota: Para procesar el video, usa herramientas como FFmpeg o guarda los tiempos para edición posterior.`);

    // En una aplicación real, aquí se usaría FFmpeg o una librería similar
}

function downloadVideo() {
    if (!videoFile) return;

    const url = URL.createObjectURL(videoFile);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'video-editado.mp4';
    link.click();
    URL.revokeObjectURL(url);
}

// Inicializar
console.log('✅ Editor de Video cargado correctamente');
console.log('Características disponibles:');
console.log('- 📤 Carga de videos');
console.log('- ✂️ Herramientas de recorte');
console.log('- 🎨 Filtros de imagen (brillo, contraste, saturación, escala de grises)');
console.log('- 🔊 Control de volumen');
console.log('- 📊 Control de velocidad de reproducción');
console.log('- ⏱️ Timeline interactivo');
console.log('- 💾 Descarga de videos');