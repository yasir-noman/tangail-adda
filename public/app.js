const socket = io();
const startBtn = document.getElementById("startBtn");
const nextBtn = document.getElementById("nextBtn");
const endBtn = document.getElementById("endBtn");
const reportBtn = document.getElementById("reportBtn");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const messages = document.getElementById("messages");
const chatTitle = document.getElementById("chatTitle");
const chatStatus = document.getElementById("chatStatus");
const toast = document.getElementById("toast");
let connected = false;
let searching = false;
let toastTimer;

function notify(text) {
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function setChatEnabled(enabled) {
  connected = enabled;
  messageInput.disabled = !enabled;
  sendBtn.disabled = !enabled;
  nextBtn.disabled = !enabled && !searching;
  endBtn.disabled = !enabled && !searching;
  reportBtn.disabled = !enabled;
  if (enabled) messageInput.placeholder = "তোমার মেসেজ লিখো...";
}
function clearMessages() {
  messages.innerHTML = "";
}
function addMessage(text, mine) {
  const empty = messages.querySelector(".welcome-message");
  if (empty) empty.remove();
  const bubble = document.createElement("div");
  bubble.className = `message ${mine ? "mine" : "theirs"}`;
  const body = document.createElement("div");
  body.textContent = text;
  const time = document.createElement("time");
  time.textContent = new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" });
  bubble.append(body, time);
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
}
function showWelcome(title, description) {
  messages.innerHTML = `<div class="welcome-message"><div class="welcome-icon">☁</div><b>${title}</b><p>${description}</p></div>`;
}
function beginSearch() {
  searching = true;
  setChatEnabled(false);
  startBtn.disabled = true;
  startBtn.textContent = "খুঁজছি...";
  chatTitle.textContent = "একজন Stranger খোঁজা হচ্ছে";
  chatStatus.textContent = "একটু অপেক্ষা করো...";
  showWelcome("তোমার জন্য কাউকে খুঁজছি...", "অন্য একজন অনলাইন ব্যবহারকারীর সঙ্গে Connect করা হচ্ছে।");
  socket.emit("find-stranger");
}
startBtn.addEventListener("click", () => {
  document.getElementById("chatSection").scrollIntoView({ behavior: "smooth" });
  beginSearch();
});
nextBtn.addEventListener("click", () => {
  searching = true;
  setChatEnabled(false);
  chatTitle.textContent = "নতুন Stranger খোঁজা হচ্ছে";
  chatStatus.textContent = "আগের Chat শেষ হয়েছে";
  showWelcome("নতুন কাউকে খুঁজছি...", "একটু অপেক্ষা করো।");
  socket.emit("next-stranger");
});
endBtn.addEventListener("click", () => {
  socket.emit("end-chat");
});
reportBtn.addEventListener("click", () => {
  if (confirm("এই ব্যবহারকারীকে Report করতে চাও?")) {
    socket.emit("report-stranger", "User report");
    notify("রিপোর্ট গ্রহণ করা হয়েছে।");
  }
});
messageForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = messageInput.value.trim();
  if (!text || !connected) return;
  addMessage(text, true);
  socket.emit("send-message", text);
  messageInput.value = "";
  messageInput.focus();
});
socket.on("searching", () => {
  searching = true;
  chatStatus.textContent = "একজন ব্যবহারকারীর অপেক্ষায়...";
  nextBtn.disabled = false;
  endBtn.disabled = false;
});
socket.on("matched", () => {
  searching = false;
  setChatEnabled(true);
  startBtn.disabled = false;
  startBtn.textContent = "আড্ডা শুরু করো ↗";
  chatTitle.textContent = "তোমার সঙ্গে একজন Connect হয়েছে!";
  chatStatus.textContent = "এখন তোমরা কথা বলতে পারো";
  document.getElementById("strangerAvatar").textContent = "অ";
  showWelcome("তোমাদের আড্ডা শুরু হোক!", "একটা হ্যালো দিয়ে শুরু করতে পারো।");
});
socket.on("new-message", (data) => addMessage(data.text, false));
socket.on("partner-left", () => {
  searching = false;
  setChatEnabled(false);
  startBtn.disabled = false;
  startBtn.textContent = "আবার শুরু করো ↗";
  chatTitle.textContent = "Stranger Chat ছেড়ে দিয়েছেন";
  chatStatus.textContent = "নতুন কাউকে খুঁজতে পারো";
  showWelcome("আড্ডাটি শেষ হয়েছে", "চাইলে আবার নতুন কারও সঙ্গে Connect হও।");
  notify("অন্য ব্যবহারকারী Chat ছেড়ে দিয়েছেন।");
});
socket.on("chat-reset", () => {
  searching = false;
  setChatEnabled(false);
  startBtn.disabled = false;
  startBtn.textContent = "আবার শুরু করো ↗";
});
socket.on("chat-ended", () => {
  searching = false;
  setChatEnabled(false);
  startBtn.disabled = false;
  startBtn.textContent = "আবার শুরু করো ↗";
  chatTitle.textContent = "Chat শেষ হয়েছে";
  chatStatus.textContent = "আবার চাইলে নতুন আড্ডা শুরু করো";
  showWelcome("আবার দেখা হবে!", "নতুন কারও সঙ্গে কথা বলতে Start চাপো।");
});
socket.on("report-received", () => notify("ধন্যবাদ। তোমার রিপোর্ট গ্রহণ করা হয়েছে।"));
socket.on("connect_error", () => notify("সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না। পরে চেষ্টা করো।"));
