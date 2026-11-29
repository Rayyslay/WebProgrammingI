# 001 — Give every dialog a 200ms fade-and-settle entrance with @starting-style

- **Status**: TODO
- **Commit**: 6e7c325 (branch `fix/align-with-er`, with **uncommitted** working-tree changes in `View/src/App.css`, `View/src/index.css` and `View/src/components/Modal.jsx`; excerpts below are from that working tree)
- **Severity**: MEDIUM
- **Category**: Missed opportunities (+ Accessibility for the reduced-motion part)
- **Estimated scope**: 2 files (`View/src/index.css`, `View/src/App.css`), about 25 lines of CSS. No JSX changes.

## Problem

Every task in the app that changes data (booking an appointment, writing a medical record, adding a diagnosis or prescription, recording a lab result, adding doctors and staff) happens in a dialog rendered by `View/src/components/Modal.jsx`. The dialog and its dim backdrop appear in a single frame, so the page "flashes" darker and a box teleports on top of it. Dialogs are opened occasionally (a few times per session), so they are eligible for a standard entrance animation.

The dialog is mounted only while open (conditional render, e.g. `View/src/pages/RecordDetail.jsx:166` `{modal === "edit" && <EditRecordModal … />}`), so there is no "closed" state in the DOM to transition from. `@starting-style` solves that in pure CSS: it defines the style the element starts from on its first render.

Current markup (do not change it):

```jsx
/* View/src/components/Modal.jsx:48 — current */
<div className="modal-overlay" onMouseDown={onClose}>
    <div
        ref={dialogRef}
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={event => event.stopPropagation()}
    >
```

Current CSS:

```css
/* View/src/App.css:265 — current */
.modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgba(20, 35, 61, 0.45);
}
/* View/src/App.css:275 — current */
.modal-content {
    width: min(620px, 100%);
    max-height: 90vh;
    overflow-y: auto;
    padding: 24px;
    border-radius: var(--radius-panel);
    background: var(--surface);
}
```

A second problem blocks the reduced-motion variant: the global rule at the end of `App.css` removes **all** transitions with `!important`, including harmless opacity fades that aid comprehension.

```css
/* View/src/App.css:456 — current */
@media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { transition: none !important; animation: none !important; }
}
```

## Target

1. A new easing token `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` in `:root`.
2. The backdrop fades in: `opacity 0 → 1` over `200ms var(--ease-out)`.
3. The dialog fades in and settles from `scale(0.96)` to `scale(1)` over `200ms var(--ease-out)`, scaling from its centre (`transform-origin: center` is correct for modals, which appear centred and not from a trigger).
4. No exit animation. Dialogs unmount on close and the instant close is intended.
5. Under `prefers-reduced-motion: reduce`, the dialog keeps the opacity fade (150ms) but does not scale. The global kill rule must stop blocking these two elements.

```css
/* target — View/src/App.css */
.modal-overlay {
    /* …existing declarations unchanged… */
    opacity: 1;
    transition: opacity 200ms var(--ease-out);
}
@starting-style {
    .modal-overlay { opacity: 0; }
}

.modal-content {
    /* …existing declarations unchanged… */
    opacity: 1;
    transform: scale(1);
    transform-origin: center;
    transition: opacity 200ms var(--ease-out), transform 200ms var(--ease-out);
}
@starting-style {
    .modal-content { opacity: 0; transform: scale(0.96); }
}

@media (prefers-reduced-motion: reduce) {
    *:not(.modal-overlay):not(.modal-content),
    *::before,
    *::after { transition: none !important; animation: none !important; }

    .modal-overlay { transition: opacity 150ms var(--ease-out); }
    .modal-content { transform: none; transition: opacity 150ms var(--ease-out); }
}
@media (prefers-reduced-motion: reduce) {
    @starting-style {
        .modal-content { transform: none; }
    }
}
```

## Repo conventions to follow

- Design tokens (colour, radius, type scale) live in `:root` in `View/src/index.css`. The existing exemplar is `--radius-panel: 8px;` at `View/src/index.css:27`. Add the easing token in the same block, right after the radius tokens, with a short comment in the same style.
- Component styles live in `View/src/App.css`, grouped under `/* ===== Section ===== */` banners. The modal rules are under `/* ===== Modal ===== */` (starting at `App.css:264`). Keep the new rules inside that section, except the reduced-motion edits, which stay in the existing `@media (prefers-reduced-motion: reduce)` block at the end of the file.
- Existing transitions list properties explicitly (exemplar `View/src/App.css:45`: `transition: background-color 0.15s, border-color 0.15s, color 0.15s;`). Never use `transition: all`.
- Plain CSS only. There is no motion library and none may be added.

