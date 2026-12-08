// Mật khẩu đúng theo yêu cầu
const CORRECT_PASSWORD = "19091610060811041309";
const magazine = document.getElementById("magazine");

// Lấy các thẻ HTML để điều khiển
const loginScreen = document.getElementById("loginScreen");
const loginBox = document.getElementById("loginBox");
const loginForm = document.getElementById("loginForm");
const passwordInput = document.getElementById("passwordInput");
const errorMsg = document.getElementById("errorMsg");

// Bắt sự kiện khi bấm nút Submit hoặc nhấn phím Enter
loginForm.addEventListener("submit", function (event) {
  event.preventDefault(); // Chặn trình duyệt tải lại trang

  const userInput = passwordInput.value.trim();

  if (userInput === CORRECT_PASSWORD) {
    // Đúng mật khẩu -> Xóa dòng báo lỗi và làm mờ ẩn màn hình đăng nhập
    magazine.classList.add("unlocked");
    errorMsg.textContent = "";
    loginScreen.classList.add("hidden");
  } else {
    // Sai mật khẩu -> Hiện thông báo và rung nhẹ khung nhập
    errorMsg.textContent = "Sai mật khẩu rồi! Kiểm tra lại dãy ngày sinh nhé.";
    loginBox.classList.remove("shake");
    void loginBox.offsetWidth; // Đặt lại hiệu ứng để rung lại nếu sai tiếp
    loginBox.classList.add("shake");
    passwordInput.focus();
  }
});
// ================= BỔ SUNG: LOGIC LẬT TRANG & PHÓNG TO ẢNH =================
const slides = document.querySelectorAll(".slide");
const progressDots = document.getElementById("progressDots");
const navBar = document.getElementById("navBar");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const pageNum = document.getElementById("pageNum");
const startBtn = document.getElementById("startBtn");

let currentSlide = 0;

// Tạo chấm tiến trình tự động theo số trang
slides.forEach((_, i) => {
  const dot = document.createElement("div");
  dot.className = "progress-dot" + (i === 0 ? " active" : "");
  progressDots.appendChild(dot);
});

function goToSlide(index) {
  if (index < 0 || index >= slides.length) return;
  currentSlide = index;

  slides.forEach((s, i) => s.classList.toggle("active", i === currentSlide));
  document.querySelectorAll(".progress-dot").forEach((d, i) => {
    d.classList.toggle("active", i <= currentSlide);
  });

  // Hiện thanh điều hướng từ Trang 2 trở đi (vẫn bấm "Trang trước" để về Trang 1 được)
  navBar.classList.toggle("visible", currentSlide > 0);
  prevBtn.disabled = currentSlide === 0;
  nextBtn.disabled = currentSlide === slides.length - 1;
  pageNum.textContent = `0${currentSlide + 1} / 0${slides.length}`;
}

// Bấm nút ở Trang 1 -> Lật sang Trang 2
if (startBtn) {
  startBtn.addEventListener("click", () => goToSlide(1));
}

// Bấm nút Trang trước / Trang sau
prevBtn.addEventListener("click", () => goToSlide(currentSlide - 1));
nextBtn.addEventListener("click", () => goToSlide(currentSlide + 1));

// Hỗ trợ vuốt trái / phải trên điện thoại để lật trang
let touchStartX = 0;
magazine.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

magazine.addEventListener("touchend", (e) => {
  const diff = e.changedTouches[0].screenX - touchStartX;
  if (Math.abs(diff) > 50) {
    if (diff < 0) goToSlide(currentSlide + 1); // Vuốt sang trái -> Trang sau
    else goToSlide(currentSlide - 1);          // Vuốt sang phải -> Trang trước
  }
}, { passive: true });

// Bấm vào ảnh Polaroid bất kỳ để phóng to xem rõ ghi chú
const photoModal = document.getElementById("photoModal");
const modalImg = document.getElementById("modalImg");
const modalCaption = document.getElementById("modalCaption");

