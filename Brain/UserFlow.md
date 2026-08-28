# Life OS — User Flows

## 1. App Entry (Dev Mode)
1. Open app URL.
2. `layout.tsx` checks `LIFEOS_MODE=dev` → skips auth provider entirely.
3. App loads directly into the Today view, all data scoped to the seeded dummy user.

## 2. App Entry (Production Mode)
1. Open app URL.
2. Not authenticated → redirected to `/sign-in`.
3. Sign in via Convex Auth (email/password or configured provider).
4. Session established → redirected to Today view, data scoped to the real authenticated user.

## 3. Quick Task Capture
1. User presses global "Quick Add" (keyboard shortcut or + button).
2. Types "Finish landing page copy tomorrow 5pm #agency".
3. Parser extracts: title="Finish landing page copy", dueDate=tomorrow, dueTime=17:00, tag="agency".
4. User confirms (or edits parsed fields) → `tasks.create` mutation fires.
5. Task appears instantly in Today/Tomorrow smart list (reactive query).

## 4. Recurring Task Completion
1. User completes a daily recurring task ("Gym").
2. `tasks.complete` mutation runs → marks current instance completed.
3. Since `recurrenceRule` is present, mutation internally spawns tomorrow's occurrence.
4. Today view still shows a fresh unchecked "Gym" for tomorrow when that date arrives.

## 5. Idea → Project Promotion
1. User drops a raw idea into Notes: "Bangladesh gym SaaS — attendance + billing".
2. Later, opens the note, clicks "Convert to Project".
3. Fills minimal project fields (name defaults from note text, status=idea).
4. `notes.convertToProject` mutation creates the project and links `convertedToProjectId` back on the note.
5. Note remains visible (as history) but now shows a "→ Project" badge linking to the new project.

## 6. Study Setup Flow
1. User creates Trimester "Trimester 7".
2. Adds Course "CSE327 — Software Engineering, 3 credits" under it.
3. Adds Mid Exam (date set) and Final Exam (date set) for the course.
4. Adds Topics one by one under the course ("Requirements Elicitation", "UML Diagrams", "Agile Estimation"...).
5. Links each topic to Mid and/or Final via `linkTopicToExam` (checkbox per exam when creating/editing a topic).
6. Adds CT-1, sets its date, and for CT-1 either creates new topics or links existing Mid/Final topics that overlap — same topic record, multiple exam links.

## 7. Study — Mark Topic Complete → Spaced Repetition
1. User finishes studying "UML Diagrams" for CT-1.
2. Taps "Mark studied" on that topic.
3. `study.markTopicStudied` runs → `studied=true` and `study.scheduleReviews` creates 5 review rows (+1d/+3d/+7d/+14d/+30d).
4. Next day, the "Due for Review" dashboard shows "UML Diagrams — review due" automatically (no manual scheduling by the user).
5. User reviews it, taps "Done" on that review row → `completeReview` marks it done; the +3d row was already scheduled independently and still fires on its own date.

## 8. Pomodoro on a Task
1. User opens a task, taps "Start Focus".
2. `focus.startSession` creates a session row linked to the task, timer UI starts a 25-minute countdown.
3. On completion (or manual stop), `focus.endSession` sets duration.
4. Task detail view shows cumulative focus time; daily stats view aggregates across tasks/tags.

## 9. Unified Calendar Browsing
1. User opens Calendar, switches to Month view.
2. `calendar.getUnifiedRange` fetches tasks, habit check-ins, exam dates, project milestones, and content items for the visible month in a single query.
3. All item types render on their respective dates with distinct visual treatment (color/icon per type).
4. Dragging a task to a new date calls `tasks.update` with the new `dueDate`.

## 10. Content Planning Flow
1. User adds a social account ("Instagram — shatilthedev, purpose: build in public").
2. Creates a content item under that account, status=idea.
3. Moves it through drafting → scheduled (sets `scheduledAt`) → posted.
4. Scheduled item appears on the unified calendar on its scheduled date.