## Steps

1. **Add the easing token.** In `View/src/index.css`, inside `:root`, directly after the line `--radius-panel: 8px;` (line 27), insert:

   ```css

       /* Motion: strong ease-out for UI entrances */
       --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
   ```

2. **Animate the backdrop.** In `View/src/App.css`, in the `.modal-overlay { … }` rule (line 265), add these two declarations as the last lines inside the braces:

   ```css
       opacity: 1;
       transition: opacity 200ms var(--ease-out);
   ```

   Then, directly after that rule's closing `}`, add:

   ```css
   @starting-style {
       .modal-overlay { opacity: 0; }
   }
   ```

3. **Animate the dialog.** In the `.modal-content { … }` rule (line 275), add these declarations as the last lines inside the braces:

   ```css
       opacity: 1;
       transform: scale(1);
       transform-origin: center;
       transition: opacity 200ms var(--ease-out), transform 200ms var(--ease-out);
   ```

   Then, directly after that rule's closing `}`, add:

   ```css
   @starting-style {
       .modal-content { opacity: 0; transform: scale(0.96); }
   }
   ```

4. **Replace the reduced-motion block** at the end of `View/src/App.css` (line 456). Replace the whole current block:

   ```css
   @media (prefers-reduced-motion: reduce) {
       *, *::before, *::after { transition: none !important; animation: none !important; }
   }
   ```

   with exactly:

   ```css
   /* Reduced motion: fewer and gentler, not zero. Dialogs keep a short fade, no scale. */
   @media (prefers-reduced-motion: reduce) {
       *:not(.modal-overlay):not(.modal-content),
       *::before,
       *::after { transition: none !important; animation: none !important; }

       .modal-overlay { transition: opacity 150ms var(--ease-out); }
       .modal-content { transform: none; transition: opacity 150ms var(--ease-out); }
   }
   @media (prefers-reduced-motion: reduce) {
       @starting-style {
           .modal-content { transform: none; }
       }
   }
   ```

## Boundaries

- Do NOT touch `View/src/components/Modal.jsx` or any JSX. Its focus handling (first field focused, Tab trap, Escape, focus return) must stay exactly as is.
- Do NOT add an exit/close animation, a JavaScript mount flag, or any dependency (no framer-motion or similar).
- Do NOT change any other selector or value in `App.css` or `index.css`, including the mobile drawer transition in `View/src/Layouts/MainLayout.css` (a separate concern).
- Do NOT use `scale(0)`, `transition: all`, or durations other than 200ms (150ms under reduced motion).
- If the current code doesn't match the excerpts above (the files were uncommitted when this plan was written and may have drifted), STOP and report instead of improvising.

## Verification

- **Mechanical**: from `View/`, run `npx vite build`. Expect `✓ built` with no CSS errors. Delete the generated `View/dist/` folder afterwards (it is git-ignored, but don't leave it lying around).
- **Feel check**: run the app (`npm run dev` in `View/`, backend running), sign in as `reception@clinic.com` / `Clinic@123`, go to **Appointments**, click **New appointment**, and confirm:
  - The backdrop dims smoothly instead of flashing, and the dialog settles in from slightly smaller. It reads as "arriving", not "zooming".
  - The dialog is centred and grows from its centre, not from a corner or from the button.
  - The first field (Find patient) still receives focus immediately and you can type straight away. The animation must never delay input.
  - Pressing Escape mid-animation closes the dialog instantly.
  - Opening and closing quickly 5 times in a row never leaves a half-transparent dialog or a stuck backdrop.
  - In Chrome DevTools > More tools > **Animations**, set playback to 10% and reopen the dialog: opacity and scale should both start fast and decelerate (strong ease-out), finishing together. Nothing should overshoot or bounce.
  - DevTools > **Rendering** > "Emulate CSS media feature prefers-reduced-motion: reduce": reopen the dialog. It should fade (about 150ms) with **no** scaling. Buttons elsewhere should still have no transitions.
  - Repeat once in Firefox or Safari. If the browser lacks `@starting-style` support (Chrome < 117, Safari < 17.5, Firefox < 129), the dialog should simply appear instantly, as before, with no errors.
- **Done when**: every dialog in the app (booking, record edits, diagnosis, prescription, lab order/result, add doctor, add/edit staff, register walk-in, doctor working hours) fades and settles in over 200ms. Reduced motion shows a fade without scale. The build passes. `Modal.jsx` is unchanged (`git diff --stat` shows only `index.css` and `App.css` for this plan).
