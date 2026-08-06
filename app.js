/* =========================================================
   仲間 Nakama — Find Your Team
   Firebase-powered college team finder
   Japanese-themed
   ========================================================= */

// ===== SAKURA PETALS =====
function createSakuraPetals() {
  const container = document.getElementById("sakura-container");
  if (!container) return;
  const petalCount = window.innerWidth < 640 ? 12 : 20;
  for (let i = 0; i < petalCount; i++) {
    const petal = document.createElement("div");
    petal.className = "sakura-petal";
    const size = 8 + Math.random() * 10;
    petal.style.width = `${size}px`;
    petal.style.height = `${size * 0.85}px`;
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.animationDuration = `${7 + Math.random() * 8}s`;
    petal.style.animationDelay = `${Math.random() * 10}s`;
    petal.style.opacity = "0";
    container.appendChild(petal);
  }
}

createSakuraPetals();

const firebaseConfig = {
  apiKey: "AIzaSyC_XB1wEIcyPwIiQmvib1h6lvf6XQr6A8I",
  authDomain: "nakama-00.firebaseapp.com",
  projectId: "nakama-00",
  storageBucket: "nakama-00.firebasestorage.app",
  messagingSenderId: "1036088938753",
  appId: "1:1036088938753:web:6d17b6a9f272b9ca584b00"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const ALLOWED_DOMAIN = "gprec.ac.in";

let authMode = "login"; // 'login' | 'signup'

// ===== CACHES =====
const nameCache = {};

// ===== HELPER: ESCAPE HTML =====
function esc(str) {
  const div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}

// ===== HELPER: TOASTS =====
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  const icons = { success: "fa-check-circle", error: "fa-exclamation-circle", info: "fa-info-circle" };
  const jpIcons = { success: "🌸", error: "⚡", info: "🏮" };
  toast.innerHTML = `<span class="toast-icon">${jpIcons[type] || "🌸"}</span><i class="fas ${icons[type] || icons.info}"></i><span>${esc(message)}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add("fade-out");
    setTimeout(() => toast.remove(), 350);
  }, 3000);
}

// ===== HELPER: CONFIRMATION MODAL =====
let modalResolve = null;
const modalOverlay = document.getElementById("modal-overlay");
const modalTitle = document.getElementById("modal-title");
const modalMessage = document.getElementById("modal-message");

function confirmAction(title, message) {
  return new Promise((resolve) => {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modalOverlay.classList.remove("hidden");
    modalResolve = resolve;
  });
}

document.getElementById("modal-confirm").addEventListener("click", () => {
  modalOverlay.classList.add("hidden");
  if (modalResolve) modalResolve(true);
});
document.getElementById("modal-cancel").addEventListener("click", () => {
  modalOverlay.classList.add("hidden");
  if (modalResolve) modalResolve(false);
});
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) {
    modalOverlay.classList.add("hidden");
    if (modalResolve) modalResolve(false);
  }
});

// ===== HELPER: USER NAME =====
function getUserName(uid, email) {
  return new Promise((resolve) => {
    if (nameCache[uid]) {
      resolve(nameCache[uid]);
      return;
    }
    db.collection("users").doc(uid).get().then((doc) => {
      const name = (doc.exists && doc.data().name) ? doc.data().name : email;
      nameCache[uid] = name;
      resolve(name);
    }).catch(() => resolve(email));
  });
}

function getAvatarLetter(name) {
  if (!name) return "👤";
  const first = name.trim().charAt(0).toUpperCase();
  return /[A-Za-z]/.test(first) ? first : "👤";
}

// ===== ELEMENTS =====
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const authForm = document.getElementById("auth-form");
const authSubmitBtn = document.getElementById("auth-submit-btn");
const authBtnLabel = authSubmitBtn.querySelector(".btn-label");
const authStatus = document.getElementById("auth-status");
const authHint = document.getElementById("auth-hint");
const toggleLoginBtn = document.getElementById("toggle-login-btn");
const toggleSignupBtn = document.getElementById("toggle-signup-btn");
const authSection = document.getElementById("auth-section");
const profileSection = document.getElementById("profile-section");
const nameInput = document.getElementById("name");
const branchInput = document.getElementById("branch");
const yearInput = document.getElementById("year");
const skillsInput = document.getElementById("skills");
const bioInput = document.getElementById("bio");
const saveProfileBtn = document.getElementById("save-profile-btn");
const profileStatus = document.getElementById("profile-status");
const eventSection = document.getElementById("event-section");
const eventNameInput = document.getElementById("event-name");
const eventCategoryInput = document.getElementById("event-category");
const eventDeadlineInput = document.getElementById("event-deadline");
const eventDescInput = document.getElementById("event-desc");
const postEventBtn = document.getElementById("post-event-btn");
const eventStatus = document.getElementById("event-status");
const eventsList = document.getElementById("events-list");
const requestsSection = document.getElementById("requests-section");
const requestsList = document.getElementById("requests-list");
const myTeamsSection = document.getElementById("my-teams-section");
const myTeamsList = document.getElementById("my-teams-list");
const logoutBtn = document.getElementById("logout-btn");
const chatSection = document.getElementById("chat-section");
const chatWindow = document.getElementById("chat-window");
const chatEmpty = document.getElementById("chat-empty");
const chatWithTitle = document.getElementById("chat-with-title");
const messagesList = document.getElementById("messages-list");
const messageInput = document.getElementById("message-input");
const sendMessageBtn = document.getElementById("send-message-btn");
const closeChatBtn = document.getElementById("close-chat-btn");
const userChip = document.getElementById("user-chip");
const chipAvatar = document.getElementById("chip-avatar");
const chipName = document.getElementById("chip-name");
const reqBadge = document.getElementById("req-badge");
const loadingScreen = document.getElementById("loading-screen");
const profileSummary = document.getElementById("profile-summary");
const miniAvatar = document.getElementById("mini-avatar");
const miniName = document.getElementById("mini-name");
const miniBranchYear = document.getElementById("mini-branch-year");
const miniSkills = document.getElementById("mini-skills");
const profileAvatarLetter = document.getElementById("profile-avatar-letter");
const verifyBanner = document.getElementById("verify-banner");
const verifyResendBtn = document.getElementById("verify-resend-btn");
const verifyCheckBtn = document.getElementById("verify-check-btn");
let verifyCheckInterval = null;

// ===== AUTH MODE TOGGLE =====
function setAuthMode(mode) {
  authMode = mode;
  const isLogin = mode === "login";
  toggleLoginBtn.classList.toggle("active", isLogin);
  toggleSignupBtn.classList.toggle("active", !isLogin);
  authBtnLabel.textContent = isLogin ? "Login" : "Create Account";
  authHint.innerHTML = isLogin
    ? `Use your college email to log in`
    : `Use your <strong>@${ALLOWED_DOMAIN}</strong> email to sign up`;
  authStatus.textContent = "";
}

toggleLoginBtn.addEventListener("click", () => setAuthMode("login"));
toggleSignupBtn.addEventListener("click", () => setAuthMode("signup"));

// ===== AUTH =====
function setAuthLoading(loading) {
  authSubmitBtn.disabled = loading;
  authSubmitBtn.querySelector(".btn-spinner").classList.toggle("hidden", !loading);
}

authForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  if (!email || !password) {
    authStatus.textContent = "Please enter your email and password.";
    authStatus.className = "status-msg error";
    return;
  }

  if (authMode === "signup" && !email.endsWith("@" + ALLOWED_DOMAIN)) {
    authStatus.textContent = `Use your college email (@${ALLOWED_DOMAIN}) to sign up.`;
    authStatus.className = "status-msg error";
    return;
  }

  setAuthLoading(true);
  authStatus.textContent = "";
  authStatus.className = "status-msg";

  const promise = authMode === "signup"
    ? auth.createUserWithEmailAndPassword(email, password)
    : auth.signInWithEmailAndPassword(email, password);

  promise
    .then((userCredential) => {
      if (authMode === "signup") {
        const newUser = userCredential.user;
        newUser.sendEmailVerification().catch((error) => {
          console.warn("sendEmailVerification failed:", error);
        });
        showToast("Account created! Check your email to verify 📧", "info");
      } else {
        showToast("Welcome back! おかえりなさい 👋");
      }
      authStatus.textContent = "";
    })
    .catch((error) => {
      authStatus.textContent = "Error: " + error.message;
      authStatus.className = "status-msg error";
    })
    .finally(() => setAuthLoading(false));
});

logoutBtn.addEventListener("click", () => {
  closeChat();
  auth.signOut().then(() => showToast("Logged out. さようなら！ See you soon!", "info"));
});

// ===== AUTH STATE =====
let currentUserData = null;

auth.onAuthStateChanged((user) => {
  if (user) {
    if (!user.emailVerified) {
      // Block app access until email is verified
      authSection.style.display = "none";
      profileSection.style.display = "none";
      eventSection.style.display = "none";
      requestsSection.style.display = "none";
      myTeamsSection.style.display = "none";
      chatSection.style.display = "none";
      tabNav.style.display = "none";
      logoutBtn.style.display = "inline-flex";
      userChip.style.display = "none";
      verifyBanner.classList.remove("hidden");
      startVerifyPolling();
      updateUserChip(user);
      return;
    }
    stopVerifyPolling();
    verifyBanner.classList.add("hidden");
    authSection.style.display = "none";
    profileSection.style.display = "block";
    eventSection.style.display = "block";
    requestsSection.style.display = "block";
    myTeamsSection.style.display = "block";
    chatSection.style.display = "block";
    logoutBtn.style.display = "inline-flex";
    userChip.style.display = "flex";
    tabNav.style.display = "flex";
    loadProfile(user.uid);
    loadEvents();
    loadRequests();
    loadMyTeams();
    updateUserChip(user);
  } else {
    stopVerifyPolling();
    verifyBanner.classList.add("hidden");
    authSection.style.display = "block";
    profileSection.style.display = "none";
    eventSection.style.display = "none";
    requestsSection.style.display = "none";
    myTeamsSection.style.display = "none";
    chatSection.style.display = "none";
    logoutBtn.style.display = "none";
    userChip.style.display = "none";
    tabNav.style.display = "none";
    currentUserData = null;
  }
});

function updateUserChip(user) {
  if (!user) return;
  getUserName(user.uid, user.email).then((name) => {
    chipName.textContent = name;
    chipAvatar.textContent = getAvatarLetter(name);
  });
}

// ===== EMAIL VERIFICATION =====
function stopVerifyPolling() {
  if (verifyCheckInterval) {
    clearInterval(verifyCheckInterval);
    verifyCheckInterval = null;
  }
}

function startVerifyPolling() {
  if (verifyCheckInterval) return;
  // Poll every 15s + check on window focus so verification is auto-detected
  verifyCheckInterval = setInterval(checkEmailVerified, 15000);
  window.addEventListener("focus", checkEmailVerified);
}

function checkEmailVerified() {
  const user = auth.currentUser;
  if (!user) return;
  user.reload().then(() => {
    if (user.emailVerified) {
      stopVerifyPolling();
      // Re-run the state handler to unlock the full app
      auth.onAuthStateChanged(() => {});
      location.reload();
    }
  }).catch((error) => {
    console.warn("reload failed:", error);
  });
}

verifyResendBtn.addEventListener("click", () => {
  const user = auth.currentUser;
  if (!user) return;
  verifyResendBtn.disabled = true;
  verifyResendBtn.innerHTML = `<i class="fas fa-circle-notch fa-spin"></i> Sending…`;
  user.sendEmailVerification().then(() => {
    showToast("Verification email sent! Check your inbox 📧", "info");
  }).catch((error) => {
    showToast("Error: " + error.message, "error");
  }).finally(() => {
    verifyResendBtn.disabled = false;
    verifyResendBtn.innerHTML = `<i class="fas fa-paper-plane"></i> Resend`;
  });
});

verifyCheckBtn.addEventListener("click", checkEmailVerified);

// ===== PROFILE =====
saveProfileBtn.addEventListener("click", () => {
  const user = auth.currentUser;
  if (!user) return;

  if (!nameInput.value.trim()) {
    profileStatus.textContent = "Please enter your name.";
    profileStatus.className = "status-msg error";
    saveProfileBtn.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  const skillsArray = skillsInput.value.split(",").map(s => s.trim()).filter(Boolean);
  const profileData = {
    name: nameInput.value.trim(),
    branch: branchInput.value.trim(),
    year: yearInput.value.trim(),
    skills: skillsArray,
    bio: bioInput.value.trim(),
    email: user.email
  };

  saveProfileBtn.disabled = true;
  saveProfileBtn.innerHTML = `<i class="fas fa-circle-notch fa-spin"></i> Saving…`;

  db.collection("users").doc(user.uid).set(profileData)
    .then(() => {
      profileStatus.textContent = "Profile saved!";
      profileStatus.className = "status-msg success";
      showToast("Profile saved successfully!");
      nameCache[user.uid] = profileData.name;
      updateUserChip(user);
      renderProfileSummary(profileData);
    })
    .catch((error) => {
      profileStatus.textContent = "Error: " + error.message;
      profileStatus.className = "status-msg error";
      showToast("Could not save profile: " + error.message, "error");
    })
    .finally(() => {
      saveProfileBtn.disabled = false;
      saveProfileBtn.innerHTML = `<i class="fas fa-save"></i> Save Profile`;
    });
});

function renderProfileSummary(data) {
  profileSummary.classList.remove("hidden");
  const fullName = data.name || "Unknown";
  miniAvatar.textContent = getAvatarLetter(fullName);
  miniName.textContent = fullName;
  const branchYear = [data.branch, data.year].filter(Boolean).join(" · ");
  miniBranchYear.textContent = branchYear || "N/A";
  miniSkills.textContent = data.skills && data.skills.length ? data.skills.join(", ") : "No skills listed";
  profileAvatarLetter.textContent = getAvatarLetter(fullName);
}

function loadProfile(uid) {
  nameInput.value = ""; branchInput.value = ""; yearInput.value = ""; skillsInput.value = ""; bioInput.value = "";
  db.collection("users").doc(uid).get().then((doc) => {
    if (doc.exists) {
      const data = doc.data();
      nameInput.value = data.name || "";
      branchInput.value = data.branch || "";
      yearInput.value = data.year || "";
      skillsInput.value = data.skills ? data.skills.join(", ") : "";
      bioInput.value = data.bio || "";
      currentUserData = data;
      renderProfileSummary(data);
    } else {
      profileSummary.classList.add("hidden");
    }
  });
}

// ===== EVENTS =====
let currentEventFilter = "all";
let cachedEvents = [];

document.querySelectorAll(".filter-chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".filter-chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    currentEventFilter = chip.dataset.filter;
    renderFilteredEvents();
  });
});

postEventBtn.addEventListener("click", () => {
  const user = auth.currentUser;
  if (!user) return;
  const name = eventNameInput.value.trim();
  const category = eventCategoryInput.value;
  const deadline = eventDeadlineInput.value;
  const description = eventDescInput.value.trim();

  if (!name) { showToast("Please enter an event name.", "error"); return; }
  if (!category) { showToast("Please select a category.", "error"); return; }
  if (!deadline) { showToast("Please pick a deadline.", "error"); return; }
  const todayStr = new Date().toISOString().split("T")[0];
  if (deadline < todayStr) {
    showToast("Deadline can't be in the past.", "error");
    return;
  }

  postEventBtn.disabled = true;
  postEventBtn.innerHTML = `<i class="fas fa-circle-notch fa-spin"></i> Posting…`;

  db.collection("events").add({
    name, category, deadline, description: description || "",
    postedBy: user.uid, postedByEmail: user.email, createdAt: new Date()
  }).then(() => {
    showToast("Event posted! 🎉");
    eventNameInput.value = ""; eventCategoryInput.value = ""; eventDeadlineInput.value = ""; eventDescInput.value = "";
    eventStatus.textContent = "";
    loadEvents();
  }).catch((error) => {
    showToast("Error: " + error.message, "error");
  }).finally(() => {
    postEventBtn.disabled = false;
    postEventBtn.innerHTML = `<i class="fas fa-bullhorn"></i> Post Event`;
  });
});

function renderFilteredEvents() {
  if (!cachedEvents.length) return;
  const filtered = currentEventFilter === "all"
    ? cachedEvents
    : cachedEvents.filter(e => e.category === currentEventFilter);
  eventsList.innerHTML = filtered.map(eventHtml).join("");
  attachEventListeners();
}

function eventHtml(event) {
  const data = event.data;
  const eventId = event.id;
  const isOwner = auth.currentUser && data.postedBy === auth.currentUser.uid;
  const deadlineDate = new Date(data.deadline + "T23:59:59");
  const now = new Date();
  const expired = deadlineDate < now;
  const daysLeft = Math.ceil((deadlineDate - now) / (1000 * 60 * 60 * 24));

  let deadlineHtml = "";
  if (expired) {
    deadlineHtml = `<span style="color:var(--danger);font-weight:600;">⏰ Ended</span>`;
  } else if (daysLeft <= 2) {
    deadlineHtml = `<span style="color:var(--warning);font-weight:700;">🔥 ${daysLeft} day${daysLeft === 1 ? "" : "s"} left</span>`;
  } else {
    deadlineHtml = `🗓 ${data.deadline}`;
  }

  return `
    <div class="event-card" data-event-id="${eventId}" data-category="${esc(data.category)}">
      <div class="card-title">
        <i class="fas fa-trophy"></i> ${esc(data.name)}
        <span class="category-tag">${esc(data.category)}</span>
      </div>
      <div class="card-meta">
        <div><i class="fas fa-calendar-check"></i> ${deadlineHtml}</div>
        <div><i class="fas fa-user"></i> Posted by ${esc(data.postedByEmail)}</div>
        ${data.description ? `<div><i class="fas fa-align-left"></i> ${esc(data.description)}</div>` : ""}
      </div>
      <div class="card-actions">
        ${isOwner ? `<button class="small-btn btn-danger delete-event-btn" data-id="${eventId}"><i class="fas fa-trash-alt"></i> Delete</button>` : ""}
        <button class="small-btn btn-primary create-team-btn" data-id="${eventId}" data-name="${esc(data.name)}"><i class="fas fa-plus-circle"></i> Create Team</button>
      </div>
      <hr class="card-divider">
      <div id="teams-${eventId}" class="seekers-list"></div>
    </div>
  `;
}

function loadEvents() {
  eventsList.innerHTML = `<div class="loading-dots"><span></span><span></span><span></span></div>`;
  db.collection("events").orderBy("createdAt", "desc").get().then((querySnapshot) => {
    cachedEvents = [];
    querySnapshot.forEach((doc) => cachedEvents.push({ id: doc.id, data: doc.data() }));

    if (!cachedEvents.length) {
      eventsList.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-calendar-plus"></i>
          <h3>No events yet</h3>
          <p>Be the first to post an event and find your teammates!</p>
        </div>`;
      return;
    }
    renderFilteredEvents();

    // Load teams for each event
    cachedEvents.forEach((event) => loadTeams(event.id));
  });
}

