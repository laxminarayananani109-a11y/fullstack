# Smart Study & Task Dashboard — Week 02

A browser-based study dashboard built for the Unit 1 Week 02 practice workbook.

## Features
- Create, edit, complete and delete tasks (CRUD).
- Task status tabs, priority filter and instant search.
- Live task counts, completion donut and pending-priority bars.
- Tasks and study notes persist with browser `localStorage`.
- AI assistant modes: Summarize, Quiz and Study Plan.
- Responsive layout for desktop and narrow mobile screens.

## How to run
1. Extract the project folder.
2. Open `index.html` in a browser, or open the folder in VS Code and use the Live Server extension.
3. No build step or package installation is required.

## AI and security note
The frontend sends requests to `/api/ai/chat`, which is a placeholder path for an instructor-provided secure server proxy. This project does not contain an API key or a live AI backend. If no proxy is configured, the assistant shows a clearly labelled demo fallback. Do not put provider API keys in `app.js` or any browser-delivered file.

## Persistence
Tasks use the `sst_tasks_v2` localStorage key and notes use `sst_notes_v2`. Data is stored in the current browser profile and is not synced between devices.

## Technology
HTML5, CSS3, vanilla JavaScript (ES6+), DOM APIs, Fetch API and localStorage.

## Submission checklist
- [ ] Test add, edit, complete and delete.
- [ ] Refresh and confirm tasks and notes remain.
- [ ] Test all status tabs, priority filter, search and empty state.
- [ ] Check the layout at desktop width and 375px.
- [ ] Add desktop and mobile screenshots.
- [ ] Create/push the Git commits required by the workbook.
- [ ] Configure GitHub Pages and add the repository URL / Pages URL.
- [ ] Complete instructor-issued Issue 1–3 challenges and capture before/after evidence.

## Important submission note
The files implement the completed working application for workbook Steps 1–13 and include the README and `.gitignore` for Step 14. Git commit history, remote repository creation, GitHub Pages publication, screenshots, class ticket submission, and instructor-issued bug challenges are account- and environment-specific actions; they are not claimed as completed by this downloadable folder.
