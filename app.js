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

// Cache of user names so we don't re-fetch repeatedly
const nameCache = {};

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

// ===== ELEMENTS =====
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const signupBtn = document.getElementById("signup-btn");
const loginBtn = document.getElementById("login-btn");
const authStatus = document.getElementById("auth-status");
const authSection = document.getElementById("auth-section");
const profileSection = document.getElementById("profile-section");
const nameInput = document.getElementById("name");
const branchInput = document.getElementById("branch");
const yearInput = document.getElementById("year");
const skillsInput = document.getElementById("skills");
const saveProfileBtn = document.getElementById("save-profile-btn");
const profileStatus = document.getElementById("profile-status");
const eventSection = document.getElementById("event-section");
const eventNameInput = document.getElementById("event-name");
const eventCategoryInput = document.getElementById("event-category");
const eventDeadlineInput = document.getElementById("event-deadline");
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
const chatWithTitle = document.getElementById("chat-with-title");
const messagesList = document.getElementById("messages-list");
const messageInput = document.getElementById("message-input");
const sendMessageBtn = document.getElementById("send-message-btn");
const closeChatBtn = document.getElementById("close-chat-btn");

// ===== AUTH =====
signupBtn.addEventListener("click", () => {
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  if (!email.endsWith("@" + ALLOWED_DOMAIN)) {
    authStatus.textContent = `Please use your college email (@${ALLOWED_DOMAIN}) to sign up.`;
    return;
  }
  auth.createUserWithEmailAndPassword(email, password)
    .then(() => { authStatus.textContent = "Signed up successfully!"; })
    .catch((error) => { authStatus.textContent = "Error: " + error.message; });
});

loginBtn.addEventListener("click", () => {
  const email = emailInput.value;
  const password = passwordInput.value;
  auth.signInWithEmailAndPassword(email, password)
    .then(() => { authStatus.textContent = "Logged in!"; })
    .catch((error) => { authStatus.textContent = "Error: " + error.message; });
});

logoutBtn.addEventListener("click", () => auth.signOut());

auth.onAuthStateChanged((user) => {
  if (user) {
    authSection.style.display = "none";
    profileSection.style.display = "block";
    eventSection.style.display = "block";
    requestsSection.style.display = "block";
    myTeamsSection.style.display = "block";
    chatSection.style.display = "block";
    logoutBtn.style.display = "inline-block";
    loadProfile(user.uid);
    loadEvents();
    loadRequests();
    loadMyTeams();
  } else {
    authSection.style.display = "block";
    profileSection.style.display = "none";
    eventSection.style.display = "none";
    requestsSection.style.display = "none";
    myTeamsSection.style.display = "none";
    chatSection.style.display = "none";
    logoutBtn.style.display = "none";
  }
});

// ===== PROFILE =====
saveProfileBtn.addEventListener("click", () => {
  const user = auth.currentUser;
  if (!user) return;
  const skillsArray = skillsInput.value.split(",").map(s => s.trim()).filter(Boolean);
  db.collection("users").doc(user.uid).set({
    name: nameInput.value, branch: branchInput.value, year: yearInput.value,
    skills: skillsArray, email: user.email
  }).then(() => { profileStatus.textContent = "Profile saved!"; })
    .catch((error) => { profileStatus.textContent = "Error: " + error.message; });
});

function loadProfile(uid) {
  nameInput.value = ""; branchInput.value = ""; yearInput.value = ""; skillsInput.value = "";
  db.collection("users").doc(uid).get().then((doc) => {
    if (doc.exists) {
      const data = doc.data();
      nameInput.value = data.name || "";
      branchInput.value = data.branch || "";
      yearInput.value = data.year || "";
      skillsInput.value = data.skills ? data.skills.join(", ") : "";
    }
  });
}

// ===== EVENTS =====
postEventBtn.addEventListener("click", () => {
  const user = auth.currentUser;
  if (!user) return;
  const name = eventNameInput.value.trim();
  const category = eventCategoryInput.value.trim();
  const deadline = eventDeadlineInput.value;

  if (!name) { eventStatus.textContent = "Please enter an event name."; return; }
  if (!category) { eventStatus.textContent = "Please enter a category."; return; }
  if (!deadline) { eventStatus.textContent = "Please pick a deadline."; return; }
  const todayStr = new Date().toISOString().split("T")[0];
  if (deadline < todayStr) { eventStatus.textContent = "Deadline can't be in the past."; return; }

  db.collection("events").add({
    name, category, deadline, postedBy: user.uid, postedByEmail: user.email, createdAt: new Date()
  }).then(() => {
    eventStatus.textContent = "Event posted!";
    eventNameInput.value = ""; eventCategoryInput.value = ""; eventDeadlineInput.value = "";
    loadEvents();
  }).catch((error) => { eventStatus.textContent = "Error: " + error.message; });
});

