# Desktop review

All images show synthetic data from the historical recovery fixture in isolated test databases. Both populations include a year of plans and the same study scenario. The configured day boundary passed between captures. Dates and clock times therefore differ. Nothing here came from a personal installation or a live provider.

## Dashboard

![Original dashboard](screenshots/refinement/before-1440-Dashboard.jpg)

![Updated dashboard](screenshots/refinement/after-1440-Dashboard.jpg)

## Page comparisons

At 1440 × 900 with effects off, followed by the optional 3D views. Each link opens the full screenshot.

| Page | Original | Candidate |
| --- | --- | --- |
| AI Mentor | [Before](screenshots/refinement/before-1440-AI-Mentor.jpg) | [After](screenshots/refinement/after-1440-AI-Mentor.jpg) |
| Achievements | [Before](screenshots/refinement/before-1440-Achievements.jpg) | [After](screenshots/refinement/after-1440-Achievements.jpg) |
| Analytics | [Before](screenshots/refinement/before-1440-Analytics.jpg) | [After](screenshots/refinement/after-1440-Analytics.jpg) |
| CTF Progress | [Before](screenshots/refinement/before-1440-CTF-Progress.jpg) | [After](screenshots/refinement/after-1440-CTF-Progress.jpg) |
| Calendar | [Before](screenshots/refinement/before-1440-Calendar.jpg) | [After](screenshots/refinement/after-1440-Calendar.jpg) |
| Daily Planner | [Before](screenshots/refinement/before-1440-Daily-Planner.jpg) | [After](screenshots/refinement/after-1440-Daily-Planner.jpg) |
| Dashboard | [Before](screenshots/refinement/before-1440-Dashboard.jpg) | [After](screenshots/refinement/after-1440-Dashboard.jpg) |
| History | [Before](screenshots/refinement/before-1440-History.jpg) | [After](screenshots/refinement/after-1440-History.jpg) |
| Main Goal | [Before](screenshots/refinement/before-1440-Main-Goal.jpg) | [After](screenshots/refinement/after-1440-Main-Goal.jpg) |
| News | [Before](screenshots/refinement/before-1440-News.jpg) | [After](screenshots/refinement/after-1440-News.jpg) |
| Quizzes | [Before](screenshots/refinement/before-1440-Quizzes.jpg) | [After](screenshots/refinement/after-1440-Quizzes.jpg) |
| Revision | [Before](screenshots/refinement/before-1440-Revision.jpg) | [After](screenshots/refinement/after-1440-Revision.jpg) |
| Saved Questions | [Before](screenshots/refinement/before-1440-Saved-Questions.jpg) | [After](screenshots/refinement/after-1440-Saved-Questions.jpg) |
| Settings | [Before](screenshots/refinement/before-1440-Settings.jpg) | [After](screenshots/refinement/after-1440-Settings.jpg) |
| Side Goals | [Before](screenshots/refinement/before-1440-Side-Goals.jpg) | [After](screenshots/refinement/after-1440-Side-Goals.jpg) |
| Subjects | [Before](screenshots/refinement/before-1440-Subjects.jpg) | [After](screenshots/refinement/after-1440-Subjects.jpg) |
| Mentor orb | [Before](screenshots/refinement/orbBefore-AI-Mentor.jpg) | [After](screenshots/refinement/orbAfter-AI-Mentor.jpg) |
| Roadmap | [Before](screenshots/refinement/orbBefore-Main-Goal.jpg) | [After](screenshots/refinement/orbAfter-Main-Goal.jpg) |

## Decisions

Keep keyboard-accessible SVG rings on the everyday dashboard and show missing evidence with a dash. The links lead to the planner, current goal and analytics. The Achievements comparison includes the final source links. Expand a badge to inspect contributing days or assessments. The strip distinguishes logged minutes from remaining estimates. Corrected records leave active totals. Recorded days have a path to the underlying sessions. A subject map opens part evidence and review. Displayed mastery is a rolling estimate, independent of delayed retention.

Reserve WebGL for an optional mentor indicator and milestone inspection. The checklist remains the complete roadmap. Eco, Balanced and High cap animation requests. Stopping rendering while hidden and avoiding idle redraw on the roadmap are more useful than persistent particles. A trophy and timed award notice accompany the actual earned state. No continuously spinning trophies, particle field, duplicated skill tree or haptics. Reading and answer entry stay in 2D. The owner can reduce motion or switch off effects.

See the [test log](TEST_RESULTS.md) for dimensions, samples and limitations. Hardware smoothness and personal comfort require the [owner review](ACCEPTANCE.md).
