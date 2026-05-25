/* =====================================================
   CampusTrack v6 — Role-separated auth
   Student world (student-*.html, attend.html, student-history.html)
   Lecturer world (lecturer-*.html, dashboard.html, reports.html)
   ===================================================== */

const KEYS = {
  LECTURER: 'campustrack_lecturer',
  STUDENT: 'campustrack_student',
  SESSIONS: 'campustrack_sessions',
  STUDENTS: 'campustrack_students',
  LECTURERS: 'campustrack_lecturers'
};

const CODE_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

// ============ STORAGE ============
function getItem(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch (e) { return fallback; }
}
function setItem(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

function getSessions() { return getItem(KEYS.SESSIONS, []); }
function saveSessions(s) { setItem(KEYS.SESSIONS, s); }
function getStudents() { return getItem(KEYS.STUDENTS, []); }
function saveStudents(s) { setItem(KEYS.STUDENTS, s); }
function getLecturers() { return getItem(KEYS.LECTURERS, []); }
function saveLecturers(s) { setItem(KEYS.LECTURERS, s); }

function getLoggedInLecturer() { return getItem(KEYS.LECTURER, null); }
function setLoggedInLecturer(l) { setItem(KEYS.LECTURER, l); }
function logoutLecturer() {
  localStorage.removeItem(KEYS.LECTURER);
  window.location.href = 'index.html';
}

function getLoggedInStudent() { return getItem(KEYS.STUDENT, null); }
function setLoggedInStudent(s) { setItem(KEYS.STUDENT, s); }
function logoutStudent() {
  localStorage.removeItem(KEYS.STUDENT);
  window.location.href = 'index.html';
}

// ============ UTILS ============
function generateSessionCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
  if (getSessions().some(s => s.code === code && isSessionActive(s))) return generateSessionCode();
  return code;
}

function isSessionActive(s) {
  if (s.status !== 'active') return false;
  return (Date.now() - new Date(s.createdAt).getTime()) < CODE_EXPIRY_MS;
}

function getSessionExpiryTime(s) {
  return new Date(new Date(s.createdAt).getTime() + CODE_EXPIRY_MS);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function hashPassword(pw) {
  let hash = 0;
  for (let i = 0; i < pw.length; i++) {
    hash = ((hash << 5) - hash) + pw.charCodeAt(i);
    hash |= 0;
  }
  return 'h' + Math.abs(hash).toString(36);
}

function escapeHtml(str) {
  if (str == null) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

function getInitials(name) {
  return name.split(' ').filter(p => !/^(Mr|Mrs|Miss|Ms|Dr|Prof)\.?$/i.test(p)).map(p => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
}

// Get a person's first name (ignoring any title prefix like "Mr.", "Dr." etc.)
function getFirstName(person) {
  if (!person) return '';
  if (person.firstName) return person.firstName;
  // Fallback: split full name, skip title, return first remaining word
  const parts = person.name.split(' ').filter(p => !/^(Mr|Mrs|Miss|Ms|Dr|Prof)\.?$/i.test(p));
  return parts[0] || person.name;
}

// ============ ICONS ============
const ICONS = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>'
};

function alertIcon(t) {
  if (t === 'success') return ICONS.check;
  if (t === 'error' || t === 'warning') return ICONS.warning;
  return ICONS.info;
}

function showAlert(id, msg, type = 'info') {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = `<div class="alert alert-${type}">${alertIcon(type)}<span>${msg}</span></div>`;
  if (type === 'success') setTimeout(() => { el.innerHTML = ''; }, 4500);
}

// ============ NAV — Role-aware ============
function initNav() {
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.menu');
  if (toggle && menu) toggle.addEventListener('click', () => menu.classList.toggle('open'));

  const lecturer = getLoggedInLecturer();
  const student = getLoggedInStudent();

  // Build menu based on role
  if (menu) {
    let menuItems = '';
    if (lecturer) {
      menuItems = `
        <li><a href="index.html">Home</a></li>
        <li><a href="dashboard.html">Dashboard</a></li>
        <li><a href="reports.html">Reports</a></li>
      `;
    } else if (student) {
      menuItems = `
        <li><a href="index.html">Home</a></li>
        <li><a href="attend.html">Mark Attendance</a></li>
        <li><a href="student-history.html">My History</a></li>
      `;
    } else {
      menuItems = `<li><a href="index.html">Home</a></li>`;
    }
    // The user-info slot is always last
    menu.innerHTML = menuItems + '<span class="menu-divider"></span><li id="userInfo"></li>';
  }

  // Highlight active page
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.menu a').forEach(a => {
    if (a.getAttribute('href') === path) a.classList.add('active');
  });

  const userInfo = document.getElementById('userInfo');
  if (!userInfo) return;

  if (lecturer) {
    userInfo.innerHTML = `
      <div class="user-chip">
        <span class="user-avatar">${getInitials(lecturer.name)}</span>
        <span>${escapeHtml(getFirstName(lecturer))}</span>
        <span class="role-pill">Lecturer</span>
      </div>
      <a href="#" id="logoutLink" class="btn btn-sm btn-ghost">Sign out</a>
    `;
    document.getElementById('logoutLink').addEventListener('click', (e) => { e.preventDefault(); logoutLecturer(); });
  } else if (student) {
    userInfo.innerHTML = `
      <div class="user-chip">
        <span class="user-avatar">${getInitials(student.name)}</span>
        <span>${escapeHtml(getFirstName(student))}</span>
        <span class="role-pill">Student</span>
      </div>
      <a href="#" id="logoutLink" class="btn btn-sm btn-ghost">Sign out</a>
    `;
    document.getElementById('logoutLink').addEventListener('click', (e) => { e.preventDefault(); logoutStudent(); });
  } else {
    userInfo.innerHTML = '';
  }
}

