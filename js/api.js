// ===== 3. API =====
const USE_SAMPLE_DATA = false;

const API_URL = "https://api.github.com/users/";

export async function getGitHubUser(username) {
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