document.querySelectorAll(".polaroid").forEach((card) => {
  card.addEventListener("click", () => {
    modalImg.src = card.querySelector("img").src;
    modalCaption.textContent = card.querySelector("figcaption").textContent;
    photoModal.classList.add("open");
  });
});

photoModal.addEventListener("click", () => {
  photoModal.classList.remove("open");
});
// ================= BỔ SUNG: LOGIC XẾP CHỒNG -> XOAY TRÒN 3D (TRANG 3) =================
const cuteStage = document.getElementById("cuteStage");
const cuteItems = document.querySelectorAll("#cuteTrack .carousel-item");
const carPrev = document.getElementById("carPrev");
const carNext = document.getElementById("carNext");
const cuteCaptionBox = document.getElementById("cuteCaptionBox");
const cuteCaptionText = document.getElementById("cuteCaptionText");
const carCounter = document.getElementById("carCounter");

let isCarouselExpanded = false;
let activeCarIndex = 0;

function renderCuteCarousel() {
  const total = cuteItems.length;
  if (total === 0) return;

  cuteItems.forEach((item, i) => {
    if (!isCarouselExpanded) {
      // TRẠNG THÁI 1: Xếp chồng thành xấp ở giữa (chỉ lộ 4 tấm trên cùng cho gọn)
      if (i === 0) {
        item.style.transform = "translate3d(0, 0, 0) rotate(0deg) scale(1)";
        item.style.opacity = "1";
        item.style.filter = "blur(0px)";
        item.style.zIndex = "10";
      } else if (i <= 3) {
        const angles = [0, -7, 6, -4];
        const offsetsX = [0, -10, 10, -5];
        const offsetsY = [0, 6, 8, 12];
        item.style.transform = `translate3d(${offsetsX[i]}px, ${offsetsY[i]}px, -${i * 10}px) rotate(${angles[i]}deg) scale(${1 - i * 0.03})`;
        item.style.opacity = "0.92";
        item.style.filter = "blur(0px)";
        item.style.zIndex = String(10 - i);
      } else {
        item.style.transform = "translate3d(0, 12px, -40px) scale(0.88)";
        item.style.opacity = "0";
        item.style.filter = "blur(0px)";
        item.style.zIndex = "1";
      }
      return;
    }

    // TRẠNG THÁI 2: Bung thành vòng tròn 3D (nửa sau khuất dần vào trong)
    let offset = (i - activeCarIndex + total) % total;
    if (offset > total / 2) offset -= total; // Tính khoảng cách ngắn nhất trên vòng tròn

    if (offset === 0) {
      // Ảnh chính giữa: rõ nét, phóng to nhất
      item.style.transform = "translate3d(0, 0, 70px) scale(1.03) rotateY(0deg)";
      item.style.opacity = "1";
      item.style.filter = "blur(0px)";
      item.style.zIndex = "25";
      item.style.pointerEvents = "auto";
    } else if (offset === -1 || offset === 1) {
      // 2 ảnh ngay sát 2 bên: thu nhỏ, lùi nhẹ và làm mờ để chạm chọn
      const dir = offset; // -1 (trái) hoặc 1 (phải)
      item.style.transform = `translate3d(${dir * 125}px, 6px, -40px) scale(0.78) rotateY(${-dir * 22}deg)`;
      item.style.opacity = "0.75";
      item.style.filter = "blur(2.5px)";
      item.style.zIndex = "18";
      item.style.pointerEvents = "auto";
    } else if (offset === -2 || offset === 2) {
      // 2 ảnh vòng ra phía sau tạo độ cong hình tròn mờ dần
      const dir = offset > 0 ? 1 : -1;
      item.style.transform = `translate3d(${dir * 75}px, 14px, -150px) scale(0.58) rotateY(${-dir * 42}deg)`;
      item.style.opacity = "0.22";
      item.style.filter = "blur(5px)";
      item.style.zIndex = "8";
      item.style.pointerEvents = "none";
    } else {
      // Nửa vòng tròn khuất hẳn bên trong
      item.style.transform = "translate3d(0, 18px, -230px) scale(0.42)";
      item.style.opacity = "0";
      item.style.filter = "blur(6px)";
      item.style.zIndex = "1";
      item.style.pointerEvents = "none";
    }
  });

  // Cập nhật ghi chú & số thứ tự ảnh
  if (isCarouselExpanded) {
    const currentItem = cuteItems[activeCarIndex];
    cuteCaptionText.textContent = currentItem.dataset.caption || "";
    carCounter.textContent = `${activeCarIndex + 1} / ${total}`;
  }
}

