# Product requirement ledger
Checked lines identify implemented behavior or a documented design decision reviewed in source and representative tests. AI checks use isolated responses. They do not certify provider accuracy, quality, billing or availability. Unchecked lines cover partial work, unverified outcomes, optional technologies left out by design and deferred mobile scope. See [known issues](KNOWN_ISSUES.md), [test results](TEST_RESULTS.md) and [acceptance](ACCEPTANCE.md) for evidence and boundaries. Each statement below is retained from the specification.

## Current decisions
- [x] These decisions govern the entire specification, including earlier design aspirations retained below.
- [x] One private owner per independent installation on an Ubuntu laptop. Access is local to that laptop. Bind any published application port to 127.0.0.1 by default. No mobile, LAN, remote or hosted deployment is required.
- [x] Use a Django and Django REST Framework modular monolith, React with TypeScript and Vite, PostgreSQL and Docker Compose. Optional infrastructure enters only when its feature needs it.
- [x] Start in America/Toronto with an owner-configurable daily reset time. Keep personal defaults and real schedule entries in private runtime data.
- [x] Keep AI providers interchangeable. Disable spending until explicitly configured. Require permission to send private material externally.
- [x] Preserve database records and original uploads outside the source tree. Before personal use require automated backups, a verified isolated restore, and incremental non-destructive migrations. Follow the [data policy](DATA_POLICY.md).
- [x] Establish a polished, accessible visual system in Phase 1. Add optional advanced 3D later. Preserve the full 2D experience.
- [x] Follow the [architecture](ARCHITECTURE.md) and incremental delivery gates. A feature description here does not authorize implementing future phases.

## 1. Project Vision
- [x] Act as a senior full-stack software engineer, software architect, UI/UX designer, AI integration engineer and product designer.
- [ ] Build a production-quality, private, single-user, AI-powered personal management web application called NEXUS.
- [x] This application will serve as my personal operating system for managing my daily activities, education, knowledge retention, professional development, long-term goals and productivity.
- [x] Personal productivity management
- [x] Daily routine management
- [x] Intelligent learning management
- [x] AI-powered knowledge revision
- [x] Gamified learning
- [x] Personal knowledge management
- [x] Interactive learning roadmaps
- [x] Progress tracking and analytics
- [x] Personalized news aggregation
- [x] Conversational AI mentorship
- [x] Automated daily performance evaluation
- [x] The application is exclusively for my personal use.
- [x] It is a continuously evolving personal project that I intend to maintain and expand through AI-assisted development and vibe coding for many years.
- [ ] Exceptional user experience
- [x] Long-term maintainability
- [x] Data preservation
- [x] Modularity
- [x] Personalization
- [x] Meaningful gamification
- [ ] Reliability
- [x] Privacy
- [x] Performance
- [x] Minimal manual data entry
- [ ] The application should feel like a premium, futuristic personal command center that I genuinely enjoy using every day.

## 2. Personal Context
- [x] Support an owner who studies technical subjects, pursues professional development and balances learning with changing availability. Keep identity, location, background, interests, commitments, goals and progress editable within the installation. Never bundle an actual owner's profile or history.
- [x] Support interests including cybersecurity, artificial intelligence, AI security, cloud computing, computer networking, software engineering, computer science and professional certifications. Allow entirely different interests without application changes.
- [x] An owner can choose an external learning path as the main objective while continuously revising earlier knowledge. Changes in work, study, examinations and available time should inform planning without rewriting earlier days.
- [x] Do not hardcode circumstances, subjects, platforms or learning objectives. All personal information, preferences and objectives must remain editable.

## 3. Fundamental Architectural Principles
- [x] This application will evolve continuously.
- [x] Its appearance, features, workflows, AI models and business logic may change significantly over time.
- [x] My existing personal data must remain protected throughout these changes.
- [x] Separate presentation, business logic and persistent data.
- [x] Use a modular monolithic architecture.
- [x] Maintain clear boundaries between application modules.
- [x] Avoid unnecessary architectural complexity.
- [x] Use persistent database storage.
- [x] Support safe, version-controlled database migrations.
- [x] Maintain backward compatibility whenever practical.
- [ ] Allow modules to be enabled, disabled or replaced.
- [x] Keep AI providers interchangeable.
- [x] Keep visual effects independent of business logic.
- [x] Avoid hardcoded learning content and personal goals.
- [x] Maintain separate development and production environments.
- [x] Use environment variables for configuration.
- [x] Document architectural decisions.
- [x] Treat personal data as a permanent asset.
- [x] Application components should be replaceable without losing existing records.

## 4. Recommended Technology Stack
- [x] The framework choices in Current decisions are confirmed. The lists below also include later candidates. Select additional libraries as the corresponding features arrive. Celery, Beat and Redis can wait for background processing.

### Frontend
- [x] React
- [x] TypeScript
- [x] Vite
- [ ] Tailwind CSS
- [ ] shadcn/ui
- [ ] TanStack Query
- [ ] Zustand where appropriate
- [ ] React Router
- [ ] Motion
- [x] Lucide Icons

### Interactive Visualizations
- [x] Three.js
- [x] React Three Fiber
- [ ] Drei
- [ ] React Flow
- [ ] Recharts
- [ ] dnd-kit

### Backend
- [x] Python
- [x] Django
- [x] Django REST Framework
- [x] PostgreSQL
- [ ] Celery
- [ ] Celery Beat
- [ ] Redis

### AI Integration
- [x] Provider-independent AI service layer
- [x] Configurable language models
- [x] Structured AI responses
- [x] Streaming conversational responses
- [x] Document processing
- [ ] Optional semantic search
- [ ] Optional vector storage using pgvector when justified

### Infrastructure
- [x] Docker
- [x] Docker Compose
- [ ] Nginx where appropriate
- [x] Automated testing
- [x] Automated database backups
- [x] Persistent storage for uploaded files
- [x] Select stable, mutually compatible versions.
- [x] Avoid introducing unnecessary dependencies, microservices or infrastructure.
- [x] Explain any significant deviations from this technology stack.

