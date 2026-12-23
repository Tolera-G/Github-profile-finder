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
  
// ===== 4. EVENT LISTENERS =====
searchForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const username = usernameInput.value.trim();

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
    clearStatus();
  } catch (error) {
    showError(error.message);
  } finally {
    hideLoading();
  }
});