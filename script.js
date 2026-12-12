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
const wishProgressDots = Array.from(document.querySelectorAll("#trackerDots .tracker-dot"));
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
let activeChibiRunner = null;
let activeChibiRunnerAnimation = null;
let activeChibiRunnerTimers = [];
let activeChibiRunnerSource = null;

function cancelChibiRun() {
  if (activeChibiRunnerAnimation) {
    activeChibiRunnerAnimation.onfinish = null;
    activeChibiRunnerAnimation.cancel();
    activeChibiRunnerAnimation = null;
  }
  activeChibiRunnerTimers.forEach((timer) => window.clearTimeout(timer));
  activeChibiRunnerTimers = [];
  if (activeChibiRunnerSource) activeChibiRunnerSource.classList.remove("is-running-source");
  activeChibiRunner?.remove();
  activeChibiRunner = null;
  activeChibiRunnerSource = null;
}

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
  cancelChibiRun();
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
  updateWishProgress();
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

function updateWishProgress() {
  const total = document.querySelectorAll(".wish-bubble").length;
  const count = fullyReadWishCards.size;
  openedWishCount.textContent = String(count);
  wishProgressDots.forEach((dot, index) => dot.classList.toggle("done", index < count));
  finaleWishTracker.classList.toggle("complete", total > 0 && count === total);
}