function attachEventListeners() {
  document.querySelectorAll(".delete-event-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const confirmed = await confirmAction("Delete Event 削除確認", "This will permanently delete the event and all its teams. Are you sure? よろしいですか？");
      if (confirmed) deleteEvent(btn.dataset.id);
    });
  });

  document.querySelectorAll(".create-team-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const size = prompt("How many members total (including you)?", "4");
      const sizeNum = Number(size);
      if (!sizeNum || sizeNum < 2) {
        showToast("Please enter a valid team size (2 or more).", "error");
        return;
      }
      createTeam(btn.dataset.id, btn.dataset.name, sizeNum);
    });
  });
}

function deleteEvent(eventId) {
  showToast("Event deleted", "info");
  db.collection("events").doc(eventId).delete().then(loadEvents);
}

// ===== TEAMS =====
function createTeam(eventId, eventName, teamSize) {
  const user = auth.currentUser;
  if (!user) return;
  db.collection("teams").add({
    eventId, eventName, teamSize,
    createdBy: user.uid, createdByEmail: user.email,
    members: [{ uid: user.uid, email: user.email }],
    createdAt: new Date()
  }).then(() => {
    showToast(`Team created! Looking for ${teamSize - 1} more member${teamSize - 1 === 1 ? "" : "s"} 🚀`);
    loadTeams(eventId);
    loadMyTeams();
  }).catch((error) => showToast("Error: " + error.message, "error"));
}

