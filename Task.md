# UI OVERHAUL TASK: Dynamic Navigation & HUD Overlay
**Priority:** High
**Objective:** Restructure the existing static grid layout into a dynamic, interactive Cyberpunk dashboard. Introduce a left-side navigation dropdown, convert the static scoreboard into a floating HUD overlay, and ensure the AI Co-Host remains constantly accessible.

## 1. Aesthetic Preservation (Strict Rules)
- DO NOT alter the core color palette (Obsidian background, Neon Cyan `#00f3ff`, Neon Violet `#bc13fe`).
- DO NOT change the sharp, 0px border-radius styling. Keep all edges aggressive.
- DO NOT add moving background lines. Keep the background clean.
- Ensure the footer remains strictly: "by: Munish [From Brothers Regedit]".

## 2. Layout Restructuring
Break down the current 4-column layout into a dynamic `Flex` or `Grid` architecture:

### A. Left Navigation (The "Dropdown" Sidebar)
- Replace the static "Live Feed" column with a sleek, vertical navigation sidebar on the far left.
- **Interactive Dropdown/Accordion Style:** 
  - The menu should have a glowing Neon Cyan border on the right edge.
  - Menu Items: 
    1. `[Icon] Dashboard`
    2. `[Icon] Live Commentary`
    3. `[Icon] Realtime Leaderboard`
  - Clicking these items should dynamically swap the content in the **Main Center View** (e.g., clicking "Realtime Leaderboard" hides the commentary and shows the ranking table in the center).
  - Use smooth Framer Motion transitions for switching views.

### B. The Live Scorer (Floating HUD Overlay)
- The current "MATCH CORE" container (showing CSK VS MI, 149/4) must be removed from the main structural grid.
- **Transformation:** Convert it into a Floating Overlay (Absolute/Fixed positioning).
- **Positioning:** Anchor it to the Top-Center or Top-Right of the viewport, slightly overlapping the main content.
- **Styling:** It MUST use a strong "Liquid Glass" effect (`backdrop-blur-md`, semi-transparent dark background) so users can see the scrolling commentary or leaderboard underneath it. Give it a subtle, pulsing Neon border.

### C. The Main Center View (Dynamic Container)
- This area sits between the Left Sidebar and the AI Co-Host.
- It dynamically renders whatever is selected in the Left Navigation (The full Live Commentary feed, or the expanded Gamification Leaderboard).

### D. The AI Co-Host (Fixed Right Column)
- The "AI CO-HOST" panel remains firmly docked on the right side of the screen at all times.
- The user must be able to chat with the commentator regardless of whether they are viewing the Dashboard, Commentary, or Leaderboard in the center.
- Ensure the input area retains the "New Chat" button to clear context.

## 3. Implementation Steps for the AI Developer
1. **Component Isolation:** Extract the `MatchCore`, `LiveFeed`, and `Leaderboard` into separate React components.
2. **State Management:** Implement a state variable `activeView` (defaulting to 'dashboard' or 'commentary') to control the Main Center View based on sidebar clicks.
3. **Overlay Execution:** Apply `position: fixed` and `z-index: 50` to the new `LiveScorerOverlay` component. Ensure it doesn't block critical clicks on the components underneath it (use `pointer-events: none` on the transparent parts).
4. **Testing:** Verify that the user can smoothly toggle the left dropdown menu to switch views while the floating overlay stays perfectly in place and the AI chat remains uninterrupted.