// Ports includes/header.php and includes/footer.php.
// Deliberate change from the PHP version: style.css/app.js/icons.svg are
// served as normal static assets (via Workers Assets, same URLs as before)
// instead of being read into the page with readfile() on every request.
// Same visual output, but cacheable by the browser/CDN instead of re-sent
// every page load. The icon sprite is still inlined in <head> though —
// that one's kept exactly as the PHP version did it, since same-page
// fragment `<use href="#icon-x">` references are what work reliably on
// older Android WebKit (relevant given the Oppo A15 rendering issues).
import { h } from '../lib/helpers';
import { icon } from '../lib/icons';
import { ICON_SPRITE } from '../lib/icon-sprite';
import { FOOTER_CSS } from './footer-css';

export interface CurrentUser {
  id: number;
  username: string;
  avatar_url: string | null;
  role: string;
}

export interface OgData {
  title?: string;
  description?: string;
  image?: string;
  image_width?: number;
  image_height?: number;
  url?: string;
  type?: string;
  site_name?: string;
}

export interface LayoutOptions {
  siteUrl: string;
  siteName: string;
  pageTitle?: string;
  pageDescription?: string;
  ogData?: OgData;
  currentPage: string; // basename without .php, e.g. "index", "browse"
  currentUser: CurrentUser | null;
  unreadCount: number;
  bannerEnabled?: boolean;
  bannerMessage?: string;
  bannerType?: 'info' | 'success' | 'warning' | 'error';
  requestUrl: string; // full request URL, for canonical / og:url fallback
}

const BANNER_COLORS: Record<string, string> = { info: 'rgba(33,150,243,.15)', success: 'rgba(76,175,80,.15)', warning: 'rgba(255,193,7,.15)', error: 'rgba(244,67,54,.15)' };
const BANNER_BORDERS: Record<string, string> = { info: 'rgba(33,150,243,.4)', success: 'rgba(76,175,80,.4)', warning: 'rgba(255,193,7,.4)', error: 'rgba(244,67,54,.4)' };
const BANNER_ICONS: Record<string, string> = { info: 'ℹ️', success: '✅', warning: '⚠️', error: '🚨' };