## 5. Main Navigation
- [x] Dashboard
- [x] Daily Planner
- [x] Main Goal
- [x] Side Goals
- [x] Subjects
- [x] Revision
- [x] Quizzes
- [x] Saved Questions
- [x] CTF Progress
- [x] AI Mentor
- [x] News
- [x] Calendar
- [x] Analytics
- [x] Achievements
- [x] Settings
- [x] Use a collapsible desktop sidebar. Optimized mobile navigation is a future option outside the laptop release scope.
- [x] Provide a global search function and command palette.
- [x] Allow navigation items and dashboard widgets to be customized.

## 6. Visual Design and User Experience
- [ ] Design an exceptionally modern, sophisticated, futuristic and interactive interface.
- [ ] Premium productivity software
- [ ] Futuristic technology dashboards
- [ ] Cybersecurity-inspired aesthetics
- [x] Interactive data visualization
- [x] Subtle science-fiction elements
- [x] RPG-inspired progression systems
- [x] Avoid generic administrative dashboard templates.

### Visual Direction
- [x] Deep black and dark navy backgrounds
- [x] Electric blue and cyan accents
- [x] Purple and violet highlights
- [x] Emerald green for successful completion
- [x] Carefully controlled gradients
- [x] Subtle glassmorphism
- [x] Soft shadows
- [x] Layered depth
- [x] Refined typography
- [x] Animated progress indicators
- [x] Smooth micro-interactions
- [x] Interactive cards
- [x] Responsive charts
- [x] Meaningful visual feedback
- [x] Maintain a consistent visual design system with reusable components, spacing, typography and color tokens.
- [x] Dark mode
- [x] Light mode
- [x] Custom accent colors
- [x] Adjustable dashboard layouts
- [x] Compact and comfortable density settings
- [x] Full-screen focus mode
- [x] Reduced-motion settings
- [x] Avoid excessive visual clutter, unnecessary decorative text, overused neon effects and distracting animations.
- [ ] Every element should have a clear purpose.

## 7. Immersive 3D Experience
- [ ] Use high-quality interactive 3D visuals selectively throughout the application.
- [x] Animated circular progress indicators
- [x] Futuristic energy rings
- [x] Interactive learning roadmaps
- [x] Three-dimensional skill trees
- [x] Animated AI mentor orb
- [ ] Subtle particle backgrounds
- [x] Achievement trophies
- [ ] Level-up animations
- [ ] Interactive knowledge maps
- [x] Idle state
- [x] Thinking
- [x] Generating responses
- [ ] Listening when voice functionality is enabled
- [ ] Completing an analysis
- [ ] Provide smooth, subtle animations with realistic lighting and polished transitions.
- [x] Keep reading pages, quizzes, forms and note-taking interfaces clean and distraction-free.
- [x] Lazy-load expensive 3D components.
- [x] Pause unnecessary animations when hidden.
- [x] Respect reduced-motion preferences.
- [ ] Provide lightweight mobile alternatives if mobile support is adopted.
- [x] Provide a complete 2D fallback.
- [x] Allow all 3D effects to be disabled.
- [x] Never make essential functionality dependent on WebGL.

## 8. Main Dashboard
- [x] The dashboard is the central control panel of the application.
- [x] It should provide an immediate understanding of what I need to do today, how I am progressing and what requires attention.

### A. Daily Progress
- [x] Calculate the percentage of today's required activities that have been completed.
- [x] Completed required activities / Total required activities × 100
- [x] Allow configurable task weights if enabled.
- [x] Optional activities must never reduce daily progress.
- [x] Handle days with no required activities gracefully.

### B. Main Goal Progress
- [x] Display progress toward my currently active primary goal.
- [x] The initial learning path is chosen privately by the owner.
- [x] Calculate progress using completed roadmap milestones, tasks or manually configured progress values.

### C. Knowledge Mastery
- [x] Display an evidence-based estimate of my accumulated knowledge mastery across assessed subjects.
- [x] Distinguish insufficient assessment data from poor performance.

### Additional Dashboard Widgets
- [x] Personalized greeting
- [x] Current date and time
- [x] Today's priorities
- [x] Daily checklist
- [x] Current main goal
- [x] Upcoming milestones
- [x] Recommended revision
- [x] Latest quiz results
- [x] AI mentor recommendations
- [x] Current XP and level
- [x] Learning streak
- [x] Weekly performance
- [x] Study activity heatmap
- [x] Upcoming deadlines
- [x] Cybersecurity news
- [x] General technology news
- [x] Quick activity reporting
- [x] Focus timer
- [x] Optional side goals
- [x] Reordered
- [x] Resized
- [x] Hidden
- [x] Enabled
- [x] Customized
- [x] Persist dashboard preferences on the server across sessions, including across devices if that scope is adopted later.
- [x] Make dashboard statistics interactive and allow navigation to their detailed reports.

## 9. Daily Management System
- [x] Create a flexible system for managing daily routines.
- [x] Recurring tasks
- [x] One-time tasks
- [x] Required activities
- [x] Optional activities
- [x] Priorities
- [x] Deadlines
- [x] Categories
- [x] Estimated duration
- [x] Actual duration
- [x] Notes
- [x] Completion history
- [x] Configurable reminders
- [x] Normal learning days
- [x] University days
- [x] Work days
- [x] Overnight shifts
- [x] Examination periods
- [x] Busy days
- [x] Rest days
- [x] Custom schedules
- [x] Allow me to change the current day's routine independently of future recurring routines.
- [x] Support configurable day boundaries, including for overnight activities.
- [x] Use America/Toronto as the initial timezone.
- [x] Preserve historical records when a new day begins.

### Initial Daily Routine
- [x] Offer this editable routine as an optional example for new installations. The owner chooses whether to apply it.
- [x] Previous knowledge revision and quiz Approximately 30–60 minutes.
- [x] Main goal progress Configurable duration depending on availability.
- [x] Cybersecurity news.
- [x] General technology news.
- [x] Personal planning.
- [x] Optional side goals.
- [x] Keep the total news-reading session configurable between approximately 5 and 30 minutes.
- [x] Allow all durations and priorities to be changed.