function loadTeams(eventId) {
  const teamsDiv = document.getElementById(`teams-${eventId}`);
  if (!teamsDiv) return;
  const currentUser = auth.currentUser;

  db.collection("teams").where("eventId", "==", eventId).get().then((querySnapshot) => {
    if (querySnapshot.empty) {
      teamsDiv.innerHTML = `<em style="font-size:0.8em; color:var(--text-light);">No teams yet. Be the first to create one!</em>`;
      return;
    }

    const teamDocs = [];
    querySnapshot.forEach((doc) => teamDocs.push({ id: doc.id, data: doc.data() }));

    const namePromises = [];
    teamDocs.forEach(t => {
      t.data.members.forEach(m => {
        namePromises.push(getUserName(m.uid, m.email).then(name => { m.displayName = name; }));
      });
    });

    Promise.all(namePromises).then(() => {
      teamsDiv.innerHTML = teamDocs.map(({ id: teamId, data: team }) => {
        const isMember = team.members.some(m => m.uid === currentUser.uid);
        const isFull = team.members.length >= team.teamSize;
        const memberNames = team.members.map(m => m.displayName).join(", ");
        const fillPercent = Math.min(100, Math.round((team.members.length / team.teamSize) * 100));

        let actionHtml = "";
        if (isMember) {
          actionHtml = `
            <button class="small-btn btn-danger leave-team-btn" data-teamid="${teamId}"><i class="fas fa-sign-out-alt"></i> Leave</button>
          `;
        } else if (isFull) {
          actionHtml = `<span class="team-size"><i class="fas fa-check-circle" style="color:var(--success);"></i> Team Full</span>`;
        } else {
          actionHtml = `
            <button class="small-btn btn-success join-team-btn" data-teamid="${teamId}" data-eventid="${eventId}" data-eventname="${esc(team.eventName)}" data-ownerid="${team.createdBy}">
              <i class="fas fa-handshake"></i> Request to Join
            </button>
          `;
        }

        return `
          <div class="team-card">
            <div class="team-size"><i class="fas fa-users"></i> ${team.members.length}/${team.teamSize} members</div>
            <div class="members-list">
              ${team.members.map(m =>
          `<span class="member-chip ${m.uid === currentUser.uid ? "you" : ""}">
                  ${getAvatarLetter(m.displayName)} ${esc(m.displayName)}${m.uid === currentUser.uid ? " (you)" : ""}
                </span>`).join("")}
            </div>
            <div class="progress-bar"><div class="progress-fill ${isFull ? "full" : ""}" style="width:${fillPercent}%"></div></div>
            <div style="margin-top:8px; font-size:0.72em; color:var(--text-light);">
              <i class="fas fa-users"></i> ${esc(memberNames)}
            </div>
            ${actionHtml ? `<div class="card-actions">${actionHtml}</div>` : ""}
          </div>
        `;
      }).join("");

      teamsDiv.querySelectorAll(".join-team-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          btn.disabled = true;
          btn.innerHTML = `<i class="fas fa-circle-notch fa-spin"></i> Requesting…`;
          sendJoinRequest(btn.dataset.teamid, btn.dataset.eventid, btn.dataset.eventname, btn.dataset.ownerid, btn);
        });
      });

      teamsDiv.querySelectorAll(".leave-team-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const confirmed = await confirmAction("Leave Team 脱退確認", "Are you sure you want to leave this team? よろしいですか？");
          if (confirmed) leaveTeam(btn.dataset.teamid, eventId);
        });
      });
    });
  });
}

