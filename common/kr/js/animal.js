/* 한국 동물보육원 연합회 메인 */
$(function () {
  const SERVICE_DELAY = 5; // 서비스 자동 넘김(초)
  const SMOOTH = 0.1; // 휠 스크롤 부드러움(0~1, 작을수록 느림)

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pcQuery = window.matchMedia("(min-width: 1025px)");
  const isPc = () => pcQuery.matches;
  const $html = $("html");
  const $body = $("body");
  const mod = (n, m) => ((n % m) + m) % m;

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ignoreMobileResize: true});

  /* [ 문장 등장 : 줄 단위로 나눠 아래에서 차례로 올라옴 ] */
  const splitLines = (el) => {
    const text = el.textContent.trim();
    el.innerHTML = text.split(/\s+/).map((w) => `<span style="display:inline-block">${w}</span>`).join(" ");
    const lines = [];
    let top = null;
    Array.from(el.children).forEach((s) => {
      if (top === null || Math.abs(s.offsetTop - top) > 4) {
        lines.push([]);
        top = s.offsetTop;
      }
      lines[lines.length - 1].push(s.textContent);
    });
    el.innerHTML = lines.map((l) => `<span class="ln" style="overflow:hidden"><span style="display:block">${l.join(" ")}</span></span>`).join("");
    return {items: el.querySelectorAll(".ln > span"), restore: () => (el.textContent = text)};
  };
  const lineIn = (el) => {
    gsap.set(el, {opacity: 1});
    const split = splitLines(el);
    gsap.from(split.items, {yPercent: 110, stagger: 0.12, duration: 0.9, ease: "power3.out", onComplete: split.restore});
  };
  const upIn = (el, delay = 0) => gsap.fromTo(el, {yPercent: 28, opacity: 0}, {yPercent: 0, opacity: 1, duration: 1.2, delay, ease: "power2.out", clearProps: "transform"});

  const initReveal = () => {
    if (reduce) return;
    document.querySelectorAll("[data-up]").forEach((el) => ScrollTrigger.create({trigger: el, start: "top bottom", once: true, onEnter: () => upIn(el)}));
    document.querySelectorAll("[data-line]").forEach((el) => ScrollTrigger.create({trigger: el, start: "top 95%", once: true, onEnter: () => lineIn(el)}));
    gsap.fromTo(".hero .ln", {y: () => window.innerHeight * -0.4, rotate: (i) => (i % 2 ? 10 : -10), opacity: 0}, {y: 0, rotate: (i) => (i === 3 ? -2 : 0), opacity: 1, duration: 1.1, stagger: 0.12, ease: "bounce.out"});
    gsap.fromTo(".sun", {scale: 0}, {scale: 1, duration: 1.1, ease: "back.out(1.5)"});
    gsap.fromTo(".orbit .ball", {scale: 0}, {scale: 1, duration: 0.6, delay: 0.8, stagger: 0.15, ease: "back.out(2)"});
    gsap.fromTo(".figure", {yPercent: 45, opacity: 0}, {yPercent: 0, opacity: 1, duration: 1.2, delay: 0.25, ease: "back.out(1.2)"});
    gsap.fromTo(".peek", {yPercent: 90}, {yPercent: 0, duration: 0.9, delay: 1.3, ease: "back.out(1.8)"});
    gsap.fromTo(".bubble", {scale: 0, rotate: -60}, {scale: 1, rotate: 0, duration: 0.9, delay: 0.9, stagger: 0.18, ease: "back.out(1.8)"});
    const box = document.querySelector(".hero").getBoundingClientRect();
    const from = {x: box.width * (isPc() ? 0.75 : 0.5), y: window.innerHeight * 0.5};
    gsap.from(".confetti > *", {x: (i, el) => from.x - el.offsetLeft, y: (i, el) => from.y - el.offsetTop, scale: 0, rotate: 360, duration: 1.3, delay: 0.7, stagger: 0.03, ease: "expo.out"});
    gsap.to(".bubble, .confetti > *", {scrollTrigger: {trigger: ".hero", start: "top top", end: "bottom top", scrub: 1}, yPercent: (i) => -40 - (i % 4) * 45, ease: "none"});
    gsap.fromTo(".hero .sub", {opacity: 0}, {opacity: 1, duration: 1, delay: 0.75});
    gsap.fromTo(".hero .sns li", {opacity: 0, yPercent: 50}, {opacity: 1, yPercent: 0, stagger: 0.2, duration: 1.4, ease: "power3.out"});
  };
  const startPage = () => {
    initReveal();
    if (reduce) gsap.set(".hero .tit b", {rotate: -9});
    else gsap.to(".hero .tit b", {keyframes: {rotate: [0, -16, 12, -14, 8, -9]}, duration: 1.4, delay: 1.3, ease: "sine.inOut"});
    ScrollTrigger.refresh();
  };

  /* [ intro ] */
  const $intro = $(".intro");
  const closeIntro = () => {
    gsap.timeline()
      .to($intro[0], {yPercent: -100, borderRadius: "0 0 50% 50% / 0 0 22% 22%", duration: 1.1, ease: "power3.inOut", onStart: () => gsap.delayedCall(0.45, startPage)})
      .add(() => {
        $html.removeClass("intro-on");
        $intro.remove();
      });
  };
  if (!$html.hasClass("intro-on")) {
    $intro.remove();
    startPage();
  } else {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    // 공이 통통 튀며 지나간 뒤 화면이 위로 걷힘
    const $ball = $(".intro-ball");
    const HOP = 0.36;
    const floor = window.innerHeight * 0.89 - $ball.outerHeight();
    let done = false;
    const enter = () => {
      if (done) return;
      done = true;
      $(window).off(".intro");
      closeIntro();
    };
    gsap.fromTo($intro.find("p"), {y: 30, opacity: 0}, {y: 0, opacity: 1, duration: 0.7, stagger: 0.15, ease: "power2.out"});
    gsap.fromTo($ball, {x: -$ball.outerWidth()}, {x: window.innerWidth, rotate: 540, duration: HOP * 6, ease: "none", delay: 0.3, onComplete: enter});
    gsap.fromTo($ball, {y: floor}, {y: floor - window.innerHeight * 0.1, duration: HOP, ease: "power2.out", yoyo: true, repeat: 5, delay: 0.3});
    $(window).on("click.intro wheel.intro touchstart.intro", enter).on("keydown.intro", (e) => {
      if (e.key !== "Tab") enter();
    });
  }

  /* [ 부드러운 휠 스크롤 : PC 마우스, 트랙패드 ] */
  const smooth = {to: window.scrollY, on: false};
  const stopSmooth = () => (smooth.on = false);
  const locked = () => $html.is(".intro-on, .menu-lock") || $("dialog[open]").length > 0;
  if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener("wheel", (e) => {
      if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !isPc() || locked()) return;
      e.preventDefault();
      if (!smooth.on) smooth.to = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      smooth.to = gsap.utils.clamp(0, max, smooth.to + e.deltaY * (e.deltaMode === 1 ? 33 : 1));
      smooth.on = true;
    }, {passive: false});
    gsap.ticker.add(() => {
      if (!smooth.on) return;
      const now = window.scrollY;
      const gap = smooth.to - now;
      if (Math.abs(gap) < 1) return stopSmooth();
      const step = gap * SMOOTH;
      window.scrollTo(0, now + (Math.abs(step) < 1 ? Math.sign(gap) : step));
    });
    $(window).on("mousedown keydown", stopSmooth);
  }

  /* [ header, 전체메뉴 ] */
  const $header = $(".header");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    $body.toggleClass("scrolled", y > 5);
    if (Math.abs(y - lastY) < 3 && y > 5) return;
    if (!$body.hasClass("menu-open")) gsap.to($header, {yPercent: y > lastY && y > 5 ? -110 : 0, duration: 0.35, overwrite: "auto"});
    lastY = y;
  };
  $(window).on("scroll", onScroll);
  $header.on("focusin", () => gsap.to($header, {yPercent: 0, duration: 0.35, overwrite: "auto"}));

  const toggleMenu = (open) => {
    if (open === $body.hasClass("menu-open")) return;
    $body.toggleClass("menu-open", open);
    $html.toggleClass("menu-lock", open);
    $(".btn-burger, .btn-menu, .nav button").attr("aria-expanded", open);
    $(".btn-burger .blind").text(open ? "전체메뉴 닫기" : "전체메뉴 열기");
    if (open) {
      stopSmooth();
      toggleQuick(false);
      if (!isPc()) $(".btn-close").trigger("focus");
    } else {
      $(".menu-list > li").removeClass("open");
    }
  };
  $(".btn-burger, .btn-menu, .nav button").on("click", () => toggleMenu(!$body.hasClass("menu-open")));
  $(".btn-close").on("click", () => {
    toggleMenu(false);
    $(".btn-menu").trigger("focus");
  });
  $(".menu-dim").on("click", () => toggleMenu(false));
  $(".dep1").on("click", function (e) {
    if (isPc()) return;
    e.preventDefault();
    $(this).parent().toggleClass("open").siblings().removeClass("open");
  });
  $(".menu").on("focusout", (e) => {
    if (isPc() && e.relatedTarget && !$(e.relatedTarget).closest(".menu, .header").length) toggleMenu(false);
  });

  /* [ 주요 서비스 ] */
  const $names = $(".names li");
  const $digits = $(".digits b");
  const $photos = $(".round img");
  const TOTAL = $names.length;
  const $tabs = $(".tabs button");
  let current = 0;

  const swap = ($list, i) => $list.removeClass("out").filter(".on").removeClass("on").addClass("out").end().eq(i).removeClass("out").addClass("on");
  const showService = (i) => {
    if (i === current) return;
    current = i;
    swap($names, current);
    swap($digits, current);
    $photos.removeClass("on").eq(current).addClass("on");
    $tabs.removeClass("on").attr("aria-pressed", false).eq(current).addClass("on").attr("aria-pressed", true);
    $(".stage .more").attr("href", $names.eq(current).data("url"));
    fill.restart(true);
    if (paused) fill.pause(0);
  };
  let paused = reduce;
  const fill = gsap.fromTo(".line em", {scaleX: 0}, {scaleX: 1, duration: SERVICE_DELAY, ease: "none", paused, onComplete: () => showService(mod(current + 1, TOTAL))});
  const $play = $(".play").on("click", () => {
    paused = !paused;
    paused ? fill.pause() : fill.play();
    setPlay();
  });
  const setPlay = () => $play.toggleClass("paused", paused).find(".blind").text(paused ? "자동 넘김 재생" : "자동 넘김 정지");
  setPlay();
  $tabs.on("click", function () {
    showService($tabs.index(this));
  });

  /* [ 폭별 스크롤 연출 ] */
  const media = gsap.matchMedia();
  // 카드 묶음이 올라온 뒤 좌우로 펼쳐짐 (dx: 가운데까지 거리 em, top: 펼친 뒤 높이 em)
  const CARDS = [
    {dx: 32.4, top: 11, tilt: -10},
    {dx: 10.8, top: 13.4, tilt: -3},
    {dx: -10.8, top: 11, tilt: 4},
    {dx: -32.4, top: 13.4, tilt: 11},
  ];
  media.add("(min-width: 1025px)", () => {
    const cards = gsap.utils.toArray(".card");
    const em = () => parseFloat(getComputedStyle(cards[0]).fontSize);
    const $marks = $(".mark");
    const tl = gsap.timeline({
      defaults: {ease: "power1.inOut"},
      scrollTrigger: {
        trigger: ".runway", start: "top 150%", end: "bottom bottom", scrub: 0.4, invalidateOnRefresh: true,
        onUpdate: (st) => $marks.each((i, el) => el.classList.toggle("on", st.progress > 0.55 + i * 0.1)),
      },
    });
    tl.fromTo(cards, {x: (i) => CARDS[i].dx * em(), y: () => window.innerHeight + em() * 4, rotate: 0}, {y: () => em() * 12, rotate: (i) => CARDS[i].tilt, duration: 1, stagger: 0.12})
      .to(cards, {x: 0, y: (i) => CARDS[i].top * em(), rotate: 0, duration: 1.2}, ">.1")
      .to({}, {duration: 0.5});
    if (reduce) return;
    gsap.from(".ad-card", {scrollTrigger: {trigger: ".ad-list", start: "top 97%", once: true}, stagger: 0.12, y: 70, rotate: (i) => [-3, 2, -2][i], opacity: 0, duration: 1, ease: "power3.out", clearProps: "all"});
  });
  media.add("(max-width: 1024px)", () => {
    gsap.set(".card", {clearProps: "all"});
    const stepSwiper = new Swiper(".step-slider", {slidesPerView: "auto", centeredSlides: true, spaceBetween: 10, speed: 800});
    if (!reduce) gsap.utils.toArray(".ad-card").forEach((el) => gsap.from(el, {scrollTrigger: {trigger: el, start: "top bottom", once: true}, y: 40, opacity: 0, duration: 0.6, clearProps: "all"}));
    return () => stepSwiper.destroy(true, true);
  });
  if (!reduce) {
    const scrub = {trigger: ".story .top", start: "top bottom", end: "center center", scrub: true};
    gsap.to(".side.left", {yPercent: 50, ease: "none", scrollTrigger: {...scrub}});
    gsap.to(".side.right", {yPercent: -50, ease: "none", scrollTrigger: {...scrub}});
    gsap.from(".ask-balls .ball", {scrollTrigger: {trigger: ".ask", start: "top 55%", once: true}, y: -window.innerHeight * 0.7, rotate: -200, opacity: 0, duration: 1.5, stagger: 0.09, ease: "bounce.out"});
    gsap.from(".sun-disc", {yPercent: -45, opacity: 0, ease: "none", scrollTrigger: {trigger: ".sun-disc", start: "bottom 95%", end: "bottom center", scrub: true}});
    gsap.from(".arc", {y: -120, opacity: 0, duration: 0.8, scrollTrigger: {trigger: ".arc", start: "top 95%", once: true}});
    gsap.fromTo(".story .end", {y: -40}, {y: 0, ease: "none", scrollTrigger: {trigger: ".story .end", start: "top bottom", end: "top 40%", scrub: true}});
  }

  /* [ 활동소식 ] */
  const $heads = $(".heads li");
  const storySwiper = new Swiper(".timeline .swiper", {
    slidesPerView: "auto",
    centeredSlides: true,
    loop: true,
    loopedSlides: $heads.length,
    speed: 500,
    on: {slideChange: (sw) => $heads.removeClass("on").eq(sw.realIndex).addClass("on")},
  });
  $(".timeline").on("click", "button", function () {
    const $slide = $(this).closest(".swiper-slide");
    if ($slide.hasClass("swiper-slide-active")) return $heads.filter(".on").find("button").trigger("click");
    storySwiper.slideToLoop(+$slide.data("swiper-slide-index"));
  });
  $(".read .prev").on("click", () => storySwiper.slidePrev());
  $(".read .next").on("click", () => storySwiper.slideNext());

  /* 읽기 커서 */
  const chars = gsap.utils.toArray(".cursor span");
  const OFFSET = [0, 30, 60, 98, 128];
  const canHover = window.matchMedia("(hover: hover)").matches;
  $(".timeline").on("mousemove", ".swiper-slide-active .photo", (e) => {
    if (!isPc() || !canHover) return;
    chars.forEach((el, i) => gsap.to(el, {x: e.clientX + OFFSET[i] + 18, y: e.clientY + 18, duration: 1.2, delay: 0.04 * i, ease: "power4.out", overwrite: "auto"}));
  }).on("mouseenter", ".swiper-slide-active .photo", () => isPc() && canHover && $(".cursor span").css("transition", "opacity .4s").css("opacity", 1))
    .on("mouseleave", ".photo", () => $(".cursor span").css("opacity", 0));

  /* 팝업 */
  const modal = document.querySelector(".modal");
  const $modal = $(modal);
  $heads.find("button").on("click", function () {
    const d = this.dataset;
    stopSmooth();
    $modal.find(".date").text("활동소식 " + d.date);
    $modal.find("h2").text($(this).find("strong").text());
    $modal.find(".m-img img").attr("src", d.img);
    $modal.find(".m-desc").html($(this).siblings(".body").html());
    $modal.find(".btn").attr("href", d.url);
    $(".cursor span").css("opacity", 0);
    modal.showModal();
    $modal.find("h2").trigger("focus");
    $html.addClass("menu-lock");
    requestAnimationFrame(() => requestAnimationFrame(() => $modal.addClass("show")));
  });
  const closeModal = () => {
    if (!$modal.hasClass("show")) return;
    $modal.removeClass("show");
    setTimeout(() => {
      modal.close();
      $html.removeClass("menu-lock");
    }, reduce ? 0 : 500);
  };
  $(".m-close").on("click", closeModal);
  $modal.on("cancel", (e) => {
    e.preventDefault();
    closeModal();
  });

  /* [ 갤러리 : 끊김 없이 흐르도록 복제 ] */
  $(".photos li").clone().attr("aria-hidden", "true").addClass((i) => (i % 2 ? "copy" : "copy even")).appendTo(".photos ul");

  /* [ quick menu ] */
  const $quick = $(".quick");
  const toggleQuick = (open) => {
    $quick.toggleClass("open", open).find(".quick-btn").attr("aria-expanded", open);
    $quick.find(".quick-btn span").text(open ? "닫기" : "퀵메뉴");
  };
  $(".quick-btn").on("click", () => toggleQuick(!$quick.hasClass("open")));
  $(document).on("click", (e) => {
    if ($quick.hasClass("open") && !$(e.target).closest(".quick").length) toggleQuick(false);
  }).on("keydown", (e) => {
    if (e.key !== "Escape") return;
    toggleMenu(false);
    toggleQuick(false);
  });
  $(".go-top").on("click", (e) => {
    e.preventDefault();
    stopSmooth();
    toggleMenu(false);
    toggleQuick(false);
    window.scrollTo({top: 0, behavior: reduce ? "auto" : "smooth"});
  });

  $(window).on("load", () => ScrollTrigger.refresh());
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
});
