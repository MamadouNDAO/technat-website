(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const sectionLinks = document.querySelectorAll('.nav-links a[href^="#"], .nav-links a[href*="#"]');

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toggle && navLinks) {
    toggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        toggle.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Active nav section highlighting
  const localSections = [...document.querySelectorAll("section[id]")];
  if (localSections.length && sectionLinks.length) {
    const markActive = () => {
      const y = window.scrollY + 120;
      let current = localSections[0]?.id;
      localSections.forEach((section) => {
        if (section.offsetTop <= y) current = section.id;
      });
      sectionLinks.forEach((link) => {
        const href = link.getAttribute("href") || "";
        const id = href.includes("#") ? href.split("#").pop() : "";
        link.classList.toggle("is-active", id === current);
      });
    };
    window.addEventListener("scroll", markActive, { passive: true });
    markActive();
  }

  // Reveal on scroll
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Testimonials slider
  const slider = document.querySelector("[data-slider]");
  if (slider) {
    const slides = [...slider.querySelectorAll("[data-slide]")];
    const dotsWrap = slider.querySelector("[data-dots]");
    const prev = slider.querySelector("[data-prev]");
    const next = slider.querySelector("[data-next]");
    let index = 0;
    let timer;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderDots = () => {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = "";
      slides.forEach((_, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "t-dot" + (i === index ? " is-active" : "");
        btn.setAttribute("aria-label", `Aller au témoignage ${i + 1}`);
        btn.addEventListener("click", () => go(i));
        dotsWrap.appendChild(btn);
      });
    };

    const go = (i) => {
      index = (i + slides.length) % slides.length;
      slides.forEach((slide, n) => {
        slide.classList.toggle("is-active", n === index);
        slide.setAttribute("aria-hidden", String(n !== index));
      });
      renderDots();
      restart();
    };

    const restart = () => {
      clearInterval(timer);
      if (reduceMotion || slides.length < 2) return;
      timer = setInterval(() => go(index + 1), 7000);
    };

    prev?.addEventListener("click", () => go(index - 1));
    next?.addEventListener("click", () => go(index + 1));

    slider.addEventListener("mouseenter", () => clearInterval(timer));
    slider.addEventListener("mouseleave", restart);
    slider.addEventListener("focusin", () => clearInterval(timer));
    slider.addEventListener("focusout", restart);

    go(0);
  }

  // Video modal
  const videoOpen = document.querySelector("[data-video-open]");
  const videoModal = document.querySelector("[data-video-modal]");
  const videoIframe = document.querySelector("[data-video-iframe]");
  const videoClosers = document.querySelectorAll("[data-video-close]");

  const closeVideo = () => {
    if (!videoModal || !videoIframe) return;
    videoModal.hidden = true;
    videoIframe.src = "";
    document.body.classList.remove("video-modal-open");
  };

  const openVideo = () => {
    if (!videoOpen || !videoModal || !videoIframe) return;
    const id = videoOpen.getAttribute("data-video-id");
    if (!id) return;
    videoIframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
    videoModal.hidden = false;
    document.body.classList.add("video-modal-open");
  };

  videoOpen?.addEventListener("click", openVideo);
  videoClosers.forEach((el) => el.addEventListener("click", closeVideo));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && videoModal && !videoModal.hidden) {
      closeVideo();
    }
  });

})();