// ===== JOIN REQUESTS =====
function sendJoinRequest(teamId, eventId, eventName, teamOwnerUid, btn) {
  const user = auth.currentUser;
  if (!user) return;

  db.collection("joinRequests")
    .where("teamId", "==", teamId)
    .where("fromUid", "==", user.uid)
    .get()
    .then((querySnapshot) => {
      let hasActive = false;
      let existingId = null;
      querySnapshot.forEach((doc) => {
        if (doc.data().status === "pending") hasActive = true;
        existingId = doc.id;
      });

      if (hasActive) {
        if (btn) {
          btn.disabled = true;
          btn.innerHTML = `<i class="fas fa-hourglass-half"></i> Requested`;
        }
        showToast("You already have a pending request for this team.", "info");
        return;
      }

      const create = () => {
        db.collection("joinRequests").add({
          teamId, eventId, eventName, teamOwnerUid,
          fromUid: user.uid, fromEmail: user.email,
          status: "pending", createdAt: new Date()
        }).then(() => {
          if (btn) {
            btn.disabled = true;
            btn.innerHTML = `<i class="fas fa-hourglass-half"></i> Requested`;
          }
          showToast("Join request sent! 🎯");
        }).catch((error) => {
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = `<i class="fas fa-handshake"></i> Request to Join`;
          }
          showToast("Error: " + error.message, "error");
        });
      };

      if (existingId) {
        db.collection("joinRequests").doc(existingId).delete().then(create);
      } else {
        create();
      }
    });
}