// ============ ALREADY-SIGNED-IN LOCKOUT ============
// If someone tries to access a sign-in or sign-up page while
// already signed in as the OTHER role, we show a clear block screen
// instead of letting them attempt a cross-role login.
function renderCrossRoleBlock(containerSelector, currentRole) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  const isLecturer = currentRole === 'lecturer';
  const person = isLecturer ? getLoggedInLecturer() : getLoggedInStudent();
  if (!person) return;

  const otherRoleLabel = isLecturer ? 'student' : 'lecturer';
  const currentRoleLabel = isLecturer ? 'lecturer' : 'student';
  const homeLink = isLecturer ? 'dashboard.html' : 'attend.html';
  const homeLabel = isLecturer ? 'Go to dashboard' : 'Mark attendance';

  container.innerHTML = `
    <div class="auth-box fade-up" style="border-top: 4px solid var(--gold);">
      <div class="auth-head">
        <div class="auth-mark gold">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        </div>
        <h2>Already signed in</h2>
        <p>You're signed in as a ${currentRoleLabel}.</p>
      </div>
      <div class="auth-body" style="text-align: center;">
        <p style="color: var(--ink-soft); margin-bottom: 1rem; line-height: 1.6;">
          You're currently signed in as <strong style="color: var(--green-deep);">${escapeHtml(person.name)}</strong> (${currentRoleLabel}).
          To use the ${otherRoleLabel} area, you need to sign out first.
        </p>
        <p style="color: var(--ink-mid); font-size: 0.88rem; margin-bottom: 1.5rem;">
          One account per session. Switching roles requires signing out for security.
        </p>
        <div style="display: flex; gap: 0.5rem; flex-direction: column;">
          <a href="${homeLink}" class="btn btn-primary btn-block">${homeLabel}</a>
          <button id="crossRoleSignOut" class="btn btn-ghost btn-block">Sign out and switch to ${otherRoleLabel}</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('crossRoleSignOut').addEventListener('click', () => {
    if (isLecturer) localStorage.removeItem(KEYS.LECTURER);
    else localStorage.removeItem(KEYS.STUDENT);
    window.location.reload();
  });
}

// ============ STUDENT LOGIN ============
function initStudentLoginPage() {
  const form = document.getElementById('studentLoginForm');
  if (!form) return;
  if (getLoggedInStudent()) { window.location.href = 'attend.html'; return; }
  // BLOCK: lecturers cannot attempt to log in as students
  if (getLoggedInLecturer()) {
    renderCrossRoleBlock('#authContainer', 'lecturer');
    return;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const studentNumber = document.getElementById('sNumber').value.trim();
    const password = document.getElementById('sPassword').value;
    if (!studentNumber || !password) { showAlert('studentAlert', 'Please enter your student number and password.', 'error'); return; }

    const account = getStudents().find(s => s.studentNumber === studentNumber && s.passwordHash === hashPassword(password));
    if (!account) { showAlert('studentAlert', 'Account not found. Check your student number and password, or sign up below.', 'error'); return; }

    setLoggedInStudent({ studentNumber: account.studentNumber, name: account.name, firstName: account.firstName, title: account.title, email: account.email });
    const redirect = new URLSearchParams(window.location.search).get('redirect');
    window.location.href = (redirect && redirect.endsWith('.html')) ? redirect : 'attend.html';
  });
}

// ============ STUDENT SIGNUP ============
function initStudentSignupPage() {
  const form = document.getElementById('studentSignupForm');
  if (!form) return;
  if (getLoggedInStudent()) { window.location.href = 'attend.html'; return; }
  // BLOCK: lecturers can't create student accounts while signed in
  if (getLoggedInLecturer()) {
    renderCrossRoleBlock('#authContainer', 'lecturer');
    return;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const studentNumber = document.getElementById('signupNumber').value.trim();
    const title = document.getElementById('signupTitle').value;
    const firstName = document.getElementById('signupFirstName').value.trim();
    const lastName = document.getElementById('signupLastName').value.trim();
    const email = document.getElementById('signupEmail').value.trim().toLowerCase();
    const password = document.getElementById('signupPassword').value;
    const password2 = document.getElementById('signupPassword2').value;

    if (!studentNumber || !firstName || !lastName || !email || !password) { showAlert('signupAlert', 'Please complete all required fields.', 'error'); return; }
    if (password.length < 6) { showAlert('signupAlert', 'Password must be at least 6 characters.', 'error'); return; }
    if (password !== password2) { showAlert('signupAlert', 'Passwords do not match.', 'error'); return; }
    if (!/^[\w.-]+@[\w-]+\.[a-z]{2,}$/i.test(email)) { showAlert('signupAlert', 'Please enter a valid email address.', 'error'); return; }

    const students = getStudents();
    if (students.some(s => s.studentNumber === studentNumber)) { showAlert('signupAlert', 'A student with that number already exists. Sign in instead.', 'error'); return; }
    if (students.some(s => s.email === email)) { showAlert('signupAlert', 'That email is already registered.', 'error'); return; }

    // Build the full name: "Title FirstName LastName" (title is optional)
    const fullName = [title, firstName, lastName].filter(Boolean).join(' ');

    students.push({
      studentNumber, title, firstName, lastName,
      name: fullName,
      email,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString()
    });
    saveStudents(students);
    setLoggedInStudent({ studentNumber, name: fullName, firstName, title, email });

    const redirect = new URLSearchParams(window.location.search).get('redirect');
    window.location.href = (redirect && redirect.endsWith('.html')) ? redirect : 'attend.html';
  });
}

// ============ LECTURER LOGIN ============
function initLecturerLoginPage() {
  const form = document.getElementById('lecturerLoginForm');
  if (!form) return;
  if (getLoggedInLecturer()) { window.location.href = 'dashboard.html'; return; }
  // BLOCK: students cannot attempt to log in as lecturers
  if (getLoggedInStudent()) {
    renderCrossRoleBlock('#authContainer', 'student');
    return;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('lEmail').value.trim().toLowerCase();
    const password = document.getElementById('lPassword').value;
    if (!email || !password) { showAlert('lecturerAlert', 'Please enter your email and password.', 'error'); return; }

    const account = getLecturers().find(a => a.email === email && a.passwordHash === hashPassword(password));
    if (!account) { showAlert('lecturerAlert', 'Invalid email or password. Try the demo credentials below, or sign up.', 'error'); return; }

    setLoggedInLecturer({ email: account.email, name: account.name, firstName: account.firstName, title: account.title, module: account.module });
    const redirect = new URLSearchParams(window.location.search).get('redirect');
    window.location.href = (redirect && redirect.endsWith('.html')) ? redirect : 'dashboard.html';
  });
}

// ============ LECTURER SIGNUP ============
function initLecturerSignupPage() {
  const form = document.getElementById('lecturerSignupForm');
  if (!form) return;
  if (getLoggedInLecturer()) { window.location.href = 'dashboard.html'; return; }
  // BLOCK: students can't create lecturer accounts while signed in
  if (getLoggedInStudent()) {
    renderCrossRoleBlock('#authContainer', 'student');
    return;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('signupTitle').value;
    const firstName = document.getElementById('signupFirstName').value.trim();
    const lastName = document.getElementById('signupLastName').value.trim();
    const email = document.getElementById('signupEmail').value.trim().toLowerCase();
    const module = document.getElementById('signupModule').value.trim();
    const password = document.getElementById('signupPassword').value;
    const password2 = document.getElementById('signupPassword2').value;

    if (!title || !firstName || !lastName || !email || !module || !password) { showAlert('signupAlert', 'Please complete all required fields.', 'error'); return; }
    if (password.length < 6) { showAlert('signupAlert', 'Password must be at least 6 characters.', 'error'); return; }
    if (password !== password2) { showAlert('signupAlert', 'Passwords do not match.', 'error'); return; }
    if (!/^[\w.-]+@[\w-]+\.[a-z]{2,}$/i.test(email)) { showAlert('signupAlert', 'Please enter a valid email address.', 'error'); return; }

    const lecturers = getLecturers();
    if (lecturers.some(l => l.email === email)) { showAlert('signupAlert', 'A lecturer with that email already exists. Sign in instead.', 'error'); return; }

    const fullName = [title, firstName, lastName].filter(Boolean).join(' ');

    lecturers.push({
      email, title, firstName, lastName,
      name: fullName,
      module,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString()
    });
    saveLecturers(lecturers);
    setLoggedInLecturer({ email, name: fullName, firstName, title, module });

    window.location.href = 'dashboard.html';
  });
}

// ============ DASHBOARD (lecturer) ============
function initDashboardPage() {
  if (!document.getElementById('dashboardContent')) return;
  const lecturer = getLoggedInLecturer();
  if (!lecturer) { window.location.href = 'lecturer-login.html?redirect=dashboard.html'; return; }
  if (getLoggedInStudent()) { window.location.href = 'attend.html'; return; }

  const greeting = document.getElementById('lecturerGreeting');
  if (greeting) greeting.textContent = `Welcome back, ${getFirstName(lecturer)}`;

  renderDashboardStats(lecturer);
  renderActiveSessions(lecturer);

  const form = document.getElementById('createSessionForm');
  if (form) {
    const dateInput = document.getElementById('sessionDate');
    if (dateInput) dateInput.valueAsDate = new Date();
    // Auto-fill the course name with the lecturer's registered module
    const courseInput = document.getElementById('courseName');
    if (courseInput && lecturer.module) courseInput.value = lecturer.module;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const course = document.getElementById('courseName').value.trim();
      const date = document.getElementById('sessionDate').value;
      if (!course || !date) { showAlert('dashboardAlert', 'Please enter a course name and date.', 'error'); return; }

      const sessions = getSessions();
      const newSession = {
        id: 'sess_' + Date.now(),
        code: generateSessionCode(),
        course, date,
        createdAt: new Date().toISOString(),
        lecturerEmail: lecturer.email,
        lecturerName: lecturer.name,
        status: 'active',
        attendees: []
      };
      sessions.push(newSession);
      saveSessions(sessions);
      form.reset();
      if (dateInput) dateInput.valueAsDate = new Date();
      if (courseInput && lecturer.module) courseInput.value = lecturer.module;
      renderDashboardStats(lecturer);
      renderActiveSessions(lecturer);
      setTimeout(() => {
        const target = document.querySelector(`[data-session-id="${newSession.id}"]`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    });
  }
}

function renderDashboardStats(lecturer) {
  const sessions = getSessions().filter(s => s.lecturerEmail === lecturer.email);
  const active = sessions.filter(isSessionActive).length;
  const totalAttendees = sessions.reduce((sum, s) => sum + s.attendees.length, 0);

  const el = document.getElementById('dashboardStats');
  if (!el) return;
  el.innerHTML = `
    <div class="metric">
      <div class="metric-label">${ICONS.calendar}Total sessions</div>
      <div class="metric-value">${sessions.length}</div>
      <div class="metric-trend">across all your courses</div>
    </div>
    <div class="metric green-bar">
      <div class="metric-label">${ICONS.clock}Active now</div>
      <div class="metric-value">${active}</div>
      <div class="metric-trend">${active > 0 ? 'students can sign in' : 'no live sessions'}</div>
    </div>
    <div class="metric">
      <div class="metric-label">${ICONS.users}Total check-ins</div>
      <div class="metric-value">${totalAttendees}</div>
      <div class="metric-trend">students signed in to date</div>
    </div>
  `;
}

function renderActiveSessions(lecturer) {
  const container = document.getElementById('activeSessions');
  if (!container) return;

  const allSessions = getSessions().filter(s => s.lecturerEmail === lecturer.email);
  let needsSave = false;
  allSessions.forEach(s => {
    if (s.status === 'active' && !isSessionActive(s)) {
      s.status = 'expired';
      s.closedAt = getSessionExpiryTime(s).toISOString();
      needsSave = true;
    }
  });
  if (needsSave) saveSessions(getSessions().map(s => allSessions.find(a => a.id === s.id) || s));

  const activeSessions = allSessions.filter(isSessionActive).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (activeSessions.length === 0) {
    container.innerHTML = `
      <div class="empty">
        <div class="empty-icon">${ICONS.calendar}</div>
        <h4>No active sessions</h4>
        <p>Create a session above and you will see it appear here with a live code.</p>
      </div>`;
    return;
  }

  container.innerHTML = activeSessions.map(s => {
    const expiry = getSessionExpiryTime(s);
    const expiryText = expiry.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    return `
    <div class="session-item" data-session-id="${s.id}">
      <div class="session-item-main">
        <div class="session-code-box">${s.code}</div>
        <div class="session-info">
          <h4>${escapeHtml(s.course)}</h4>
          <div class="session-meta">
            <span class="session-meta-item">${ICONS.calendar}${formatDate(s.date)}</span>
            <span class="session-meta-item">${ICONS.clock}Active until ${expiryText}</span>
            <span class="session-meta-item">${ICONS.users}${s.attendees.length} signed in</span>
            <span class="badge badge-active">Live</span>
          </div>
        </div>
      </div>
      <div class="session-actions">
        <button class="btn btn-sm btn-ghost" onclick="viewAttendees('${s.id}')">View attendees</button>
        <button class="btn btn-sm btn-danger" onclick="closeSession('${s.id}')">End session</button>
      </div>
    </div>
  `;}).join('');
}

window.viewAttendees = function(sessionId) {
  const session = getSessions().find(s => s.id === sessionId);
  if (!session) return;
  const container = document.getElementById('attendeeView');
  if (!container) return;

  if (session.attendees.length === 0) {
    container.innerHTML = `<div class="card fade-up" style="margin-top:1rem;"><h4 style="font-family:var(--sans); color:var(--green-deep); margin-bottom:0.4rem;">${escapeHtml(session.course)}</h4><p style="color:var(--ink-mid); font-size:0.9rem;">No students have signed in yet.</p></div>`;
    return;
  }

  container.innerHTML = `
    <div class="card fade-up" style="margin-top:1rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
        <h4 style="font-family:var(--sans); color:var(--green-deep); font-size:1.05rem;">${escapeHtml(session.course)}</h4>
        <span class="badge badge-active">${session.attendees.length} signed in</span>
      </div>
      <ul class="attendee-list">
        ${session.attendees.map(a => `
          <li>
            <div>
              <div class="attendee-name">${escapeHtml(a.studentName)}</div>
              <div class="attendee-meta">${escapeHtml(a.studentNumber)}</div>
            </div>
            <span class="attendee-meta">${formatTime(a.timestamp)}</span>
          </li>
        `).join('')}
      </ul>
    </div>
  `;
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

window.closeSession = function(sessionId) {
  if (!confirm('End this session? Students will no longer be able to sign in.')) return;
  const sessions = getSessions();
  const s = sessions.find(x => x.id === sessionId);
  if (s) {
    s.status = 'closed';
    s.closedAt = new Date().toISOString();
    saveSessions(sessions);
    const lecturer = getLoggedInLecturer();
    renderActiveSessions(lecturer);
    renderDashboardStats(lecturer);
    showAlert('dashboardAlert', 'Session ended.', 'success');
  }
};

// ============ ATTEND PAGE (student) ============
function initAttendPage() {
  if (!document.getElementById('attendForm') && !document.getElementById('attendSuccess')) return;

  const student = getLoggedInStudent();
  if (!student) {
    window.location.href = 'student-signup.html?redirect=attend.html';
    return;
  }
  // Block lecturers from attempting attendance flow
  if (getLoggedInLecturer()) {
    window.location.href = 'dashboard.html';
    return;
  }

  const greetingEl = document.getElementById('studentGreeting');
  if (greetingEl) greetingEl.textContent = `Hi ${getFirstName(student)}`;

  const signingInAsName = document.getElementById('signingInAsName');
  const signingInAsNum = document.getElementById('signingInAsNum');
  if (signingInAsName) signingInAsName.textContent = student.name;
  if (signingInAsNum) signingInAsNum.textContent = student.studentNumber;

  const form = document.getElementById('attendForm');
  if (!form) return;

  const codeParam = new URLSearchParams(window.location.search).get('code');
  if (codeParam) document.getElementById('sessionCode').value = codeParam.toUpperCase();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('attendAlert').innerHTML = '';
    const code = document.getElementById('sessionCode').value.trim().toUpperCase();
    if (!code) { showAlert('attendAlert', 'Please enter the session code.', 'error'); return; }
    if (code.length !== 6) { showAlert('attendAlert', 'Session code must be 6 characters.', 'error'); return; }

    const sessions = getSessions();
    const session = sessions.find(s => s.code === code);
    if (!session) { showAlert('attendAlert', 'Session code not found. Check with your lecturer.', 'error'); return; }
    if (!isSessionActive(session)) { showAlert('attendAlert', 'This session is no longer active. Codes expire after 5 minutes.', 'error'); return; }
    if (session.attendees.some(a => a.studentNumber === student.studentNumber)) { showAlert('attendAlert', 'You have already signed in for this session.', 'info'); return; }

    session.attendees.push({
      studentNumber: student.studentNumber,
      studentName: student.name,
      timestamp: new Date().toISOString()
    });
    saveSessions(sessions);

    document.getElementById('attendFormWrapper').classList.add('hidden');
    document.getElementById('attendSuccess').classList.remove('hidden');
    document.getElementById('successCourse').textContent = session.course;
    document.getElementById('successDate').textContent = formatDate(session.date);
    document.getElementById('successName').textContent = student.name;
    document.getElementById('successTime').textContent = formatTime(new Date().toISOString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const resetBtn = document.getElementById('markAnother');
  if (resetBtn) resetBtn.addEventListener('click', () => {
    form.reset();
    document.getElementById('attendFormWrapper').classList.remove('hidden');
    document.getElementById('attendSuccess').classList.add('hidden');
  });
}

// ============ STUDENT HISTORY (new) ============
function initStudentHistoryPage() {
  if (!document.getElementById('historyContent')) return;
  const student = getLoggedInStudent();
  if (!student) { window.location.href = 'student-login.html?redirect=student-history.html'; return; }

  const greeting = document.getElementById('historyGreeting');
  if (greeting) greeting.textContent = `${getFirstName(student)}'s Attendance`;

  // Find every session where this student signed in
  const allSessions = getSessions();
  const myAttendance = [];
  allSessions.forEach(s => {
    const rec = s.attendees.find(a => a.studentNumber === student.studentNumber);
    if (rec) {
      myAttendance.push({
        course: s.course,
        date: s.date,
        code: s.code,
        signedInAt: rec.timestamp,
        lecturer: s.lecturerName
      });
    }
  });

  myAttendance.sort((a, b) => b.date.localeCompare(a.date));

  // Stats
  const statsEl = document.getElementById('historyStats');
  if (statsEl) {
    const courseCount = new Set(myAttendance.map(a => a.course)).size;
    const lastDate = myAttendance.length > 0 ? formatDate(myAttendance[0].date) : '—';
    statsEl.innerHTML = `
      <div class="metric green-bar">
        <div class="metric-label">${ICONS.check}Sessions attended</div>
        <div class="metric-value">${myAttendance.length}</div>
        <div class="metric-trend">total check-ins on record</div>
      </div>
      <div class="metric">
        <div class="metric-label">${ICONS.calendar}Different courses</div>
        <div class="metric-value">${courseCount}</div>
        <div class="metric-trend">unique courses you've attended</div>
      </div>
      <div class="metric">
        <div class="metric-label">${ICONS.clock}Last attended</div>
        <div class="metric-value" style="font-size:1.5rem;">${lastDate}</div>
        <div class="metric-trend">your most recent check-in</div>
      </div>
    `;
  }

  const tableBody = document.getElementById('historyTableBody');
  if (!tableBody) return;
  if (myAttendance.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:3rem; color:var(--ink-mid); font-style:italic; font-family:var(--serif);">No attendance records yet. Mark your first session to see it here.</td></tr>`;
    return;
  }
  tableBody.innerHTML = myAttendance.map(a => `
    <tr>
      <td>${formatDate(a.date)}</td>
      <td><strong style="color:var(--green-deep);">${escapeHtml(a.course)}</strong></td>
      <td>${escapeHtml(a.lecturer || '—')}</td>
      <td>${formatTime(a.signedInAt)}</td>
    </tr>
  `).join('');
}