function loadEvents() {
  eventsList.innerHTML = "Loading...";
  db.collection("events").orderBy("createdAt", "desc").get().then((querySnapshot) => {
    eventsList.innerHTML = "";
    if (querySnapshot.empty) {
      eventsList.innerHTML = "<em>No events yet. Post one above!</em>";
      return;
    }
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const eventId = doc.id;
      const isOwner = auth.currentUser && data.postedBy === auth.currentUser.uid;
      const div = document.createElement("div");
      div.className = "event-card";
      div.innerHTML = `
        <strong>${data.name}</strong> (${data.category})<br>
        Deadline: ${data.deadline} | Posted by: ${data.postedByEmail}<br>
        ${isOwner ? `<button class="delete-event-btn" data-id="${eventId}">Delete Event</button>` : ""}
        <button class="create-team-btn" data-id="${eventId}" data-name="${data.name}">+ Create a Team</button>
        <div id="teams-${eventId}" class="seekers-list"></div>
      `;
      eventsList.appendChild(div);
      loadTeams(eventId);
    });

    document.querySelectorAll(".delete-event-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (confirm("Delete this event and all its teams?")) deleteEvent(btn.dataset.id);
      });
    });

    document.querySelectorAll(".create-team-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const size = prompt("How many members total (including you)?");
        const sizeNum = Number(size);
        if (!sizeNum || sizeNum < 2) { alert("Please enter a valid team size (2 or more)."); return; }
        createTeam(btn.dataset.id, btn.dataset.name, sizeNum);
      });
    });
  });
}

function deleteEvent(eventId) {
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
  }).then(() => loadTeams(eventId));
}

function loadTeams(eventId) {
  const teamsDiv = document.getElementById(`teams-${eventId}`);
  if (!teamsDiv) return;
  const currentUser = auth.currentUser;

  db.collection("teams").where("eventId", "==", eventId).get().then((querySnapshot) => {
    if (querySnapshot.empty) {
      teamsDiv.innerHTML = "<em>No teams yet. Be the first to create one!</em>";
      return;
    }

    const teamDocs = [];
    querySnapshot.forEach((doc) => teamDocs.push({ id: doc.id, data: doc.data() }));

    // Fetch names for all members across all teams
    const namePromises = [];
    teamDocs.forEach(t => {
      t.data.members.forEach(m => {
        namePromises.push(getUserName(m.uid, m.email).then(name => { m.displayName = name; }));
      });
    });

    Promise.all(namePromises).then(() => {
      let html = "";
      teamDocs.forEach(({ id: teamId, data: team }) => {
        const isMember = team.members.some(m => m.uid === currentUser.uid);
        const isFull = team.members.length >= team.teamSize;
        const memberNames = team.members.map(m => m.displayName).join(", ");

        let actionBtn = "";
        if (isMember) {
          actionBtn = `<span style="color:green;">You're on this team</span> <button class="leave-team-btn" data-teamid="${teamId}">Leave</button>`;
        } else if (isFull) {
          actionBtn = `<span style="color:gray;">Team Full</span>`;
        } else {
          actionBtn = `<button class="join-team-btn" data-teamid="${teamId}" data-eventid="${eventId}" data-eventname="${team.eventName}" data-ownerid="${team.createdBy}">Request to Join</button>`;
        }

        html += `<div class="event-card">
          Team (${team.members.length}/${team.teamSize})<br>
          Members: ${memberNames}<br>
          ${actionBtn}
        </div>`;
      });
      teamsDiv.innerHTML = html;

      teamsDiv.querySelectorAll(".join-team-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          btn.disabled = true;
          btn.textContent = "Requesting...";
          sendJoinRequest(btn.dataset.teamid, btn.dataset.eventid, btn.dataset.eventname, btn.dataset.ownerid, btn);
        });
      });

      teamsDiv.querySelectorAll(".leave-team-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          if (confirm("Leave this team?")) leaveTeam(btn.dataset.teamid, eventId);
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
        if (btn) { btn.textContent = "Already Requested"; }
        return;
      }
      const create = () => {
        db.collection("joinRequests").add({
          teamId, eventId, eventName, teamOwnerUid,
          fromUid: user.uid, fromEmail: user.email,
          status: "pending", createdAt: new Date()
        }).then(() => { if (btn) btn.textContent = "Already Requested"; });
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
    if (querySnapshot.empty) {
      requestsList.innerHTML = "<em>No pending join requests right now. You'll see them here when someone wants to join your team.</em>";
      return;
    }

    const reqDocs = [];
    querySnapshot.forEach(doc => reqDocs.push({ id: doc.id, data: doc.data() }));

    const namePromises = reqDocs.map(r => getUserName(r.data.fromUid, r.data.fromEmail).then(name => { r.data.displayName = name; }));

    Promise.all(namePromises).then(() => {
      let html = "";
      reqDocs.forEach(({ id, data }) => {
        html += `<div class="event-card">
          <strong>${data.displayName}</strong> wants to join your team for <strong>${data.eventName}</strong><br>
          <button class="accept-req-btn" data-id="${id}" data-teamid="${data.teamId}" data-fromuid="${data.fromUid}" data-fromemail="${data.fromEmail}">Accept</button>
          <button class="reject-req-btn" data-id="${id}">Reject</button>
        </div>`;
      });
      requestsList.innerHTML = html;

      document.querySelectorAll(".accept-req-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          acceptJoinRequest(btn.dataset.id, btn.dataset.teamid, btn.dataset.fromuid, btn.dataset.fromemail);
        });
      });
      document.querySelectorAll(".reject-req-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          db.collection("joinRequests").doc(btn.dataset.id).update({ status: "rejected" }).then(loadRequests);
        });
      });
    });
  });
}

