// loading header and footer start hear
function loadHTML(elementId, filePath, callback) {
  fetch(filePath)
    .then((response) => {
      if (!response.ok) throw new Error("Network response was not ok");
      return response.text();
    })
    .then((data) => {
      document.getElementById(elementId).innerHTML = data;
      if (callback) callback();
    })
    .catch((error) => console.error("Error loading file:", error));
}
//header
loadHTML("header-placeholder", "/webassets/header.html", () => {
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      nav.classList.toggle("open");
    });
  }

  // Automatic active nav highlighting
  const currentPath = window.location.pathname.replace(/\/$/, "") || "/";
  document.querySelectorAll(".nav a").forEach((link) => {
    const linkPath = new URL(link.href).pathname.replace(/\/$/, "") || "/";
    if (linkPath === currentPath) {
      link.classList.add("active");
    }
  });
});
//year start
loadHTML("footer-placeholder", "/webassets/footer.html", () => {
  const startYear = 2026;
  const currentYear = new Date().getFullYear();
  const yearText =
    currentYear > startYear ? `${startYear}–${currentYear}` : `${startYear}`;

  document
    .querySelectorAll(".copyright-year")
    .forEach((el) => (el.textContent = yearText));
});

//footer year end
// end here of loading header and footer

// menu opening start here
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    nav.classList.toggle("open");
  });
}
// menu opening end here

// index card count start here
(function () {
  const carousel = document.getElementById("appsCarousel");
  if (!carousel) return;

  const slides = Array.from(carousel.querySelectorAll(".app-slide"));
  const dotsWrap = carousel.querySelector(".apps-dots");
  const prevBtn = carousel.querySelector('[data-dir="prev"]');
  const nextBtn = carousel.querySelector('[data-dir="next"]');

  let activeIndex = 0;
  let timer = null;
  const total = slides.length;

  // Build pagination dots dynamically based on card count
  slides.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "apps-dot";
    dot.setAttribute("aria-label", `Go to app ${idx + 1}`);
    dot.addEventListener("click", () => {
      activeIndex = idx;
      render();
      restartAutoScroll();
    });
    dotsWrap.appendChild(dot);
  });

  const dots = Array.from(dotsWrap.querySelectorAll(".apps-dot"));

  function getCircularOffset(index, current, length) {
    let diff = index - current;
    if (diff > length / 2) diff -= length;
    if (diff < -length / 2) diff += length;
    return diff;
  }

  function render() {
    slides.forEach((slide, idx) => {
      const offset = getCircularOffset(idx, activeIndex, total);
      const abs = Math.abs(offset);

      slide.classList.remove("is-front", "is-back", "is-hidden");

      if (offset === 0) {
        slide.classList.add("is-front");
        slide.style.zIndex = 20;
        slide.style.opacity = "1";
        slide.style.transform = "translate3d(0, 0, 0) scale(1) rotateY(0deg)";
      } else if (abs === 1) {
        slide.classList.add("is-back");
        slide.style.zIndex = 10;
        slide.style.opacity = "0.85";
        const x = offset * 235;
        const rot = offset * -16;
        slide.style.transform = `translate3d(${x}px, 12px, -160px) scale(0.88) rotateY(${rot}deg)`;
      } else if (abs === 2 && total >= 5) {
        slide.classList.add("is-back");
        slide.style.zIndex = 5;
        slide.style.opacity = "0.45";
        const x = offset * 370;
        const rot = offset * -24;
        slide.style.transform = `translate3d(${x}px, 24px, -290px) scale(0.76) rotateY(${rot}deg)`;
      } else {
        slide.classList.add("is-hidden");
        slide.style.zIndex = 1;
        slide.style.opacity = "0";
        slide.style.transform = "translate3d(0, 30px, -360px) scale(0.7)";
      }
    });

    dots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === activeIndex);
    });
  }

  // Moves cards visually from left -> center -> right
  function stepLeftToRight() {
    activeIndex = (activeIndex - 1 + total) % total;
    render();
  }

  function stepRightToLeft() {
    activeIndex = (activeIndex + 1) % total;
    render();
  }

  function startAutoScroll() {
    stopAutoScroll();
    // timer of card speed
    timer = setInterval(stepRightToLeft, 2000);
  }

  function stopAutoScroll() {
    if (timer) clearInterval(timer);
  }

  function restartAutoScroll() {
    startAutoScroll();
  }

  // Clicking a side card brings it to the front
  slides.forEach((slide, idx) => {
    slide.addEventListener("click", (e) => {
      if (idx !== activeIndex) {
        e.preventDefault();
        activeIndex = idx;
        render();
        restartAutoScroll();
      }
    });
  });

  prevBtn.addEventListener("click", () => {
    stepLeftToRight();
    restartAutoScroll();
  });

  nextBtn.addEventListener("click", () => {
    stepRightToLeft();
    restartAutoScroll();
  });

  carousel.addEventListener("mouseenter", stopAutoScroll);
  carousel.addEventListener("mouseleave", startAutoScroll);
  // Mobile touch swipe support
  let touchStartX = 0;
  let touchStartY = 0;

  carousel.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
      stopAutoScroll(); // Pause auto-scroll while the user touches the carousel
    },
    { passive: true },
  );

  carousel.addEventListener(
    "touchend",
    (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      const touchEndY = e.changedTouches[0].screenY;

      const deltaX = touchEndX - touchStartX;
      const deltaY = touchEndY - touchStartY;

      // Only trigger if the horizontal swipe is at least 40px and more horizontal than vertical
      if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX < 0) {
          stepRightToLeft(); // Swiped left -> go to next app
        } else {
          stepLeftToRight(); // Swiped right -> go to previous app
        }
      }

      restartAutoScroll(); // Resume auto-scroll after swipe finishes
    },
    { passive: true },
  );

  render();
  startAutoScroll();
})();
// index app card end here

