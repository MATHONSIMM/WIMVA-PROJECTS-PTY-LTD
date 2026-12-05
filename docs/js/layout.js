// WIMVA Projects — shared layout injector
(function () {
  const script = document.currentScript;
  const root   = (script && script.dataset.root) || './';
  const page   = (script && script.dataset.page)  || '';

  const header = `
<div class="topbar">
  <div class="container topbar-inner">
    <div class="topbar-contact">
      <a href="tel:+27656499256"><i class="bi bi-telephone-fill"></i>065 649 9256</a>
      <a href="mailto:enquiries@wimvaprojects.co.za"><i class="bi bi-envelope-fill"></i>enquiries@wimvaprojects.co.za</a>
      <span class="topbar-hours"><i class="bi bi-clock-fill"></i>Mon–Fri 7:30–17:00 &nbsp;|&nbsp; Sat 8:00–13:00</span>
    </div>
    <div class="topbar-social">
      <a href="https://wa.me/27656499256?text=Hi%20WIMVA%2C%20I%27d%20like%20a%20quote" target="_blank" rel="noopener">
        <i class="bi bi-whatsapp"></i>WhatsApp Us
      </a>
    </div>
  </div>
</div>
<nav class="site-navbar" id="siteNav">
  <div class="nav-container">
    <a href="${root}index.html" class="navbar-brand">
      <img src="${root}images/Logo.png" alt="WIMVA Projects Logo" width="46" height="46">
      <div class="brand-text">WIMVA Projects<span>Pty Ltd</span></div>
    </a>
    <button class="nav-toggle" id="navToggle" aria-label="Toggle navigation" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
    <div class="nav-menu" id="navMenu">
      <ul class="nav-list">
        <li class="nav-item"><a href="${root}index.html" class="nav-link${page==='home'?' active':''}">Home</a></li>
        <li class="nav-item"><a href="${root}about.html" class="nav-link${page==='about'?' active':''}">About</a></li>
        <li class="nav-item has-dropdown" id="servicesDropdown">
          <a href="${root}services.html" class="nav-link${page==='services'?' active':''}">Services <i class="bi bi-chevron-down dropdown-arrow"></i></a>
          <div class="mega-dropdown">
            <div class="mega-dropdown-inner">
              <div class="mega-col mega-category">
                <div class="mega-category-label"><i class="bi bi-house-door-fill"></i> Manufacturing</div>
                <ul><li><a href="${root}services.html#furniture"><i class="bi bi-grid-3x3-gap-fill"></i>Furniture &amp; Cabinetry</a></li></ul>
              </div>
              <div class="mega-col mega-category">
                <div class="mega-category-label"><i class="bi bi-columns-gap"></i> Aluminium &amp; Glass</div>
                <ul>
                  <li><a href="${root}services.html#aluminium"><i class="bi bi-window-fullscreen"></i>Aluminium Windows &amp; Doors</a></li>
                  <li><a href="${root}services.html#balustrades"><i class="bi bi-layers-fill"></i>Glass Balustrades &amp; Staircases</a></li>
                  <li><a href="${root}services.html#patio"><i class="bi bi-sun-fill"></i>Patio Enclosures &amp; Carpentry</a></li>
                </ul>
              </div>
              <div class="mega-col mega-category">
                <div class="mega-category-label"><i class="bi bi-lightning-charge-fill"></i> Metalwork</div>
                <ul>
                  <li><a href="${root}services.html#welding"><i class="bi bi-tools"></i>Welding &amp; Metal Fabrication</a></li>
                  <li><a href="${root}services.html#renovations"><i class="bi bi-buildings-fill"></i>Building &amp; Renovations</a></li>
                </ul>
              </div>
              <div class="mega-cta">
                <div class="mega-cta-inner">
                  <i class="bi bi-chat-dots-fill mega-cta-icon"></i>
                  <h4>Free Site Visit</h4>
                  <p>No-obligation quote from Wilfred</p>
                  <a href="${root}contact.html" class="btn-mega-cta">Get a Quote</a>
                </div>
              </div>
            </div>
          </div>
        </li>
        <li class="nav-item"><a href="${root}gallery.html" class="nav-link${page==='gallery'?' active':''}">Gallery</a></li>
        <li class="nav-item"><a href="${root}shop.html" class="nav-link${page==='shop'?' active':''}">Shop</a></li>
      </ul>
      <a href="${root}contact.html" class="btn-nav-cta">Get a Quote</a>
    </div>
  </div>
</nav>
<div class="nav-overlay" id="navOverlay"></div>
`;

  const footer = `
<footer class="site-footer">
  <div class="footer-top">
    <div class="container">
      <div class="row g-4">
        <div class="col-lg-4">
          <div class="footer-brand">
            <img src="${root}images/Logo.png" alt="WIMVA Projects Logo" width="50" height="50">
            <h5>WIMVA Projects <span>(Pty) Ltd</span></h5>
            <p>Custom fabrication and installation across Gauteng — furniture, aluminium windows, glass balustrades, welding, patio enclosures and building renovations.</p>
            <a href="https://wa.me/27656499256?text=Hi%20WIMVA%2C%20I%27d%20like%20a%20quote" target="_blank" rel="noopener" class="footer-wa-btn">
              <i class="bi bi-whatsapp"></i> Chat on WhatsApp
            </a>
          </div>
        </div>
        <div class="col-sm-6 col-lg-2">
          <p class="footer-heading">Quick Links</p>
          <ul class="footer-links">
            <li><a href="${root}index.html">Home</a></li>
            <li><a href="${root}about.html">About Us</a></li>
            <li><a href="${root}services.html">Services</a></li>
            <li><a href="${root}gallery.html">Gallery</a></li>
            <li><a href="${root}shop.html">Shop</a></li>
            <li><a href="${root}contact.html">Contact</a></li>
          </ul>
        </div>
        <div class="col-sm-6 col-lg-3">
          <p class="footer-heading">Our Services</p>
          <ul class="footer-links">
            <li><a href="${root}services.html#furniture">Furniture &amp; Cabinetry</a></li>
            <li><a href="${root}services.html#aluminium">Aluminium Windows &amp; Doors</a></li>
            <li><a href="${root}services.html#balustrades">Glass Balustrades</a></li>
            <li><a href="${root}services.html#welding">Welding &amp; Fabrication</a></li>
            <li><a href="${root}services.html#renovations">Building &amp; Renovations</a></li>
            <li><a href="${root}services.html#patio">Patio Enclosures</a></li>
          </ul>
        </div>
        <div class="col-lg-3">
          <p class="footer-heading">Get In Touch</p>
          <ul class="footer-contact-list">
            <li><i class="bi bi-telephone-fill"></i><span><a href="tel:+27656499256">065 649 9256</a><br><small>Ask for Wilfred</small></span></li>
            <li><i class="bi bi-envelope-fill"></i><a href="mailto:enquiries@wimvaprojects.co.za">enquiries@wimvaprojects.co.za</a></li>
            <li><i class="bi bi-geo-alt-fill"></i><span>Gauteng, South Africa<br><small>Free site visit &amp; quotation</small></span></li>
            <li><i class="bi bi-clock-fill"></i><span>Mon–Fri 7:30–17:00 | Sat 8:00–13:00</span></li>
          </ul>
        </div>
      </div>
    </div>
  </div>
  <div class="container footer-bottom">
    <span>&copy; 2025 <strong>WIMVA Projects (Pty) Ltd</strong>. All rights reserved.</span>
    <span>Built by <strong>M-Tech Business Solutions</strong></span>
  </div>
</footer>
<button class="scroll-top" id="scrollTop" aria-label="Back to top"><i class="bi bi-arrow-up"></i></button>
<script>
  const siteNav = document.getElementById('siteNav');
  window.addEventListener('scroll',()=>{ siteNav.classList.toggle('scrolled',window.scrollY>60); },{passive:true});
  const toggle=document.getElementById('navToggle'),navMenu=document.getElementById('navMenu'),overlay=document.getElementById('navOverlay');
  function closeNav(){toggle.classList.remove('open');navMenu.classList.remove('open');overlay.classList.remove('visible');toggle.setAttribute('aria-expanded','false');}
  toggle.addEventListener('click',()=>{const open=navMenu.classList.toggle('open');toggle.classList.toggle('open',open);overlay.classList.toggle('visible',open);toggle.setAttribute('aria-expanded',open);});
  overlay.addEventListener('click',closeNav);
  const servDrop=document.getElementById('servicesDropdown');
  if(servDrop){servDrop.querySelector('.nav-link').addEventListener('click',function(e){if(window.innerWidth<992){e.preventDefault();servDrop.classList.toggle('open');}});}
  const revEls=document.querySelectorAll('.reveal,.reveal-left,.reveal-right');
  const io=new IntersectionObserver((entries)=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}});},{threshold:0.1});
  revEls.forEach(el=>io.observe(el));
  const stb=document.getElementById('scrollTop');
  window.addEventListener('scroll',()=>{stb.classList.toggle('visible',window.scrollY>400);},{passive:true});
  stb.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
</script>
`;

  document.body.insertAdjacentHTML('afterbegin', header);
  document.body.insertAdjacentHTML('beforeend', footer);
})();