// ============ REPORTS (lecturer) ============
function initReportsPage() {
  if (!document.getElementById('reportsContent')) return;
  const lecturer = getLoggedInLecturer();
  if (!lecturer) { window.location.href = 'lecturer-login.html?redirect=reports.html'; return; }
  if (getLoggedInStudent()) { window.location.href = 'attend.html'; return; }

  renderReports(lecturer);

  ['dateFrom', 'dateTo', 'courseFilter'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('change', () => renderReports(lecturer));
    if (id === 'courseFilter') el.addEventListener('input', () => renderReports(lecturer));
  });

  const clearBtn = document.getElementById('clearFilters');
  if (clearBtn) clearBtn.addEventListener('click', () => {
    ['dateFrom', 'dateTo', 'courseFilter'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    renderReports(lecturer);
  });

  const exportBtn = document.getElementById('exportCsv');
  if (exportBtn) exportBtn.addEventListener('click', () => exportReportCsv(lecturer));
}

function getFilteredSessions(lecturer) {
  let sessions = getSessions().filter(s => s.lecturerEmail === lecturer.email);
  const dateFrom = document.getElementById('dateFrom')?.value;
  const dateTo = document.getElementById('dateTo')?.value;
  const courseFilter = document.getElementById('courseFilter')?.value.trim().toLowerCase();
  if (dateFrom) sessions = sessions.filter(s => s.date >= dateFrom);
  if (dateTo) sessions = sessions.filter(s => s.date <= dateTo);
  if (courseFilter) sessions = sessions.filter(s => s.course.toLowerCase().includes(courseFilter));
  return sessions.sort((a, b) => b.date.localeCompare(a.date));
}