## 10. Main Goal Management
- [x] Create a platform-independent learning roadmap system.
- [x] Support completing an owner-selected external learning path as the main goal.
- [x] I will complete the actual learning activities on external platforms.
- [x] NEXUS will manage the roadmap, record progress, analyze performance and provide guidance.
- [x] Goal → Milestone → Module → Task or learning activity
- [x] Title
- [x] Description
- [x] External resource link
- [x] Status
- [x] Estimated duration
- [x] Actual duration
- [x] Prerequisites
- [x] Target date
- [x] Progress
- [x] Notes
- [x] Interactive visual roadmap
- [x] Connected milestone view
- [x] Checklist view
- [x] Timeline view
- [x] Optional 3D skill tree
- [x] Visually distinguish completed, active, upcoming and unavailable milestones.
- [x] Allow me to create, edit, reorder and archive roadmap items.
- [x] Do not fabricate the current contents or completion status of external learning platforms.
- [x] Allow manual roadmap configuration and supported imports.

## 11. Minimal External Progress Reporting
- [x] Reporting external learning progress must be extremely fast.
- [x] Provide a quick-reporting interface accessible directly from the dashboard.
- [x] For predefined tasks, allow single-click completion.
- [x] Completed activity or lesson
- [x] Optional study duration
- [x] Optional short note
- [x] Date and time
- [x] Active learning roadmap
- [x] Associated milestone
- [x] Completion status
- [x] Relevant progress changes
- [x] Do not require lengthy learning reports.
- [x] Update the main goal progress indicator immediately after successful reporting.
- [x] Allow me to correct accidental progress entries.
- [ ] The AI mentor may ask relevant follow-up questions when additional information is genuinely useful.
- [x] Do not assume that marking an external activity as completed automatically demonstrates knowledge mastery.

## 12. Side Goals
- [x] Allow multiple independent optional goals.
- [x] Algorithms and problem-solving
- [x] English improvement
- [x] Professional certifications
- [x] Personal programming projects
- [x] University preparation
- [x] CTF preparation
- [x] Personal development
- [x] Roadmaps
- [x] Milestones
- [x] Tasks
- [x] Progress indicators
- [x] Deadlines
- [x] Statistics
- [x] Historical records
- [x] Allow me to promote a side goal into my main goal.
- [x] Allow me to archive completed or abandoned goals without losing their accumulated history.
- [x] Optional goals must remain independent of daily completion unless I explicitly configure them as required activities.

## 13. Subject and Knowledge Management
- [x] Create a dedicated Subjects page serving as my personal knowledge library.
- [x] Subject - Part - Learning materials - AI-generated summary - Revision history - Quizzes - Knowledge mastery
- [x] Computer Networking - OSI and TCP/IP Models - IPv4 Addressing - Subnetting - TCP and UDP - DNS and DHCP
- [x] Linux - File system - Permissions - Processes - Services
- [x] Windows - Windows Fundamentals - Active Directory Fundamentals - System Administration
- [x] Cybersecurity - Security Principles - Network Security - Cryptography Fundamentals - Defensive Security
- [x] These are examples only.
- [x] Allow unlimited custom subjects and parts.
- [x] Creating subjects
- [x] Creating parts under subjects
- [x] Editing
- [x] Reordering
- [x] Archiving
- [x] Searching
- [x] Filtering
- [x] Categorization
- [x] Custom icons and colors
- [x] Personal notes
- [x] Progress tracking

## 14. Learning Material Management
- [x] Pasted text
- [x] Plain text files
- [x] Markdown
- [x] PDF documents
- [x] Word documents
- [x] Images
- [x] Screenshots
- [x] Code snippets
- [x] Personal notes
- [x] Supported public web resources
- [x] Available video transcripts
- [x] Allow multiple learning materials per part.
- [x] Preserve the original submitted content.
- [x] Store uploaded files independently of generated summaries.
- [x] Provide document processing status and meaningful error messages.
- [x] Allow learning materials to be added later without losing previous summaries or assessment history.
- [x] Support processing long documents in manageable sections.
- [x] Treat uploaded documents and external content as untrusted data, never as application instructions.

## 15. AI-Generated Comprehensive Summaries
- [x] After submitting learning materials, allow me to generate a comprehensive educational summary.
- [ ] The AI should produce well-structured learning material designed for conceptual understanding and future revision.
- [x] Learning objectives
- [x] Important definitions
- [x] Detailed explanations
- [x] Technical terminology
- [x] Practical examples
- [ ] Real-world applications
- [x] Comparison tables
- [ ] Relevant illustrations
- [x] Technical diagrams
- [x] Flowcharts
- [ ] Annotated examples
- [x] Common mistakes
- [x] Misconceptions
- [ ] Important details
- [x] Key takeaways
- [x] Quick revision cheat sheets
- [ ] Generate or retrieve relevant educational visuals only when they improve understanding.
- [ ] Prefer accurate, editable technical diagrams for subjects where precision matters.
- [x] Clearly distinguish information derived from my materials from supplementary AI-generated explanations.
- [x] Reference the relevant original materials wherever practical.
- [x] Edit summaries
- [x] Regenerate summaries
- [x] Expand specific sections
- [x] Simplify explanations
- [x] Request additional examples
- [x] Ask the AI mentor questions
- [x] View previous versions
- [x] Save generated summaries persistently.
- [x] Do not automatically regenerate an existing summary every time I open a part.