// Inject central JSON-LD schema on pages without an existing schema block
(function () {
  if (document.querySelector('script[type="application/ld+json"]')) return;

  const schemaData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://after-hype.github.io/#website",
        name: "AfterHype",
        alternateName: ["AFTERHYPE", "After Hype", "afterhype"],
        url: "https://after-hype.github.io",
      },
      {
        "@type": "Organization",
        "@id": "https://after-hype.github.io/#organization",
        name: "AfterHype",
        alternateName: ["AFTERHYPE", "After Hype", "afterhype"],
        url: "https://after-hype.github.io",
        logo: {
          "@type": "ImageObject",
          url: "https://after-hype.github.io/assets/ah-logo.png",
        },
        description:
          "AfterHype is a digital studio founded by Mohammed Amer Hussain, specializing in the design and development of mobile applications, interactive games, and modern web software.",
        foundingDate: "2026",
        foundingLocation: {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Hanamakonda",
            addressRegion: "Telangana",
            addressCountry: "IN",
          },
        },
        founder: {
          "@id": "https://after-hype.github.io/#founder",
        },
        email: "info.afterhype@gmail.com",
        sameAs: ["https://linkedin.com", "https://github.com"],
      },
      {
        "@type": "Person",
        "@id": "https://after-hype.github.io/#founder",
        name: "Mohammed Amer Hussain",
        alternateName: [
          "Mohammed Amer H.",
          "Amer Hussain",
          "Amer-Hussain",
          "Amer",
          "MAHussain",
        ],
        jobTitle: "Founder",
        worksFor: {
          "@id": "https://after-hype.github.io/#organization",
        },
        url: "https://after-hype.github.io/about.html",
        image: "https://after-hype.github.io/assets/photo.png",
        sameAs: ["https://linkedin.com", "https://github.com"],
      },
    ],
  };

  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.textContent = JSON.stringify(schemaData);
  document.head.appendChild(script);
})();
// json-id ends here
