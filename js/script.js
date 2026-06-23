    (function(){
      const $ = (sel, root=document) => root.querySelector(sel);
      const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

      // Year
      $('#year').textContent = new Date().getFullYear();

      // Theme toggle
      const themeToggle = $('#themeToggle');
      const icon = $('#themeIcon');
      const root = document.documentElement;

      function setTheme(theme){
        root.setAttribute('data-theme', theme);
        const isDark = theme === 'dark';
        if(icon){
          icon.textContent = isDark ? 'light_mode' : 'dark_mode';
        }
        try{ localStorage.setItem('cgci-theme', theme); }catch(e){}
      }

      function initTheme(){
        let saved = null;
        try{ saved = localStorage.getItem('cgci-theme'); }catch(e){}
        if(saved === 'light' || saved === 'dark'){
          setTheme(saved);
          return;
        }
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        setTheme(prefersDark ? 'dark' : 'light');
      }

      if(themeToggle){
        themeToggle.addEventListener('click', ()=>{
          const current = root.getAttribute('data-theme') || 'light';
          setTheme(current === 'dark' ? 'light' : 'dark');
        });
      }

      initTheme();

      // Active section highlighting
      const navBtns = $$('.nav-link');
      const sections = ['#about','#programs','#facilities','#gallery','#contact'];

      function setActive(targetId){
        navBtns.forEach(btn => {
          const isActive = btn.getAttribute('data-target') === targetId;
          if(isActive) btn.setAttribute('aria-current','page');
          else btn.removeAttribute('aria-current');
        });
      }

      const observer = new IntersectionObserver((entries)=>{
        const visible = entries
          .filter(e=>e.isIntersecting)
          .sort((a,b)=> b.intersectionRatio - a.intersectionRatio)[0];
        if(!visible) return;
        const id = '#' + visible.target.id;
        setActive(id);
      }, { threshold: [0.2,0.35,0.5,0.65], rootMargin: '-30% 0px -55% 0px' });

      sections.forEach(id => {
        const el = document.querySelector(id);
        if(el) observer.observe(el);
      });

      navBtns.forEach(btn => {
        btn.addEventListener('click', ()=>{
          const target = btn.getAttribute('data-target');
          const el = document.querySelector(target);
          if(el) el.scrollIntoView({ behavior:'smooth', block:'start' });
        });
      });

      // Reveal on scroll
      const revealEls = $('[data-reveal]') ? $$('[data-reveal]') : [];
      if(revealEls.length){
        const revealObs = new IntersectionObserver((entries)=>{
          entries.forEach(e=>{
            if(e.isIntersecting){
              e.target.classList.add('in');
              revealObs.unobserve(e.target);
            }
          });
        }, { threshold: 0.12 });

        revealEls.forEach(el => {
          el.classList.add('reveal');
          revealObs.observe(el);
        });
      }

      // Contact form: open mailto with composed message
      const form = $('#contactForm');
      const status = $('#formStatus');

      if(form){
        form.addEventListener('submit', (e)=>{
          e.preventDefault();
          const name = $('#name').value.trim();
          const email = $('#email').value.trim();
          const message = $('#message').value.trim();

          const to = 'info@cgci.edu.ph';
          const subject = encodeURIComponent('CGCI Inquiry — ' + name);
          const body = encodeURIComponent(
            `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}\n\n— Sent via CGCI website mockup`
          );

          if(status) status.textContent = 'Opening your email client...';
          window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;

          setTimeout(()=>{
            if(status) status.textContent = "If your email client didn't open, copy your message and email it directly.";
          }, 2500);
        });
      }
    })();