function renderChart(sessions) {
  const el = document.getElementById('attendanceChart');
  if (!el) return;
  if (sessions.length === 0) { el.innerHTML = `<div class="empty" style="border:none; padding:1rem;"><p>No data to chart yet.</p></div>`; return; }

  const chronological = [...sessions].reverse();
  const data = chronological.map(s => ({
    label: s.course.length > 16 ? s.course.substring(0, 14) + '…' : s.course,
    fullLabel: s.course,
    value: s.attendees.length,
    date: formatDate(s.date)
  }));

  const maxValue = Math.max(...data.map(d => d.value), 1);
  const width = 800, height = 240;
  const padding = { top: 24, right: 24, bottom: 50, left: 44 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const barWidth = Math.min(56, chartWidth / data.length - 14);
  const gap = (chartWidth - barWidth * data.length) / (data.length + 1);

  let svg = `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" preserveAspectRatio="xMidYMid meet">`;

  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const y = padding.top + (chartHeight / steps) * i;
    const val = Math.round(maxValue * (1 - i / steps));
    svg += `<line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" class="chart-grid"/>`;
    svg += `<text x="${padding.left - 8}" y="${y + 4}" text-anchor="end" class="chart-label">${val}</text>`;
  }
  svg += `<line x1="${padding.left}" y1="${height - padding.bottom}" x2="${width - padding.right}" y2="${height - padding.bottom}" class="chart-axis"/>`;

  data.forEach((d, i) => {
    const barHeight = (d.value / maxValue) * chartHeight;
    const x = padding.left + gap + i * (barWidth + gap);
    const y = height - padding.bottom - barHeight;
    svg += `<rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="3" class="chart-bar"><title>${d.fullLabel}: ${d.value} attendees</title></rect>`;
    if (d.value > 0) svg += `<text x="${x + barWidth/2}" y="${y - 8}" text-anchor="middle" class="chart-value">${d.value}</text>`;
    svg += `<text x="${x + barWidth/2}" y="${height - padding.bottom + 18}" text-anchor="middle" class="chart-label">${d.label}</text>`;
    svg += `<text x="${x + barWidth/2}" y="${height - padding.bottom + 32}" text-anchor="middle" class="chart-label" style="font-size:10px; opacity:0.7;">${d.date}</text>`;
  });

  svg += '</svg>';
  el.innerHTML = svg;
}