function loadRequests() {
  const user = auth.currentUser;
  if (!user) return;

  db.collection("joinRequests").where("teamOwnerUid", "==", user.uid).where("status", "==", "pending").get().then((querySnapshot) => {
    const pendingCount = querySnapshot.size;
    if (pendingCount > 0) {
      reqBadge.textContent = pendingCount;
      reqBadge.classList.remove("hidden");
    } else {
      reqBadge.classList.add("hidden");
    }

    if (querySnapshot.empty) {
      requestsList.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-inbox"></i>
          <h3>No pending requests</h3>
          <p>When someone wants to join your team, their request will appear here.</p>
        </div>`;
      return;
    }

    const reqDocs = [];
    querySnapshot.forEach(doc => reqDocs.push({ id: doc.id, data: doc.data() }));
    const namePromises = reqDocs.map(r => getUserName(r.data.fromUid, r.data.fromEmail).then(name => { r.data.displayName = name; }));

    Promise.all(namePromises).then(() => {
      requestsList.innerHTML = reqDocs.map(({ id, data }) => `
        <div class="request-card">
          <div class="card-title">
            <span class="member-chip" style="font-size:0.8em;">${getAvatarLetter(data.displayName)} ${esc(data.displayName)}</span>
            <span style="font-size:0.75em; color:var(--text-muted);">wants to join</span>
          </div>
          <div class="card-meta">
            <div><i class="fas fa-trophy"></i> <strong>${esc(data.eventName)}</strong></div>
          </div>
          <div class="card-actions">
            <button class="small-btn btn-success accept-req-btn" data-id="${id}" data-teamid="${data.teamId}" data-fromuid="${data.fromUid}" data-fromemail="${data.fromEmail}">
              <i class="fas fa-check"></i> Accept
            </button>
            <button class="small-btn btn-danger reject-req-btn" data-id="${id}">
              <i class="fas fa-times"></i> Reject
            </button>
          </div>
        </div>
      `).join("");

      document.querySelectorAll(".accept-req-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          acceptJoinRequest(btn.dataset.id, btn.dataset.teamid, btn.dataset.fromuid, btn.dataset.fromemail);
        });
      });
      document.querySelectorAll(".reject-req-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          db.collection("joinRequests").doc(btn.dataset.id).update({ status: "rejected" }).then(() => {
            showToast("Request rejected", "info");
            loadRequests();
          });
        });
      });
    });
  });
}

function acceptJoinRequest(requestId, teamId, fromUid, fromEmail) {
  const teamRef = db.collection("teams").doc(teamId);
  teamRef.get().then((doc) => {
    if (!doc.exists) { showToast("Team no longer exists.", "error"); return; }
    const team = doc.data();
    if (team.members.length >= team.teamSize) {
      showToast("Team is already full!", "error");
      return;
    }
    const newMembers = [...team.members, { uid: fromUid, email: fromEmail }];
    teamRef.update({ members: newMembers }).then(() => {
      db.collection("joinRequests").doc(requestId).update({ status: "accepted" }).then(() => {
        showToast("Request accepted! 🎉");
        loadRequests();
        loadEvents();
        loadMyTeams();
      });
    });
  });
}

function leaveTeam(teamId, eventId) {
  const user = auth.currentUser;
  if (!user) return;

  const teamRef = db.collection("teams").doc(teamId);
  teamRef.get().then((doc) => {
    if (!doc.exists) return;
    const team = doc.data();
    const updatedMembers = team.members.filter(m => m.uid !== user.uid);

    if (updatedMembers.length === 0) {
      teamRef.delete().then(() => {
        showToast("Team deleted", "info");
        loadTeams(eventId);
        loadMyTeams();
      });
    } else {
      teamRef.update({ members: updatedMembers }).then(() => {
        showToast("You left the team", "info");
        loadTeams(eventId);
        loadMyTeams();
      });
    }
  });
}

// ===== MY TEAMS =====
function loadMyTeams() {
  const user = auth.currentUser;
  if (!user) return;
  myTeamsList.innerHTML = `<div class="loading-dots"><span></span><span></span><span></span></div>`;

  db.collection("teams").get().then((querySnapshot) => {
    const myTeams = [];
    querySnapshot.forEach((doc) => {
      const team = doc.data();
      if (team.members.some(m => m.uid === user.uid)) {
        myTeams.push({ id: doc.id, data: team });
      }
    });

    if (myTeams.length === 0) {
      myTeamsList.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-users"></i>
          <h3>No teams yet</h3>
          <p>Browse events and join or create a team to start collaborating!</p>
        </div>`;
      return;
    }

    const namePromises = [];
    myTeams.forEach(({ data: team }) => {
      team.members.forEach(m => {
        namePromises.push(getUserName(m.uid, m.email).then(name => { m.displayName = name; }));
      });
    });

    Promise.all(namePromises).then(() => {
      myTeamsList.innerHTML = myTeams.map(({ id, data: team }) => {
        const fillPercent = Math.min(100, Math.round((team.members.length / team.teamSize) * 100));
        const isFull = team.members.length >= team.teamSize;
        const teammates = team.members.filter(m => m.uid !== user.uid);

        return `
          <div class="team-card">
            <div class="card-title">
              <i class="fas fa-trophy"></i> ${esc(team.eventName)}
            </div>
            <div class="team-size" style="margin-top:6px;"><i class="fas fa-users"></i> ${team.members.length}/${team.teamSize} members</div>
            <div class="progress-bar"><div class="progress-fill ${isFull ? "full" : ""}" style="width:${fillPercent}%"></div></div>
            <div class="members-list">
              ${team.members.map(m =>
          `<span class="member-chip ${m.uid === user.uid ? "you" : ""}">
                  ${getAvatarLetter(m.displayName)} ${esc(m.displayName)}${m.uid === user.uid ? " (you)" : ""}
                </span>`).join("")}
            </div>
            ${teammates.length ? `
              <hr class="card-divider">
              <div style="font-size:0.75em; font-weight:600; color:var(--text-muted); margin-bottom:6px;">CHAT WITH</div>
              <div class="members-list">
                ${teammates.map(mate => `
                  <button class="small-btn btn-outline chat-btn" data-uid="${mate.uid}" data-name="${esc(mate.displayName)}" data-email="${esc(mate.email)}">
                    <i class="fas fa-comments"></i> ${esc(mate.displayName)}
                  </button>
                `).join("")}
              </div>
            ` : `<div class="card-meta" style="margin-top:8px;"><i class="fas fa-info-circle"></i> Waiting for teammates… share this event!</div>`}
          </div>
        `;
      }).join("");

      myTeamsList.querySelectorAll(".chat-btn").forEach(btn => {
        btn.addEventListener("click", () => openChat(btn.dataset.uid, btn.dataset.name || btn.dataset.email));
      });
    });
  });
}

