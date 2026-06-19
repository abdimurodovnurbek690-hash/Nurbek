// ===== AUTENTIFIKATSIYA =====
const ADMIN_CREDS = { username: 'admin', password: 'admin123' };

// Login sahifasida - agar allaqachon kirgan bo'lsa dashboard'ga o'tkazish
if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/admin/')) {
  if (localStorage.getItem('bx_admin_logged') === 'true') {
    window.location.href = 'dashboard.html';
  }
}

// Dashboard sahifasida - login qilinmagan bo'lsa login'ga o'tkazish
if (window.location.pathname.includes('dashboard.html')) {
  if (localStorage.getItem('bx_admin_logged') !== 'true') {
    window.location.href = 'index.html';
  }
  // Admin ismini o'rnatish
  const savedUsername = localStorage.getItem('bx_admin_username') || 'Admin';
  document.getElementById('adminName').textContent = savedUsername;
}

// ===== LOGIN HANDLER =====
function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const alert = document.getElementById('loginAlert');
  const btnText = document.getElementById('loginBtnText');
  const btnLoad = document.getElementById('loginBtnLoad');

  // Loading holati
  btnText.style.display = 'none';
  btnLoad.style.display = 'inline';

  // Saved credentials check
  const savedUser = localStorage.getItem('bx_admin_username') || ADMIN_CREDS.username;
  const savedPass = localStorage.getItem('bx_admin_password') || ADMIN_CREDS.password;

  setTimeout(() => {
    if (username === savedUser && password === savedPass) {
      localStorage.setItem('bx_admin_logged', 'true');
      localStorage.setItem('bx_admin_username', username);
      if (document.getElementById('rememberMe')?.checked) {
        localStorage.setItem('bx_admin_remember', 'true');
      }
      window.location.href = 'dashboard.html';
    } else {
      alert.style.display = 'flex';
      alert.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Foydalanuvchi nomi yoki parol noto\'g\'ri!';
      btnText.style.display = 'inline';
      btnLoad.style.display = 'none';
    }
  }, 800);
}

// ===== LOGOUT =====
function handleLogout() {
  localStorage.removeItem('bx_admin_logged');
  window.location.href = 'index.html';
}

// ===== TOGGLE PASSWORD =====
function togglePass() {
  const input = document.getElementById('password');
  const icon = document.getElementById('eyeIcon');
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fa-solid fa-eye-slash';
  } else {
    input.type = 'password';
    icon.className = 'fa-solid fa-eye';
  }
}