function rotateCarousel(step) {
  const total = cuteItems.length;
  activeCarIndex = (activeCarIndex + step + total) % total;
  renderCuteCarousel();
}

const cuteBackdrop = document.getElementById("cuteBackdrop");
let isCarSwiping = false;

// Hàm thu gọn vòng xoay trở về trạng thái xếp chồng ban đầu
function collapseCuteCarousel() {
  if (!isCarouselExpanded) return;
  isCarouselExpanded = false;
  activeCarIndex = 0;
  cuteStage.classList.remove("expanded");
  cuteCaptionBox.classList.remove("visible");
  cuteBackdrop.classList.remove("visible");
  renderCuteCarousel();
}

// Chạm vào xấp ảnh lần đầu -> Bung ra & làm mờ xung quanh
// Chạm vào khoảng trống ngoài ảnh khi đã bung -> Thu gọn lại
cuteStage.addEventListener("click", () => {
  if (isCarSwiping) {
    isCarSwiping = false;
    return;
  }

  if (!isCarouselExpanded) {
    isCarouselExpanded = true;
    cuteStage.classList.add("expanded");
    cuteCaptionBox.classList.add("visible");
    cuteBackdrop.classList.add("visible");
    renderCuteCarousel();
  } else {
    collapseCuteCarousel();
  }
});

// Chạm vào vùng nền mờ xung quanh -> Thu gọn lại
cuteBackdrop.addEventListener("click", collapseCuteCarousel);

// Chặn bấm nhầm vào khung ghi chú làm đóng vòng xoay
cuteCaptionBox.addEventListener("click", (e) => e.stopPropagation());

// Chạm thẳng vào ảnh mờ bên trái/phải để xoay ra giữa; chạm ảnh giữa để phóng to
cuteItems.forEach((item, i) => {
  item.addEventListener("click", (e) => {
    if (!isCarouselExpanded) return;
    e.stopPropagation();

    const total = cuteItems.length;
    let offset = (i - activeCarIndex + total) % total;
    if (offset > total / 2) offset -= total;

    if (offset === -1) {
      rotateCarousel(-1);
    } else if (offset === 1) {
      rotateCarousel(1);
    } else if (offset === 0 && typeof photoModal !== "undefined") {
      modalImg.src = item.querySelector("img").src;
      modalCaption.textContent = item.dataset.caption || "";
      photoModal.classList.add("open");
    }
  });
});

// Bấm 2 nút mũi tên < >
carPrev.addEventListener("click", (e) => {
  e.stopPropagation();
  rotateCarousel(-1);
});

carNext.addEventListener("click", (e) => {
  e.stopPropagation();
  rotateCarousel(1);
});

// Vuốt trực tiếp trên cụm ảnh để xoay
let carTouchStartX = 0;
cuteStage.addEventListener("touchstart", (e) => {
  e.stopPropagation();
  isCarSwiping = false;
  carTouchStartX = e.changedTouches[0].screenX;
}, { passive: true });

cuteStage.addEventListener("touchend", (e) => {
  e.stopPropagation();
  if (!isCarouselExpanded) return;
  const diff = e.changedTouches[0].screenX - carTouchStartX;
  if (Math.abs(diff) > 35) {
    isCarSwiping = true;
    if (diff < 0) rotateCarousel(1);
    else rotateCarousel(-1);
  }
}, { passive: true });