export function renderHeader(o: LayoutOptions): string {
  const og = o.ogData;
  const ogBlock = og && og.title
    ? `
<meta property="og:title" content="${h(og.title)}">
<meta property="og:description" content="${h(og.description ?? '')}">
<meta property="og:image" content="${h(og.image ?? '')}">
<meta property="og:image:width" content="${og.image_width ?? 1200}">
<meta property="og:image:height" content="${og.image_height ?? 630}">
<meta property="og:image:alt" content="${h(og.title)}">
<meta property="og:url" content="${h(og.url ?? o.requestUrl)}">
<meta property="og:type" content="${h(og.type ?? 'website')}">
<meta property="og:site_name" content="${h(og.site_name ?? o.siteName)}">
<meta property="og:locale" content="en_US">
${og.type === 'video.episode' ? `
<meta property="og:video" content="${h(og.url ?? '')}">
<meta property="og:video:type" content="text/html">
<meta property="og:video:width" content="1280">
<meta property="og:video:height" content="720">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${h(og.title)}">
<meta name="twitter:description" content="${h(og.description ?? '')}">
<meta name="twitter:image" content="${h(og.image ?? '')}">
<meta name="twitter:site" content="@AninetBox">
<meta name="theme-color" content="#7c3aed">`
    : `
<meta property="og:title" content="${h(o.siteName)}.co">
<meta property="og:description" content="Watch all anime subbed & dubbed Ad-free on AninetBox!">
<meta property="og:site_name" content="${h(o.siteName)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${h(o.requestUrl)}">
<meta property="og:image" content="${o.siteUrl}/assets/img/site-img/embed.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${h(o.siteName)}.co">
<meta name="twitter:description" content="Watch all anime subbed & dubbed Ad-free on AninetBox!">
<meta name="twitter:image" content="${o.siteUrl}/assets/img/site-img/embed.png">
<meta name="theme-color" content="#7c3aed">`;

  const bannerBlock = o.bannerEnabled && o.bannerMessage
    ? `<div style="padding:10px 20px;font-size:0.88rem;text-align:center;background:${BANNER_COLORS[o.bannerType ?? 'info']};border-bottom:1px solid ${BANNER_BORDERS[o.bannerType ?? 'info']};color:var(--text-primary);">${BANNER_ICONS[o.bannerType ?? 'info']} ${h(o.bannerMessage)}</div>`
    : '';

  const cu = o.currentUser;
  const userNavBlock = cu
    ? `
    <div class="dropdown" id="notif-dropdown-wrap">
      <div class="notif-bell ${o.unreadCount > 0 ? 'has-unread' : ''}" id="notif-bell" title="Notifications">
        ${icon('bell', 'icon-medium')}
        ${o.unreadCount > 0
          ? `<span class="notif-badge" id="notif-badge">${o.unreadCount > 99 ? '99+' : o.unreadCount}</span>`
          : `<span class="notif-badge" id="notif-badge" style="display:none;">0</span>`}
      </div>
      <div class="notif-dropdown" id="notif-panel">
        <div class="notif-dropdown-header">
          <h4>${icon('bell', 'icon-small')} NOTIFICATIONS</h4>
          <button onclick="markAllRead()" class="btn btn-ghost btn-sm" style="font-size:0.75rem;padding:3px 10px;">${icon('check', 'icon-small')} All read</button>
        </div>
        <div class="notif-list" id="notif-list"><div class="notif-empty"><span>${icon('bell', 'icon-large')}</span>Loading...</div></div>
        <div class="notif-footer"><a href="${o.siteUrl}/notifications">${icon('arrow-right', 'icon-small')} View all notifications →</a></div>
      </div>
    </div>
    <div class="dropdown">
      <div class="nav-avatar" title="${h(cu.username)}">
        ${cu.avatar_url ? `<img src="${h(cu.avatar_url)}" alt="avatar">` : icon('user', 'icon-medium')}
      </div>
      <div class="dropdown-menu">
        <a href="${o.siteUrl}/u/${h(cu.username)}">${icon('user', 'icon-small')} My Profile</a>
        <a href="${o.siteUrl}/profile">${icon('edit', 'icon-small')} Edit Profile</a>
        <a href="${o.siteUrl}/mylist">${icon('list', 'icon-small')} My List</a>
        <a href="${o.siteUrl}/points"><span aria-hidden="true" style="display:inline-block;width:1.1em;text-align:center">✦</span> Points Store</a>
        <a href="${o.siteUrl}/announcements">${icon('megaphone', 'icon-small')} Announcements</a>
        <a href="${o.siteUrl}/bug-reports">${icon('alert', 'icon-small')} Bug Reports</a>
        <a href="${o.siteUrl}/favorites">${icon('heart', 'icon-small')} Favorites</a>
        <a href="${o.siteUrl}/importexport">${icon('box', 'icon-small')} Import / Export</a>
        ${(cu.role === 'admin' || cu.role === 'owner') ? `<div class="dropdown-divider"></div><a href="${o.siteUrl}/admin/index.php">${icon('shield', 'icon-small')} Admin Panel</a>` : ''}
        <div class="dropdown-divider"></div>
        <a href="${o.siteUrl}/logout">${icon('logout', 'icon-small')} Logout</a>
      </div>
    </div>`
    : ``;

  const active = (p: string) => (o.currentPage === p ? 'active' : '');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>${h(o.pageTitle ?? o.siteName)} — AninetBox</title>
<meta name="description" content="${h(og?.description ?? o.pageDescription ?? 'Watch all anime subbed & dubbed Ad-free on AninetBox!')}">
<meta name="application-name" content="AninetBox">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;800&family=Exo+2:wght@300;400;500;600&display=swap" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;800&family=Exo+2:wght@300;400;500;600&family=Outfit:wght@300;400;500;600;700;800;900&display=swap"></noscript>
<link rel="stylesheet" href="${o.siteUrl}/assets/css/style.css">
${(() => {
  const pageCss: Record<string, string> = {
    anime: 'anime',
    mylist: 'mylist',
    profile: 'profile',
    importexport: 'importexport',
    browse: 'browse',
  };
  const cssName = pageCss[o.currentPage];
  return cssName ? `<link rel="stylesheet" href="${o.siteUrl}/assets/css/${cssName}.css">` : '';
})()}
<link rel="stylesheet" href="${o.siteUrl}/assets/css/anivexa-theme.css?v=2">
<link rel="icon" type="image/png" href="${o.siteUrl}/assets/img/site-img/aninetbox-logo.png">
<link rel="canonical" href="${h(og?.url ?? o.requestUrl)}">
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "AninetBox",
  "url": "https://www.anivault.co",
  "description": "Watch all anime subbed & dubbed Ad-free on AninetBox!"
}
</script>
<script>window.__siteUrl = '${o.siteUrl}';</script>
<script src="${o.siteUrl}/assets/js/app.js" defer></script>
${ogBlock}
<style>
#av-page-loader{position:fixed;inset:0;z-index:99999;background:#0a0a0f;display:block;opacity:1;visibility:visible;pointer-events:auto;transition:opacity .22s ease,visibility .22s ease;overflow:hidden;}
#av-page-loader.av-loader-hidden{opacity:0;visibility:hidden;pointer-events:none;}
.av-skeleton{width:min(1180px,calc(100% - 32px));margin:0 auto;padding:18px 0 40px}.av-skel-bar,.av-skel-line,.av-skel-poster,.av-skel-card{position:relative;overflow:hidden;background:rgba(255,255,255,.065)}.av-skel-bar::after,.av-skel-line::after,.av-skel-poster::after,.av-skel-card::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 20%,rgba(255,255,255,.07) 50%,transparent 80%);transform:translateX(-100%);animation:avSkeletonShimmer 1.25s ease-in-out infinite}.av-skel-head{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:8px 0 24px}.av-skel-logo{width:118px;height:27px;border-radius:8px}.av-skel-actions{display:flex;gap:8px}.av-skel-action{width:70px;height:30px;border-radius:9px}.av-skel-hero{height:190px;border-radius:18px;margin-bottom:25px}.av-skel-title{width:210px;height:24px;border-radius:7px;margin-bottom:14px}.av-skel-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px}.av-skel-poster{aspect-ratio:2/3;border-radius:12px}.av-skel-card{height:13px;border-radius:5px;margin-top:9px;width:78%}.av-skel-card.small{width:55%;height:10px;margin-top:7px}@keyframes avSkeletonShimmer{100%{transform:translateX(100%)}}@media(max-width:800px){.av-skel-grid{grid-template-columns:repeat(4,minmax(0,1fr))}.av-skel-hero{height:155px}}@media(max-width:520px){.av-skeleton{width:calc(100% - 20px)}.av-skel-actions{display:none}.av-skel-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.av-skel-hero{height:125px}.av-skel-title{width:160px}}
/* Episode-count skeleton — shown only when we have nothing cached yet to
   display, while the real count loads in the background (see ep_count.php). */
.eps-skel{display:inline-block;width:58px;height:11px;border-radius:4px;background:rgba(255,255,255,.09);position:relative;overflow:hidden;vertical-align:middle;}
.eps-skel::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(124,58,237,.18),transparent);animation:epsSkelShimmer 1.5s ease-in-out infinite;}
@keyframes epsSkelShimmer{0%{transform:translateX(-120%);}100%{transform:translateX(120%);}}
</style>
<script>
(function(){
  function getLoader(){ return document.getElementById('av-page-loader'); }

  function dismissLoader(){
    var l=getLoader();
    if(!l)return;
    l._done=true;
    l.classList.add('av-loader-hidden');
    clearTimeout(l._safety);
  }

  // Kept separate from dismissLoader so a click can re-show it even after
  // this page's own load already hid it. The node is never removed from
  // the DOM (unlike the old version) specifically so it stays available
  // to be re-shown here.
  function showLoader(){
    var l=getLoader();
    if(!l)return;
    l._done=false;
    l.classList.remove('av-loader-hidden');
    // Safety net: if the click/submit gets cancelled somewhere (validation
    // error, confirm() decline, etc.) and no real navigation happens,
    // don't leave the user stuck staring at the loader forever.
    clearTimeout(l._safety);
    l._safety=setTimeout(dismissLoader,8000);
  }

  if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded',dismissLoader); } else { dismissLoader(); }
  setTimeout(dismissLoader,3000);
  window.__dismissLoader=dismissLoader;
  window.__showLoader=showLoader;

  function isRealNav(a){
    if(!a) return false;
    if(a.target && a.target!=='' && a.target!=='_self') return false;
    if(a.hasAttribute('download')) return false;
    if(a.dataset && a.dataset.noLoader!==undefined) return false;
    var href=a.getAttribute('href');
    if(!href || href.charAt(0)==='#') return false;
    if(/^(javascript:|mailto:|tel:)/i.test(href)) return false;
    try{
      var url=new URL(href, window.location.href);
      if(url.origin!==window.location.origin) return false;
      // Same path+query, only the #hash differs => in-page jump, not a real load.
      if(url.pathname===window.location.pathname && url.search===window.location.search && url.hash) return false;
    }catch(_e){ return false; }
    return true;
  }

  // Capture phase so this runs before any handler's stopPropagation() can
  // hide the click from us (e.g. the dropdown-menu click-outside guard).
  // The actual "did something cancel this?" check happens a tick later,
  // once every bubble-phase handler (including AJAX forms/links that call
  // preventDefault) has had a chance to run.
  document.addEventListener('click', function(e){
    if(e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if(!isRealNav(a)) return;
    setTimeout(function(){ if(!e.defaultPrevented) showLoader(); }, 0);
  }, true);

  document.addEventListener('submit', function(e){
    var f=e.target;
    if(!(f instanceof HTMLFormElement)) return;
    if(f.target && f.target!=='' && f.target!=='_self') return;
    if(f.dataset && f.dataset.noLoader!==undefined) return;
    setTimeout(function(){ if(!e.defaultPrevented) showLoader(); }, 0);
  }, true);

  // Back/forward restored straight from bfcache without a real reload —
  // make sure a loader left visible before navigating away doesn't linger.
  window.addEventListener('pageshow', function(e){ if(e.persisted) dismissLoader(); });
})();
</script>
</head>
<body>
<div id="av-page-loader" aria-hidden="true">
  <div class="av-skeleton">
    <div class="av-skel-head"><div class="av-skel-bar av-skel-logo"></div><div class="av-skel-actions"><div class="av-skel-bar av-skel-action"></div><div class="av-skel-bar av-skel-action"></div></div></div>
    <div class="av-skel-bar av-skel-hero"></div>
    <div class="av-skel-line av-skel-title"></div>
    <div class="av-skel-grid">
      <div><div class="av-skel-poster"></div><div class="av-skel-card"></div><div class="av-skel-card small"></div></div>
      <div><div class="av-skel-poster"></div><div class="av-skel-card"></div><div class="av-skel-card small"></div></div>
      <div><div class="av-skel-poster"></div><div class="av-skel-card"></div><div class="av-skel-card small"></div></div>
      <div><div class="av-skel-poster"></div><div class="av-skel-card"></div><div class="av-skel-card small"></div></div>
      <div><div class="av-skel-poster"></div><div class="av-skel-card"></div><div class="av-skel-card small"></div></div>
      <div><div class="av-skel-poster"></div><div class="av-skel-card"></div><div class="av-skel-card small"></div></div>
    </div>
  </div>
</div>
${ICON_SPRITE}
${bannerBlock}
<div id="toast-container"></div>

<nav class="navbar">
  <button class="nav-hamburger" id="nav-hamburger" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
  <a href="${o.siteUrl}/" class="nav-logo"><img src="${o.siteUrl}/assets/img/site-img/aninetbox-logo.png" alt="AninetBox" width="26" height="26" style="border-radius:6px;vertical-align:middle;margin-right:6px;">Ani<span>netBox</span></a>
  <ul class="nav-links">
    <li><a href="${o.siteUrl}/" class="${active('index')}">${icon('home', 'icon-small')} Home</a></li>
    <li><a href="${o.siteUrl}/browse" class="${active('browse')}">${icon('search', 'icon-small')} Browse</a></li>
    <li><a href="${o.siteUrl}/seasonal" class="${active('seasonal')}">${icon('fire', 'icon-small')} Seasonal</a></li>
    <li><a href="${o.siteUrl}/top" class="${active('top')}">${icon('trophy', 'icon-small')} Top</a></li>
    <li><a href="${o.siteUrl}/schedule" class="${active('schedule')}">${icon('calendar', 'icon-small')} Schedule</a></li>

  </ul>
  <form id="nav-search-form" class="nav-search">
    <input type="text" placeholder="Search anime..." name="q" autocomplete="off">
    <button type="submit">${icon('search', 'icon-small')}</button>
  </form>
  <button class="nav-search-icon" id="nav-search-icon" aria-label="Search">${icon('search', 'icon-small')}</button>
  <div class="nav-user">${userNavBlock}</div>
</nav>

<script>
window.__loggedIn = ${cu ? 'true' : 'false'};
window.__siteUrl  = '${o.siteUrl}';
window.__currentPage = '${o.currentPage}';
</script>

<div class="mobile-menu" id="mobile-menu">
  <form class="mobile-search" id="mobile-search-form">
    <input type="text" placeholder="Search anime..." name="q" autocomplete="off">
    <button type="submit">${icon('search', 'icon-small')}</button>
  </form>
  <a href="${o.siteUrl}/" class="${active('index')}">${icon('home', 'icon-small')} Home</a>
  <a href="${o.siteUrl}/browse" class="${active('browse')}">${icon('search', 'icon-small')} Browse</a>
  <a href="${o.siteUrl}/seasonal" class="${active('seasonal')}">${icon('fire', 'icon-small')} Seasonal</a>
  <a href="${o.siteUrl}/top" class="${active('top')}">${icon('trophy', 'icon-small')} Top Anime</a>
  <a href="${o.siteUrl}/schedule" class="${active('schedule')}">${icon('calendar', 'icon-small')} Schedule</a>
  ${cu ? `
  <a href="${o.siteUrl}/mylist" class="${active('mylist')}">${icon('list', 'icon-small')} My List</a>
  <a href="${o.siteUrl}/points" class="${active('points')}"><span aria-hidden="true" style="display:inline-block;width:1.1em;text-align:center">✦</span> Points Store</a>
  <div class="mobile-menu-divider"></div>
  <a href="${o.siteUrl}/u/${h(cu.username)}">${icon('user', 'icon-small')} My Profile</a>
  <a href="${o.siteUrl}/profile">${icon('edit', 'icon-small')} Edit Profile</a>
  <a href="${o.siteUrl}/favorites">${icon('heart', 'icon-small')} Favorites</a>
  <a href="${o.siteUrl}/importexport">${icon('box', 'icon-small')} Import / Export</a>
  ${(cu.role === 'admin' || cu.role === 'owner') ? `<div class="mobile-menu-divider"></div><a href="${o.siteUrl}/admin/index.php">${icon('shield', 'icon-small')} Admin Panel</a>` : ''}
  <div class="mobile-menu-divider"></div>
  <a href="${o.siteUrl}/logout">${icon('logout', 'icon-small')} Logout</a>` : ``}
</div>

<div class="search-popup-overlay" id="search-popup-overlay">
  <div class="search-popup" id="search-popup">
    <form id="search-popup-form" class="search-popup-form">
      <button type="button" class="search-popup-back" id="search-popup-close" aria-label="Close search">${icon('arrow-left', 'icon-medium')}</button>
      <input type="text" id="search-popup-input" placeholder="Search anime..." name="q" autocomplete="off">
      <button type="submit" class="search-popup-submit" aria-label="Submit search">${icon('search', 'icon-medium')}</button>
    </form>
  </div>
</div>

<div class="modal-overlay" id="add-to-list-modal">
  <div class="modal">
    <div class="modal-header">
      <h3 id="modal-title">${icon('plus', 'icon-small')} Add to List</h3>
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <button type="button" class="btn btn-danger btn-sm" id="modal-delete-btn" style="display:none; gap:0.3em; padding:0.3em 0.65em; font-size:0.8rem;" onclick="deleteFromList()">${icon('trash', 'icon-small')} Delete</button>
        <button class="modal-close">${icon('x', 'icon-medium')}</button>
      </div>
    </div>
    <div class="modal-body">
      <form id="add-to-list-form">
        <input type="hidden" name="anime_id" id="al_anime_id">
        <input type="hidden" name="anime_title" id="al_anime_title">
        <input type="hidden" name="anime_image" id="al_anime_image">
        <input type="hidden" name="anime_episodes" id="al_anime_eps">
        <input type="hidden" name="score" id="al_score" value="">
        <div class="form-group">
          <label class="form-label">Status</label>
          <select name="status" id="al_status" class="form-control">
            <option value="plan_to_watch">${icon('plantowatch', 'icon-small')} Planning</option>
            <option value="watching">${icon('watching', 'icon-small')} Watching</option>
            <option value="completed">${icon('completed', 'icon-small')} Completed</option>
            <option value="on_hold">${icon('onhold', 'icon-small')} On Hold</option>
            <option value="dropped">${icon('dropped', 'icon-small')} Dropped</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Episodes Watched</label>
          <input type="number" id="al_watched" name="episodes_watched" class="form-control" min="0" value="0" placeholder="0">
        </div>
        <div class="form-group">
          <label class="form-label">Score (1–10)</label>
          <div class="score-input" data-target="al_score">
            ${Array.from({ length: 10 }, (_, i) => i + 1).map((i) => `<button type="button" class="score-btn" data-score="${i}">${i}</button>`).join('')}
          </div>
        </div>
        <div class="flex gap-1">
          <button type="submit" class="btn btn-primary" style="flex:1">${icon('check', 'icon-small')} Save to List</button>
          <button type="button" class="btn btn-ghost" onclick="closeModal('add-to-list-modal')">${icon('x', 'icon-small')} Cancel</button>
        </div>
      </form>
    </div>
  </div>
</div>

<main class="page-content">`;
}