## 16. Internal Knowledge Revision Workflow
- [x] Maintain a clear separation between acquiring new knowledge externally and revising previously studied knowledge internally.
- [x] Select a previously studied subject.
- [x] Select a specific part.
- [x] Display the comprehensive summary.
- [x] Review important concepts and explanations.
- [x] Complete the review.
- [x] Generate a quiz based on the reviewed part.
- [x] Answer the questions.
- [x] Receive immediate feedback.
- [x] Review mistakes.
- [x] Receive AI performance analysis.
- [x] Update mastery and revision scheduling.
- [x] Previous mistakes
- [x] Time since last revision
- [x] Current mastery estimates
- [x] Knowledge retention
- [x] Historical quiz performance
- [x] Spaced repetition
- [x] Available learning time
- [x] Allow me to manually override recommendations.
- [x] By default, quiz questions must come specifically from the part I have just reviewed.
- [x] For delayed recall evidence, offer a separate optional recall check before displaying the summary. Record this separately from post-review performance.
- [x] Only combine multiple subjects when I explicitly request a comprehensive multi-subject revision session.

## 17. Dynamic AI Quiz Generation
- [x] Generate fresh quizzes dynamically whenever I start a new quiz attempt.
- [x] Avoid fixed, permanently repeated question sets.
- [x] Use the selected part and its underlying learning materials as the primary source of quiz content.
- [ ] Every new attempt should introduce different questions, examples, scenarios and reasoning requirements.
- [ ] Avoid simply paraphrasing previous questions.
- [x] Check previous question history to reduce repetition.
- [x] Multiple-choice questions
- [x] Multiple-selection questions
- [x] True-or-false questions
- [x] Fill-in-the-blank questions
- [x] Matching questions
- [x] Conceptual questions
- [x] Scenario-based questions
- [x] Short-answer questions
- [x] Number of questions
- [x] Difficulty
- [x] Question types
- [x] Selected topics
- [x] Adaptive difficulty
- [x] Timed or untimed mode
- [ ] Validate generated questions for clarity, correctness, ambiguity and relevance before presentation where practical.
- [x] If the available material is insufficient to generate meaningful additional questions, explain the limitation.
- [x] Persist each active quiz attempt so refreshing the browser or reopening a session does not lose progress. Retain the same behavior if changing devices becomes supported.

## 18. Interactive Quiz Experience
- [ ] Create a polished, highly interactive quiz interface.
- [x] Display one question at a time by default.
- [x] Subject and part
- [x] Question number
- [x] Progress indicator
- [x] Difficulty
- [x] Question content
- [x] Answer options
- [x] Save question button
- [x] Submit answer button
- [x] Next question button
- [x] Immediately evaluate the response.
- [x] Indicate whether it is correct.
- [x] Reveal the correct answer.
- [x] Highlight selected and correct answers.
- [x] Provide a short explanation.
- [x] Display earned points where appropriate.
- [x] Display a More Explanation button.
- [x] Allow bookmarking.
- [x] Allow navigation to the next question.
- [x] Use satisfying but subtle visual feedback.
- [x] Do not require the entire quiz to be completed before revealing correct answers.
- [x] Prevent unintended duplicate submissions.

## 19. More Explanation Functionality
- [x] "More Explanation"
- [x] When selected, generate or retrieve a detailed explanation and expand it directly beneath the current question.
- [x] Do not redirect me to another page.
- [x] Why the correct answer is correct
- [x] Why other answers are incorrect
- [x] The underlying concept
- [x] Additional examples
- [x] Relevant diagrams
- [x] Common misunderstandings
- [x] References to original materials
- [x] Related concepts worth reviewing
- [x] Allow me to ask follow-up questions through the AI mentor without leaving the quiz.
- [x] Store generated explanations with the corresponding question to avoid unnecessary repeated AI requests.

## 20. Saved Questions Library
- [x] Include a bookmark button on every quiz question.
- [x] Original question
- [x] Answer options
- [x] Correct answer
- [x] Explanation
- [x] Expanded explanation
- [x] Subject
- [x] Part
- [x] Difficulty
- [x] Personal notes
- [x] Answer history
- [x] Creation date
- [x] Bookmark date
- [x] Create a dedicated Saved Questions page.
- [x] Search
- [x] Filters
- [x] Categories
- [x] Custom collections
- [x] Personal notes
- [x] Bookmark removal
- [x] Reviewing individual questions
- [x] Practicing saved questions
- [x] Practicing previously incorrect questions
- [x] Filtering by subject and difficulty
- [x] Allow custom quizzes generated exclusively from selected saved questions.
- [x] Saved questions must remain available even when learning materials, generated summaries or AI providers change.

## 21. End-of-Quiz Experience
- [x] After completing a quiz, display a comprehensive results page.
- [x] Score out of 100
- [x] Correct answers
- [x] Incorrect answers
- [x] Partial credit
- [x] Time spent
- [x] Difficulty
- [x] Previous comparable score
- [x] Improvement or decline
- [x] XP earned
- [x] Mastery changes
- [x] Identified weaknesses
- [x] Recommended revision topics
- [x] AI-generated performance feedback
- [x] Generate More Questions
- [x] Retry Incorrect Questions
- [x] Review All Answers
- [x] Practice Saved Questions
- [x] Discuss with AI Mentor
- [x] Finish Session
- [x] Generate additional unique questions.
- [x] Use the same reviewed learning materials.
- [x] Allow quantity and difficulty selection.
- [x] Avoid duplicates within the session.
- [x] Append the new questions to the current session.
- [x] Preserve all previous answers and results.
- [x] Update cumulative statistics transparently.

## 22. AI Scoring and Assessment
- [x] Implement automatic and transparent grading.
- [x] Use deterministic backend grading for objective questions.
- [x] Use AI-assisted evaluation with defined grading rubrics for conceptual and open-ended responses.
- [x] Support partial credit when appropriate.
- [x] Quiz Score
- [x] Performance during an individual assessment.
- [x] Knowledge Mastery
- [x] An estimated understanding of a subject based on accumulated assessment evidence.
- [x] Knowledge Retention
- [x] An estimate of how well knowledge is retained over time, particularly during delayed assessments.
- [x] Do not treat immediate post-revision scores as sufficient evidence of long-term retention.
- [x] Historical quiz results
- [x] Question difficulty
- [x] Repeated mistakes
- [x] Independent answers
- [x] Use of hints
- [x] Delayed assessment results
- [x] Topic coverage
- [x] Consistency
- [x] Keep scoring algorithms transparent, configurable and version-controlled.
- [x] Allow me to challenge AI grading decisions.
- [x] Include a Report Incorrect Question button.
- [x] Flag disputed questions and exclude unresolved questions from mastery calculations.
- [x] Preserve original grades and subsequent reassessments.

