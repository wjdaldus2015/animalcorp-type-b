/* 한국 동물보육원 연합회 메인 */
$(function () {
  const SERVICE_DELAY = 5; // 서비스 자동 넘김(초)
  const SMOOTH = 0.1; // 휠 스크롤 부드러움(0~1, 작을수록 느림)
  const LINE_ROTATE = 30; // 문장 등장 회전 각도

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pcQuery = window.matchMedia("(min-width: 1025px)");
  const isPc = () => pcQuery.matches;
  const $html = $("html");
  const $body = $("body");
  const mod = (n, m) => ((n % m) + m) % m;

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ignoreMobileResize: true});

  /* [ 문장 등장 : 줄 단위로 나눠 아래에서 회전하며 올라옴 ] */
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
    gsap.from(split.items, {yPercent: 100, rotate: LINE_ROTATE, transformOrigin: "left", stagger: 0.15, duration: 0.8, ease: "power4.out", onComplete: split.restore});
  };
  const upIn = (el, delay = 0) => gsap.fromTo(el, {yPercent: 28, opacity: 0}, {yPercent: 0, opacity: 1, duration: 1.2, delay, ease: "power2.out", clearProps: "transform"});

  const initReveal = () => {
    if (reduce) return;
    document.querySelectorAll("[data-up]").forEach((el) => ScrollTrigger.create({trigger: el, start: "top bottom", once: true, onEnter: () => upIn(el)}));
    document.querySelectorAll("[data-line]").forEach((el) => ScrollTrigger.create({trigger: el, start: "top 95%", once: true, onEnter: () => lineIn(el)}));
    gsap.fromTo(".hero .ln", {yPercent: 28, opacity: 0}, {yPercent: 0, opacity: 1, duration: 1.2, stagger: 0.15, ease: "power2.out"});
    gsap.fromTo(".figure", {y: 60, opacity: 0}, {y: 0, opacity: 1, duration: 1.4, ease: "power3.out"});
    gsap.fromTo(".hero .sub", {opacity: 0}, {opacity: 1, duration: 1, delay: 0.75});
    gsap.fromTo(".hero .sns li", {opacity: 0, yPercent: 50}, {opacity: 1, yPercent: 0, stagger: 0.2, duration: 1.4, ease: "power3.out"});
  };
  const startPage = () => {
    initReveal();
    gsap.to(".hero .tit b", {rotate: -13, duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 1.6, ease: "bounce.out"});
    ScrollTrigger.refresh();
  };

  /* [ intro ] */
  const $intro = $(".intro");
  const closeIntro = (x, y) => {
    gsap.timeline()
      .set($intro[0], {"--x": x + "px", "--y": y + "px"})
      .to($intro[0], {"--r": Math.hypot(window.innerWidth, window.innerHeight) + "px", duration: 1.3, ease: "power2.inOut", onStart: () => gsap.delayedCall(0.4, startPage)})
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
    gsap.fromTo($intro.find(".intro-tit"), {xPercent: -60, opacity: 0}, {xPercent: 0, opacity: 1, duration: 0.7});
    gsap.fromTo(".intro-txt", {xPercent: -100, opacity: 0}, {xPercent: 0, opacity: 1, duration: 0.7, delay: 0.2});

    if (!isPc()) {
      const load = {v: 0};
      gsap.to(load, {
        v: 100, duration: 2, ease: "none",
        onUpdate: () => $intro.find(".num").text(Math.round(load.v)),
        onComplete: () => {
          gsap.to($intro.find("p"), {xPercent: -30, opacity: 0, duration: 0.4, delay: 0.3});
          gsap.delayedCall(0.5, () => closeIntro(window.innerWidth / 2, window.innerHeight / 2));
        },
      });
    } else {
      const $ball = $(".intro-ball");
      const half = $ball.outerWidth() / 2;
      const pos = {x: window.innerWidth * 0.72, y: window.innerHeight * 0.63};
      let done = false;
      gsap.set($ball, {x: pos.x - half, y: pos.y - half});
      const move = (e) => {
        pos.x = e.clientX;
        pos.y = e.clientY;
        gsap.to($ball, {x: pos.x + 20 - half, y: pos.y + 20 - half, duration: 0.5});
      };
      const enter = () => {
        if (done) return;
        done = true;
        $(window).off(".intro");
        gsap.killTweensOf($ball);
        gsap.timeline()
          .to($intro.find("p"), {xPercent: -30, opacity: 0, duration: 0.4})
          .to($ball, {x: pos.x - half, y: window.innerHeight * 0.72, rotate: 160, duration: 1.2, ease: "bounce.out"}, "<")
          .to($ball, {scale: 0, opacity: 0, duration: 0.3}, "+=.05")
          .add(() => closeIntro(pos.x, window.innerHeight * 0.72 + half));
      };
      $(window).on("mousemove.intro", (e) => move(e.originalEvent)).on("click.intro wheel.intro touchstart.intro", enter).on("keydown.intro", (e) => {
        if (e.key !== "Tab") enter();
      });
    }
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
    $(".btn-burger, .btn-menu").attr("aria-expanded", open);
    $(".btn-burger .blind").text(open ? "전체메뉴 닫기" : "전체메뉴 열기");
    if (open) {
      stopSmooth();
      toggleQuick(false);
      if (!isPc()) $(".btn-close").trigger("focus");
    } else {
      $(".menu-list > li").removeClass("open");
    }
  };
  $(".btn-burger, .btn-menu").on("click", () => toggleMenu(!$body.hasClass("menu-open")));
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
  const rotor = document.querySelector(".rotor-in");
  const slots = gsap.utils.toArray(".rotor button");
  const icon = (i) => $names.eq(mod(i, TOTAL)).data("icon");
  let current = 0;
  let turn = 0;
  let turning = false;

  const swap = ($list, i) => $list.removeClass("out").filter(".on").removeClass("on").addClass("out").end().eq(i).removeClass("out").addClass("on");
  // p0 왼쪽(현재), p1 위(이전), p2 오른쪽(화면 밖), p3 아래(다음)
  const placeSlots = () => {
    slots.forEach((el, s) => {
      const p = mod(s + turn, 4);
      const hidden = p === 2;
      el.classList.toggle("cur", p === 0);
      el.tabIndex = hidden ? -1 : 0;
      hidden ? el.setAttribute("aria-hidden", "true") : el.removeAttribute("aria-hidden");
      if (!hidden) {
        let blind = el.querySelector(".blind");
        if (!blind) blind = el.appendChild(Object.assign(document.createElement("span"), {className: "blind"}));
        blind.textContent = p === 1 ? "이전 서비스" : "다음 서비스";
      }
    });
  };
  const moveService = (dir) => {
    if (turning) return;
    turning = true;
    const outside = slots.find((el, s) => mod(s + turn, 4) === 2);
    outside.querySelector("img").src = icon(current + dir * 2);
    current = mod(current + dir, TOTAL);
    turn += dir;
    swap($names, current);
    swap($digits, current);
    $photos.removeClass("on").eq(current).addClass("on");
    $(".stage .more").attr("href", $names.eq(current).data("url"));
    placeSlots();
    gsap.timeline({defaults: {duration: reduce ? 0 : 0.7}, onComplete: () => (turning = false)})
      .to(rotor, {rotate: 90 * turn})
      .to(slots, {rotate: -90 * turn}, "<");
    fill.restart(true);
    if (paused) fill.pause(0);
  };
  let paused = reduce;
  const fill = gsap.fromTo(".line em", {scaleX: 0}, {scaleX: 1, duration: SERVICE_DELAY, ease: "none", paused, onComplete: () => moveService(1)});
  const $play = $(".play").on("click", () => {
    paused = !paused;
    paused ? fill.pause() : fill.play();
    setPlay();
  });
  const setPlay = () => $play.toggleClass("paused", paused).find(".blind").text(paused ? "자동 넘김 재생" : "자동 넘김 정지");
  setPlay();
  placeSlots();
  $(slots).on("click", function () {
    moveService(mod(slots.indexOf(this) + turn, 4) === 1 ? -1 : 1);
  });
  $(".mo-arrow.prev").on("click", () => moveService(-1));
  $(".mo-arrow.next").on("click", () => moveService(1));

  /* [ 마우스 따라 움직이는 요소 ] */
  const inView = (sel, fn) => {
    const el = document.querySelector(sel);
    let on = false;
    new IntersectionObserver((en) => (on = en[0].isIntersecting)).observe(el);
    if (!reduce) window.addEventListener("mousemove", (e) => on && isPc() && fn(e, el));
  };
  const ratio = (e) => ({x: (e.clientX / window.innerWidth) * 100 - 50, y: (e.clientY / window.innerHeight) * 100 - 50});
  const decor = document.querySelector(".service .decor");
  inView(".service", (e) => {
    const r = decor.getBoundingClientRect();
    gsap.to(decor, {x: (e.clientX - r.x) / 30, y: (e.clientY - r.y) / 30, duration: 1});
  });
  inView(".steps", (e) => {
    const r = ratio(e);
    document.querySelectorAll(".mark").forEach((el, i) => gsap.to(el, {xPercent: (r.x / 2) * (i % 2 ? 1 : -1), yPercent: (r.y / 2) * (i % 2 ? 1 : -1), duration: 1.6}));
  });
  inView(".ask", (e) => {
    const r = ratio(e);
    document.querySelectorAll(".ask-balls .ball").forEach((el, i) => gsap.to(el, {xPercent: (r.x / 5) * (i % 2 ? 1 : -1) + i * (i % 2 ? 2 : -2), yPercent: (r.y / 5) * (i % 2 ? 1 : -1) + i * (i % 2 ? 2 : -2), duration: 1.6}));
  });
  inView(".insta", (e, el) => {
    const r = el.getBoundingClientRect();
    gsap.to(".photos li", {x: (e.clientX - r.width / 2) / 25, y: (e.clientY - r.top - r.height / 2) / 25, duration: 0.8});
  });

  /* [ 폭별 스크롤 연출 ] */
  const media = gsap.matchMedia();
  const CARDS = [
    {left: 1.5, top: 3.6, rotate: -3.077},
    {left: 21.25, top: 4.75, rotate: -1.206},
    {left: 39.375, top: 7.125, rotate: -4.402},
    {left: 58.75, top: 8.75, rotate: 6.321},
  ];
  media.add("(min-width: 1025px)", () => {
    const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
    const $marks = $(".mark");
    const mark = (n) => $marks.removeClass("on").filter(".m" + n).addClass("on");
    gsap.utils.toArray(".card").forEach((card, i) => {
      gsap.set(card, {position: "absolute", left: CARDS[i].left + "rem", top: 0, zIndex: 1, y: window.innerHeight + rem() * 2});
      gsap.fromTo(card, {y: () => window.innerHeight + rem() * 2, rotate: 0}, {
        y: () => Math.min(rem(), window.innerHeight * 0.0178) * CARDS[i].top,
        rotate: CARDS[i].rotate,
        ease: "none",
        scrollTrigger: {
          trigger: document.querySelectorAll(".runway i")[i],
          start: "top bottom",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onEnter: () => mark(i + 1),
          onLeaveBack: () => mark(i),
        },
      });
    });
    if (reduce) return;
    gsap.from(".ad-card", {scrollTrigger: {trigger: ".ad-list", start: "top 97%", once: true}, stagger: 0.05, y: 150, opacity: 0.8, duration: 1.2, ease: "power2.out", clearProps: "all"});
  });
  media.add("(max-width: 1024px)", () => {
    const stepSwiper = new Swiper(".step-slider", {slidesPerView: "auto", centeredSlides: true, spaceBetween: 10, speed: 800});
    if (!reduce) gsap.utils.toArray(".ad-card").forEach((el) => gsap.from(el, {scrollTrigger: {trigger: el, start: "top bottom", once: true}, y: 40, opacity: 0, duration: 0.6, clearProps: "all"}));
    return () => stepSwiper.destroy(true, true);
  });
  if (!reduce) {
    const scrub = {trigger: ".story .top", start: "top bottom", end: "center center", scrub: true};
    gsap.to(".side.left", {yPercent: 50, ease: "none", scrollTrigger: {...scrub}});
    gsap.to(".side.right", {yPercent: -50, ease: "none", scrollTrigger: {...scrub}});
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
    storySwiper.slideToLoop(+$(this).closest(".swiper-slide").data("swiper-slide-index"));
  });
  $(".read .prev").on("click", () => storySwiper.slidePrev());
  $(".read .next").on("click", () => storySwiper.slideNext());

  /* 읽기 커서 */
  const chars = gsap.utils.toArray(".cursor span");
  const OFFSET = [0, 30, 60, 98, 128];
  const canHover = window.matchMedia("(hover: hover)").matches;
  $heads.find("button").on("mousemove", (e) => {
    if (!isPc() || !canHover) return;
    chars.forEach((el, i) => gsap.to(el, {x: e.clientX + OFFSET[i] + 18, y: e.clientY + 18, duration: 1.2, delay: 0.04 * i, ease: "power4.out", overwrite: "auto"}));
  }).on("mouseenter", () => isPc() && canHover && $(".cursor span").css("transition", "opacity .4s").css("opacity", 1))
    .on("mouseleave", () => $(".cursor span").css("opacity", 0));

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

  /* [ 갤러리 : 모바일에서 이어지도록 복제 ] */
  $(".photos li").clone().attr("aria-hidden", "true").addClass("copy").appendTo(".photos ul");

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