function renderReports(lecturer) {
  const sessions = getSessions();
  let needsSave = false;
  sessions.forEach(s => {
    if (s.lecturerEmail === lecturer.email && s.status === 'active' && !isSessionActive(s)) {
      s.status = 'expired';
      s.closedAt = getSessionExpiryTime(s).toISOString();
      needsSave = true;
    }
  });
  if (needsSave) saveSessions(sessions);

  const filtered = getFilteredSessions(lecturer);
  const tableBody = document.getElementById('reportsTableBody');
  const summaryEl = document.getElementById('reportsSummary');
  if (!tableBody) return;

  if (summaryEl) {
    const total = filtered.length;
    const totalAttendees = filtered.reduce((sum, s) => sum + s.attendees.length, 0);
    const avgAttendance = total > 0 ? (totalAttendees / total).toFixed(1) : '0';
    summaryEl.innerHTML = `
      <div class="metric">
        <div class="metric-label">${ICONS.calendar}Sessions in view</div>
        <div class="metric-value">${total}</div>
        <div class="metric-trend">matching current filters</div>
      </div>
      <div class="metric green-bar">
        <div class="metric-label">${ICONS.users}Total attendance</div>
        <div class="metric-value">${totalAttendees}</div>
        <div class="metric-trend">student check-ins</div>
      </div>
      <div class="metric">
        <div class="metric-label">${ICONS.clock}Average per session</div>
        <div class="metric-value">${avgAttendance}</div>
        <div class="metric-trend">students on average</div>
      </div>
    `;
  }

  renderChart(filtered);

  if (filtered.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:3rem; color:var(--ink-mid); font-style:italic; font-family:var(--serif);">No sessions match your filters.</td></tr>`;
    return;
  }

  tableBody.innerHTML = filtered.map(s => {
    const badge = s.status === 'active' && isSessionActive(s)
      ? '<span class="badge badge-active">Live</span>'
      : s.status === 'expired'
        ? '<span class="badge badge-expired">Expired</span>'
        : '<span class="badge badge-closed">Closed</span>';
    return `
      <tr>
        <td>${formatDate(s.date)}</td>
        <td><strong style="color:var(--green-deep);">${escapeHtml(s.course)}</strong></td>
        <td><span class="code-pill">${s.code}</span></td>
        <td><strong>${s.attendees.length}</strong></td>
        <td>${badge}</td>
        <td><button class="btn btn-sm btn-ghost" onclick="viewReportAttendees('${s.id}')">View</button></td>
      </tr>
    `;
  }).join('');
}