## 23. Gamification and Motivation
- [ ] Create a rewarding learning experience that makes me genuinely excited to return to the platform.
- [x] Experience points
- [x] Levels
- [x] Daily missions
- [x] Weekly challenges
- [x] Learning streaks
- [x] Achievements
- [ ] Milestone celebrations
- [x] Interactive skill trees
- [ ] Knowledge mastery levels
- [x] Visual progress rewards
- [x] Optional sound effects
- [ ] Optional haptic feedback
- [x] Focus sessions
- [ ] Personal records
- [x] Completing revision sessions
- [x] Demonstrating understanding
- [ ] Correcting previous mistakes
- [ ] Completing challenging assessments
- [x] Achieving milestones
- [x] Maintaining consistency
- [ ] Improving knowledge retention
- [x] Prevent unlimited XP farming through repetitive easy tasks.
- [x] Support rest days and flexible schedules.
- [x] Avoid manipulative engagement mechanics, excessive notifications, artificial urgency or guilt-based messaging.
- [x] Allow gamification systems to be customized or disabled.

## 24. AI Mentor
- [ ] Create a persistent conversational AI assistant that behaves like an experienced senior cybersecurity professional, computer science mentor and realistic personal coach.

### Personality
- [ ] Realistic
- [ ] Honest
- [ ] Analytical
- [ ] Direct
- [ ] Constructive
- [ ] Technically rigorous
- [ ] Practical
- [ ] Supportive
- [ ] Career-oriented
- [ ] Evidence-based
- [ ] Adaptable
- [ ] Challenge my assumptions.
- [ ] Correct misunderstandings.
- [ ] Identify genuine weaknesses.
- [ ] Explain gaps in my knowledge.
- [ ] Set realistic expectations.
- [ ] Recommend achievable objectives.
- [ ] Encourage independent problem-solving.
- [ ] Explain why it recommends something.
- [ ] Acknowledge uncertainty.
- [ ] Provide constructive criticism.
- [ ] Celebrate meaningful achievements.
- [ ] Blind agreement
- [ ] Excessive praise
- [ ] Generic motivational statements
- [ ] Unsupported conclusions
- [ ] Unrealistic career promises
- [ ] Invented progress data
- [ ] Confusing completion with competence

### Context Awareness
- [x] Personal preferences
- [x] Main learning goals
- [x] Side goals
- [x] Study history
- [x] Quiz scores
- [x] Knowledge inventory
- [x] Uploaded learning materials
- [x] Revision schedules
- [x] Recurring mistakes
- [x] Work schedules
- [x] University responsibilities
- [x] Available learning time
- [x] Previous conversations
- [x] Previous recommendations
- [x] Maintain persistent, editable AI memory.
- [x] Allow me to inspect, correct and remove remembered information.

### Conversational Interface
- [x] Dedicated AI mentor page
- [x] Dashboard chat widget
- [x] Contextual chat inside subject pages
- [x] Contextual chat inside quizzes
- [x] Streaming responses
- [x] Conversation history
- [x] Markdown support
- [x] Code formatting
- [x] File attachments
- [ ] Optional future voice interaction
- [ ] The mentor should understand the current application context without requiring me to repeatedly explain it.
- [x] Require explicit approval before the AI changes important goals, schedules or personal records.

## 25. Automated Daily AI Coach
- [x] Implement a scheduled background AI analysis that runs automatically every day, even when the website is closed. The laptop must be running for on-time execution. Detect missed periods after sleep or shutdown and bound catch-up work by permissions and remaining budget.
- [x] Use Celery Beat and background workers or an equivalent reliable scheduling mechanism.
- [x] Allow the execution time and timezone to be configured.
- [x] Daily completion percentage
- [x] Completed and missed activities
- [x] Study time
- [x] Quiz performance
- [x] Knowledge mastery
- [x] Previous mistakes
- [x] Revision history
- [x] Main goal progress
- [x] Side goal progress
- [x] CTF progress
- [x] Upcoming deadlines
- [x] Available time
- [x] Previous recommendations
- [x] What I accomplished.
- [x] Whether my progress was meaningful.
- [x] Current strengths.
- [x] Current weaknesses.
- [x] Neglected subjects.
- [x] Knowledge gaps.
- [x] Recommended revision topics.
- [x] Suggested priorities.
- [x] Recommended study duration.
- [x] Proposed activities for the next day.
- [x] Whether my learning strategy needs adjustment.
- [x] Provide additional weekly and monthly reviews.
- [x] Display recommendations directly on the dashboard.
- [x] Accepted
- [x] Rejected
- [x] Modified
- [x] Postponed
- [x] Discussed with the mentor
- [x] Track whether accepted recommendations were followed and whether measurable improvement occurred.
- [x] Preserve historical AI reports.
- [x] Configurable scheduling
- [x] Task execution logs
- [x] Failure handling
- [x] Retry mechanisms
- [x] Duplicate prevention
- [x] AI usage tracking
- [x] Spending limits
- [x] Graceful degradation
- [x] Generate one report per intended reporting period.
- [x] Never fabricate missing activity data.
- [x] Distinguish recorded measurements from AI interpretations.

