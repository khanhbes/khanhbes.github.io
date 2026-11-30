document.addEventListener("DOMContentLoaded", function () {
  // 1. Mobile Menu Toggle
  const menuBtn = document.getElementById("menu");
  const navbar = document.querySelector(".navbar");

  if (menuBtn && navbar) {
    menuBtn.addEventListener("click", function () {
      menuBtn.classList.toggle("fa-times");
      const open = navbar.classList.toggle("nav-toggle");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  // Close mobile menu on nav link click
  document.querySelectorAll(".navbar ul li a").forEach(link => {
    link.addEventListener("click", () => {
      if (menuBtn && navbar) {
        menuBtn.classList.remove("fa-times");
        navbar.classList.remove("nav-toggle");
      }
    });
  });

  // 2. Scroll Events (Header blur, Scroll Progress, Back to Top, Scrollspy)
  const header = document.querySelector("header");
  const scrollTopBtn = document.getElementById("scroll-top");
  const scrollProgress = document.querySelector(".scroll-progress");
  const sections = document.querySelectorAll("section[id]");

  window.addEventListener("scroll", function () {
    const scrollY = window.scrollY;

    // Header styling on scroll
    if (header) {
      if (scrollY > 60) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    }

    // Back to top button visibility
    if (scrollTopBtn) {
      if (scrollY > 300) {
        scrollTopBtn.classList.add("active");
      } else {
        scrollTopBtn.classList.remove("active");
      }
    }

    // Scroll progress bar
    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        const progress = (scrollY / docHeight) * 100;
        scrollProgress.style.width = `${progress}%`;
      }
    }

    // Scrollspy for active nav link
    let currentSectionId = "";
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute("id");
      }
    });

    if (currentSectionId) {
      document.querySelectorAll(".navbar ul li a").forEach(link => {
        link.classList.remove("active");
        if (link.getAttribute("href") === `#${currentSectionId}`) {
          link.classList.add("active");
        }
      });
    }
  });

  // 3. Dynamic Typed.js
  if (document.querySelector(".typing-text") && typeof Typed !== "undefined") {
    new Typed(".typing-text", {
      strings: [
        "SQL & ClickHouse",
        "Python · Pandas · NumPy",
        "Anomaly Detection",
        "Data Visualization & Reporting"
      ],
      loop: true,
      typeSpeed: 45,
      backSpeed: 25,
      backDelay: 1400
    });
  }

  // 4. Vanilla Tilt Init
  function initTilt() {
    if (typeof VanillaTilt !== "undefined") {
      VanillaTilt.init(document.querySelectorAll(".tilt"), {
        max: 12,
        speed: 400,
        glare: true,
        "max-glare": 0.15
      });
    }
  }
  initTilt();

  // 5. Load Skills, grouped by area
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  async function loadSkills() {
    const container = document.getElementById("skillsContainer");
    if (!container) return;

    try {
      const res = await fetch("/skills.json");
      const groups = await res.json();

      container.innerHTML = groups.map(group => `
        <article class="skill-group${group.secondary ? " is-secondary" : ""}">
          <h3><i class="${escapeHtml(group.icon)}" aria-hidden="true"></i> ${escapeHtml(group.group)}</h3>
          <ul>
            ${group.items.map(item => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
        </article>
      `).join("");
    } catch (e) {
      console.warn("Could not load skills:", e);
    }
  }
  loadSkills();

  // 6. Load Projects dynamically
  async function loadProjects() {
    const container = document.getElementById("projectsContainer");
    if (!container) return;

    try {
      const res = await fetch("/projects/projects.json");
      const projects = await res.json();

      container.innerHTML = projects.map(project => `
        <div class="box tilt">
          <div class="project-img-wrapper">
            <img draggable="false" src="./assets/images/projects/${project.image}.webp" alt="${project.name}" loading="lazy" />
            ${project.badge ? `<span class="project-badge">${project.badge}</span>` : ''}
          </div>
          <div class="content">
            <div class="tag">
              <h3>${project.name}</h3>
            </div>
            <div class="desc">
              <p>${project.desc}</p>
              ${project.tags && project.tags.length ? `
                <div class="project-tags">
                  ${project.tags.map(t => `<span class="tech-pill">${t}</span>`).join('')}
                </div>
              ` : ''}
              <div class="btns">
                <a href="${project.links.view}" class="btn"><i class="fas fa-eye"></i> View</a>
                ${project.links.code ? `<a href="${project.links.code}" class="btn" target="_blank" rel="noopener noreferrer">Code <i class="fas fa-code"></i></a>` : ''}
              </div>
            </div>
          </div>
        </div>
      `).join("");

      initTilt();
    } catch (e) {
      console.warn("Could not load projects:", e);
    }
  }
  loadProjects();

  // 7. Contact Form — sends the message through FormSubmit (AJAX endpoint)
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const statusEl = document.getElementById("form-status");
    const contactEmail = "khanhnhim21102004@gmail.com";

    const setStatus = (html, type) => {
      if (!statusEl) return;
      statusEl.className = "form-status" + (type ? ` is-${type}` : "");
      statusEl.innerHTML = html;
    };

    contactForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      if (!contactForm.checkValidity()) {
        const firstInvalid = contactForm.querySelector(":invalid");
        setStatus("Please fill in your name, a valid email and a message.", "error");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const submitBtn = contactForm.querySelector("button[type='submit']");
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `Sending... <i class="fas fa-spinner fa-spin"></i>`;
      setStatus("", "");

      try {
        const endpoint = contactForm.action.replace("formsubmit.co/", "formsubmit.co/ajax/");
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(contactForm)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || String(data.success) === "false") {
          throw new Error(data.message || `HTTP ${res.status}`);
        }
        contactForm.reset();
        setStatus("Thanks! Your message has been sent — I'll get back to you soon.", "success");
      } catch (err) {
        console.warn("Contact form error:", err);
        setStatus(
          `Sorry, the message could not be sent. Please email me directly at <a href="mailto:${contactEmail}">${contactEmail}</a>.`,
          "error"
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }
});