// ===== CHAT =====
let currentChatId = null;
let currentChatUnsubscribe = null;
let currentChatOtherUid = null;

function getChatId(uid1, uid2) { return [uid1, uid2].sort().join("_"); }

function openChat(otherUid, otherName) {
  const user = auth.currentUser;
  if (!user) return;
  currentChatId = getChatId(user.uid, otherUid);
  currentChatOtherUid = otherUid;
  chatWithTitle.textContent = otherName;
  chatWindow.style.display = "block";
  chatEmpty.style.display = "none";
  messagesList.innerHTML = `<div class="loading-dots"><span></span><span></span><span></span></div>`;
  if (currentChatUnsubscribe) currentChatUnsubscribe();

  currentChatUnsubscribe = db.collection("chats").doc(currentChatId).collection("messages")
    .orderBy("createdAt", "asc").onSnapshot((querySnapshot) => {
      if (!querySnapshot.empty) {
        let html = "";
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          const isMe = data.senderUid === user.uid;
          const time = data.createdAt && data.createdAt.toDate ? data.createdAt.toDate() : new Date();
          const timeStr = time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          html += `
            <div class="message-row ${isMe ? "me" : "other"}">
              <div class="message-bubble">
                ${esc(data.text)}
                <span class="message-time">${timeStr}</span>
              </div>
            </div>`;
        });
        messagesList.innerHTML = html;
      } else {
        messagesList.innerHTML = `<div class="empty-state" style="padding:20px;"><i class="fas fa-comment-dots"></i><p>No messages yet. Say hi!</p></div>`;
      }
      messagesList.scrollTop = messagesList.scrollHeight;
    });
}

