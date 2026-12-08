const slides = [...document.querySelectorAll(".slide")];
const nav = document.getElementById("slideNav");
const progress = document.getElementById("progressFill");
const currentNumber = document.getElementById("currentNumber");
const totalNumber = document.getElementById("totalNumber");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const overviewOverlay = document.getElementById("overviewOverlay");
const overviewGrid = document.getElementById("overviewGrid");
let current = 0;
totalNumber.textContent = String(slides.length).padStart(2, "0");

function buildNavigation() {
  slides.forEach((slide, index) => {
    const title = slide.dataset.title || `Slide ${index + 1}`;
    const button = document.createElement("button");
    button.className = "nav-item";
    button.innerHTML = `<span>${String(index + 1).padStart(2, "0")}</span>${title}`;
    button.addEventListener("click", () => showSlide(index));
    nav.appendChild(button);

    const card = document.createElement("button");
    card.className = "overview-item";
    card.innerHTML = `<span>${String(index + 1).padStart(2, "0")}</span><b>${title}</b>`;
    card.addEventListener("click", () => {
      showSlide(index);
      overviewOverlay.hidden = true;
    });
    overviewGrid.appendChild(card);
  });
}

function showSlide(index) {
  current = Math.max(0, Math.min(slides.length - 1, index));
  slides.forEach((slide, i) => slide.classList.toggle("active", i === current));
  [...nav.children].forEach((item, i) => {
    item.classList.toggle("active", i === current);
    if (i === current) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });
  currentNumber.textContent = String(current + 1).padStart(2, "0");
  progress.style.width = `${((current + 1) / slides.length) * 100}%`;
  prevBtn.disabled = current === 0;
  nextBtn.disabled = current === slides.length - 1;
  nextBtn.innerHTML = current === slides.length - 1 ? "<span>Completed</span> ✓" : "<span>Next slide</span> →";
  document.title = `${slides[current].dataset.title} | Disaster Preparedness App`;
}

function next() { if (current < slides.length - 1) showSlide(current + 1); }
function previous() { if (current > 0) showSlide(current - 1); }
buildNavigation();
showSlide(0);
prevBtn.addEventListener("click", previous);
nextBtn.addEventListener("click", next);
document.querySelectorAll("[data-goto]").forEach(button => button.addEventListener("click", () => showSlide(Number(button.dataset.goto) - 1)));

document.addEventListener("keydown", event => {
  if (event.key === "ArrowRight" || event.key === "PageDown") { event.preventDefault(); next(); }
  if (event.key === "ArrowLeft" || event.key === "PageUp") { event.preventDefault(); previous(); }
  if (event.key === "Escape") overviewOverlay.hidden = true;
});
document.getElementById("overviewBtn").addEventListener("click", () => overviewOverlay.hidden = false);
document.getElementById("closeOverview").addEventListener("click", () => overviewOverlay.hidden = true);
overviewOverlay.addEventListener("click", event => { if (event.target === overviewOverlay) overviewOverlay.hidden = true; });

const sosButton = document.getElementById("sosButton");
const sosStatus = document.getElementById("sosStatus");
const locationResult = document.getElementById("locationResult");
const coordinates = document.getElementById("coordinates");
const mapLink = document.getElementById("mapLink");
let emergencyMessage = "";

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

sosButton.addEventListener("click", () => {
  locationResult.hidden = true;
  if (!("geolocation" in navigator)) {
    sosStatus.textContent = "Geolocation is not supported by this browser. Use a landmark and call emergency services.";
    return;
  }
  sosButton.disabled = true;
  sosButton.textContent = "REQUESTING LOCATION…";
  sosStatus.textContent = "Waiting for browser location permission…";
  navigator.geolocation.getCurrentPosition(position => {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;
    const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
    emergencyMessage = `EMERGENCY! Need immediate help. My location: ${mapsUrl}`;
    coordinates.textContent = `Latitude: ${lat.toFixed(6)} · Longitude: ${lng.toFixed(6)}`;
    mapLink.href = mapsUrl;
    locationResult.hidden = false;
    sosStatus.textContent = "Location captured. You can open the map or copy the message to share.";
    sosButton.disabled = false;
    sosButton.innerHTML = "<span>✚</span> ACTIVATE SOS AGAIN";
  }, error => {
    const messages = {
      1: "Location permission was denied. Allow location access in your browser settings, retry, or share a nearby landmark.",
      2: "Your location is currently unavailable. Try again outdoors or provide a landmark.",
      3: "The location request timed out. Please retry."
    };
    sosStatus.textContent = messages[error.code] || "Unable to get location. Retry or provide a landmark.";
    sosButton.disabled = false;
    sosButton.innerHTML = "<span>✚</span> RETRY SOS";
  }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
});

document.getElementById("copyLocation").addEventListener("click", async () => {
  if (!emergencyMessage) return;
  try {
    await navigator.clipboard.writeText(emergencyMessage);
    showToast("Emergency message copied. Share it with your contacts.");
  } catch {
    showToast("Copy unavailable. Select and copy the message manually.");
  }
});