window.viewReportAttendees = function(sessionId) {
  const session = getSessions().find(s => s.id === sessionId);
  if (!session) return;
  const container = document.getElementById('reportDetailView');
  if (!container) return;

  if (session.attendees.length === 0) {
    container.innerHTML = `<div class="card fade-up" style="margin-top:1rem;"><h4 style="font-family:var(--sans); color:var(--green-deep);">${escapeHtml(session.course)} · ${formatDate(session.date)}</h4><p style="color:var(--ink-mid); margin-top:0.5rem;">No attendees were recorded for this session.</p></div>`;
    return;
  }

  container.innerHTML = `
    <div class="card fade-up" style="margin-top:1rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
        <div>
          <h4 style="font-family:var(--sans); color:var(--green-deep); font-size:1.1rem;">${escapeHtml(session.course)}</h4>
          <p style="color:var(--ink-mid); font-size:0.85rem;">${formatDate(session.date)} · Code <span class="code-pill">${session.code}</span></p>
        </div>
        <span class="badge badge-gold">${session.attendees.length} attended</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Student Number</th><th>Name</th><th>Time</th></tr></thead>
          <tbody>
            ${session.attendees.map(a => `
              <tr>
                <td><span class="code-pill">${escapeHtml(a.studentNumber)}</span></td>
                <td>${escapeHtml(a.studentName)}</td>
                <td>${formatTime(a.timestamp)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

function exportReportCsv(lecturer) {
  const sessions = getFilteredSessions(lecturer);
  if (sessions.length === 0) { alert('No data to export.'); return; }
  const rows = [['Date', 'Course', 'Session Code', 'Student Number', 'Student Name', 'Time Signed In', 'Status']];
  sessions.forEach(s => {
    if (s.attendees.length === 0) rows.push([s.date, s.course, s.code, '', '', '', s.status]);
    else s.attendees.forEach(a => rows.push([s.date, s.course, s.code, a.studentNumber, a.studentName, formatTime(a.timestamp), s.status]));
  });
  const csv = rows.map(r => r.map(f => {
    const str = String(f).replace(/"/g, '""');
    return /[",\n]/.test(str) ? `"${str}"` : str;
  }).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `campustrack-${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ============ SEED DEMO ============
function seedDemoData() {
  if (getLecturers().length === 0) {
    saveLecturers([
      { email: 'demo@campustrack.app', title: 'Dr.', firstName: 'Demo', lastName: 'Lecturer', name: 'Dr. Demo Lecturer', module: 'IT Project Management', passwordHash: hashPassword('demo1234') },
      { email: 'brenden@campustrack.app', title: 'Mr.', firstName: 'Brenden', lastName: 'Nambala', name: 'Mr. Brenden Nambala', module: 'IT Project Management', passwordHash: hashPassword('demo1234') },
      { email: 'kevin@campustrack.app', title: 'Mr.', firstName: 'Kevin', lastName: 'Shipanga', name: 'Mr. Kevin Shipanga', module: 'IT Project Management', passwordHash: hashPassword('demo1234') }
    ]);
  }
  if (getStudents().length === 0) {
    saveStudents([
      { studentNumber: '202300123', title: 'Miss', firstName: 'Maria', lastName: 'Shikongo', name: 'Miss Maria Shikongo', email: 'maria@student.test', passwordHash: hashPassword('demo1234'), createdAt: new Date().toISOString() },
      { studentNumber: '202300144', title: 'Mr.', firstName: 'John', lastName: 'Iyambo', name: 'Mr. John Iyambo', email: 'john@student.test', passwordHash: hashPassword('demo1234'), createdAt: new Date().toISOString() },
      { studentNumber: '202300187', title: 'Miss', firstName: 'Sarah', lastName: 'Amukongo', name: 'Miss Sarah Amukongo', email: 'sarah@student.test', passwordHash: hashPassword('demo1234'), createdAt: new Date().toISOString() }
    ]);
  }
  if (getSessions().length === 0) {
    const t = (offset) => new Date(Date.now() - offset).toISOString().slice(0, 10);
    const ts = (offset) => new Date(Date.now() - offset).toISOString();
    saveSessions([
      { id: 'sess_d1', code: 'ITPM47', course: 'IT Project Management', date: t(259200000), createdAt: ts(259200000), lecturerEmail: 'demo@campustrack.app', lecturerName: 'Dr. Demo Lecturer', status: 'expired', closedAt: ts(258900000), attendees: [
        { studentNumber: '202300123', studentName: 'Miss Maria Shikongo', timestamp: ts(259000000) },
        { studentNumber: '202300144', studentName: 'Mr. John Iyambo', timestamp: ts(258800000) },
        { studentNumber: '202300187', studentName: 'Miss Sarah Amukongo', timestamp: ts(258500000) }
      ]},
      { id: 'sess_d2', code: 'SWE352', course: 'Software Engineering', date: t(172800000), createdAt: ts(172800000), lecturerEmail: 'demo@campustrack.app', lecturerName: 'Dr. Demo Lecturer', status: 'expired', closedAt: ts(172500000), attendees: [
        { studentNumber: '202300123', studentName: 'Miss Maria Shikongo', timestamp: ts(172000000) },
        { studentNumber: '202300187', studentName: 'Miss Sarah Amukongo', timestamp: ts(171800000) },
        { studentNumber: '202300144', studentName: 'Mr. John Iyambo', timestamp: ts(171500000) }
      ]},
      { id: 'sess_d3', code: 'DBM221', course: 'Database Management', date: t(86400000), createdAt: ts(86400000), lecturerEmail: 'demo@campustrack.app', lecturerName: 'Dr. Demo Lecturer', status: 'expired', closedAt: ts(86100000), attendees: [
        { studentNumber: '202300123', studentName: 'Miss Maria Shikongo', timestamp: ts(86000000) },
        { studentNumber: '202300187', studentName: 'Miss Sarah Amukongo', timestamp: ts(85700000) }
      ]}
    ]);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  seedDemoData();
  initNav();
  initStudentLoginPage();
  initStudentSignupPage();
  initLecturerLoginPage();
  initLecturerSignupPage();
  initDashboardPage();
  initAttendPage();
  initStudentHistoryPage();
  initReportsPage();
});
