import { getGitHubUser } from "./api.js";
// ===== 1. DOM SELECTORS =====
const searchForm = document.querySelector("#search-form");
const usernameInput = document.querySelector("#username-input");
const searchButton = searchForm.querySelector("button");
const statusEl = document.querySelector("#status");

const profileEl = document.querySelector("#profile");
const avatarEl = document.querySelector("#avatar");
const nameEl = document.querySelector("#name");
const profileLinkEl = document.querySelector("#profile-link");
const bioEl = document.querySelector("#bio");
const followersEl = document.querySelector("#followers");
const followingEl = document.querySelector("#following");
const reposEl = document.querySelector("#repos");

const recentEl = document.querySelector("#recent");
const recentListEl = document.querySelector("#recent-list");
// ===== 2. UI HELPERS =====
function showError(message) {
  statusEl.textContent = message;
  statusEl.classList.add("error");
}

function clearStatus() {
  statusEl.textContent = "";
  statusEl.classList.remove("error");
}
function showLoading() {
  clearStatus();
  statusEl.textContent = "Loading...";
  searchButton.disabled = true;
  usernameInput.disabled = true;
}

function hideLoading() {
  searchButton.disabled = false;
  usernameInput.disabled = false;
  usernameInput.focus();
}
function hideProfile() {
  profileEl.hidden = true;
  avatarEl.src = "";
  avatarEl.alt = "";
  nameEl.textContent = "";
  profileLinkEl.textContent = "";
  profileLinkEl.removeAttribute("href");
  bioEl.textContent = "";
}
function renderProfile(user) {
  avatarEl.src = user.avatar_url;
  avatarEl.alt = "Avatar of " + user.login;
  nameEl.textContent = user.name ?? user.login;

  profileLinkEl.href = user.html_url;
  profileLinkEl.textContent = "@" + user.login;

  bioEl.textContent = user.bio?.trim() || "This user has no bio.";

  followersEl.textContent = (user.followers ?? 0).toLocaleString();
  followingEl.textContent = (user.following ?? 0).toLocaleString();
  reposEl.textContent = (user.public_repos ?? 0).toLocaleString();

  profileEl.hidden = false;
  addRecent(user.login);
}
    
// ===== 3. API =====
const API_URL = "https://api.github.com/users/";

async function getGitHubUser(username) {
  let response;
  try {
    response = await fetch(API_URL + encodeURIComponent(username));
  } catch (error) {
    throw new Error("Network problem. Check your internet connection and try again.");
  }

  if (response.status === 404) {
    throw new Error('User "' + username + '" was not found.');
  }
  if (response.status === 403 || response.status === 429) {
    throw new Error("Too many requests to GitHub. Please wait a while and try again.");
  }
  if (!response.ok) {
    throw new Error("GitHub returned an error (" + response.status + "). Please try again.");
  }

  const data = await response.json();
  return data;
}
// ===== 3. RECENT SEARCHES =====
const RECENT_KEY = "profileFinderRecent";
const MAX_RECENT = 5;

function loadRecent() {
  try {
    const saved = localStorage.getItem(RECENT_KEY);
    if (saved === null) return [];

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}
function saveRecent() {
  localStorage.setItem(RECENT_KEY, JSON.stringify(recentSearches));
}
let recentSearches = loadRecent();
function renderRecent() {
  recentListEl.innerHTML = "";
  recentEl.hidden = recentSearches.length === 0;

  recentSearches.forEach(function (name) {
    const li = document.createElement("li");

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name;
    button.dataset.username = name;

    li.append(button);
    recentListEl.append(li);
  });
}
// ===== 4. EVENT LISTENERS =====
async function searchUser(username) {
  if (username === "") {
    showError("Please enter a GitHub username.");
    return;
  }

  const validUsername = /^[a-zA-Z0-9-]{1,39}$/;
  if (!validUsername.test(username)) {
    showError("Usernames use only letters, numbers and hyphens (max 39).");
    return;
  }

  showLoading();
  hideProfile();

  try {
    const user = await getGitHubUser(username);
    renderProfile(user);
    addRecent(user.login);
    clearStatus();
  } catch (error) {
    showError(error.message);
  } finally {
    hideLoading();
  }
}

searchForm.addEventListener("submit", function (event) {
  event.preventDefault();
  searchUser(usernameInput.value.trim());
});
// ===== 5. STARTUP =====
renderRecent();
function addRecent(username) {
  const lower = username.toLowerCase();

  const others = recentSearches.filter(function (name) {
    return name.toLowerCase() !== lower;
  });

  recentSearches = [username, ...others].slice(0, MAX_RECENT);
  saveRecent();
  renderRecent();
}
recentListEl.addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button) return;

  const username = button.dataset.username;
  usernameInput.value = username;
  searchUser(username);
});