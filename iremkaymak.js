(() => {
  /* to make the code only work for home page and give wrong page error for other pages in console */
  const HOME_PAGE = (() => {
    const ok_Host = /(?:^|\.)e-bebek\.com$/i.test(location.host);
    const path = location.pathname.replace(/\/{2,}/g, '/');
    // at first I got errors for home page as well so I check the part after / in the pathname
    const homePagePath = /^\/(?:[a-z]{2}(?:-[A-Z]{2})?\/)?$/; // / or /xx/ or /xx-XX/
    const pathHome = ok_Host && homePagePath.test(path);
    if (!pathHome) console.log('wrong page');
    return pathHome;
  })();
  if (!HOME_PAGE) return;

  /* Configurations for the product list and container */
  const PRODUCTLIST_URL = 'https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json';
  const HEADER = 'Beğenebileceğinizi düşündüklerimiz';
  const LIST_PRODUCTS  = 'ebebek_products_v1';
  const LIST_FAVORITES = 'ebebek_favorites_v1';
  const GAP = 12;
  const PRODUCT_PER_PAGE = 5;       // num of products displayed per page

  /* Local storage helpers */
  const readLISTS  = (k, fb=null) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };
  const writeLISTS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const groupFavs  = () => new Set((readLISTS(LIST_FAVORITES, [])).map(String));
  const maintainFavs = (set) => writeLISTS(LIST_FAVORITES, [...set]);

  /* Data retrieval */
  async function getProductList() {
    const cached_Data = readLISTS(LIST_PRODUCTS);
    if (Array.isArray(cached_Data) && cached_Data.length) return cached_Data;

    const r = await fetch(PRODUCTLIST_URL, { method: 'GET', credentials: 'omit' });
    if (!r.ok) throw new Error('fetch failed ' + r.status);

    const product_data = await r.json();
    // FIX: use product_data (not undefined "data")
    const list = Array.isArray(product_data) ? product_data
      : (Array.isArray(product_data?.products) ? product_data.products : []);

    writeLISTS(LIST_PRODUCTS, list);
    return list;
  }

  /* Mounting under the banner and hero */
  function mountingAfterHero() {
    const picks = ['[class*="hero"]','[class*="slider"]','[class*="banner"]','.swiper,.swiper-container','main'];
    let hero = null;
    for (const s of picks) { const n = document.querySelector(s); if (n) { hero = n; break; } }
    const parent = hero?.parentElement || document.body;

    const host = document.createElement('section');
    host.id = 'ebebek-host';
    host.style.position = 'relative';
    host.style.zIndex = '2147483600';
    host.style.isolation = 'isolate';
    if (hero?.nextSibling) parent.insertBefore(host, hero.nextSibling); else parent.appendChild(host);
    return host;
  }

  /* CSS elements */
  function insertCSS() {
    if (document.getElementById('ebebek-carousel-style')) return;
    const style = `
      :root { --ebebek-gap:${GAP}px; --ebebek-card-w:220px; --ebebek-orange:#ff8a00; --ebebek-border:#f0e6da; --ebebek-muted:#6b7280; --ebebek-text:#222; }
      #ebebek-host *, #ebebek-host *::before, #ebebek-host *::after { box-sizing:border-box; }
      .ebebek-wrap { width:100%; margin:24px auto 16px; padding-top:16px; font-family:inherit; }
      .ebebek-ribbon { background:#fff7ee; border-radius:12px; padding:10px 16px; margin:0 8px 12px; font-weight:600; color:var(--ebebek-orange); font-size:14px; display:inline-flex; align-items:center; }
      .ebebek-rail { position:relative; overflow:hidden; padding:8px 44px; }
      .ebebek-track { display:flex; gap:var(--ebebek-gap); overflow-x:auto; scroll-behavior:smooth; padding-bottom:10px; }
      /* FIX: correct scrollbar pseudo elements (webkit) */
      .ebebek-track::-webkit-scrollbar{height:8px;}
      .ebebek-track::-webkit-scrollbar-thumb{background:#e6e0d7; border-radius:10px;}

      .ebebek-card { flex:0 0 var(--ebebek-card-w); min-width:var(--ebebek-card-w); background:#fff; border:1px solid var(--ebebek-border); border-radius:14px; box-shadow:0 2px 10px rgba(0,0,0,.06); padding:10px; position:relative; display:grid; align-content:start; }
      .ebebek-img{ width:100%; aspect-ratio:1/1; display:grid; place-items:center; margin-bottom:8px; }
      .ebebek-img img{ max-width:100%; max-height:100%; object-fit:contain; }
      .ebebek-title{ font-size:13px; font-weight:500; color:var(--ebebek-text); min-height:34px; margin-bottom:6px; }
      .ebebek-price{ display:flex; flex-wrap:wrap; align-items:baseline; gap:6px; margin-bottom:10px; }
      .ebebek-current{ font-weight:700; color:#222; font-size:14px; }
      .ebebek-original{ color:var(--ebebek-muted); text-decoration:line-through; font-size:12px; }
      .ebebek-discount{ background:rgba(255,138,0,.15); color:var(--ebebek-orange); border-radius:6px; padding:2px 6px; font-size:11px; font-weight:700; }

      .ebebek-add{ border:1px solid #ffb14b; background:#fff; color:var(--ebebek-orange); border-radius:999px; padding:8px 10px; font-size:12px; font-weight:700; cursor:pointer; }
      .ebebek-add:hover{ background:var(--ebebek-orange); color:#fff; }

      .ebebek-fav{ position:absolute; top:8px; right:8px; width:30px; height:30px; display:grid; place-items:center; border:1px solid var(--ebebek-border); border-radius:50%; background:#fff; cursor:pointer; font-size:16px; line-height:1; z-index:2; }
      .ebebek-fav[aria-pressed="true"]{ color:#fff; background:var(--ebebek-orange); border-color:var(--ebebek-orange); }

      .ebebek-arrow{ position:absolute; top:50%; transform:translateY(-50%); width:36px; height:36px; border-radius:50%; border:1px solid var(--ebebek-border); background:#fff; display:grid; place-items:center; cursor:pointer; box-shadow:0 2px 10px rgba(0,0,0,.08); z-index:3; }
      .ebebek-left{ left:6px; } .ebebek-right{ right:6px; }

      @media(max-width:991.98px){ :root{ --ebebek-card-w:calc((100% - var(--ebebek-gap)*2)/3); } }
      @media(max-width:767.98px){ :root{ --ebebek-card-w:calc((100% - var(--ebebek-gap))/2); } }
    `;
    const sty = document.createElement('style');
    sty.id = 'ebebek-carousel-style';
    sty.textContent = style;
    document.head.appendChild(sty);
  }

  /* FORMATTERS */
  const formatTL = (x) => Number(x).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
  const percentOff = (p, o) => (Number(o) > Number(p)) ? Math.round((1 - (Number(p)/Number(o))) * 100) : null;

  /* BUILD */
  function build(products) {
    const host = mountingAfterHero();
    insertCSS();

    const wrap = document.createElement('section'); wrap.className = 'ebebek-wrap';
    const header = document.createElement('div'); header.className='ebebek-ribbon'; header.textContent = HEADER;
    wrap.appendChild(header);

    const rail = document.createElement('div'); rail.className = 'ebebek-rail';
    const track = document.createElement('div'); track.className = 'ebebek-track';
    rail.appendChild(track);

    const left = document.createElement('button'); left.type='button'; left.className='ebebek-arrow ebebek-left';  left.textContent='‹';
    const right= document.createElement('button'); right.type='button'; right.className='ebebek-arrow ebebek-right'; right.textContent='›';
    rail.appendChild(left); rail.appendChild(right);

    // favorites init (Set)
    const favs = groupFavs();

    // cards
    for (const p of products) {
      const card = document.createElement('div'); card.className = 'ebebek-card';

      // heart button
      const favBtn = document.createElement('button');
      favBtn.type='button'; favBtn.className='ebebek-fav';
      const isOn = favs.has(String(p.id));
      favBtn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      favBtn.textContent = isOn ? '♥' : '♡';
      favBtn.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        const now = favBtn.getAttribute('aria-pressed') !== 'true';
        favBtn.setAttribute('aria-pressed', now ? 'true' : 'false');
        favBtn.textContent = now ? '♥' : '♡';
        now ? favs.add(String(p.id)) : favs.delete(String(p.id));
        maintainFavs(favs);
      }, true);
      card.appendChild(favBtn);

      // image
      const imageBox = document.createElement('div'); imageBox.className = 'ebebek-img';
      const image = new Image(); image.loading='lazy'; image.alt=(p.brand?p.brand+' - ':'')+(p.name||''); image.src=p.img||'';
      imageBox.appendChild(image); card.appendChild(imageBox);

      // title
      const title = document.createElement('div'); title.className='ebebek-title';
      title.textContent = (p.brand?p.brand+' - ':'') + (p.name||'');
      card.appendChild(title);

      // price block
      const priceTag = document.createElement('div'); priceTag.className='ebebek-price';
      const curr = document.createElement('span'); curr.className='ebebek-current'; curr.textContent = formatTL(p.price);
      priceTag.appendChild(curr);
      if (Number(p.original_price) > Number(p.price)) {
        const orig = document.createElement('span'); orig.className='ebebek-original'; orig.textContent = formatTL(p.original_price);
        priceTag.appendChild(orig);
        const pct = percentOff(p.price, p.original_price);
        if (pct) { const d = document.createElement('span'); d.className='ebebek-discount'; d.textContent = `%${pct}`; priceTag.appendChild(d); }
      }
      card.appendChild(priceTag);

      // add to cart (UI only)
      const add = document.createElement('button'); add.type='button'; add.className='ebebek-add'; add.textContent='Sepete Ekle';
      add.addEventListener('click', (e)=>{ e.preventDefault(); e.stopPropagation(); add.textContent='Eklendi ✓'; setTimeout(()=>add.textContent='Sepete Ekle',1200); }, true);
      card.appendChild(add);

      // open product link on card click
      card.addEventListener('click', () => { if (p.url) window.open(p.url, '_blank', 'noopener'); });

      track.appendChild(card);
    }

    /* Pagination for displaying static number of products per scroll */
    let pageIndex = 0;

    function computeMetrics() {
      if (window.innerWidth >= 992) {
        const inner = rail.clientWidth - 88; // 44px left + 44px right padding
        const cardW = Math.floor((inner - (PRODUCT_PER_PAGE - 1) * GAP) / PRODUCT_PER_PAGE);
        document.documentElement.style.setProperty('--ebebek-card-w', `${cardW}px`);
      }
      const first = track.children[0];
      const cw = first ? first.getBoundingClientRect().width : 0;
      const cardFull = cw + GAP;
      const perPage = (window.innerWidth >= 992) ? PRODUCT_PER_PAGE
                    : (window.innerWidth >= 768 ? 3 : 2);
      return { cardFull, perPage, count: track.children.length };
    }

    function scrollPage(idx) {
      const { cardFull, perPage, count } = computeMetrics();
      const maxPage = Math.max(0, Math.ceil(count / perPage) - 1);
      pageIndex = Math.max(0, Math.min(idx, maxPage));
      const x = Math.round(pageIndex * perPage * cardFull);
      track.scrollTo({ left: x, behavior: 'smooth' });
    }

    left .addEventListener('click', (e)=>{ e.preventDefault(); e.stopPropagation(); scrollPage(pageIndex - 1); }, true);
    right.addEventListener('click', (e)=>{ e.preventDefault(); e.stopPropagation(); scrollPage(pageIndex + 1); }, true);
    window.addEventListener('resize', () => scrollPage(pageIndex));

    // mount
    wrap.appendChild(rail);
    host.appendChild(wrap);

    requestAnimationFrame(() => {
      scrollPage(0);
      console.log('carousel ready');
    });
  }

  (async () => {
    let products;
    try { products = await getProductList(); }
    catch (e) { console.error(e); products = readLISTS(LIST_PRODUCTS, []); }
    if (!products || !products.length) return;
    build(products);
  })();
})();