// Khởi tạo trạng thái xếp chồng ban đầu
renderCuteCarousel();
// ================= BẢNG LỜI CHÚC VÀ ẢNH (TRANG 5) =================
const wishModal = document.getElementById("wishModal");
const wishModalTitle = document.getElementById("wishModalTitle");
const wishModalMessage = document.getElementById("wishModalMessage");
const wishGallery = document.getElementById("wishGallery");
const closeWishModalBtn = document.getElementById("closeWishModal");
let activeWishCard = null;

function renderWishPhotos() {
  wishGallery.replaceChildren();
  const photos = (activeWishCard.dataset.images || "")
    .split(",")
    .map((path) => path.trim())
    .filter(Boolean);

  if (photos.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "wish-gallery-empty";
    emptyState.textContent = "Chưa có đường dẫn ảnh cho lời chúc này.";
    wishGallery.appendChild(emptyState);
    return;
  }

  photos.forEach((path, index) => {
    const figure = document.createElement("figure");
    figure.className = "wish-photo";

    const image = document.createElement("img");
    image.alt = `Ảnh ${index + 1}: ${path}`;
    image.addEventListener("error", () => {
      figure.classList.add("is-missing");
      const placeholder = document.createElement("span");
      placeholder.className = "wish-photo-placeholder";
      placeholder.textContent = `Thêm tệp ${path} vào thư mục dự án để hiện ảnh.`;
      figure.replaceChildren(placeholder);
    });

    figure.appendChild(image);
    wishGallery.appendChild(figure);
    image.src = path;
  });
}

function openWishModal(card) {
  activeWishCard = card;
  wishModalTitle.textContent = card.querySelector(".message-title").textContent;
  wishModalMessage.textContent = card.querySelector(".message-copy").textContent;
  card.setAttribute("aria-expanded", "true");
  card.setAttribute("aria-haspopup", "dialog");
  card.setAttribute("aria-controls", "wishModal");
  wishModal.classList.add("open");
  wishModal.setAttribute("aria-hidden", "false");
  renderWishPhotos();
  closeWishModalBtn.focus();
}

function closeWishModal() {
  wishModal.classList.remove("open");
  wishModal.setAttribute("aria-hidden", "true");
  if (activeWishCard) {
    activeWishCard.setAttribute("aria-expanded", "false");
    activeWishCard.focus();
  }
  activeWishCard = null;
}

document.querySelectorAll(".message-card").forEach((card) => {
  card.setAttribute("aria-haspopup", "dialog");
  card.setAttribute("aria-controls", "wishModal");
  card.addEventListener("click", () => openWishModal(card));
});

closeWishModalBtn.addEventListener("click", closeWishModal);
wishModal.addEventListener("click", (event) => {
  if (event.target === wishModal) closeWishModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && wishModal.classList.contains("open")) closeWishModal();
});
// ================= BỔ SUNG: LOGIC XEM VIDEO FULL MÀN HÌNH (TRANG 4) =================
const videoModal = document.getElementById("videoModal");
const fullVideo = document.getElementById("fullVideo");
const closeVideoBtn = document.getElementById("closeVideoBtn");

document.querySelectorAll(".video-strip").forEach((strip) => {
  strip.addEventListener("click", () => {
    const videoSrc = strip.dataset.video;
    const title = strip.dataset.title || "";

    fullVideo.src = videoSrc;
    videoModal.classList.add("open");
    fullVideo.play().catch(() => {});
  });
});

function closeFullVideo() {
  fullVideo.pause();
  fullVideo.removeAttribute("src"); // Dừng hẳn âm thanh và giải phóng video
  fullVideo.load();
  videoModal.classList.remove("open");
}

closeVideoBtn.addEventListener("click", closeFullVideo);

// Bấm ra vùng đen bên ngoài video cũng tự đóng
videoModal.addEventListener("click", (e) => {
  if (e.target === videoModal) {
    closeFullVideo();
  }
});

