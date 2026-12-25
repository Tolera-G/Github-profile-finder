# GitHub Profile Finder

Type a GitHub username and see that person's public profile: avatar, name, bio, followers, following and repository count. The app shows clear loading and error messages and remembers your recent searches.

**Live demo:** [https://tolera-g.github.io/Github-profile-finder/](https://tolera-g.github.io/Github-profile-finder/)

![GitHub Profile Finder screenshot](assets/screenshot.png)

## Features

- Search any public GitHub profile by username
- Input validation: empty and invalid usernames are rejected before any request is sent
- Loading state, with the form disabled while waiting
- Clear error messages for unknown users, rate limits and network problems
- Missing data handled gracefully (no name, no bio)
- Recent searches (last 5), saved in LocalStorage, with one-click re-search

## Technologies

- HTML
- CSS
- JavaScript (ES modules, `fetch`, `async/await`)
- [GitHub REST API](https://docs.github.com/en/rest/users/users#get-a-user)
- Browser LocalStorage

## How to run

1. Download or clone this repository.
2. Open the folder in VS Code and start it with the **Live Server** extension.

The page uses JavaScript modules, so it must be opened through a local server. Double-clicking `index.html` will not work.

No installation or API token is needed.

## Project structure

```
index.html
css/style.css
js/api.js    network code: getGitHubUser()
js/app.js    form handling, rendering, recent searches
sample-user.json    sample data for offline development
```

## How it works

1. The user submits a username.
2. `app.js` validates it and shows the loading state.
3. `getGitHubUser()` in `api.js` fetches the data, checks `response.ok`, and throws a clear error if something is wrong.
4. On success the profile is rendered and the name is added to the recent list. On failure the error is shown.
5. `finally` always turns loading off.

## What I learned

- Fetching data with `fetch` and `async/await`
- Why `fetch` does not throw on a 404, so `response.ok` must be checked
- Using `try/catch/finally` so the loading state never gets stuck
- Handling missing data with optional chaining (`?.`) and `??`
- Splitting code into ES modules (`import` and `export`)
- Saving and loading data with LocalStorage and JSON
- Developing against sample data to avoid API rate limits

## Known limits

- GitHub allows only about 60 unauthenticated requests per hour per IP address. If the limit is reached, the app shows a message and you need to wait.
- Only public profile information is shown.
- Recent searches are stored only in this browser.