// Login is kept per tab in sessionStorage, so you can be citizen, admin and officer in three tabs at once.
const SESSION_KEY = "civiclens_session";

const ROLE_PAGES = {
  citizen: "citizen.html",
  admin: "admin.html",
  officer: "officer.html"
};

function login(username, password) {
  const user = getUserByUsername(username);
  if (!user || user.password !== password) {
    return { ok: false, message: "Wrong username or password. Note: accounts are saved in the browser where they were created. To use one in another browser, use \"Back up data\" there and \"Restore data\" here (links at the bottom of this page)." };
  }
  if (user.active === false) {
    return { ok: false, message: "This account has been deactivated. Please contact the city admin." };
  }
  sessionStorage.setItem(SESSION_KEY, user.id);
  return { ok: true, user: user };
}

function registerCitizen(form) {
  const username = form.username.trim();
  if (!/^[a-zA-Z0-9_.]{3,20}$/.test(username)) {
    return { ok: false, message: "Username must be 3-20 letters, numbers, dots or underscores." };
  }
  if (getUserByUsername(username)) {
    return { ok: false, message: "This username is already taken. Please choose another." };
  }
  const passwordProblem = checkPasswordStrength(form.password);
  if (passwordProblem) return { ok: false, message: passwordProblem };

  const user = {
    id: generateId("u"),
    username: username,
    password: form.password,
    role: "citizen",
    name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    city: form.city,
    joinedAt: nowISO(),
    active: true
  };
  const users = getUsers();
  users.push(user);
  saveUsers(users);
  sessionStorage.setItem(SESSION_KEY, user.id);
  return { ok: true, user: user };
}

function checkPasswordStrength(password) {
  if (!password || password.length < 6) return "Password must be at least 6 characters.";
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return "Password must contain letters and numbers.";
  return "";
}

function getCurrentUser() {
  const id = sessionStorage.getItem(SESSION_KEY);
  return id ? getUserById(id) : null;
}

function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  window.location.href = "index.html";
}

function redirectByRole(user) {
  window.location.href = ROLE_PAGES[user.role] || "index.html";
}

function requireRole(role) {
  const user = getCurrentUser();
  if (!user || user.active === false) {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.replace("index.html?reason=login");
    return null;
  }
  if (user.role !== role) {
    window.location.replace(ROLE_PAGES[user.role] + "#denied");
    return null;
  }
  document.body.classList.remove("is-loading");
  return user;
}