sendMessageBtn.addEventListener("click", sendMessage);
messageInput.addEventListener("keypress", (e) => { if (e.key === "Enter") sendMessage(); });

function sendMessage() {
  const user = auth.currentUser;
  const text = messageInput.value.trim();
  if (!user || !text || !currentChatId) return;
  db.collection("chats").doc(currentChatId).collection("messages").add({
    text, senderUid: user.uid, senderEmail: user.email, createdAt: new Date()
  }).then(() => { messageInput.value = ""; });
}

function closeChat() {
  chatWindow.style.display = "none";
  chatEmpty.style.display = "block";
  if (currentChatUnsubscribe) { currentChatUnsubscribe(); currentChatUnsubscribe = null; }
  currentChatId = null;
  currentChatOtherUid = null;
}

closeChatBtn.addEventListener("click", closeChat);

// ===== TABS =====
const tabNav = document.getElementById("tab-nav");
const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

tabButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    tabButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    tabPanels.forEach(panel => {
      panel.style.display = panel.id === btn.dataset.tab ? "block" : "none";
    });
    if (btn.dataset.tab === "requests-tab") loadRequests();
    if (btn.dataset.tab === "myteams-tab") loadMyTeams();
    if (btn.dataset.tab === "events-tab") loadEvents();
  });
});

// Second onAuthStateChanged for tab nav visibility
auth.onAuthStateChanged((user) => {
  tabNav.style.display = (user && user.emailVerified) ? "flex" : "none";
});

// ===== INITIAL LOADING =====
window.addEventListener("load", () => {
  setTimeout(() => {
    loadingScreen.classList.add("fade-out");
    setTimeout(() => loadingScreen.style.display = "none", 400);
  }, 600);
});