function acceptJoinRequest(requestId, teamId, fromUid, fromEmail) {
  const teamRef = db.collection("teams").doc(teamId);
  teamRef.get().then((doc) => {
    if (!doc.exists) return;
    const team = doc.data();
    if (team.members.length >= team.teamSize) {
      alert("Team is already full!");
      return;
    }
    const newMembers = [...team.members, { uid: fromUid, email: fromEmail }];
    teamRef.update({ members: newMembers }).then(() => {
      db.collection("joinRequests").doc(requestId).update({ status: "accepted" }).then(() => {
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
      // If the last person leaves, delete the team entirely
      teamRef.delete().then(() => {
        loadTeams(eventId);
        loadMyTeams();
      });
    } else {
      teamRef.update({ members: updatedMembers }).then(() => {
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
  myTeamsList.innerHTML = "Loading...";

  db.collection("teams").get().then((querySnapshot) => {
    const myTeams = [];
    querySnapshot.forEach((doc) => {
      const team = doc.data();
      if (team.members.some(m => m.uid === user.uid)) myTeams.push(team);
    });

    if (myTeams.length === 0) {
      myTeamsList.innerHTML = "<em>You're not on any teams yet — browse events above and join or create one!</em>";
      return;
    }

    const namePromises = [];
    myTeams.forEach(team => {
      team.members.forEach(m => {
        namePromises.push(getUserName(m.uid, m.email).then(name => { m.displayName = name; }));
      });
    });

    Promise.all(namePromises).then(() => {
      let html = "";
      myTeams.forEach((team) => {
        html += `<div class="event-card"><strong>${team.eventName}</strong><br>`;
        team.members.forEach((mate) => {
          if (mate.uid === user.uid) return;
          html += `${mate.displayName} <button class="chat-btn" data-uid="${mate.uid}" data-email="${mate.displayName}">Chat</button><br>`;
        });
        html += `</div>`;
      });
      myTeamsList.innerHTML = html;

      document.querySelectorAll(".chat-btn").forEach(btn => {
        btn.addEventListener("click", () => openChat(btn.dataset.uid, btn.dataset.email));
      });
    });
  });
}

// ===== CHAT =====
let currentChatId = null;
let currentChatUnsubscribe = null;

function getChatId(uid1, uid2) { return [uid1, uid2].sort().join("_"); }

function openChat(otherUid, otherEmail) {
  const user = auth.currentUser;
  if (!user) return;
  currentChatId = getChatId(user.uid, otherUid);
  chatWithTitle.textContent = "Chat with " + otherEmail;
  chatWindow.style.display = "block";
  messagesList.innerHTML = "Loading...";
  if (currentChatUnsubscribe) currentChatUnsubscribe();

  currentChatUnsubscribe = db.collection("chats").doc(currentChatId).collection("messages")
    .orderBy("createdAt", "asc").onSnapshot((querySnapshot) => {
      let html = "";
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const isMe = data.senderUid === user.uid;
        html += `<div style="text-align:${isMe ? 'right' : 'left'}; margin:4px 0;">
          <span style="background:${isMe ? '#b03a2e' : '#eee'}; color:${isMe ? 'white' : 'black'}; padding:6px 10px; border-radius:10px; display:inline-block;">${data.text}</span>
        </div>`;
      });
      messagesList.innerHTML = html || "<em>No messages yet. Say hi!</em>";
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

closeChatBtn.addEventListener("click", () => {
  chatWindow.style.display = "none";
  if (currentChatUnsubscribe) { currentChatUnsubscribe(); currentChatUnsubscribe = null; }
});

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
  });
});

auth.onAuthStateChanged((user) => {
  tabNav.style.display = user ? "flex" : "none";
});