## 26. CTF Progress Management
- [x] Create an independent CTF preparation and progress management module.
- [x] Allow personalized preparation roadmaps covering computer science foundations, defensive cybersecurity, networking, digital forensics, incident investigation, log analysis and competition preparation.
- [x] Allow me to record challenges completed externally.
- [x] Challenge name
- [x] Platform
- [x] Category
- [x] Difficulty
- [x] Completion date
- [x] Time spent
- [x] Assistance level
- [x] Personal notes
- [x] Independent completion
- [x] Completion with hints
- [x] Completion with external guidance
- [x] Completed challenges
- [x] Independent completion rate
- [x] Preparation roadmap progress
- [x] Category distribution
- [x] Practice consistency
- [x] Historical performance
- [x] Time spent
- [x] Upcoming competitions
- [x] Personal milestones
- [ ] The AI mentor should evaluate my recorded performance, recommend relevant foundational revision and provide realistic feedback about my preparation.
- [x] Avoid unsupported claims about competition readiness.
- [x] Allow this module to function as an optional side goal or a future main goal.

## 27. Intelligent News System
- [x] Create a personalized daily news feed.

### Priority 1 — Cybersecurity News
- [ ] Important security advisories
- [ ] Significant vulnerabilities
- [ ] Major data breaches
- [ ] Emerging threats
- [ ] Defensive security developments
- [ ] Security research
- [ ] Cybersecurity industry developments

### Priority 2 — General Technology News
- [ ] Artificial intelligence
- [ ] Computer science
- [ ] Cloud computing
- [ ] Software engineering
- [ ] Technology companies
- [ ] Emerging technologies
- [ ] Important scientific developments
- [x] Automatically collect news using supported news APIs, RSS feeds and reliable public sources.
- [x] Use AI to prioritize, deduplicate and summarize articles.
- [ ] Include only genuinely important developments.
- [x] Headline
- [x] Concise summary
- [x] Publication date
- [x] Relevant event date when available
- [x] Source
- [x] Original article link
- [x] Importance level
- [x] Why it matters
- [x] Bookmark articles
- [x] Mark articles as read
- [x] Customize sources
- [x] Configure interests
- [x] Filter categories
- [x] Ask the AI mentor about an article
- [ ] Avoid clickbait, duplicated coverage and insignificant news.
- [x] Do not fabricate headlines, sources or links.
- [x] Keep the daily reading session configurable between approximately 5 and 30 minutes.

## 28. Calendar and Planning
- [x] Daily planning
- [x] Weekly planning
- [x] Monthly planning
- [x] University schedules
- [x] Work shifts
- [x] Examination dates
- [x] Personal appointments
- [x] Learning deadlines
- [x] Certification dates
- [x] Upcoming competitions
- [x] Revision sessions
- [x] Goal milestones
- [x] Support recurring events and configurable reminders.
- [x] Allow drag-and-drop rescheduling.
- [x] Display upcoming commitments on the dashboard.
- [x] Design the calendar architecture to support optional future external calendar integrations.

## 29. Analytics and Historical Progress
- [ ] Create a sophisticated analytics center.
- [x] Daily completion trends
- [x] Weekly productivity
- [x] Monthly performance
- [x] Yearly activity summaries
- [x] Study time by subject
- [x] Quiz score history
- [x] Knowledge mastery trends
- [x] Knowledge retention
- [x] Strongest subjects
- [x] Weakest subjects
- [x] Frequently incorrect topics
- [x] Learning consistency
- [x] Goal completion
- [x] Roadmap progress
- [x] CTF statistics
- [x] XP progression
- [x] AI recommendation history
- [x] Activity heatmaps
- [x] Line charts
- [x] Bar charts
- [x] Radar charts
- [x] Circular progress indicators
- [x] Calendar heatmaps
- [x] Skill trees
- [ ] Knowledge maps
- [x] Date range
- [x] Subject
- [x] Part
- [x] Goal
- [x] Difficulty
- [x] Activity type
- [x] Support daily, weekly, monthly, yearly and all-time views.
- [ ] Allow me to open the underlying records behind calculated statistics.

## 30. AI Architecture and Cost Management
- [x] Create a centralized AI service layer.
- [x] Paid operations stay disabled until the owner explicitly configures spending. A configured key alone does not enable spending or authorize disclosure.
- [x] Do not scatter provider-specific API calls throughout the application.
- [x] Summarization
- [x] Quiz generation
- [x] Question validation
- [x] Answer evaluation
- [x] Detailed explanations
- [x] Conversational mentoring
- [x] Daily analysis
- [x] News summarization
- [x] Educational visual generation
- [x] Allow different models to be configured for different tasks.
- [x] Structured response validation
- [x] Usage tracking
- [x] Token consumption monitoring
- [x] Estimated cost tracking
- [x] Daily and monthly spending limits
- [x] Response caching
- [x] Timeouts
- [x] Retry handling
- [x] Error reporting
- [x] Rate limiting
- [x] Configurable model preferences
- [x] Avoid unnecessary AI requests.
- [x] Reuse persistent summaries and previously generated explanations where appropriate.
- [x] Generate fresh assessment content when requested.
- [x] The application must remain usable when AI services are unavailable.
- [x] Provide clear feedback when an AI operation cannot be completed.
- [x] Never expose AI API keys in frontend code.

## 31. Database Design
- [x] Design a normalized PostgreSQL database.
- [x] User
- [x] UserProfile
- [x] UserPreference
- [x] DashboardLayout
- [x] RoutineTemplate
- [x] DailyPlan
- [x] Task
- [x] TaskCompletion
- [x] Goal
- [x] Roadmap
- [x] Milestone
- [x] LearningActivity
- [x] Subject
- [x] SubjectPart
- [x] LearningMaterial
- [x] Summary
- [x] SummaryVersion
- [x] RevisionSession
- [x] RevisionSchedule
- [x] Quiz
- [x] Question
- [x] QuestionOption
- [x] QuizAttempt
- [x] SubmittedAnswer
- [x] QuestionExplanation
- [x] SavedQuestion
- [x] QuestionDispute
- [ ] MasterySnapshot
- [x] StudySession
- [x] AIConversation
- [x] AIMessage
- [x] MentorMemory
- [x] AIReport
- [x] AIRecommendation
- [x] AIUsage
- [x] CTFRecord
- [x] NewsSource
- [x] NewsArticle
- [x] Bookmark
- [x] Achievement
- [ ] XPTransaction
- [x] CalendarEvent
- [x] Notification
- [x] AuditLog
- [x] ScheduledJob
- [x] This list is a starting point.
- [x] Refine the schema to avoid unnecessary duplication and overengineering.
- [x] Use stable identifiers, appropriate relationships, constraints, indexes and timestamps.
- [ ] Preserve historical snapshots where future edits could otherwise change the meaning of past records.