export function renderFooter(o: { siteUrl: string; currentUser: CurrentUser | null }): string {
  const cu = o.currentUser;
  const year = new Date().getUTCFullYear();
  return `
</main>

<style>${FOOTER_CSS}</style>

<footer class="footer">
  <div class="footer-grid">
    <div class="footer-col">
      <div class="footer-logo"><img src="${o.siteUrl}/assets/img/site-img/aninetbox-logo.png" alt="AninetBox" class="footer-logo-img" width="28" height="28" loading="lazy" style="border-radius:6px;"> Ani<span>netBox</span></div>
      <p class="footer-about">Free & Ad-free anime streaming platform</p>
    </div>
    <div class="footer-col">
      <h4 class="footer-heading">Navigate</h4>
      <ul class="footer-links">
        <li><a href="${o.siteUrl}/">${icon('home', 'icon-inline')} Home</a></li>
        <li><a href="${o.siteUrl}/browse">${icon('search', 'icon-inline')} Browse</a></li>
        <li><a href="${o.siteUrl}/seasonal">${icon('fire', 'icon-inline')} Seasonal</a></li>
        <li><a href="${o.siteUrl}/top">${icon('trophy', 'icon-inline')} Top Anime</a></li>
        <li><a href="${o.siteUrl}/schedule">${icon('calendar', 'icon-inline')} Schedule</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h4 class="footer-heading">Your Vault</h4>
      <ul class="footer-links">
        ${cu ? `
        <li><a href="${o.siteUrl}/mylist">${icon('list', 'icon-inline')} My List</a></li>
        <li><a href="${o.siteUrl}/favorites">${icon('heart', 'icon-inline')} Favorites</a></li>
        <li><a href="${o.siteUrl}/profile">${icon('edit', 'icon-inline')} Edit Profile</a></li>
        <li><a href="${o.siteUrl}/importexport">${icon('box', 'icon-inline')} Import / Export</a></li>` : ``}
      </ul>
    </div>
    <div class="footer-col">
      <h4 class="footer-heading">Info</h4>
      <ul class="footer-links">
        <li><a href="${o.siteUrl}/announcements">${icon('megaphone', 'icon-inline')} Announcements</a></li>
        <li><a href="${o.siteUrl}/terms">${icon('terms', 'icon-inline')} Terms of Use</a></li>
        <li><a href="${o.siteUrl}/privacy">${icon('shield', 'icon-inline')} Privacy Policy</a></li>
        ${cu ? `<li><a href="${o.siteUrl}/bug-reports">${icon('alert', 'icon-inline')} Report a Bug</a></li>` : ``}
        <li><a href="mailto:abdullahalmahim585@gmail.com">${icon('mail', 'icon-inline')} Contact</a></li>
      </ul>
    </div>
  </div>
  <div class="footer-bottom">
    <div class="footer-bottom-left"><span>© ${year} AninetBox. All rights reserved.</span></div>
    <span>Made with ♥ for anime fans</span>
  </div>
</footer>

<script>
(function () {
  const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  function fmt(ts) {
    const nowSec = Date.now() / 1000;
    const diff   = Math.floor(nowSec - ts);
    const d      = new Date(ts * 1000);
    if (diff < 60)     return 'just now';
    if (diff < 3600)   return Math.floor(diff / 60) + 'm ago';
    if (diff < 86400)  return Math.floor(diff / 3600) + 'h ago';
    if (diff < 604800) return Math.floor(diff / 86400) + 'd ago';
    return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: userTz }).format(d);
  }
  function updateAll() {
    document.querySelectorAll('time.local-ts[data-ts]').forEach(el => {
      const ts = parseInt(el.getAttribute('data-ts'), 10);
      if (!isNaN(ts)) el.textContent = fmt(ts);
    });
  }
  updateAll();
  setInterval(updateAll, 60000);
})();
</script>
<script>
if (window.__dismissLoader) window.__dismissLoader();
</script>
</body>
</html>`;
}
