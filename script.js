 // ========== Global functions used by onclick ==========
function openMap(location) {
  window.open(location, "_blank");
}

function scrollToSection(id) {
  document.getElementById(id).scrollIntoView({ behavior: "smooth" });
}

function filterGallery(type) {
  const items = document.querySelectorAll(".gallery-item");
  items.forEach((item) => {
    if (type === "all" || item.classList.contains(type)) {
      item.style.display = "block";
    } else {
      item.style.display = "none";
    }
  });
  document.querySelectorAll(".filter-bar button").forEach((btn) => btn.classList.remove("active"));
  document.getElementById("filter-" + type).classList.add("active");
}

// ========== Hall filtering ==========
function assignHallCategories() {
  const cards = document.querySelectorAll('.hall-card');
  cards.forEach(card => {
    // Get the last <p> inside .hall-content (the description)
    const descElem = card.querySelector('.hall-content p:last-of-type');
    if (!descElem) return;
    const desc = descElem.textContent.toLowerCase();

    let category = 'wedding'; // default
    if (desc.includes('birthday') || desc.includes('birthdays') || desc.includes('cake') || desc.includes('kids')) {
      category = 'birthday';
    } else if (desc.includes('corporate') || desc.includes('convention') || desc.includes('meeting') || desc.includes('product launch')) {
      category = 'corporate';
    } else if (desc.includes('wedding') || desc.includes('bridal') || desc.includes('weddings') || desc.includes('reception')) {
      category = 'wedding';
    }
    card.setAttribute('data-category', category);
  });
}

function filterHalls(category) {
  const cards = document.querySelectorAll('.hall-card');
  cards.forEach(card => {
    if (category === 'all' || card.getAttribute('data-category') === category) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
  // Update active button
  document.querySelectorAll('.hall-filter button').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`filter-halls-${category}`).classList.add('active');
}

// ========== Venue data extraction and dropdown population ==========
function populateVenueDropdown() {
  const cards = document.querySelectorAll('.hall-card');
  const select = document.getElementById('venueSelect');
  if (!select) return;

  select.innerHTML = '<option value="">-- Select a venue --</option>';

  cards.forEach(card => {
    const nameEl = card.querySelector('.hall-name');
    const rentEl = card.querySelector('.hall-price');
    if (!nameEl || !rentEl) return;

    const name = nameEl.textContent.trim();
    const rentText = rentEl.textContent;
    const rentNum = parseInt(rentText.replace(/[^0-9]/g, ''), 10);

    const option = document.createElement('option');
    option.value = rentNum;
    option.textContent = `${name} - ₹${rentNum.toLocaleString()}`;
    select.appendChild(option);
  });
}

// ========== Cost calculator (includes venue rent) ==========
function updatePrice() {
  const guests = parseInt(document.getElementById("guests").value, 10) || 0;
  const theme = document.getElementById("theme").value;
  const venueSelect = document.getElementById("venueSelect");
  const venueRent = venueSelect.value ? parseInt(venueSelect.value, 10) : 0;

  let basePerGuest = 800; // standard
  if (theme === "premium") basePerGuest = 1500;
  if (theme === "luxury") basePerGuest = 2000;

  const cateringTotal = guests * basePerGuest;
  const total = cateringTotal + venueRent;

  document.getElementById("priceValue").textContent = "₹" + total.toLocaleString();
}

// ========== Countdown timer ==========
function updateCountdown() {
  const dateInput = document.getElementById("eventDate").value;
  const countdownSpan = document.getElementById("countdownTimer");

  if (!dateInput) {
    countdownSpan.textContent = "Select a date";
    return;
  }

  const eventTime = new Date(dateInput + "T00:00:00");
  const now = new Date();
  const diffMs = eventTime - now;

  if (diffMs <= 0) {
    countdownSpan.textContent = "Event day!";
    return;
  }

  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  countdownSpan.textContent = days + " days " + hours + " hours";
}

// ========== Booking form submission ==========
document.getElementById("bookingForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const eventType = document.getElementById("eventType").value;
  const venueSelect = document.getElementById("venueSelect");
  const venue = venueSelect.value;

  if (!name || !email || !phone || !eventType || !venue) {
    alert("Please fill all required fields.");
    return;
  }

  alert("Thank you! Your event request has been submitted.");
  this.reset();
  document.getElementById("priceValue").textContent = "₹0";
  document.getElementById("countdownTimer").textContent = "Select a date";
  venueSelect.value = "";
});

// ========== Review section ==========
const reviewsDiv = document.getElementById("reviews");
const reviewForm = document.getElementById("reviewForm");

reviewForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const name = document.getElementById("reviewName").value.trim();
  const text = document.getElementById("reviewText").value.trim();
  if (!name || !text) return;

  const card = document.createElement("div");
  card.className = "review-card";
  card.innerHTML = "<strong>" + name + "</strong><p>" + text + "</p>";
  reviewsDiv.prepend(card);

  reviewForm.reset();
});

// ========== Image modal ==========
const imageModal = document.getElementById("imageModal");
const imageModalImg = document.getElementById("imageModalImg");
const imageModalCaption = document.getElementById("imageModalCaption");
const imageModalClose = document.getElementById("imageModalClose");

document.querySelectorAll(".gallery-item").forEach((item) => {
  item.addEventListener("click", () => {
    const img = item.querySelector("img");
    const caption = item.querySelector("span")?.textContent || "Event image";

    imageModalImg.src = img.src;
    imageModalImg.alt = img.alt || caption;
    imageModalCaption.textContent = caption;
    imageModal.style.display = "flex";
  });
});

imageModalClose.addEventListener("click", () => {
  imageModal.style.display = "none";
});

imageModal.addEventListener("click", (e) => {
  if (e.target === imageModal) {
    imageModal.style.display = "none";
  }
});

// ========== Initialize everything on DOM ready ==========
document.addEventListener('DOMContentLoaded', function() {
  assignHallCategories();           // tag each hall with a category
  populateVenueDropdown();
  updatePrice();

  document.getElementById("guests").addEventListener("input", updatePrice);
  document.getElementById("theme").addEventListener("change", updatePrice);
  document.getElementById("eventDate").addEventListener("change", function() {
    updateCountdown();
    updatePrice();
  });
  document.getElementById("venueSelect").addEventListener("change", updatePrice);
});