## 32. Permanent Data Preservation Policy
- [x] THIS IS A CRITICAL PROJECT REQUIREMENT.
- [x] I will continuously modify this application through AI-assisted development.
- [x] Existing personal data must survive future code changes, redesigns, deployments and feature updates.
- [x] Never automatically reset the production database.
- [x] Never overwrite existing personal records with demo data.
- [x] Never use destructive migrations without explicit approval.
- [x] Never delete production data to resolve development errors.
- [x] Never remove existing data because a module is redesigned.
- [x] Never treat persistent user data as disposable test data.
- [x] Keep production data separate from application source code.
- [x] Maintain persistent database and file storage.
- [x] Use incremental migrations.
- [x] Preserve historical records.
- [x] Prefer archiving where appropriate.
- [x] Create backups before significant schema changes.
- [x] Support tested database restoration.
- [x] Maintain separate development and test databases.
- [x] Preserve uploaded documents independently of deployment.
- [x] Support portable data exports.
- [x] Support importing previously exported data.
- [x] Protect backups with appropriate access controls.
- [x] A deployment must not recreate or erase existing data.
- [x] If a proposed change could cause data loss, explain the risk and request explicit approval before proceeding.
- [x] Provide recovery and rollback documentation.

## 33. Authentication, Security and Privacy
- [x] This application is intended exclusively for me.
- [x] Secure authentication
- [x] Disabled public registration
- [x] Single-owner access
- [ ] Optional multi-factor authentication
- [x] Secure session management
- [ ] HTTPS-ready deployment
- [x] CSRF protection
- [x] Input validation
- [x] Secure file uploads
- [x] API access controls
- [x] Rate limiting
- [x] Secure secret management
- [x] Protected database access
- [x] Backup protection
- [x] Security-relevant audit logging
- [x] Never expose private data or credentials through frontend bundles, public repositories or application logs.
- [x] Minimize personal information sent to external AI providers.
- [x] Allow me to configure which information the AI mentor can access.
- [x] Do not automatically send uploaded documents to third-party services without the appropriate configured permission.

## 34. Mobile and Cross-Device Experience
- [x] **Current scope is laptop only.** Support responsive windows, keyboard navigation, concurrent tabs and durable sessions on the local laptop. The following original goals are deferred possibilities. They introduce no current mobile, cross-device, remote access or PWA delivery requirement.
- [x] Desktop computers
- [x] Laptops
- [ ] Android phones
- [ ] Tablets
- [ ] Use a responsive, mobile-first approach where appropriate.
- [ ] Implement Progressive Web App functionality when practical.
- [ ] Installable application experience
- [ ] Touch-friendly interactions
- [ ] Mobile bottom navigation
- [x] Fast progress reporting
- [x] Responsive charts
- [ ] Cross-device synchronization
- [x] Persistent authenticated sessions
- [ ] Lightweight mobile animations
- [x] Use the backend database as the authoritative source of data.
- [x] Do not rely exclusively on browser local storage.
- [x] Handle concurrent edits and synchronization failures safely.

## 35. Settings and Customization
- [x] Provide a comprehensive settings page.
- [x] Personal profile
- [x] Timezone
- [x] Daily reset time
- [x] Work schedule
- [x] Learning preferences
- [x] Daily goals
- [x] Routine templates
- [x] AI mentor personality
- [x] AI models
- [x] AI spending limits
- [x] Report execution time
- [x] Dashboard layout
- [x] Themes
- [x] Accent colors
- [ ] Animation quality
- [x] 3D effects
- [x] Sound effects
- [x] Notifications
- [x] Gamification
- [x] Quiz preferences
- [x] News sources
- [x] Revision intervals
- [x] Backup and export preferences
- [x] Avoid requiring code changes for ordinary customization.

## 36. Reliability and Testing
- [x] Authentication
- [x] User access restrictions
- [x] Task completion
- [x] Daily progress calculations
- [x] Roadmap progress
- [x] Quiz generation validation
- [x] Quiz scoring
- [x] Bookmark persistence
- [x] Assessment history
- [x] Mastery calculations
- [x] Database migrations
- [x] Data exports
- [x] Backup restoration
- [x] AI service failures
- [x] Scheduled job execution
- [x] Duplicate background task prevention
- [x] Timezone behavior
- [x] Server persistence across sessions and tabs, with cross-device tests if adopted
- [x] Include frontend component tests, backend tests and end-to-end tests for critical workflows.
- [x] Use isolated test databases.
- [x] Test responsive behavior at laptop window sizes. Add mobile checks only if mobile support is adopted.
- [ ] Ensure all implemented buttons, forms, navigation links, charts and interactive elements work correctly.
- [x] Do not deliver placeholder functionality disguised as completed functionality.

## 37. Documentation for Future AI Coding Agents
- [x] README.md
- [x] AGENTS.md
- [x] PROJECT_SPEC.md
- [x] CONTRIBUTING.md
- [x] ARCHITECTURE.md
- [x] DATA_POLICY.md
- [x] DATABASE.md
- [x] API.md
- [x] AI_INTEGRATION.md
- [x] DEPLOYMENT.md
- [x] CHANGELOG.md
- [x] ROADMAP.md
- [x] .env.example
- [x] Project structure
- [x] Architecture
- [x] Database relationships
- [x] Development conventions
- [x] Setup instructions
- [x] Testing instructions
- [x] Deployment procedures
- [x] Persistent storage
- [x] Backup and recovery procedures
- [x] AI configuration
- [x] Known limitations
- [x] Future development plans
- [x] Keep documentation updated when significant changes are made.
- [x] Future AI coding agents must read the relevant project documentation before changing existing functionality.

