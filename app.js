// app.js — авторизация + вкладки + SW
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

const $ = s => document.querySelector(s);
const loginBtn = $('#loginBtn');
const logoutBtn = $('#logoutBtn');
const avatarEl = $('#userAvatar');
const userNameEl = $('#userName');

async function login() {
  try { await signInWithPopup(auth, provider); }
  catch(e) { await signInWithRedirect(auth, provider); }
}
function logout(){ signOut(auth); }

if (loginBtn) loginBtn.addEventListener('click', login);
if (logoutBtn) logoutBtn.addEventListener('click', logout);

onAuthStateChanged(auth, u => {
  const authed = !!u;
  document.documentElement.classList.toggle('authed', authed);
  if (authed) {
    loginBtn.hidden = true;
    logoutBtn.hidden = false;
    if (avatarEl) { avatarEl.hidden=false; avatarEl.src=u.photoURL || ''; }
    if (userNameEl) userNameEl.textContent = u.displayName || u.email;
  } else {
    loginBtn.hidden = false;
    logoutBtn.hidden = true;
    if (avatarEl) avatarEl.hidden = true;
    if (userNameEl) userNameEl.textContent = '';
  }
});

// Tabs
document.querySelectorAll('[data-tab]').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const t=btn.getAttribute('data-tab');
    document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b===btn));
    document.querySelectorAll('[data-view]').forEach(v=>v.hidden=v.getAttribute('data-view')!==t);
    history.replaceState({},'',`#${t}`);
  });
});
const start = location.hash.replace('#','') || 'pipeline';
const startBtn = document.querySelector(`[data-tab="${start}"]`) || document.querySelector('[data-tab]');
if (startBtn) startBtn.click();

// SW
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(new URL('sw.js', location.href));
  });
}

// Простая демонстрация карточек воронки (локально, без БД)
const cols = ['lead','contact','consult','offer','payment','delivery','install'];
function addCard(cn, title, note){
  const wrap = document.getElementById('col-'+cn);
  if(!wrap) return;
  const el = document.createElement('div');
  el.className='card';
  el.innerHTML = `<div>${title}</div><div class="meta">${note||''}</div>`;
  wrap.appendChild(el);
}
addCard('lead','Тестовая заявка','Instagram');
