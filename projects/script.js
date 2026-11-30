// Projects page — no jQuery / Isotope dependency
(function () {
    const menuBtn = document.getElementById('menu');
    const navbar = document.querySelector('.navbar');
    const scrollTopBtn = document.getElementById('scroll-top');

    if (menuBtn && navbar) {
        menuBtn.addEventListener('click', () => {
            menuBtn.classList.toggle('fa-times');
            const open = navbar.classList.toggle('nav-toggle');
            menuBtn.setAttribute('aria-expanded', String(open));
        });
    }

    window.addEventListener('scroll', () => {
        if (menuBtn && navbar) {
            menuBtn.classList.remove('fa-times');
            navbar.classList.remove('nav-toggle');
        }
        if (scrollTopBtn) scrollTopBtn.classList.toggle('active', window.scrollY > 60);
    }, { passive: true });

    const CATEGORY_LABELS = {
        data: 'Data Analytics',
        ai: 'AI & Computer Vision',
        mobile: 'Mobile & IoT',
        embedded: 'Embedded',
        web: 'Web'
    };

    const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));

    function renderFilters(projects) {
        const group = document.getElementById('filters');
        if (!group) return;
        const categories = [...new Set(projects.map(p => p.category).filter(Boolean))];
        if (categories.length < 2) {
            group.hidden = true;
            return;
        }
        group.innerHTML = [
            `<button class="btn is-checked" type="button" data-filter="*" aria-pressed="true">All Projects</button>`,
            ...categories.map(c => `<button class="btn" type="button" data-filter="${escapeHtml(c)}" aria-pressed="false">${escapeHtml(CATEGORY_LABELS[c] || c)}</button>`)
        ].join('');

        group.addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-filter]');
            if (!btn) return;
            group.querySelectorAll('button').forEach(b => {
                const active = b === btn;
                b.classList.toggle('is-checked', active);
                b.setAttribute('aria-pressed', String(active));
            });
            const filter = btn.dataset.filter;
            document.querySelectorAll('#projectsGrid .box').forEach(card => {
                card.hidden = filter !== '*' && card.dataset.category !== filter;
            });
        });
    }

    function renderProjects(projects) {
        const grid = document.getElementById('projectsGrid');
        if (!grid) return;
        grid.innerHTML = projects.map(p => `
        <article class="box tilt" data-category="${escapeHtml(p.category)}">
          <img draggable="false" src="../assets/images/projects/${escapeHtml(p.image)}.webp" alt="${escapeHtml(p.name)} preview" loading="lazy" />
          <div class="content">
            <div class="tag"><h3>${escapeHtml(p.name)}</h3></div>
            <div class="desc">
              <p>${escapeHtml(p.desc)}</p>
              ${p.tags && p.tags.length ? `<div class="project-tags">${p.tags.map(t => `<span class="tech-pill">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
              <div class="btns">
                <a href="${escapeHtml(p.links.view)}" class="btn"><i class="fas fa-eye"></i> Case study</a>
                ${p.links.code ? `<a href="${escapeHtml(p.links.code)}" class="btn" target="_blank" rel="noopener noreferrer">Code <i class="fas fa-code"></i></a>` : ''}
              </div>
            </div>
          </div>
        </article>`).join('');

        if (window.VanillaTilt && window.matchMedia('(hover: hover)').matches) {
            VanillaTilt.init(grid.querySelectorAll('.tilt'), { max: 6, speed: 400 });
        }
    }

    fetch('/projects/projects.json')
        .then(res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
        })
        .then(projects => {
            renderFilters(projects);
            renderProjects(projects);
        })
        .catch(err => {
            console.warn('Could not load projects:', err);
            const grid = document.getElementById('projectsGrid');
            if (grid) grid.innerHTML = '<p class="projects-empty">Projects could not be loaded. Please see <a href="https://github.com/khanhbes" target="_blank" rel="noopener noreferrer">GitHub</a>.</p>';
        });
})();

// Start of Tawk.to Live Chat
var Tawk_API = Tawk_API || {}, Tawk_LoadStart = new Date();
Tawk_API.customStyle = {
    visibility : {
        desktop : {
            position : 'bl',
            xOffset : 20,
            yOffset : 20
        },
        mobile : {
            position : 'bl',
            xOffset : 15,
            yOffset : 15
        }
    }
};
(function () {
    var s1 = document.createElement("script"), s0 = document.getElementsByTagName("script")[0];
    s1.async = true;
    s1.src = 'https://embed.tawk.to/6a8d1845dcccab344b66d6eb/1k0ridk4g';
    s1.charset = 'UTF-8';
    s1.setAttribute('crossorigin', '*');
    s0.parentNode.insertBefore(s1, s0);
})();
// End of Tawk.to Live Chat
