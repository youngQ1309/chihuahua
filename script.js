// Mật khẩu đúng theo yêu cầu
const CORRECT_PASSWORD = "19091610060811041309";
const magazine = document.getElementById("magazine");

// Lấy các thẻ HTML để điều khiển
const loginScreen = document.getElementById("loginScreen");
const loginBox = document.getElementById("loginBox");
const loginForm = document.getElementById("loginForm");
const passwordInput = document.getElementById("passwordInput");
const errorMsg = document.getElementById("errorMsg");
const duckIntro = document.getElementById("duckIntro");
const loginSubmitButton = loginForm.querySelector('button[type="submit"]');

// Bắt sự kiện khi bấm nút Submit hoặc nhấn phím Enter
loginForm.addEventListener("submit", function (event) {
  event.preventDefault(); // Chặn trình duyệt tải lại trang

  const userInput = passwordInput.value.trim();

  if (userInput === CORRECT_PASSWORD) {
    if (loginForm.dataset.unlocked === "true") return;
    loginForm.dataset.unlocked = "true";

    // Mở trang bìa phía sau màn chào ngắn, rồi để lộ trang 1.
    magazine.classList.add("unlocked");
    errorMsg.textContent = "";
    loginScreen.classList.add("hidden");
    passwordInput.disabled = true;
    loginSubmitButton.disabled = true;
    duckIntro.setAttribute("aria-hidden", "false");
    duckIntro.classList.remove("is-leaving");
    duckIntro.classList.add("is-visible");

    window.setTimeout(() => {
      duckIntro.classList.add("is-leaving");
    }, 3000);

    window.setTimeout(() => {
      duckIntro.classList.remove("is-visible", "is-leaving");
      duckIntro.setAttribute("aria-hidden", "true");
    }, 3340);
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
let isFadeTransitioning = false;
let fadeTransitionTimer = null;
const openedWishCards = new Set();
const fullyReadWishCards = new Set();

// Tạo chấm tiến trình tự động theo số trang
slides.forEach((_, i) => {
  const dot = document.createElement("div");
  dot.className = "progress-dot" + (i === 0 ? " active current" : "");
  progressDots.appendChild(dot);
});

function goToSlide(index, skipBoundaryFade = false, fadeIncoming = false) {
  if (index < 0 || index >= slides.length) return;
  if (isFadeTransitioning && !skipBoundaryFade) return;
  const lastSlideIndex = slides.length - 1;
  if (index === lastSlideIndex && (
    fullyReadWishCards.size < document.querySelectorAll(".wish-bubble").length ||
    !birthdayFinaleSlide?.classList.contains("is-revealed")
  )) return;
  const chapterThreeToRecap = currentSlide === slides.length - 4 && index === slides.length - 3;
  const recapToChapterThree = currentSlide === slides.length - 3 && index === slides.length - 4;
  const fadeToWishSlide = currentSlide === slides.length - 3 && index === slides.length - 2;
  const returningFromWishSlide = currentSlide === slides.length - 2 && index === slides.length - 3;
  if (!skipBoundaryFade && (chapterThreeToRecap || recapToChapterThree || fadeToWishSlide || returningFromWishSlide)) {
    isFadeTransitioning = true;
    magazine.classList.add("is-fade-transitioning");
    const outgoingSlide = slides[currentSlide];
    outgoingSlide.classList.remove("is-fading-in");
    outgoingSlide.classList.add("is-fading-out");
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    fadeTransitionTimer = window.setTimeout(() => {
      fadeTransitionTimer = null;
      goToSlide(index, true, chapterThreeToRecap || recapToChapterThree || returningFromWishSlide);
      // Bỏ lớp fade sau khi trang cũ đã inactive để không kích hoạt lại pageFlipIn.
      outgoingSlide.classList.remove("is-fading-out");
      prevBtn.disabled = true;
      nextBtn.disabled = true;
      fadeTransitionTimer = window.setTimeout(() => {
        magazine.classList.remove("is-fade-transitioning");
        isFadeTransitioning = false;
        fadeTransitionTimer = null;
        prevBtn.disabled = currentSlide === 0;
        nextBtn.disabled = currentSlide === slides.length - 1;
      }, reducedMotion ? 0 : 600);
    }, reducedMotion ? 0 : 420);
    return;
  }
  if (fadeIncoming) {
    const incomingSlide = slides[index];
    incomingSlide.classList.add("is-fading-in");
  } else slides[index].classList.remove("is-fading-in");
  const outgoingSlide = slides[currentSlide];
  const enteringWishSlide = index === slides.length - 2 && currentSlide !== index;
  if (currentSlide === slides.length - 2 && index !== currentSlide) cancelPageFiveIntro();
  currentSlide = index;
  if (enteringWishSlide) startPageFiveIntro();
  magazine.classList.toggle("finale-mode", currentSlide >= slides.length - 2);

  slides.forEach((s, i) => s.classList.toggle("active", i === currentSlide));
  if (outgoingSlide !== slides[currentSlide]) outgoingSlide.classList.remove("is-fading-in");
  document.querySelectorAll(".progress-dot").forEach((d, i) => {
    d.classList.toggle("active", i <= currentSlide);
    d.classList.toggle("current", i === currentSlide);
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

const finaleBackBtn = document.getElementById("finaleBackBtn");
if (finaleBackBtn) {
  finaleBackBtn.addEventListener("click", () => goToSlide(currentSlide - 1));
}
const birthdayBackBtn = document.getElementById("birthdayBackBtn");
if (birthdayBackBtn) {
  birthdayBackBtn.addEventListener("click", () => goToSlide(currentSlide - 1));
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
// ================= BẢNG LỜI CHÚC VÀ ẢNH (TRANG 6) =================
const wishModal = document.getElementById("wishModal");
const wishModalPanel = wishModal.querySelector(".wish-modal-panel");
const wishModalTitle = document.getElementById("wishModalTitle");
const wishModalMessage = document.getElementById("wishModalMessage");
const wishGallery = document.getElementById("wishGallery");
const wishModalHint = document.querySelector(".wish-modal-hint");
const closeWishModalBtn = document.getElementById("closeWishModal");
let activeWishCard = null;
let wishModalCloseTimer = null;
const openedWishCount = document.getElementById("openedWishCount");
const finaleWishTracker = document.getElementById("finaleWishTracker");
const namedBubblesStage = document.getElementById("namedBubblesStage");
const bubbleParticleField = document.getElementById("bubbleParticleField");
const birthdayFinaleSlide = document.querySelector(".birthday-finale-slide");
let wishTypingTimer = null;
let wishTypingStartTimer = null;
let wishMessageTypingComplete = false;
let activeWishMessageRead = false;
let birthdayRevealTimer = null;
let birthdayBurstStarted = false;
let pageFiveIntroTimers = [];

function createBubbleParticle(className, index, duration, delay) {
  const bubble = document.createElement("span");
  bubble.className = `bubble-particle ${className}`;
  bubble.setAttribute("aria-hidden", "true");
  bubble.style.setProperty("--bubble-left", `${3 + ((index * 37) % 94)}%`);
  bubble.style.setProperty("--bubble-size", `${10 + ((index * 11) % 18)}px`);
  bubble.style.setProperty("--bubble-duration", `${duration}s`);
  bubble.style.setProperty("--bubble-delay", delay);
  bubble.style.setProperty("--bubble-drift", `${((index * 19) % 51) - 25}px`);
  return bubble;
}

function seedBubbleParticles() {
  const particles = document.createDocumentFragment();

  for (let index = 0; index < 22; index += 1) {
    particles.appendChild(
      createBubbleParticle(
        "intro-bubble",
        index,
        1.85 + (index % 5) * 0.08,
        `${index * 24}ms`
      )
    );
  }

  for (let index = 0; index < 14; index += 1) {
    particles.appendChild(
      createBubbleParticle(
        "ambient-bubble",
        index + 22,
        5.8 + (index % 5) * 0.6,
        `${index * 0.25}s`
      )
    );
  }

  bubbleParticleField.replaceChildren(particles);
}

seedBubbleParticles();

function cancelPageFiveIntro() {
  pageFiveIntroTimers.forEach((timer) => window.clearTimeout(timer));
  pageFiveIntroTimers = [];
  namedBubblesStage.classList.remove("is-entering");
  namedBubblesStage.classList.remove("is-floating");
  namedBubblesStage.querySelectorAll(".wish-bubble.is-appearing").forEach((bubble) => {
    bubble.classList.remove("is-appearing");
  });
}

function startPageFiveIntro() {
  cancelPageFiveIntro();
  resetBubbleBurst();
  if (wishModal.classList.contains("open")) closeWishModal(false, false);

  openedWishCards.clear();
  fullyReadWishCards.clear();
  openedWishCount.textContent = "0";
  finaleWishTracker.classList.remove("complete");
  wishModal.classList.remove("wishes-complete");
  updateWishModalHint();
  birthdayBurstStarted = false;
  birthdayFinaleSlide.classList.remove("is-revealed");

  const bubbles = [...document.querySelectorAll(".wish-bubble")];
  bubbles.forEach((bubble) => {
    bubble.classList.remove("is-read", "is-fully-read", "is-popping", "is-appearing");
    bubble.setAttribute("aria-expanded", "false");
    bubble.style.removeProperty("--pop-delay");
  });
  namedBubblesStage.classList.add("is-entering");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const waitForRise = reduceMotion ? 40 : 1050;
  const stagger = reduceMotion ? 45 : 420;
  const firstPairGap = reduceMotion ? 45 : 520;
  const appearDuration = reduceMotion ? 50 : 900;
  const revealDelay = (index) => index === 0 ? 0 : firstPairGap + (index - 1) * stagger;
  const riseTimer = window.setTimeout(() => {
    namedBubblesStage.classList.add("is-floating");
    bubbles.forEach((bubble, index) => {
      bubble.style.setProperty("--wish-appear-duration", index < 2 && !reduceMotion ? "1s" : `${appearDuration}ms`);
      const revealTimer = window.setTimeout(() => {
        if (currentSlide === slides.length - 2) bubble.classList.add("is-appearing");
      }, revealDelay(index));
      pageFiveIntroTimers.push(revealTimer);
    });

    const finishTimer = window.setTimeout(() => {
      if (currentSlide !== slides.length - 2) {
        cancelPageFiveIntro();
        return;
      }
      namedBubblesStage.classList.remove("is-entering");
      bubbles.forEach((bubble) => bubble.classList.remove("is-appearing"));
      pageFiveIntroTimers = [];
    }, revealDelay(bubbles.length - 1) + appearDuration);
    pageFiveIntroTimers.push(finishTimer);
  }, waitForRise);
  pageFiveIntroTimers.push(riseTimer);
}

function updateWishModalHint() {
  const totalWishBubbles = document.querySelectorAll(".wish-bubble").length;

  if (wishMessageTypingComplete && !activeWishMessageRead) {
    wishModalHint.textContent = "Cuộn hết lời nhắn để đọc trọn lá thư 💌";
  } else if (openedWishCards.size < totalWishBubbles) {
    wishModalHint.textContent = "Đọc xong rồi đóng thiệp để mở lời chúc khác";
  } else if (fullyReadWishCards.size < totalWishBubbles) {
    wishModalHint.textContent = "Đọc hết 5 lá thư rồi đóng thiệp để xem bất ngờ ✨";
  } else {
    wishModalHint.textContent = "Đã đọc hết thư — đóng thiệp để xem bất ngờ ✨";
  }
}

function markActiveWishReadIfComplete() {
  if (!activeWishCard || !wishMessageTypingComplete || activeWishMessageRead) return;

  const reachedEnd = wishModalMessage.scrollHeight <= wishModalMessage.clientHeight + 2 ||
    wishModalMessage.scrollTop + wishModalMessage.clientHeight >= wishModalMessage.scrollHeight - 4;
  if (!reachedEnd) {
    updateWishModalHint();
    return;
  }

  activeWishMessageRead = true;
  fullyReadWishCards.add(activeWishCard);
  activeWishCard.classList.add("is-read");
  activeWishCard.classList.add("is-fully-read");
  const totalWishBubbles = document.querySelectorAll(".wish-bubble").length;
  if (fullyReadWishCards.size === totalWishBubbles) finaleWishTracker.classList.add("complete");
  updateWishModalHint();
}

function typeWishMessage(message) {
  window.clearInterval(wishTypingTimer);
  wishTypingTimer = null;
  wishMessageTypingComplete = false;
  wishModalMessage.classList.remove("typing");
  wishModalMessage.scrollTop = 0;

  const finishTyping = () => {
    wishTypingTimer = null;
    wishMessageTypingComplete = true;
    wishModalMessage.classList.remove("typing");
    markActiveWishReadIfComplete();
    updateWishModalHint();
  };

  const characters = Array.from(message);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    wishModalMessage.textContent = message;
    finishTyping();
    return;
  }

  wishModalMessage.textContent = "";
  wishModalMessage.classList.add("typing");
  let characterIndex = 0;
  wishTypingTimer = window.setInterval(() => {
    characterIndex += 1;
    wishModalMessage.textContent = characters.slice(0, characterIndex).join("");
    if (characterIndex >= characters.length) {
      window.clearInterval(wishTypingTimer);
      finishTyping();
    }
  }, 27);
}

wishModalMessage.addEventListener("scroll", markActiveWishReadIfComplete, { passive: true });

function addBubblePopEffect(bubble) {
  const bubbleRect = bubble.getBoundingClientRect();
  const stageRect = namedBubblesStage.getBoundingClientRect();
  const burst = document.createElement("span");
  burst.className = "bubble-pop-burst";
  burst.setAttribute("aria-hidden", "true");
  burst.style.left = `${bubbleRect.left + bubbleRect.width / 2 - stageRect.left}px`;
  burst.style.top = `${bubbleRect.top + bubbleRect.height / 2 - stageRect.top}px`;

  for (let index = 0; index < 12; index += 1) {
    const particle = document.createElement("i");
    particle.style.setProperty("--burst-angle", `${index * 30}deg`);
    burst.appendChild(particle);
  }

  namedBubblesStage.appendChild(burst);
  window.setTimeout(() => burst.remove(), 1100);
}

function addWishOpenFirework(bubble) {
  const bubbleRect = bubble.getBoundingClientRect();
  const firework = document.createElement("span");
  firework.className = "wish-open-firework";
  firework.setAttribute("aria-hidden", "true");
  firework.style.left = `${bubbleRect.left + bubbleRect.width / 2}px`;
  firework.style.top = `${bubbleRect.top + bubbleRect.height / 2}px`;

  for (let index = 0; index < 16; index += 1) {
    const spark = document.createElement("i");
    spark.style.setProperty("--spark-angle", `${index * 22.5}deg`);
    spark.style.setProperty("--spark-delay", `${(index % 4) * 18}ms`);
    firework.appendChild(spark);
  }

  wishModal.appendChild(firework);
  window.setTimeout(() => firework.remove(), 1150);
}

function resetBubbleBurst() {
  window.clearTimeout(birthdayRevealTimer);
  birthdayRevealTimer = null;
  namedBubblesStage.classList.remove("is-bursting");
  namedBubblesStage.querySelectorAll(".wish-bubble.is-popping").forEach((bubble) => {
    bubble.classList.remove("is-popping");
    bubble.style.removeProperty("--pop-delay");
  });
  namedBubblesStage.querySelectorAll(".bubble-pop-burst").forEach((burst) => burst.remove());
}

function startBirthdayBurst() {
  if (birthdayBurstStarted) return;
  birthdayBurstStarted = true;
  if (wishModal.classList.contains("open")) closeWishModal(false, false);
  namedBubblesStage.classList.add("is-bursting");

  const bubbles = [...document.querySelectorAll(".wish-bubble")];
  bubbles.forEach((bubble, index) => {
    const popDelay = index * 100;
    bubble.style.setProperty("--pop-delay", `${popDelay}ms`);
    bubble.classList.add("is-popping");
    window.setTimeout(() => addBubblePopEffect(bubble), popDelay);
  });

  birthdayRevealTimer = window.setTimeout(() => {
    if (currentSlide !== slides.length - 2) {
      resetBubbleBurst();
      birthdayBurstStarted = false;
      return;
    }
    resetBubbleBurst();
    birthdayFinaleSlide.classList.add("is-revealed");
    goToSlide(slides.length - 1);
  }, 1450);
}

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
  window.clearTimeout(wishModalCloseTimer);
  wishModalCloseTimer = null;
  wishModal.classList.remove("closing");
  activeWishCard = card;
  activeWishMessageRead = false;
  wishModalTitle.textContent = card.querySelector(".message-title").textContent;
  const message = card.querySelector(".message-copy").textContent.trim();
  const totalWishBubbles = document.querySelectorAll(".wish-bubble").length;
  if (!openedWishCards.has(card)) {
    openedWishCards.add(card);
    openedWishCount.textContent = String(openedWishCards.size);
    if (openedWishCards.size === totalWishBubbles) {
      wishModal.classList.add("wishes-complete");
    }
  }
  card.setAttribute("aria-expanded", "true");
  card.setAttribute("aria-haspopup", "dialog");
  card.setAttribute("aria-controls", "wishModal");
  wishModal.classList.add("open");
  wishModal.setAttribute("aria-hidden", "false");
  const bubbleRect = card.getBoundingClientRect();
  const panelLeft = (window.innerWidth - wishModalPanel.offsetWidth) / 2;
  const panelTop = (window.innerHeight - wishModalPanel.offsetHeight) / 2;
  wishModalPanel.style.transformOrigin = `${bubbleRect.left + bubbleRect.width / 2 - panelLeft}px ${bubbleRect.top + bubbleRect.height / 2 - panelTop}px`;
  addWishOpenFirework(card);
  renderWishPhotos();
  window.clearTimeout(wishTypingStartTimer);
  wishModalMessage.textContent = "";
  wishModalMessage.classList.remove("typing");
  wishModalMessage.scrollTop = 0;
  updateWishModalHint();
  closeWishModalBtn.focus();
  const openDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 680;
  wishTypingStartTimer = window.setTimeout(() => {
    wishTypingStartTimer = null;
    if (activeWishCard === card && wishModal.classList.contains("open")) typeWishMessage(message);
  }, openDelay);
}

function closeWishModal(restoreFocus = true, triggerBurst = true) {
  const isCurrentLetterRead = activeWishMessageRead;
  window.clearTimeout(wishTypingStartTimer);
  wishTypingStartTimer = null;
  window.clearInterval(wishTypingTimer);
  wishTypingTimer = null;
  wishMessageTypingComplete = false;
  activeWishMessageRead = false;
  wishModalMessage.classList.remove("typing");
  wishModal.classList.remove("open");
  wishModal.classList.add("closing");
  wishModal.setAttribute("aria-hidden", "true");
  window.clearTimeout(wishModalCloseTimer);
  wishModalCloseTimer = window.setTimeout(() => {
    wishModal.classList.remove("closing");
    wishModalCloseTimer = null;
  }, 360);
  if (activeWishCard && restoreFocus) {
    activeWishCard.setAttribute("aria-expanded", "false");
    activeWishCard.focus();
  } else if (activeWishCard) {
    activeWishCard.setAttribute("aria-expanded", "false");
  }
  activeWishCard = null;
  updateWishModalHint();
  if (
    triggerBurst &&
    currentSlide === slides.length - 2 &&
    fullyReadWishCards.size === document.querySelectorAll(".wish-bubble").length &&
    isCurrentLetterRead &&
    !birthdayBurstStarted
  ) startBirthdayBurst();
}

document.querySelectorAll(".wish-bubble").forEach((card) => {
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
    fullVideo.play().catch(() => { });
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