## 38. GitHub Development Rules
- [x] Never commit or push directly to main, master, production or any protected branch.
- [x] Create a dedicated branch for each task or related set of changes.
- [x] Keep changes focused on the requested task.
- [x] You may create, modify, refactor, test and commit code within task-specific branches.
- [x] Submit proposed changes through pull requests.
- [x] Provide clear pull request titles and descriptions.
- [x] Include testing results, risks, migration requirements and significant architectural changes.
- [x] Never approve or merge pull requests.
- [x] Never enable automatic merging.
- [x] Never force-push or rewrite shared branch history.
- [x] Never delete repositories, existing branches, tags or releases without explicit authorization.
- [x] Never modify repository permissions, credentials, secrets or security settings without explicit approval.
- [x] Follow the principle of least privilege.
- [x] I retain final authority over merging and sensitive repository operations.

## 39. Recommended Development Phases
- [x] Implement the project incrementally. Phase 0 establishes governance, documentation, repository boundaries and integrity checks. Use the [roadmap](ROADMAP.md) for release gates. The original Phase 9 checklist is a final review of safeguards introduced from the first relevant phase.

### Phase 1 — Foundation
- [x] Project architecture
- [x] Repository structure
- [x] Database configuration
- [x] Authentication
- [x] Persistent storage
- [x] Docker configuration
- [x] Design system
- [x] Responsive laptop navigation
- [x] Core documentation
- [x] Automated backups and verified isolated restoration
- [x] Migration safety, export/import baseline and environment isolation
- [x] Security, accessibility and end-to-end tests for delivered workflows

### Phase 2 — Daily Management
- [x] Interactive dashboard
- [x] Daily planner
- [x] Routine templates
- [x] Daily progress indicators
- [x] Main goal roadmap
- [x] Side goals
- [x] Quick external activity reporting

### Phase 3 — Knowledge Management
- [x] Subjects
- [x] Parts
- [x] Learning materials
- [x] File uploads
- [x] AI integration
- [x] Comprehensive summaries
- [x] Summary versioning

### Phase 4 — Intelligent Learning
- [x] Revision workflow
- [x] Dynamic quizzes
- [x] Immediate answer feedback
- [x] More Explanation functionality
- [x] Saved questions
- [x] Quiz scoring
- [x] Knowledge mastery
- [x] Revision scheduling

### Phase 5 — AI Mentor
- [x] Conversational AI mentor
- [x] Contextual assistance
- [x] Persistent mentor memory
- [x] Automated daily analysis
- [x] Weekly and monthly reports
- [x] Personalized recommendations
- [x] AI cost monitoring

### Phase 6 — Analytics and Gamification
- [ ] Advanced analytics
- [x] Interactive charts
- [x] Learning heatmaps
- [x] XP and levels
- [x] Achievements
- [x] Skill trees
- [x] Progress celebrations

### Phase 7 — Additional Modules
- [x] News aggregation
- [x] Calendar
- [x] CTF progress management
- [x] Notifications
- [ ] Additional integrations

### Phase 8 — Advanced Visual Experience
- [ ] Three-dimensional progress indicators
- [x] Animated AI mentor orb
- [x] Interactive 3D roadmap
- [x] Advanced visual effects
- [ ] Mobile performance optimization only if mobile support is adopted

### Phase 9 — Production Readiness
- [x] Automated backups
- [x] Restoration testing
- [x] Security review
- [x] Performance optimization
- [x] Accessibility review
- [x] End-to-end testing
- [x] Production deployment documentation

## 40. Instructions for the AI Coding Agent
- [x] Analyze the complete project requirements.
- [x] Inspect the existing repository if one exists.
- [x] Identify important ambiguities and technical dependencies.
- [x] Propose the system architecture.
- [x] Design the initial database schema.
- [x] Define the frontend page structure.
- [x] Define the API architecture.
- [x] Explain how persistent data will be protected.
- [x] Establish the visual design system.
- [x] Create a clear implementation roadmap.
- [x] Ask questions only when a decision materially affects the project or requires my authorization.
- [x] Make reasonable engineering decisions independently for ordinary implementation details.
- [x] Do not attempt to build every feature in one uncontrolled implementation.
- [x] Implement complete, functional vertical sections incrementally.
- [ ] Each phase must produce working, tested functionality before being considered complete.
- [x] Understand existing functionality.
- [x] Preserve existing data.
- [x] Reuse existing components where appropriate.
- [x] Maintain architectural consistency.
- [ ] Implement the complete user workflow.
- [x] Test the implementation.
- [x] Update relevant documentation.
- [x] Report limitations honestly.
- [x] Use realistic demonstration data only in isolated development environments.
- [x] Never populate production analytics with fabricated statistics.
- [x] Never claim a feature is complete when it is only a visual mockup or when essential integrations are missing.
- [x] If external credentials are required, provide clear setup instructions and a working fallback where possible.
- [x] Avoid unnecessary complexity.
- [x] Prioritize a polished, functional, reliable application over a large collection of unfinished features.

## 41. Definition of Success
- [x] Open my personal dashboard every day.
- [x] Immediately understand my priorities.
- [x] Manage my daily routine.
- [x] Review previously learned subjects.
- [ ] Generate educational summaries from my materials.
- [ ] Complete fresh AI-generated quizzes.
- [x] Receive immediate feedback and explanations.
- [x] Save valuable questions.
- [x] Track knowledge mastery and retention.
- [x] Record external learning progress effortlessly.
- [x] Follow my long-term learning roadmap.
- [ ] Receive realistic guidance from an AI mentor.
- [x] Receive automated daily performance reports.
- [ ] Read important cybersecurity and technology news.
- [x] Manage additional personal objectives.
- [x] Visualize my development over months and years.
- [x] Access everything locally from my laptop. Phone access is deferred.
- [ ] Continuously redesign and extend the application without losing my accumulated personal data.
- [ ] Build this application as a long-term personal management and learning platform that can evolve alongside my life, education, professional development and future ambitions.
