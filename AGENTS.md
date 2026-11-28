# AGENTS.md – JGA Schnitzeljagd Web-App

## 1. Project Overview

This project is a lightweight web application for a bachelor party (JGA) scavenger hunt in a city.

Participants move between multiple stations. At each station, they solve puzzles or complete tasks. Tasks can be physical, digital, or a combination of both.

The web application is an accompanying tool for the scavenger hunt. It may provide:
- Station-specific puzzles
- Individual content for different participants
- Group puzzles
- Hints
- Solutions and validation
- Progress tracking
- Information about the next destination

The application is exclusively designed for this event. Avoid unnecessary complexity.

## 2. Core Principles

Follow these principles throughout the project:

- **Keep it simple.** Prefer straightforward implementations over elaborate architectures.
- **No backend.** The application must work entirely as a static website.
- **GitHub Pages compatibility.** The application must be deployable directly to GitHub Pages.
- **Mobile-first.** Mobile usability is a primary requirement.
- **Responsive.** The application must work on smartphones, tablets, laptops and desktop monitors.
- **No unnecessary dependencies.** Avoid frameworks, libraries, build tools and external services unless there is a compelling reason.
- **Maintainability.** Keep code readable and modular enough to modify puzzles and stations easily.
- **Data-driven content.** Separate puzzle content, station configuration and participant-specific information from application logic wherever practical.
- **German user interface.** All user-facing content should be in German.
- **English code.** Use English for variable names, function names, code comments and technical documentation.

## 3. Technology Stack

Preferred implementation:

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- GitHub Pages for hosting

Avoid:
- Backend servers
- Databases
- User account systems
- Authentication services
- Node.js runtime requirements for the deployed application
- Build pipelines
- Unnecessary npm dependencies
- Frameworks such as React, Vue or Angular unless explicitly requested

The application should be runnable locally by opening the HTML file or using a simple local development server.

The deployed application must work on GitHub Pages without server-side functionality.

## 4. User Identification

Participants must be able to identify themselves in a very simple way.

Requirements:

- No registration.
- No password.
- No email address.
- No account creation.
- No complicated login procedure.

Preferred approach:

1. Display a simple welcome screen.
2. Allow the participant to select their name or a predefined participant profile.
3. Store the selected identity locally using `localStorage`.
4. Use the selected identity to determine which content is displayed.
5. Allow the participant to change their identity if necessary.

The list of participants must be configurable in a central configuration file.

The identity mechanism is intended solely for convenience and differentiation of content. It is not a security mechanism.

Do not implement real authentication or authorization.

## 5. Participant-Specific Content

Different participants may see different puzzles, clues, information or instructions.

Requirements:

- Content must be configurable for individual participants.
- The application must determine which content to display based on the selected participant.
- Avoid duplicating application logic for each participant.
- Prefer a central data structure for participant-specific content.
- If a participant has no specific content for a particular task, provide a sensible fallback where appropriate.

The content model should be flexible enough to support:

- Individual puzzles
- Group puzzles
- Shared station information
- Participant-specific clues
- Hints
- Optional bonus tasks

Do not assume that all participants always see the same screen.

## 6. Application Structure

Prefer a simple and understandable project structure.

Suggested structure:

```text
/
├── index.html
├── AGENTS.md
├── README.md
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
├── css/
│   └── styles.css
├── js/
│   ├── app.js
│   ├── config.js
│   ├── participants.js
│   ├── stations.js
│   └── utils.js
└── data/
    └── puzzles.js
```

The structure may be adjusted if the project evolves, but avoid unnecessary files and abstractions.

Do not create a complex folder hierarchy for a small application.

## 7. Station and Puzzle Architecture

Stations should be represented using structured data wherever possible.

A station may contain:

- Station ID
- Station name
- Description
- Instructions
- Puzzle text
- Participant-specific content
- Hints
- Solution or validation rules
- Optional images
- Optional physical task description
- Optional information about the next destination
- Completion state

The application logic should not be tightly coupled to individual station content.

Adding, removing or changing a station should preferably require changing configuration or puzzle data rather than rewriting the core application.

Different puzzle types may be implemented where needed, but avoid building a generic puzzle framework before it is actually required.

## 8. Progress and State Management

The application may track progress through the scavenger hunt.

Requirements:

- Keep state management simple.
- Use `localStorage` for local persistence where appropriate.
- Store only information that is necessary.
- Make the application resilient to missing or outdated local data.
- Provide a simple way to reset the local progress if needed.
- Do not assume that data stored on one device is available on another device.

Important limitation:

Since the application is hosted statically and has no backend, progress and participant state are local to the individual device/browser.

Do not implement cross-device synchronization unless explicitly requested.

Do not imply that information entered on one participant's device is automatically visible to others.

## 9. Responsive Design

The application must work reliably on:

- iPhone (Safari)
- Android smartphones (Chrome)
- Tablets
- Laptop screens
- Desktop monitors

Design requirements:

- Mobile-first development.
- Responsive layouts using CSS.
- Avoid horizontal scrolling.
- Use flexible layouts and relative units.
- Buttons must be large enough for touch interaction.
- Interactive elements must have sufficient spacing.
- Text must remain readable on small screens.
- Images must scale appropriately.
- Avoid hover-dependent interactions.
- Use responsive typography.
- Support portrait and landscape orientations.

On desktop, use the available space efficiently without making content unnecessarily wide.

On mobile, prioritize a clear single-column layout.

## 10. UI and UX Design

The interface should be:

- Minimalistic
- Clear
- Modern
- Easy to understand
- Suitable for a scavenger hunt
- Usable outdoors
- Usable in bright daylight

Avoid:

- Unnecessary animations
- Complex navigation
- Excessive menus
- Decorative elements that distract from the puzzles
- Overly complicated interactions
- Tiny buttons
- Excessive text on a single screen

The user should always understand:

- Where they are in the scavenger hunt
- What they are supposed to do
- Whether a task is completed
- What the next step is, if available

Use consistent visual patterns for:

- Puzzle instructions
- Hint buttons
- Answer input
- Feedback
- Completed tasks
- Navigation

## 11. Accessibility and Interaction

Implement basic accessibility best practices.

Requirements:

- Use semantic HTML.
- Provide labels for form elements.
- Use keyboard-accessible interactions.
- Avoid relying exclusively on color to communicate information.
- Maintain reasonable contrast.
- Provide clear error messages.
- Ensure interactive elements can be operated on mobile devices.

The application should not require precision gestures or complex interaction patterns.

## 12. Browser Compatibility

Target modern browsers:

- Safari on iOS
- Chrome on Android
- Chrome on Windows
- Firefox on Windows
- Edge on Windows

Use standard browser APIs.

Avoid experimental features unless necessary.

## 13. Privacy and Security

The application is intended for a private event.

Requirements:

- Do not collect personal data unnecessarily.
- Do not use analytics or tracking.
- Do not integrate third-party services without explicit approval.
- Do not transmit participant information to external services.
- Do not store sensitive information.
- Use local storage only for necessary local state.

Since the application is static and deployed on GitHub Pages, all client-side content must be considered publicly accessible.

Never assume that puzzle solutions, participant information or hidden content embedded in JavaScript are secret or protected.

The participant selection is purely a usability feature, not access control.

## 14. GitHub Pages Deployment

The application must be deployable via GitHub Pages.

Requirements:

- Avoid absolute paths that break when the repository is hosted under a GitHub Pages subpath.
- Use relative paths for assets and internal resources where appropriate.
- Do not depend on server-side routing.
- Avoid URL structures requiring server configuration.
- Ensure the application works when deployed as a GitHub Pages project site.
- Do not require a build step for deployment.

## 15. Coding Standards

- Write readable JavaScript.
- Use `const` by default and `let` when reassignment is necessary.
- Avoid global variables where possible.
- Keep functions focused and reasonably small.
- Avoid unnecessary abstraction.
- Use descriptive names.
- Handle errors explicitly where appropriate.
- Avoid duplicated code.
- Keep CSS organized and consistent.
- Do not introduce dependencies without justification.
- Do not add speculative functionality.

Do not optimize prematurely.

## 16. Development Workflow for Codex

When working on this project:

1. Read this `AGENTS.md` before making changes.
2. Inspect the existing project structure and code before modifying anything.
3. Reuse existing implementations where appropriate.
4. Keep changes scoped to the requested task.
5. Do not rewrite unrelated code.
6. Do not introduce unnecessary dependencies.
7. Ensure the application remains compatible with GitHub Pages.
8. Test relevant functionality after making changes.
9. Check mobile layout implications.
10. Clearly summarize changes and any limitations.

If a requirement is unclear, prefer the simplest implementation that fits the project.

Do not introduce additional architectural complexity without a concrete need.

## 17. Scope Guard

This project is not intended to become a general-purpose scavenger hunt platform.

It is a small, event-specific application.

Prioritize:

1. Reliability
2. Simplicity
3. Mobile usability
4. Easy content modification
5. Fast development

Avoid building features merely because they might be useful for a hypothetical future project.

