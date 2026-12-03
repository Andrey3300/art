// Static exhibition copy. Originals in index.html are Russian; this map supplies English.
(() => {
  const translations = [
    ['.desktop-nav a[href="#icarus"]','Icarus'],['.desktop-nav a[href="#hercules"]','Hercules'],['.desktop-nav a[href="#gallery"]','Gallery'],['.desktop-nav a[href="#about"]','About the artist'],
    ['#mobile-nav a[href="#stories"]','Introduction'],['#mobile-nav a[href="#icarus"]','Icarus'],['#mobile-nav a[href="#hercules"]','Hercules'],['#mobile-nav a[href="#gallery"]','Gallery'],['#mobile-nav a[href="#about"]','About the artist'],['#mobile-nav a[href="#contact"]','Contact'],
    ['.hero .eyebrow','<span class="gold-dot"></span> KRISTINA ISAICHIK <span class="eyebrow-line"></span> A DIGITAL EXHIBITION'],
    ['.hero h1','Stories<br><em>beyond the</em><br>canvas<span class="period">.</span>'],
    ['.hero-content p','Classical painting, timeless myths<br class="desktop-break"> and the art of seeing more.'],
    ['.hero-content .text-link span:last-child','BEGIN THE JOURNEY'],
    ['.hero-art-label span:nth-child(2)','THE LAMENT FOR ICARUS'],
    ['.hero-bottom span:first-child','ART BEYOND TIME'],['.hero-bottom .scroll-hint','<i></i> SCROLL TO EXPLORE'],['.side-index','CLASSICAL PAINTING &nbsp; / &nbsp; ART &amp; MYTH'],
    ['.intro-top span:first-child','AN INVITATION'],['.intro-top span:last-child','THE JOURNEY BEGINS'],['.section-index','PROLOGUE <b>—</b> 00'],
    ['.intro-grid h2','Every painting<br>has <em>a story.</em>'],['.intro-grid p','Enter a space where ancient myths come to life in colour and every brushstroke becomes part of an enduring story.'],
    ['#icarus .scene-top span:first-child','CHAPTER I &nbsp; / &nbsp; THE MYTH OF FLIGHT'],
    ['#icarus .copy-one .micro','I. THE ASCENT'],['#icarus .copy-one h2','Closer<br><em>to the sun.</em>'],['#icarus .copy-one p','Where the land ends,<br>the dream of flight begins.'],
    ['#icarus .copy-two .micro','II. THE FLIGHT'],['#icarus .copy-two h2','Between sea<br><em>and sky.</em>'],['#icarus .copy-two p','On wings of feathers and wax, Icarus<br>rose to meet the impossible.'],
    ['#icarus .copy-three .micro','III. THE FALL'],['#icarus .copy-three h2','The beauty<br><em>of a moment.</em>'],['#icarus .copy-three p','A myth of freedom, fragility<br>and the cost of reaching for the light.'],
    ['#icarus .scene-footer span:first-child','THE LAMENT FOR ICARUS'],
    ['#hercules .scene-top span:first-child','CHAPTER II &nbsp; / &nbsp; THE MYTH OF A LABOUR'],
    ['#hercules .copy-one .micro','I. THE DESCENT'],['#hercules .copy-one h2','Beyond<br><em>the light.</em>'],['#hercules .copy-one p','The hero’s final labour leads him<br>to the gates of the underworld.'],
    ['#hercules .copy-two .micro','II. THE GUARDIAN'],['#hercules .copy-two h2','At the edge<br><em>of the unknown.</em>'],['#hercules .copy-two p','In the darkness waits Cerberus —<br>the fearsome guardian of the underworld.'],
    ['#hercules .copy-three .micro','III. THE TRIAL'],['#hercules .copy-three h2','Strength<br><em>and courage.</em>'],['#hercules .copy-three p','The hero’s encounter with the beast<br>is captured on canvas.'],
    ['#hercules .scene-footer span:first-child','HERCULES AND CERBERUS'],['.story .scene-footer span:last-child','SCROLL TO CONTINUE ↓'],
    ['#icarus-work .image-note','01 &nbsp; / &nbsp; THE WORK IN DETAIL'],['#hercules-work .image-note','02 &nbsp; / &nbsp; THE WORK IN DETAIL'],
    ['#icarus-work .feature-copy .micro','FEATURED WORK &nbsp; / &nbsp; 01'],['#hercules-work .feature-copy .micro','FEATURED WORK &nbsp; / &nbsp; 02'],
    ['#icarus-work h2','The Lament<br><em>for Icarus</em>'],['#hercules-work h2','Hercules<br><em>and Cerberus</em>'],
    ['.feature-copy .link-button','LOOK CLOSER <span>↗︎</span>'],
    ['#gallery .section-heading .micro','CHAPTER III &nbsp; / &nbsp; THE COLLECTION'],['#gallery h2','Art <em>beyond time.</em>'],['#gallery .section-heading p','Two myths. Two worlds.<br>One love of classical painting.'],['.gallery-end span:first-child','THE COLLECTION CONTINUES'],
    ['#about .micro','CHAPTER IV &nbsp; / &nbsp; THE ARTIST'],['#about h2','The art of<br><em>preserving beauty.</em>'],['.about-info > span','PRACTICE'],['#about .text-link span:last-child','CONTACT THE ARTIST'],
    ['.contact-top span:first-child','THE END &nbsp; / &nbsp; A NEW BEGINNING'],['.contact-main .micro','HAVE AN IDEA OR A QUESTION?'],['.contact-main h2','Let’s continue<br><em>the story together.</em>'],['.contact-main p','For collaborations, artistic projects<br>and discovering more work.'],['footer > a:last-child','BACK TO TOP ↑'],
    ['.lightbox-caption span:last-child','ACADEMIC COPY']
  ];
  const stored = new Map();
  function preferredLanguage(){
    try {const chosen=localStorage.getItem('exhibition-language');if(chosen==='ru'||chosen==='en')return chosen;} catch(e){}
    // Browser preference, not IP geolocation: language and optional region are coarse hints only.
    const locale=(navigator.language || 'en').replace('_','-').toLowerCase();
    const parts=locale.split('-'); const lang=parts[0]; const region=parts.find(p => /^[a-z]{2}$/.test(p) && p!==lang);
    const languages=['ru','uk','be','kk','ky','hy','az','tg','uz','tk'];
    const regions=['ru','by','kz','kg','am','az','tj','tm','uz','md','ua'];
    return languages.includes(lang) || regions.includes(region) ? 'ru' : 'en';
  }
  let language=preferredLanguage();
  function capture(){translations.forEach(([selector])=>document.querySelectorAll(selector).forEach(el=>stored.set(el,el.innerHTML)));}
  function apply(){
    translations.forEach(([selector,en])=>document.querySelectorAll(selector).forEach(el=>{ if(stored.has(el)) el.innerHTML=language==='en'?en:stored.get(el); }));
    document.documentElement.lang=language;
    document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===language)));
    document.querySelector('meta[name="description"]').content=language==='en'?'A digital exhibition of academic painting and stories from classical mythology.':'Цифровая выставка академической живописи и историй античной мифологии.';
    document.title=language==='en'?'Kristina Isaichik — digital exhibition':'Kristina Isaichik — цифровая выставка';
    const attrs = [
      ['.desktop-nav','aria-label','Главная навигация','Main navigation'],['#mobile-nav','aria-label','Мобильная навигация','Mobile navigation'],
      ['#icarus','aria-label','Глава первая: Падение Икара','Chapter one: The Lament for Icarus'],['#hercules','aria-label','Глава вторая: Геракл и Цербер','Chapter two: Hercules and Cerberus'],
      ['.lightbox','aria-label','Просмотр картины','Artwork viewer'],['.lightbox-close','aria-label','Закрыть','Close'],
      ['.hero-art img','alt','Падение Икара — академическая копия классического произведения','The Lament for Icarus — an academic copy of a classical painting'],
      ['#icarus .scene-painting img','alt','Падение Икара, академическая копия','The Lament for Icarus, an academic copy'],['#hercules .scene-painting img','alt','Геракл и Цербер, академическая копия','Hercules and Cerberus, an academic copy'],
      ['#icarus-work .art-button img','alt','Падение Икара, картина целиком','The Lament for Icarus, full painting'],['#hercules-work .art-button img','alt','Геракл и Цербер, картина целиком','Hercules and Cerberus, full painting']
    ];
    attrs.forEach(([selector,attr,ru,en])=>document.querySelectorAll(selector).forEach(el=>el.setAttribute(attr,language==='en'?en:ru)));
    document.querySelectorAll('.contact-badges').forEach(el=>el.setAttribute('aria-label',language==='en'?'Artist contacts':'Контакты художницы'));
  }
  function set(next){if(!['ru','en'].includes(next))return; language=next;try{localStorage.setItem('exhibition-language',next)}catch(e){};apply();document.dispatchEvent(new CustomEvent('exhibition:language',{detail:next}));}
  window.I18N={get language(){return language},capture,apply,set};
})();
