(() => {
  const config = window.EXHIBITION;
  const works = config.works;
  const t = window.I18N;
  const isEn = () => t.language === 'en';
  const localized = work => isEn() && work.en ? {...work, ...work.en} : work;
  const byId = id => {const work=works.find(item => item.id === id); return work && localized(work)};
  const escape = s => String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const instagramIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.6" cy="6.5" r="1" fill="currentColor" stroke="none"></circle></svg>';
  const mailIcon = '<svg class="mail-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="1.5"></rect><path d="M3.5 6.5l8.5 7 8.5-7"></path></svg>';
  t.capture();
  function renderDynamic(){
    const en=isEn();
    document.querySelector('#gallery-grid').innerHTML = works.map(item => {const w=localized(item);return `<article class="gallery-card"><button data-work="${escape(w.id)}" aria-label="${en?'Enlarge':'Увеличить картину'} ${escape(w.title)}"><img src="${escape(w.image)}" width="${Number(w.width)}" height="${Number(w.height)}" alt="${escape(w.title)}" loading="lazy"></button><div class="gallery-card-info"><div><h3>${escape(w.title)}</h3><p>${escape(w.type)}<br>${escape(w.description)}</p></div><span>${escape(w.number)} &nbsp; ↗︎</span></div></article>`}).join('');
    if(config.artistName){document.querySelectorAll('.brand > span:last-child').forEach(el=>{el.innerHTML=`${escape(config.artistName)} <small>${en?'ARTIST · DIGITAL EXHIBITION':'ХУДОЖНИЦА · ЦИФРОВАЯ ВЫСТАВКА'}</small>`});}
    document.querySelectorAll('.brand').forEach(el=>el.setAttribute('aria-label',en?'Back to the beginning':'На главную'));
    const bio=en ? (config.artistBioEn || config.artistBio) : config.artistBio;
    if(bio || config.education || config.experience) document.querySelector('#artist-bio').textContent = [bio, en ? config.educationEn : config.education, en ? config.experienceEn : config.experience].filter(Boolean).join(' ');
    document.querySelector('#artist-techniques').textContent = (en && config.techniquesEn) || config.techniques;
    works.forEach(item=>{
      const w=localized(item), panel=document.querySelector(`[data-details="${CSS.escape(w.id)}"]`);if(!panel)return;
      panel.closest('.feature-copy').querySelector('p').textContent=w.description;
      const labels=en?['ORIGINAL','TYPE','MEDIUM','DIMENSIONS','FRAMING','STATUS ON ARTIST’S SITE']:['ОРИГИНАЛ','ТИП РАБОТЫ','МАТЕРИАЛ','РАЗМЕР','ОФОРМЛЕНИЕ','СТАТУС НА САЙТЕ'];
      const values=[w.sourceTitle,w.type,w.medium,w.dimensions,w.framing,w.status];
      panel.innerHTML=labels.map((label,i)=>values[i]?`<div class="detail-row"><span>${escape(label)}</span><strong>${escape(values[i])}</strong></div>`:'').join('');
      const art=document.querySelector(`#${CSS.escape(w.id)}-work .art-button`);if(art)art.setAttribute('aria-label',`${en?'Enlarge':'Увеличить картину'} ${w.title}`);
    });
    const badgeLinks=[config.email && {label:config.email,href:`mailto:${config.email}`,icon:'mail',aria:`${en?'Email':'Электронная почта'}: ${config.email}`},config.instagram && {label:'RU',href:config.instagram,icon:'instagram',aria:`Instagram RU ${config.instagramHandle || ''}`},config.otherSocial && {label:'EN',href:config.otherSocial,icon:'instagram',aria:`Instagram EN ${config.otherSocialHandle || ''}`}].filter(Boolean);
    document.querySelectorAll('.contact-badges').forEach(container=>{container.replaceChildren();badgeLinks.forEach(link=>{const a=document.createElement('a');a.className='contact-badge';a.href=link.href;a.setAttribute('aria-label',link.aria);a.title=link.aria;if(!link.href.startsWith('mailto:')){a.target='_blank';a.rel='noopener noreferrer'}const icon=document.createElement('span');icon.className='badge-icon';icon.setAttribute('aria-hidden','true');icon.innerHTML=link.icon==='mail'?mailIcon:instagramIcon;const text=document.createElement('span');text.textContent=link.label;a.append(icon,text);container.append(a)})});
    const links=[config.email && {label:config.email,href:`mailto:${config.email}`},config.instagram && {label:'INSTAGRAM RU',href:config.instagram,icon:true,aria:`Instagram RU ${config.instagramHandle || ''}`},config.otherSocial && {label:'INSTAGRAM EN',href:config.otherSocial,icon:true,aria:`Instagram EN ${config.otherSocialHandle || ''}`},config.shop && {label:en?'ARTIST’S WEBSITE ↗︎':'САЙТ ХУДОЖНИЦЫ ↗︎',href:config.shop}].filter(Boolean);
    const contact=document.querySelector('#contact-links');contact.replaceChildren();
    if(links.length){links.forEach(link=>{const a=document.createElement('a');a.href=link.href;if(link.aria){a.setAttribute('aria-label',link.aria);a.title=link.aria}if(link.icon){a.innerHTML=instagramIcon;const text=document.createElement('span');text.textContent=link.label;a.append(text)}else a.textContent=link.label;if(!link.href.startsWith('mailto:')){a.target='_blank';a.rel='noopener noreferrer'}contact.append(a)})}else{contact.innerHTML=`<span class="empty-contact">${en?'Contact details and links will be added by the artist.':'Контактная информация и ссылки будут добавлены художницей.'}</span>`}
    const portrait=document.querySelector('.about-emblem img');if(portrait)portrait.alt=en?`Artist ${config.artistName || ''}`:`Художница ${config.artistName || ''}`;
    const menu=document.querySelector('.menu-toggle'),open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-label',en?(open?'Close menu':'Open menu'):(open?'Закрыть меню':'Открыть меню'));
  }
  t.apply();renderDynamic();
  // The gallery is loaded from the server so works added in the admin panel appear without editing config.js.
  fetch('/api/works').then(response=>response.ok?response.json():Promise.reject()).then(items=>{if(Array.isArray(items)){works.splice(0,works.length,...items);renderDynamic();if(typeof schedule==='function')schedule();}}).catch(()=>{});
  // Contact links are editable in the admin panel and stored server-side, so we
  // override the config.js values with the latest saved settings.
  fetch('/api/settings').then(response=>response.ok?response.json():Promise.reject()).then(s=>{if(s&&typeof s==='object'){['email','instagram','instagramHandle','otherSocial','otherSocialHandle','shop'].forEach(k=>{if(k in s)config[k]=s[k]});renderDynamic();}}).catch(()=>{});
  document.querySelectorAll('[data-language]').forEach(button=>button.addEventListener('click',()=>t.set(button.dataset.language)));
  document.addEventListener('exhibition:language',()=>{renderDynamic();schedule()});
  if(config.artistPhoto){const img=document.createElement('img');img.src=config.artistPhoto;img.alt=config.artistName ? `${isEn()?'Artist':'Художница'} ${config.artistName}` : (isEn()?'Artist portrait':'Портрет художницы');img.loading='lazy';document.querySelector('.about-emblem').append(img);}
  const dialog = document.querySelector('.lightbox');
  let opener;
  document.addEventListener('click', e => {const button=e.target.closest('[data-work]');if(!button)return;const work=byId(button.dataset.work);if(!work)return;opener=button;dialog.querySelector('img').src=work.original;dialog.querySelector('img').alt=work.title+(isEn()?' — an academic copy':' — академическая копия');dialog.querySelector('.lightbox-caption span').textContent=work.title;dialog.showModal();document.body.style.overflow='hidden';dialog.querySelector('.lightbox-close').focus()});
  const closeDialog=()=>dialog.close();document.querySelector('.lightbox-close').addEventListener('click',closeDialog);dialog.addEventListener('click',e=>{if(e.target===dialog)closeDialog()});dialog.addEventListener('close',()=>{document.body.style.overflow='';if(opener)opener.focus()});
  const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.mobile-nav');
  menu.addEventListener('click',()=>{let open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',isEn()?(open?'Close menu':'Open menu'):(open?'Закрыть меню':'Открыть меню'));nav.classList.toggle('open',open)});
  nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label',isEn()?'Open menu':'Открыть меню')}});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
  const stories=[...document.querySelectorAll('.story')].map(el=>({el,bg:el.querySelector('.scene-bg'),copies:[...el.querySelectorAll('.scene-copy')],painting:el.querySelector('.scene-painting'),step:el.querySelector('.scene-step')}));
  let ticking=false;
  function update(){
    ticking=false;
    let max=document.documentElement.scrollHeight-innerHeight;document.querySelector('.progress span').style.width=(max>0?100*scrollY/max:0)+'%';
    if(reduced.matches)return;
    stories.forEach(s=>{
      const rect=s.el.getBoundingClientRect(); if(rect.bottom < -100 || rect.top > innerHeight+100)return;
      const p=clamp(-rect.top/(rect.height-innerHeight));
      const first=1-smooth(.18,.25,p), second=smooth(.26,.32,p)*(1-smooth(.51,.57,p)), third=smooth(.60,.67,p);
      [first,second,third].forEach((o,i)=>{s.copies[i].style.opacity=o;s.copies[i].style.transform=`translate3d(0,${(1-o)*24}px,0)`});
      // Smooth, reversible camera travel based only on scroll position.
      s.bg.style.transform=`scale(${1.06+p*.17}) translate3d(0,${-p*2.5}%,0)`;
      const appear=smooth(.52,.70,p), zoom=smooth(.60,.79,p), retreat=smooth(.80,1,p);
      s.painting.style.opacity=appear;
      s.painting.style.transform=`translate3d(0,${(1-appear)*9}%,0) scale(${.88+zoom*.17-retreat*.10})`;
      s.step.textContent=p<.27?'01 / 03':p<.62?'02 / 03':'03 / 03';
    });
  }
  function schedule(){if(!ticking){requestAnimationFrame(update);ticking=true}}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});reduced.addEventListener?.('change',()=>{if(reduced.matches)stories.forEach(s=>{s.bg.style.transform='';s.painting.style.transform='';s.painting.style.opacity='';s.copies.forEach(c=>{c.style.opacity='';c.style.transform=''})});schedule()});update();
})();