function updateWishModalHint() {
  const totalWishBubbles = document.querySelectorAll(".wish-bubble").length;
  const messageNeedsScroll = wishModalMessage.scrollHeight > wishModalMessage.clientHeight + 2;
  const isTouchDevice = window.matchMedia("(hover: none) and (pointer: coarse)").matches;

  if (wishMessageTypingComplete && !activeWishMessageRead) {
    wishModalHint.textContent = messageNeedsScroll && isTouchDevice
      ? "Vuốt lên xuống trong khung lời nhắn để đọc hết 💌"
      : "Cuộn hết lời nhắn để đọc trọn lá thư 💌";
  } else if (openedWishCards.size < totalWishBubbles) {
    wishModalHint.textContent = "Đọc xong rồi đóng thư để mở lời chúc tiếp theo";
  } else if (fullyReadWishCards.size < totalWishBubbles) {
    wishModalHint.textContent = "Đọc hết 5 lá thư rồi đóng thư để xem bất ngờ ✨";
  } else {
    wishModalHint.textContent = "Đã đọc hết thư — đóng thư để xem bất ngờ ✨";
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
  updateWishProgress();
  if (fullyReadWishCards.size === totalWishBubbles) wishModal.classList.add("wishes-complete");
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
["touchstart", "touchmove", "touchend"].forEach((eventName) => {
  wishModalMessage.addEventListener(eventName, (event) => event.stopPropagation(), { passive: true });
});

function addBubblePopEffect(bubble, variant = "") {
  const bubbleRect = bubble.getBoundingClientRect();
  const stageRect = namedBubblesStage.getBoundingClientRect();
  const burst = document.createElement("span");
  burst.className = `bubble-pop-burst${variant ? ` ${variant}` : ""}`;
  burst.setAttribute("aria-hidden", "true");
  burst.style.left = `${bubbleRect.left + bubbleRect.width / 2 - stageRect.left}px`;
  burst.style.top = `${bubbleRect.top + bubbleRect.height / 2 - stageRect.top}px`;

  const particleCount = variant === "head-open-burst" ? 20 : 12;
  for (let index = 0; index < particleCount; index += 1) {
    const particle = document.createElement("i");
    particle.style.setProperty("--burst-angle", `${index * (360 / particleCount)}deg`);
    burst.appendChild(particle);
  }

  namedBubblesStage.appendChild(burst);
  window.setTimeout(() => burst.remove(), variant === "head-open-burst" ? 800 : 1100);
}

function addWishOpenFirework(bubble, openingRect = null) {
  const bubbleRect = openingRect || bubble.getBoundingClientRect();
  const firework = document.createElement("span");
  firework.className = "wish-open-firework";
  firework.setAttribute("aria-hidden", "true");
  firework.style.left = `${bubbleRect.left + bubbleRect.width / 2}px`;
  firework.style.top = `${bubbleRect.top + bubbleRect.height / 2}px`;

  for (let index = 0; index < 20; index += 1) {
    const spark = document.createElement("i");
    spark.style.setProperty("--spark-angle", `${index * 18}deg`);
    spark.style.setProperty("--spark-delay", `${(index % 5) * 14}ms`);
    firework.appendChild(spark);
  }

  wishModal.appendChild(firework);
  window.setTimeout(() => firework.remove(), 900);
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

function openWishModal(card, openingRect = null, showOpenFireworks = true) {
  window.clearTimeout(wishModalCloseTimer);
  wishModalCloseTimer = null;
  wishModal.classList.remove("closing");
  activeWishCard = card;
  activeWishMessageRead = false;
  wishModalTitle.textContent = card.querySelector(".message-title").textContent;
  const message = card.querySelector(".message-copy").textContent.trim();
  if (!openedWishCards.has(card)) openedWishCards.add(card);
  card.setAttribute("aria-expanded", "true");
  card.setAttribute("aria-haspopup", "dialog");
  card.setAttribute("aria-controls", "wishModal");
  card.classList.add("is-opening");
  window.setTimeout(() => card.classList.remove("is-opening"), 520);
  wishModal.classList.add("open");
  wishModal.setAttribute("aria-hidden", "false");
  const bubbleRect = openingRect || card.getBoundingClientRect();
  const panelLeft = (window.innerWidth - wishModalPanel.offsetWidth) / 2;
  const panelTop = (window.innerHeight - wishModalPanel.offsetHeight) / 2;
  wishModalPanel.style.transformOrigin = `${bubbleRect.left + bubbleRect.width / 2 - panelLeft}px ${bubbleRect.top + bubbleRect.height / 2 - panelTop}px`;
  if (showOpenFireworks) addWishOpenFirework(card, bubbleRect);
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

function spawnChibiRunSparkle(stage, x, y) {
  const sparkle = document.createElement("span");
  sparkle.className = "chibi-run-sparkle";
  sparkle.setAttribute("aria-hidden", "true");
  sparkle.textContent = ["✦", "✿", "♡", "✨"][Math.floor(Math.random() * 4)];
  sparkle.style.left = `${x}px`;
  sparkle.style.top = `${y}px`;
  stage.appendChild(sparkle);
  window.setTimeout(() => sparkle.remove(), 700);
}

function startChibiRun(card) {
  if (activeChibiRunner || wishModal.classList.contains("open")) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stageRect = namedBubblesStage.getBoundingClientRect();
  const cardRect = card.getBoundingClientRect();
  const runner = document.createElement("div");
  runner.className = "chibi-runner";
  const sourceColors = window.getComputedStyle(card);
  ["--chibi-color", "--chibi-ear"].forEach((token) => {
    const value = sourceColors.getPropertyValue(token).trim();
    if (value) runner.style.setProperty(token, value);
  });
  runner.setAttribute("aria-hidden", "true");
  const runnerFigure = card.querySelector(".wish-figure").cloneNode(true);
  runnerFigure.classList.add("runner-figure");
  runnerFigure.querySelectorAll(".chibi-head img").forEach((image) => {
    image.addEventListener("error", () => {
      image.hidden = true;
      if (image.nextElementSibling) image.nextElementSibling.hidden = false;
    });
    if (image.complete && image.naturalWidth === 0) {
      image.hidden = true;
      if (image.nextElementSibling) image.nextElementSibling.hidden = false;
    }
  });
  const runnerName = document.createElement("span");
  runnerName.className = "chibi-runner-name";
  runnerName.textContent = card.querySelector(".message-title").textContent;
  runner.append(runnerFigure, runnerName);
  namedBubblesStage.appendChild(runner);

  const runnerRect = runner.getBoundingClientRect();
  const runnerWidth = runnerRect.width || 108;
  const runnerHeight = runnerRect.height || 112;
  const maxX = Math.max(0, stageRect.width - runnerWidth);
  const maxY = Math.max(0, stageRect.height - runnerHeight);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const start = {
    x: clamp(cardRect.left + cardRect.width / 2 - stageRect.left - runnerWidth / 2, 0, maxX),
    y: clamp(cardRect.top + cardRect.height / 2 - stageRect.top - runnerHeight / 2, 0, maxY)
  };
  runner.style.left = `${start.x}px`;
  runner.style.top = `${start.y}px`;
  const points = [start];
  for (let index = 0; index < 3; index += 1) {
    points.push({ x: Math.random() * maxX, y: Math.random() * maxY });
  }
  points.push({ x: maxX / 2 + (Math.random() - .5) * Math.min(34, maxX * .08), y: maxY / 2 - 12 });
  points.push({ x: maxX / 2, y: maxY / 2 });

  activeChibiRunner = runner;
  activeChibiRunnerSource = card;
  card.classList.add("is-running-source");
  const duration = reduceMotion ? 0 : 1420;
  let runAnimation = null;

  function clearRunnerSparkles() {
    activeChibiRunnerTimers.forEach((timer) => window.clearTimeout(timer));
    activeChibiRunnerTimers = [];
  }

  function finishRun() {
    if (activeChibiRunner !== runner) return;
    clearRunnerSparkles();
    if (activeChibiRunnerAnimation === runAnimation) activeChibiRunnerAnimation = null;
    if (runAnimation) runAnimation.onfinish = null;
    if (!reduceMotion) {
      const destination = points[points.length - 1];
      runner.style.transition = "none";
      runner.style.left = `${destination.x}px`;
      runner.style.top = `${destination.y}px`;
      if (runAnimation) runAnimation.cancel();
      runner.style.transform = "none";
    }
    runner.classList.add("is-arriving");

    const openFromHead = () => {
      if (activeChibiRunner !== runner) return;
      const head = runner.querySelector(".face-sticker") || runner.querySelector(".chibi-head") || runner;
      const letterOrigin = head.getBoundingClientRect();
      runner.classList.remove("is-arriving");
      runner.classList.add("is-head-bursting");
      if (!reduceMotion) addBubblePopEffect(head, "head-open-burst");

      const showLetter = () => {
        if (activeChibiRunner !== runner) return;
        openWishModal(card, letterOrigin, false);

        const returnToOriginalPlace = () => {
          if (activeChibiRunner !== runner) return;
          activeChibiRunnerSource = null;
          runner.remove();
          card.classList.remove("is-running-source");
          card.classList.add("is-opening");
          window.setTimeout(() => card.classList.remove("is-opening"), 520);
          activeChibiRunner = null;
        };

        activeChibiRunnerTimers.push(window.setTimeout(returnToOriginalPlace, reduceMotion ? 0 : 880));
      };

      if (reduceMotion) {
        showLetter();
        return;
      }

      activeChibiRunnerTimers.push(window.setTimeout(showLetter, 780));
    };

    if (reduceMotion) {
      openFromHead();
    } else {
      activeChibiRunnerTimers.push(window.setTimeout(openFromHead, 420));
    }
  }

  if (duration === 0) {
    finishRun();
    return;
  }

  // Lấy mẫu đường cong Catmull–Rom để trình duyệt nội suy transform trên compositor.
  const samplesPerSegment = 12;
  const segmentCount = points.length - 1;
  const totalSamples = segmentCount * samplesPerSegment;
  const keyframes = [{ offset: 0, transform: "translate3d(0,0,0) rotate(0deg) scale(.62,.78)" }];
  let previousX = start.x;
  const catmull = (p0, p1, p2, p3, t, axis) => {
    const t2 = t * t, t3 = t2 * t;
    return .5 * (
      2 * p1[axis] +
      (-p0[axis] + p2[axis]) * t +
      (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * t2 +
      (-p0[axis] + 3 * p1[axis] - 3 * p2[axis] + p3[axis]) * t3
    );
  };

  for (let segment = 0; segment < segmentCount; segment += 1) {
    const p0 = points[Math.max(0, segment - 1)];
    const p1 = points[segment];
    const p2 = points[segment + 1];
    const p3 = points[Math.min(points.length - 1, segment + 2)];
    for (let sample = 1; sample <= samplesPerSegment; sample += 1) {
      const local = sample / samplesPerSegment;
      const progress = (segment * samplesPerSegment + sample) / totalSamples;
      const x = clamp(catmull(p0, p1, p2, p3, local, "x"), 0, maxX);
      const arc = Math.sin(progress * Math.PI) * Math.min(24, stageRect.height * .045);
      const y = clamp(catmull(p0, p1, p2, p3, local, "y") - arc, 0, maxY);
      const runLean = clamp((x - previousX) * .12, -10, 10);
      const wobble = Math.sin(progress * Math.PI * 8) * 6;
      const tilt = progress >= .99 ? 0 : clamp(runLean + wobble, -16, 16);
      const pop = progress < .14 ? .62 + .38 * (progress / .14) : 1;
      const squash = 1 + Math.sin(progress * Math.PI * 10) * .035;
      keyframes.push({
        offset: progress,
        transform: `translate3d(${x - start.x}px,${y - start.y}px,0) rotate(${tilt}deg) scale(${pop * squash},${pop / squash})`
      });
      previousX = x;
    }
  }

  if (typeof runner.animate === "function") {
    runAnimation = runner.animate(keyframes, { duration, easing: "linear", fill: "forwards" });
    activeChibiRunnerAnimation = runAnimation;
    runAnimation.onfinish = finishRun;
  } else {
    runner.style.transition = `transform ${duration}ms cubic-bezier(.22,.72,.22,1)`;
    window.requestAnimationFrame(() => {
      runner.style.transform = keyframes[keyframes.length - 1].transform;
    });
    window.setTimeout(finishRun, duration);
  }

  [280, 590, 900, 1210].forEach((delay) => {
    activeChibiRunnerTimers.push(window.setTimeout(() => {
      if (activeChibiRunner !== runner) return;
      const rect = runner.getBoundingClientRect();
      spawnChibiRunSparkle(
        namedBubblesStage,
        rect.left + rect.width / 2 - stageRect.left,
        rect.bottom - stageRect.top - 14
      );
    }, delay));
  });
}

document.querySelectorAll(".chibi-head img").forEach((image) => {
  const placeholder = image.nextElementSibling;
  image.addEventListener("load", () => { if (placeholder) placeholder.hidden = true; });
  image.addEventListener("error", () => { image.hidden = true; if (placeholder) placeholder.hidden = false; });
  if (image.complete && image.naturalWidth === 0) { image.hidden = true; if (placeholder) placeholder.hidden = false; }
});

document.querySelectorAll(".wish-bubble").forEach((card) => {
  card.setAttribute("aria-haspopup", "dialog");
  card.setAttribute("aria-controls", "wishModal");
  card.addEventListener("click", () => startChibiRun(card));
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



// ================= ALBUM TRANG 2: 10 ẢNH VUỐT NGANG =================
const friendsViewport = document.getElementById("friendsViewport");
const friendsTrack = document.getElementById("friendsTrack");
const friendsSubLabel = document.getElementById("friendsSubLabel");
const friendsPrevPart = document.getElementById("friendsPrevPart");
const friendsNextPart = document.getElementById("friendsNextPart");
const friendsDots = document.querySelectorAll("#friendsSubBar .f-dot");
let friendsPartIndex = 0;
let friendsTouchStartX = 0;
let isFriendsSwiping = false;
let friendsMouseStartX = null;

function setFriendsPart(partIndex) {
  friendsPartIndex = Math.max(0, Math.min(1, partIndex));
  friendsTrack.style.transform = `translateX(-${friendsPartIndex * 100}%)`;
  friendsDots.forEach((dot, index) => {
    const active = index === friendsPartIndex;
    dot.classList.toggle("active", active);
    dot.setAttribute("aria-current", String(active));
  });
  friendsSubLabel.textContent = friendsPartIndex === 0 ? "Phần 1 / 2 · Ảnh 1–5" : "Phần 2 / 2 · Ảnh 6–10";
  friendsPrevPart.disabled = friendsPartIndex === 0;
  friendsNextPart.disabled = friendsPartIndex === 1;
}

if (friendsViewport && friendsTrack && friendsSubLabel) {
  setFriendsPart(0);
  friendsPrevPart.addEventListener("click", () => setFriendsPart(friendsPartIndex - 1));
  friendsNextPart.addEventListener("click", () => setFriendsPart(friendsPartIndex + 1));
  friendsDots.forEach((dot) => dot.addEventListener("click", () => setFriendsPart(Number(dot.dataset.part))));

  friendsViewport.addEventListener("touchstart", (event) => {
    event.stopPropagation();
    isFriendsSwiping = false;
    friendsTouchStartX = event.changedTouches[0].screenX;
  }, { passive: true });
  friendsViewport.addEventListener("touchmove", (event) => {
    event.stopPropagation();
    if (Math.abs(event.changedTouches[0].screenX - friendsTouchStartX) > 12) isFriendsSwiping = true;
  }, { passive: true });
  friendsViewport.addEventListener("touchend", (event) => {
    event.stopPropagation();
    const distance = event.changedTouches[0].screenX - friendsTouchStartX;
    if (Math.abs(distance) > 35) setFriendsPart(friendsPartIndex + (distance < 0 ? 1 : -1));
  }, { passive: true });

  friendsViewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    friendsMouseStartX = event.clientX;
    isFriendsSwiping = false;
    friendsViewport.setPointerCapture(event.pointerId);
  });
  friendsViewport.addEventListener("pointermove", (event) => {
    if (friendsMouseStartX === null || event.pointerType !== "mouse") return;
    if (Math.abs(event.clientX - friendsMouseStartX) > 12) isFriendsSwiping = true;
  });
  const finishFriendsMouseSwipe = (event) => {
    if (friendsMouseStartX === null || event.pointerType !== "mouse") return;
    const distance = event.clientX - friendsMouseStartX;
    friendsMouseStartX = null;
    if (Math.abs(distance) > 35) {
      isFriendsSwiping = true;
      setFriendsPart(friendsPartIndex + (distance < 0 ? 1 : -1));
    }
  };
  friendsViewport.addEventListener("pointerup", finishFriendsMouseSwipe);
  friendsViewport.addEventListener("pointercancel", finishFriendsMouseSwipe);
  friendsViewport.addEventListener("click", (event) => {
    if (!isFriendsSwiping) return;
    event.preventDefault();
    event.stopPropagation();
    isFriendsSwiping = false;
  }, true);
}

// ================= CHAPTER 04: MÀN SƯƠNG TAM ĐẢO MỜ VÀ TAN DẦN =================
const tamdaoSlide = document.querySelector(".tamdao-slide");
const tamdaoStage = document.getElementById("tamdaoStage");
const tamdaoCanvas = document.getElementById("tamdaoCloudCanvas");
const tamdaoMistSheets = tamdaoCanvas ? Array.from(tamdaoCanvas.querySelectorAll(".tamdao-mist-sheet")) : [];
const tamdaoVideoWrap = document.getElementById("tamdaoVideoWrap");
const tamdaoVideo = document.getElementById("tamdaoVideo");
const tamdaoFsBtn = document.getElementById("tamdaoFsBtn");
const tamdaoResetBtn = document.getElementById("tamdaoResetBtn");

if (tamdaoSlide && tamdaoStage && tamdaoCanvas && tamdaoMistSheets.length === 3 && tamdaoVideoWrap && tamdaoVideo) {
  const textureWidth = 160;
  const textureHeight = 210;
  const fogLayers = [];
  let fogWidth = 0;
  let fogHeight = 0;
  let fogDpr = 1;
  let tamdaoWasActive = tamdaoSlide.classList.contains("active");

  function createSeamlessNoise2D(gridX, gridY, seed) {
    let value = seed >>> 0;
    const randomValues = new Float32Array(gridX * gridY);
    for (let index = 0; index < randomValues.length; index += 1) {
      value = (value * 1664525 + 1013904223) >>> 0;
      randomValues[index] = value / 4294967296;
    }

    return (x, y) => {
      const gx = ((x % gridX) + gridX) % gridX;
      const gy = ((y % gridY) + gridY) % gridY;
      const x0 = Math.floor(gx), y0 = Math.floor(gy);
      const x1 = (x0 + 1) % gridX, y1 = (y0 + 1) % gridY;
      const sx = gx - x0, sy = gy - y0;
      const u = sx * sx * (3 - 2 * sx), v = sy * sy * (3 - 2 * sy);
      const n00 = randomValues[y0 * gridX + x0], n10 = randomValues[y0 * gridX + x1];
      const n01 = randomValues[y1 * gridX + x0], n11 = randomValues[y1 * gridX + x1];
      return (n00 + (n10 - n00) * u) * (1 - v) + (n01 + (n11 - n01) * u) * v;
    };
  }

  function fbmSeamless(noiseFn, u, v, octaves = 5, freqX = 3, freqY = 4) {
    let sum = 0;
    let amplitude = .52;
    let fx = freqX, fy = freqY;
    for (let octave = 0; octave < octaves; octave += 1) {
      sum += noiseFn(u * fx, v * fy) * amplitude;
      fx *= 2;
      fy *= 2;
      amplitude *= .48;
    }
    return sum;
  }

  // Dùng lại kiểu nhiễu nhiều lớp và méo đường viền của màn sương trong bản tham khảo.
  function buildFogTextures() {
    const seeds = [14, 43, 79];
    for (let layerIndex = 0; layerIndex < 3; layerIndex += 1) {
      const texture = document.createElement("canvas");
      texture.width = textureWidth;
      texture.height = textureHeight;
      const textureContext = texture.getContext("2d", { alpha: true });
      const image = textureContext.createImageData(textureWidth, textureHeight);
      const pixels = image.data;
      const baseNoise = createSeamlessNoise2D(12, 16, seeds[layerIndex]);
      const warpNoiseX = createSeamlessNoise2D(8, 12, seeds[layerIndex] + 31);
      const warpNoiseY = createSeamlessNoise2D(10, 14, seeds[layerIndex] + 67);

      for (let y = 0; y < textureHeight; y += 1) {
        const ny = y / textureHeight;
        for (let x = 0; x < textureWidth; x += 1) {
          const nx = x / textureWidth;
          const offset = (y * textureWidth + x) * 4;
          const qx = fbmSeamless(warpNoiseX, nx, ny, 3, 2, 3) - .5;
          const qy = fbmSeamless(warpNoiseY, nx + .37, ny + .19, 3, 2, 3) - .5;
          const mistValue = fbmSeamless(baseNoise, nx + qx * .42, ny + qy * .32, 5, 3, 5);
          const edgeWave = qx * .16 + (mistValue - .5) * .18;
          const topFade = Math.max(0, Math.min(1, (ny - (.04 + edgeWave)) / .16));
          const bottomFade = Math.max(0, Math.min(1, (.96 + edgeWave - ny) / .16));
          const verticalEnvelope =
            topFade * topFade * (3 - 2 * topFade) * bottomFade * bottomFade * (3 - 2 * bottomFade);
          const centerBoost = Math.sin(ny * Math.PI);
          const density = Math.max(0, Math.min(1, (mistValue * 1.15 + centerBoost * .42 - .18) * verticalEnvelope));
          const shade = Math.max(0, Math.min(1, mistValue * .85 + (1 - ny) * .25));
          pixels[offset] = Math.round(234 + shade * 21);
          pixels[offset + 1] = Math.round(229 + shade * 26);
          pixels[offset + 2] = Math.round(238 + shade * 17);
          pixels[offset + 3] = Math.round(Math.pow(density, .88) * 248);
        }
      }
      textureContext.putImageData(image, 0, 0);
      fogLayers.push(texture);
    }
  }

  function syncFogCanvas() {
    const rect = tamdaoStage.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    const nextDpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const resized = Math.abs(rect.width - fogWidth) > 1 || Math.abs(rect.height - fogHeight) > 1 || nextDpr !== fogDpr;
    if (!resized) return true;

    fogWidth = rect.width;
    fogHeight = rect.height;
    fogDpr = nextDpr;
    tamdaoMistSheets.forEach((sheet, index) => {
      const context = sheet.getContext("2d", { alpha: true });
      sheet.width = Math.round(fogWidth * fogDpr);
      sheet.height = Math.round(fogHeight * fogDpr);
      context.setTransform(fogDpr, 0, 0, fogDpr, 0, 0);
      context.clearRect(0, 0, fogWidth, fogHeight);
      context.drawImage(fogLayers[index], 0, 0, fogWidth, fogHeight);
    });
    return true;
  }

  function resetTamdaoReveal() {
    tamdaoSlide.classList.remove("is-revealing");
    tamdaoCanvas.classList.remove("evaporating", "evaporated");
    tamdaoVideo.pause();
    try { tamdaoVideo.currentTime = 0; } catch (_) { /* video metadata is not ready yet */ }
    tamdaoVideo.controls = false;
    tamdaoVideoWrap.classList.remove("revealed");
  }

  function revealTamdao() {
    if (tamdaoCanvas.classList.contains("evaporating") || tamdaoCanvas.classList.contains("evaporated")) return;
    tamdaoSlide.classList.add("is-revealing");
    tamdaoCanvas.classList.add("evaporating");
    tamdaoVideoWrap.classList.add("revealed");
    tamdaoVideo.controls = true;
    tamdaoVideo.muted = false;
    tamdaoVideo.play().catch(() => {});
  }

  tamdaoCanvas.addEventListener("click", revealTamdao);
  tamdaoCanvas.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      revealTamdao();
    }
  });
  tamdaoCanvas.addEventListener("animationend", (event) => {
    if (event.animationName === "fogLiftAway") tamdaoCanvas.classList.add("evaporated");
  });
  tamdaoVideoWrap.addEventListener("touchstart", (event) => event.stopPropagation(), { passive: true });
  tamdaoVideoWrap.addEventListener("touchend", (event) => event.stopPropagation(), { passive: true });
  tamdaoResetBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    resetTamdaoReveal();
  });
  tamdaoFsBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    if (tamdaoVideo.paused) tamdaoVideo.play().catch(() => {});
    if (tamdaoVideo.requestFullscreen) {
      const request = tamdaoVideo.requestFullscreen();
      request?.catch?.(() => {});
    } else if (tamdaoVideo.webkitEnterFullscreen) tamdaoVideo.webkitEnterFullscreen();
    else if (tamdaoVideo.webkitRequestFullscreen) tamdaoVideo.webkitRequestFullscreen();
  });

  buildFogTextures();
  const tamdaoSlideObserver = new MutationObserver(() => {
    const isActive = tamdaoSlide.classList.contains("active");
    if (isActive === tamdaoWasActive) return;
    tamdaoWasActive = isActive;
    resetTamdaoReveal();
    if (isActive) syncFogCanvas();
  });
  tamdaoSlideObserver.observe(tamdaoSlide, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("resize", () => {
    if (tamdaoSlide.classList.contains("active")) syncFogCanvas();
  }, { passive: true });
  if (tamdaoWasActive) syncFogCanvas();
}
