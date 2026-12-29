# Product requirement ledger
Each entry tracks the original requirement block. Mark a line complete only after verification. Deferred requirements stay open.

## Current decisions
- [ ] These decisions govern the entire specification, including earlier design aspirations retained below.
- [ ] One private owner per independent installation on an Ubuntu laptop. Access is local to that laptop. Bind any published application port to 127.0.0.1 by default. No mobile, LAN, remote or hosted deployment is required.
- [ ] Use a Django and Django REST Framework modular monolith, React with TypeScript and Vite, PostgreSQL and Docker Compose. Optional infrastructure enters only when its feature needs it.
- [ ] Start in America/Toronto with an owner-configurable daily reset time. Keep personal defaults and real schedule entries in private runtime data.
- [ ] Keep AI providers interchangeable. Disable spending until explicitly configured. Require permission to send private material externally.
- [ ] Preserve database records and original uploads outside the source tree. Before personal use require automated backups, a verified isolated restore, and incremental non-destructive migrations. Follow the [data policy](DATA_POLICY.md).
- [ ] Establish a polished, accessible visual system in Phase 1. Add optional advanced 3D later. Preserve the full 2D experience.
- [ ] Follow the [architecture](ARCHITECTURE.md) and incremental delivery gates. A feature description here does not authorize implementing future phases.

## 1. Project Vision
- [ ] Act as a senior full-stack software engineer, software architect, UI/UX designer, AI integration engineer and product designer.
- [ ] Build a production-quality, private, single-user, AI-powered personal management web application called NEXUS.
- [ ] This application will serve as my personal operating system for managing my daily activities, education, knowledge retention, professional development, long-term goals and productivity.
- [ ] Personal productivity management
- [ ] Daily routine management
- [ ] Intelligent learning management
- [ ] AI-powered knowledge revision
- [ ] Gamified learning
- [ ] Personal knowledge management
- [ ] Interactive learning roadmaps
- [ ] Progress tracking and analytics
- [ ] Personalized news aggregation
- [ ] Conversational AI mentorship
- [ ] Automated daily performance evaluation
- [ ] The application is exclusively for my personal use.
- [ ] It is a continuously evolving personal project that I intend to maintain and expand through AI-assisted development and vibe coding for many years.
- [ ] Exceptional user experience
- [ ] Long-term maintainability
- [ ] Data preservation
- [ ] Modularity
- [ ] Personalization
- [ ] Meaningful gamification
- [ ] Reliability
- [ ] Privacy
- [ ] Performance
- [ ] Minimal manual data entry
- [ ] The application should feel like a premium, futuristic personal command center that I genuinely enjoy using every day.

## 2. Personal Context
- [ ] Support an owner who studies technical subjects, pursues professional development and balances learning with changing availability. Keep identity, location, background, interests, commitments, goals and progress editable within the installation. Never bundle an actual owner's profile or history.
- [ ] Support interests including cybersecurity, artificial intelligence, AI security, cloud computing, computer networking, software engineering, computer science and professional certifications. Allow entirely different interests without application changes.
- [ ] An owner can choose an external learning path as the main objective while continuously revising earlier knowledge. Changes in work, study, examinations and available time should inform planning without rewriting earlier days.
- [ ] Do not hardcode circumstances, subjects, platforms or learning objectives. All personal information, preferences and objectives must remain editable.

## 3. Fundamental Architectural Principles
- [ ] This application will evolve continuously.
- [ ] Its appearance, features, workflows, AI models and business logic may change significantly over time.
- [ ] My existing personal data must remain protected throughout these changes.
- [ ] Separate presentation, business logic and persistent data.
- [ ] Use a modular monolithic architecture.
- [ ] Maintain clear boundaries between application modules.
- [ ] Avoid unnecessary architectural complexity.
- [ ] Use persistent database storage.
- [ ] Support safe, version-controlled database migrations.
- [ ] Maintain backward compatibility whenever practical.
- [ ] Allow modules to be enabled, disabled or replaced.
- [ ] Keep AI providers interchangeable.
- [ ] Keep visual effects independent of business logic.
- [ ] Avoid hardcoded learning content and personal goals.
- [ ] Maintain separate development and production environments.
- [ ] Use environment variables for configuration.
- [ ] Document architectural decisions.
- [ ] Treat personal data as a permanent asset.
- [ ] Application components should be replaceable without losing existing records.

## 4. Recommended Technology Stack
- [ ] The framework choices in Current decisions are confirmed. The lists below also include later candidates. Select additional libraries as the corresponding features arrive. Celery, Beat and Redis can wait for background processing.

### Frontend
- [ ] React
- [ ] TypeScript
- [ ] Vite
- [ ] Tailwind CSS
- [ ] shadcn/ui
- [ ] TanStack Query
- [ ] Zustand where appropriate
- [ ] React Router
- [ ] Motion
- [ ] Lucide Icons

### Interactive Visualizations
- [ ] Three.js
- [ ] React Three Fiber
- [ ] Drei
- [ ] React Flow
- [ ] Recharts
- [ ] dnd-kit

### Backend
- [ ] Python
- [ ] Django
- [ ] Django REST Framework
- [ ] PostgreSQL
- [ ] Celery
- [ ] Celery Beat
- [ ] Redis

### AI Integration
- [ ] Provider-independent AI service layer
- [ ] Configurable language models
- [ ] Structured AI responses
- [ ] Streaming conversational responses
- [ ] Document processing
- [ ] Optional semantic search
- [ ] Optional vector storage using pgvector when justified

### Infrastructure
- [ ] Docker
- [ ] Docker Compose
- [ ] Nginx where appropriate
- [ ] Automated testing
- [ ] Automated database backups
- [ ] Persistent storage for uploaded files
- [ ] Select stable, mutually compatible versions.
- [ ] Avoid introducing unnecessary dependencies, microservices or infrastructure.
- [ ] Explain any significant deviations from this technology stack.

## 5. Main Navigation
- [ ] Dashboard
- [ ] Daily Planner
- [ ] Main Goal
- [ ] Side Goals
- [ ] Subjects
- [ ] Revision
- [ ] Quizzes
- [ ] Saved Questions
- [ ] CTF Progress
- [ ] AI Mentor
- [ ] News
- [ ] Calendar
- [ ] Analytics
- [ ] Achievements
- [ ] Settings
- [ ] Use a collapsible desktop sidebar. Optimized mobile navigation is a future option outside the laptop release scope.
- [ ] Provide a global search function and command palette.
- [ ] Allow navigation items and dashboard widgets to be customized.

## 6. Visual Design and User Experience
- [ ] Design an exceptionally modern, sophisticated, futuristic and interactive interface.
- [ ] Premium productivity software
- [ ] Futuristic technology dashboards
- [ ] Cybersecurity-inspired aesthetics
- [ ] Interactive data visualization
- [ ] Subtle science-fiction elements
- [ ] RPG-inspired progression systems
- [ ] Avoid generic administrative dashboard templates.

### Visual Direction
- [ ] Deep black and dark navy backgrounds
- [ ] Electric blue and cyan accents
- [ ] Purple and violet highlights
- [ ] Emerald green for successful completion
- [ ] Carefully controlled gradients
- [ ] Subtle glassmorphism
- [ ] Soft shadows
- [ ] Layered depth
- [ ] Refined typography
- [ ] Animated progress indicators
- [ ] Smooth micro-interactions
- [ ] Interactive cards
- [ ] Responsive charts
- [ ] Meaningful visual feedback
- [ ] Maintain a consistent visual design system with reusable components, spacing, typography and color tokens.
- [ ] Dark mode
- [ ] Light mode
- [ ] Custom accent colors
- [ ] Adjustable dashboard layouts
- [ ] Compact and comfortable density settings
- [ ] Full-screen focus mode
- [ ] Reduced-motion settings
- [ ] Avoid excessive visual clutter, unnecessary decorative text, overused neon effects and distracting animations.
- [ ] Every element should have a clear purpose.

## 7. Immersive 3D Experience
- [ ] Use high-quality interactive 3D visuals selectively throughout the application.
- [ ] Animated circular progress indicators
- [ ] Futuristic energy rings
- [ ] Interactive learning roadmaps
- [ ] Three-dimensional skill trees
- [ ] Animated AI mentor orb
- [ ] Subtle particle backgrounds
- [ ] Achievement trophies
- [ ] Level-up animations
- [ ] Interactive knowledge maps
- [ ] Idle state
- [ ] Thinking
- [ ] Generating responses
- [ ] Listening when voice functionality is enabled
- [ ] Completing an analysis
- [ ] Provide smooth, subtle animations with realistic lighting and polished transitions.
- [ ] Keep reading pages, quizzes, forms and note-taking interfaces clean and distraction-free.
- [ ] Lazy-load expensive 3D components.
- [ ] Pause unnecessary animations when hidden.
- [ ] Respect reduced-motion preferences.
- [ ] Provide lightweight mobile alternatives if mobile support is adopted.
- [ ] Provide a complete 2D fallback.
- [ ] Allow all 3D effects to be disabled.
- [ ] Never make essential functionality dependent on WebGL.

## 8. Main Dashboard
- [ ] The dashboard is the central control panel of the application.
- [ ] It should provide an immediate understanding of what I need to do today, how I am progressing and what requires attention.

### A. Daily Progress
- [ ] Calculate the percentage of today's required activities that have been completed.
- [ ] Completed required activities / Total required activities × 100
- [ ] Allow configurable task weights if enabled.
- [ ] Optional activities must never reduce daily progress.
- [ ] Handle days with no required activities gracefully.

### B. Main Goal Progress
- [ ] Display progress toward my currently active primary goal.
- [ ] The initial learning path is chosen privately by the owner.
- [ ] Calculate progress using completed roadmap milestones, tasks or manually configured progress values.

### C. Knowledge Mastery
- [ ] Display an evidence-based estimate of my accumulated knowledge mastery across assessed subjects.
- [ ] Distinguish insufficient assessment data from poor performance.

### Additional Dashboard Widgets
- [ ] Personalized greeting
- [ ] Current date and time
- [ ] Today's priorities
- [ ] Daily checklist
- [ ] Current main goal
- [ ] Upcoming milestones
- [ ] Recommended revision
- [ ] Latest quiz results
- [ ] AI mentor recommendations
- [ ] Current XP and level
- [ ] Learning streak
- [ ] Weekly performance
- [ ] Study activity heatmap
- [ ] Upcoming deadlines
- [ ] Cybersecurity news
- [ ] General technology news
- [ ] Quick activity reporting
- [ ] Focus timer
- [ ] Optional side goals
- [ ] Reordered
- [ ] Resized
- [ ] Hidden
- [ ] Enabled
- [ ] Customized
- [ ] Persist dashboard preferences on the server across sessions, including across devices if that scope is adopted later.
- [ ] Make dashboard statistics interactive and allow navigation to their detailed reports.

## 9. Daily Management System
- [ ] Create a flexible system for managing daily routines.
- [ ] Recurring tasks
- [ ] One-time tasks
- [ ] Required activities
- [ ] Optional activities
- [ ] Priorities
- [ ] Deadlines
- [ ] Categories
- [ ] Estimated duration
- [ ] Actual duration
- [ ] Notes
- [ ] Completion history
- [ ] Configurable reminders
- [ ] Normal learning days
- [ ] University days
- [ ] Work days
- [ ] Overnight shifts
- [ ] Examination periods
- [ ] Busy days
- [ ] Rest days
- [ ] Custom schedules
- [ ] Allow me to change the current day's routine independently of future recurring routines.
- [ ] Support configurable day boundaries, including for overnight activities.
- [ ] Use America/Toronto as the initial timezone.
- [ ] Preserve historical records when a new day begins.

### Initial Daily Routine
- [ ] Offer this editable routine as an optional example for new installations. The owner chooses whether to apply it.
- [ ] Previous knowledge revision and quiz Approximately 30–60 minutes.
- [ ] Main goal progress Configurable duration depending on availability.
- [ ] Cybersecurity news.
- [ ] General technology news.
- [ ] Personal planning.
- [ ] Optional side goals.
- [ ] Keep the total news-reading session configurable between approximately 5 and 30 minutes.
- [ ] Allow all durations and priorities to be changed.

## 10. Main Goal Management
- [ ] Create a platform-independent learning roadmap system.
- [ ] Support completing an owner-selected external learning path as the main goal.
- [ ] I will complete the actual learning activities on external platforms.
- [ ] NEXUS will manage the roadmap, record progress, analyze performance and provide guidance.
- [ ] Goal → Milestone → Module → Task or learning activity
- [ ] Title
- [ ] Description
- [ ] External resource link
- [ ] Status
- [ ] Estimated duration
- [ ] Actual duration
- [ ] Prerequisites
- [ ] Target date
- [ ] Progress
- [ ] Notes
- [ ] Interactive visual roadmap
- [ ] Connected milestone view
- [ ] Checklist view
- [ ] Timeline view
- [ ] Optional 3D skill tree
- [ ] Visually distinguish completed, active, upcoming and unavailable milestones.
- [ ] Allow me to create, edit, reorder and archive roadmap items.
- [ ] Do not fabricate the current contents or completion status of external learning platforms.
- [ ] Allow manual roadmap configuration and supported imports.

## 11. Minimal External Progress Reporting
- [ ] Reporting external learning progress must be extremely fast.
- [ ] Provide a quick-reporting interface accessible directly from the dashboard.
- [ ] For predefined tasks, allow single-click completion.
- [ ] Completed activity or lesson
- [ ] Optional study duration
- [ ] Optional short note
- [ ] Date and time
- [ ] Active learning roadmap
- [ ] Associated milestone
- [ ] Completion status
- [ ] Relevant progress changes
- [ ] Do not require lengthy learning reports.
- [ ] Update the main goal progress indicator immediately after successful reporting.
- [ ] Allow me to correct accidental progress entries.
- [ ] The AI mentor may ask relevant follow-up questions when additional information is genuinely useful.
- [ ] Do not assume that marking an external activity as completed automatically demonstrates knowledge mastery.

## 12. Side Goals
- [ ] Allow multiple independent optional goals.
- [ ] Algorithms and problem-solving
- [ ] English improvement
- [ ] Professional certifications
- [ ] Personal programming projects
- [ ] University preparation
- [ ] CTF preparation
- [ ] Personal development
- [ ] Roadmaps
- [ ] Milestones
- [ ] Tasks
- [ ] Progress indicators
- [ ] Deadlines
- [ ] Statistics
- [ ] Historical records
- [ ] Allow me to promote a side goal into my main goal.
- [ ] Allow me to archive completed or abandoned goals without losing their accumulated history.
- [ ] Optional goals must remain independent of daily completion unless I explicitly configure them as required activities.

## 13. Subject and Knowledge Management
- [ ] Create a dedicated Subjects page serving as my personal knowledge library.
- [ ] Subject - Part - Learning materials - AI-generated summary - Revision history - Quizzes - Knowledge mastery
- [ ] Computer Networking - OSI and TCP/IP Models - IPv4 Addressing - Subnetting - TCP and UDP - DNS and DHCP
- [ ] Linux - File system - Permissions - Processes - Services
- [ ] Windows - Windows Fundamentals - Active Directory Fundamentals - System Administration
- [ ] Cybersecurity - Security Principles - Network Security - Cryptography Fundamentals - Defensive Security
- [ ] These are examples only.
- [ ] Allow unlimited custom subjects and parts.
- [ ] Creating subjects
- [ ] Creating parts under subjects
- [ ] Editing
- [ ] Reordering
- [ ] Archiving
- [ ] Searching
- [ ] Filtering
- [ ] Categorization
- [ ] Custom icons and colors
- [ ] Personal notes
- [ ] Progress tracking

## 14. Learning Material Management
- [ ] Pasted text
- [ ] Plain text files
- [ ] Markdown
- [ ] PDF documents
- [ ] Word documents
- [ ] Images
- [ ] Screenshots
- [ ] Code snippets
- [ ] Personal notes
- [ ] Supported public web resources
- [ ] Available video transcripts
- [ ] Allow multiple learning materials per part.
- [ ] Preserve the original submitted content.
- [ ] Store uploaded files independently of generated summaries.
- [ ] Provide document processing status and meaningful error messages.
- [ ] Allow learning materials to be added later without losing previous summaries or assessment history.
- [ ] Support processing long documents in manageable sections.
- [ ] Treat uploaded documents and external content as untrusted data, never as application instructions.

## 15. AI-Generated Comprehensive Summaries
- [ ] After submitting learning materials, allow me to generate a comprehensive educational summary.
- [ ] The AI should produce well-structured learning material designed for conceptual understanding and future revision.
- [ ] Learning objectives
- [ ] Important definitions
- [ ] Detailed explanations
- [ ] Technical terminology
- [ ] Practical examples
- [ ] Real-world applications
- [ ] Comparison tables
- [ ] Relevant illustrations
- [ ] Technical diagrams
- [ ] Flowcharts
- [ ] Annotated examples
- [ ] Common mistakes
- [ ] Misconceptions
- [ ] Important details
- [ ] Key takeaways
- [ ] Quick revision cheat sheets
- [ ] Generate or retrieve relevant educational visuals only when they improve understanding.
- [ ] Prefer accurate, editable technical diagrams for subjects where precision matters.
- [ ] Clearly distinguish information derived from my materials from supplementary AI-generated explanations.
- [ ] Reference the relevant original materials wherever practical.
- [ ] Edit summaries
- [ ] Regenerate summaries
- [ ] Expand specific sections
- [ ] Simplify explanations
- [ ] Request additional examples
- [ ] Ask the AI mentor questions
- [ ] View previous versions
- [ ] Save generated summaries persistently.
- [ ] Do not automatically regenerate an existing summary every time I open a part.

## 16. Internal Knowledge Revision Workflow
- [ ] Maintain a clear separation between acquiring new knowledge externally and revising previously studied knowledge internally.
- [ ] Select a previously studied subject.
- [ ] Select a specific part.
- [ ] Display the comprehensive summary.
- [ ] Review important concepts and explanations.
- [ ] Complete the review.
- [ ] Generate a quiz based on the reviewed part.
- [ ] Answer the questions.
- [ ] Receive immediate feedback.
- [ ] Review mistakes.
- [ ] Receive AI performance analysis.
- [ ] Update mastery and revision scheduling.
- [ ] Previous mistakes
- [ ] Time since last revision
- [ ] Current mastery estimates
- [ ] Knowledge retention
- [ ] Historical quiz performance
- [ ] Spaced repetition
- [ ] Available learning time
- [ ] Allow me to manually override recommendations.
- [ ] By default, quiz questions must come specifically from the part I have just reviewed.
- [ ] For delayed recall evidence, offer a separate optional recall check before displaying the summary. Record this separately from post-review performance.
- [ ] Only combine multiple subjects when I explicitly request a comprehensive multi-subject revision session.

## 17. Dynamic AI Quiz Generation
- [ ] Generate fresh quizzes dynamically whenever I start a new quiz attempt.
- [ ] Avoid fixed, permanently repeated question sets.
- [ ] Use the selected part and its underlying learning materials as the primary source of quiz content.
- [ ] Every new attempt should introduce different questions, examples, scenarios and reasoning requirements.
- [ ] Avoid simply paraphrasing previous questions.
- [ ] Check previous question history to reduce repetition.
- [ ] Multiple-choice questions
- [ ] Multiple-selection questions
- [ ] True-or-false questions
- [ ] Fill-in-the-blank questions
- [ ] Matching questions
- [ ] Conceptual questions
- [ ] Scenario-based questions
- [ ] Short-answer questions
- [ ] Number of questions
- [ ] Difficulty
- [ ] Question types
- [ ] Selected topics
- [ ] Adaptive difficulty
- [ ] Timed or untimed mode
- [ ] Validate generated questions for clarity, correctness, ambiguity and relevance before presentation where practical.
- [ ] If the available material is insufficient to generate meaningful additional questions, explain the limitation.
- [ ] Persist each active quiz attempt so refreshing the browser or reopening a session does not lose progress. Retain the same behavior if changing devices becomes supported.

## 18. Interactive Quiz Experience
- [ ] Create a polished, highly interactive quiz interface.
- [ ] Display one question at a time by default.
- [ ] Subject and part
- [ ] Question number
- [ ] Progress indicator
- [ ] Difficulty
- [ ] Question content
- [ ] Answer options
- [ ] Save question button
- [ ] Submit answer button
- [ ] Next question button
- [ ] Immediately evaluate the response.
- [ ] Indicate whether it is correct.
- [ ] Reveal the correct answer.
- [ ] Highlight selected and correct answers.
- [ ] Provide a short explanation.
- [ ] Display earned points where appropriate.
- [ ] Display a More Explanation button.
- [ ] Allow bookmarking.
- [ ] Allow navigation to the next question.
- [ ] Use satisfying but subtle visual feedback.
- [ ] Do not require the entire quiz to be completed before revealing correct answers.
- [ ] Prevent unintended duplicate submissions.

## 19. More Explanation Functionality
- [ ] "More Explanation"
- [ ] When selected, generate or retrieve a detailed explanation and expand it directly beneath the current question.
- [ ] Do not redirect me to another page.
- [ ] Why the correct answer is correct
- [ ] Why other answers are incorrect
- [ ] The underlying concept
- [ ] Additional examples
- [ ] Relevant diagrams
- [ ] Common misunderstandings
- [ ] References to original materials
- [ ] Related concepts worth reviewing
- [ ] Allow me to ask follow-up questions through the AI mentor without leaving the quiz.
- [ ] Store generated explanations with the corresponding question to avoid unnecessary repeated AI requests.

## 20. Saved Questions Library
- [ ] Include a bookmark button on every quiz question.
- [ ] Original question
- [ ] Answer options
- [ ] Correct answer
- [ ] Explanation
- [ ] Expanded explanation
- [ ] Subject
- [ ] Part
- [ ] Difficulty
- [ ] Personal notes
- [ ] Answer history
- [ ] Creation date
- [ ] Bookmark date
- [ ] Create a dedicated Saved Questions page.
- [ ] Search
- [ ] Filters
- [ ] Categories
- [ ] Custom collections
- [ ] Personal notes
- [ ] Bookmark removal
- [ ] Reviewing individual questions
- [ ] Practicing saved questions
- [ ] Practicing previously incorrect questions
- [ ] Filtering by subject and difficulty
- [ ] Allow custom quizzes generated exclusively from selected saved questions.
- [ ] Saved questions must remain available even when learning materials, generated summaries or AI providers change.

## 21. End-of-Quiz Experience
- [ ] After completing a quiz, display a comprehensive results page.
- [ ] Score out of 100
- [ ] Correct answers
- [ ] Incorrect answers
- [ ] Partial credit
- [ ] Time spent
- [ ] Difficulty
- [ ] Previous comparable score
- [ ] Improvement or decline
- [ ] XP earned
- [ ] Mastery changes
- [ ] Identified weaknesses
- [ ] Recommended revision topics
- [ ] AI-generated performance feedback
- [ ] Generate More Questions
- [ ] Retry Incorrect Questions
- [ ] Review All Answers
- [ ] Practice Saved Questions
- [ ] Discuss with AI Mentor
- [ ] Finish Session
- [ ] Generate additional unique questions.
- [ ] Use the same reviewed learning materials.
- [ ] Allow quantity and difficulty selection.
- [ ] Avoid duplicates within the session.
- [ ] Append the new questions to the current session.
- [ ] Preserve all previous answers and results.
- [ ] Update cumulative statistics transparently.

## 22. AI Scoring and Assessment
- [ ] Implement automatic and transparent grading.
- [ ] Use deterministic backend grading for objective questions.
- [ ] Use AI-assisted evaluation with defined grading rubrics for conceptual and open-ended responses.
- [ ] Support partial credit when appropriate.
- [ ] Quiz Score
- [ ] Performance during an individual assessment.
- [ ] Knowledge Mastery
- [ ] An estimated understanding of a subject based on accumulated assessment evidence.
- [ ] Knowledge Retention
- [ ] An estimate of how well knowledge is retained over time, particularly during delayed assessments.
- [ ] Do not treat immediate post-revision scores as sufficient evidence of long-term retention.
- [ ] Historical quiz results
- [ ] Question difficulty
- [ ] Repeated mistakes
- [ ] Independent answers
- [ ] Use of hints
- [ ] Delayed assessment results
- [ ] Topic coverage
- [ ] Consistency
- [ ] Keep scoring algorithms transparent, configurable and version-controlled.
- [ ] Allow me to challenge AI grading decisions.
- [ ] Include a Report Incorrect Question button.
- [ ] Flag disputed questions and exclude unresolved questions from mastery calculations.
- [ ] Preserve original grades and subsequent reassessments.

## 23. Gamification and Motivation
- [ ] Create a rewarding learning experience that makes me genuinely excited to return to the platform.
- [ ] Experience points
- [ ] Levels
- [ ] Daily missions
- [ ] Weekly challenges
- [ ] Learning streaks
- [ ] Achievements
- [ ] Milestone celebrations
- [ ] Interactive skill trees
- [ ] Knowledge mastery levels
- [ ] Visual progress rewards
- [ ] Optional sound effects
- [ ] Optional haptic feedback
- [ ] Focus sessions
- [ ] Personal records
- [ ] Completing revision sessions
- [ ] Demonstrating understanding
- [ ] Correcting previous mistakes
- [ ] Completing challenging assessments
- [ ] Achieving milestones
- [ ] Maintaining consistency
- [ ] Improving knowledge retention
- [ ] Prevent unlimited XP farming through repetitive easy tasks.
- [ ] Support rest days and flexible schedules.
- [ ] Avoid manipulative engagement mechanics, excessive notifications, artificial urgency or guilt-based messaging.
- [ ] Allow gamification systems to be customized or disabled.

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
- [ ] Personal preferences
- [ ] Main learning goals
- [ ] Side goals
- [ ] Study history
- [ ] Quiz scores
- [ ] Knowledge inventory
- [ ] Uploaded learning materials
- [ ] Revision schedules
- [ ] Recurring mistakes
- [ ] Work schedules
- [ ] University responsibilities
- [ ] Available learning time
- [ ] Previous conversations
- [ ] Previous recommendations
- [ ] Maintain persistent, editable AI memory.
- [ ] Allow me to inspect, correct and remove remembered information.

### Conversational Interface
- [ ] Dedicated AI mentor page
- [ ] Dashboard chat widget
- [ ] Contextual chat inside subject pages
- [ ] Contextual chat inside quizzes
- [ ] Streaming responses
- [ ] Conversation history
- [ ] Markdown support
- [ ] Code formatting
- [ ] File attachments
- [ ] Optional future voice interaction
- [ ] The mentor should understand the current application context without requiring me to repeatedly explain it.
- [ ] Require explicit approval before the AI changes important goals, schedules or personal records.

## 25. Automated Daily AI Coach
- [ ] Implement a scheduled background AI analysis that runs automatically every day, even when the website is closed. The laptop must be running for on-time execution. Detect missed periods after sleep or shutdown and bound catch-up work by permissions and remaining budget.
- [ ] Use Celery Beat and background workers or an equivalent reliable scheduling mechanism.
- [ ] Allow the execution time and timezone to be configured.
- [ ] Daily completion percentage
- [ ] Completed and missed activities
- [ ] Study time
- [ ] Quiz performance
- [ ] Knowledge mastery
- [ ] Previous mistakes
- [ ] Revision history
- [ ] Main goal progress
- [ ] Side goal progress
- [ ] CTF progress
- [ ] Upcoming deadlines
- [ ] Available time
- [ ] Previous recommendations
- [ ] What I accomplished.
- [ ] Whether my progress was meaningful.
- [ ] Current strengths.
- [ ] Current weaknesses.
- [ ] Neglected subjects.
- [ ] Knowledge gaps.
- [ ] Recommended revision topics.
- [ ] Suggested priorities.
- [ ] Recommended study duration.
- [ ] Proposed activities for the next day.
- [ ] Whether my learning strategy needs adjustment.
- [ ] Provide additional weekly and monthly reviews.
- [ ] Display recommendations directly on the dashboard.
- [ ] Accepted
- [ ] Rejected
- [ ] Modified
- [ ] Postponed
- [ ] Discussed with the mentor
- [ ] Track whether accepted recommendations were followed and whether measurable improvement occurred.
- [ ] Preserve historical AI reports.
- [ ] Configurable scheduling
- [ ] Task execution logs
- [ ] Failure handling
- [ ] Retry mechanisms
- [ ] Duplicate prevention
- [ ] AI usage tracking
- [ ] Spending limits
- [ ] Graceful degradation
- [ ] Generate one report per intended reporting period.
- [ ] Never fabricate missing activity data.
- [ ] Distinguish recorded measurements from AI interpretations.

## 26. CTF Progress Management
- [ ] Create an independent CTF preparation and progress management module.
- [ ] Allow personalized preparation roadmaps covering computer science foundations, defensive cybersecurity, networking, digital forensics, incident investigation, log analysis and competition preparation.
- [ ] Allow me to record challenges completed externally.
- [ ] Challenge name
- [ ] Platform
- [ ] Category
- [ ] Difficulty
- [ ] Completion date
- [ ] Time spent
- [ ] Assistance level
- [ ] Personal notes
- [ ] Independent completion
- [ ] Completion with hints
- [ ] Completion with external guidance
- [ ] Completed challenges
- [ ] Independent completion rate
- [ ] Preparation roadmap progress
- [ ] Category distribution
- [ ] Practice consistency
- [ ] Historical performance
- [ ] Time spent
- [ ] Upcoming competitions
- [ ] Personal milestones
- [ ] The AI mentor should evaluate my recorded performance, recommend relevant foundational revision and provide realistic feedback about my preparation.
- [ ] Avoid unsupported claims about competition readiness.
- [ ] Allow this module to function as an optional side goal or a future main goal.

## 27. Intelligent News System
- [ ] Create a personalized daily news feed.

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
- [ ] Automatically collect news using supported news APIs, RSS feeds and reliable public sources.
- [ ] Use AI to prioritize, deduplicate and summarize articles.
- [ ] Include only genuinely important developments.
- [ ] Headline
- [ ] Concise summary
- [ ] Publication date
- [ ] Relevant event date when available
- [ ] Source
- [ ] Original article link
- [ ] Importance level
- [ ] Why it matters
- [ ] Bookmark articles
- [ ] Mark articles as read
- [ ] Customize sources
- [ ] Configure interests
- [ ] Filter categories
- [ ] Ask the AI mentor about an article
- [ ] Avoid clickbait, duplicated coverage and insignificant news.
- [ ] Do not fabricate headlines, sources or links.
- [ ] Keep the daily reading session configurable between approximately 5 and 30 minutes.

## 28. Calendar and Planning
- [ ] Daily planning
- [ ] Weekly planning
- [ ] Monthly planning
- [ ] University schedules
- [ ] Work shifts
- [ ] Examination dates
- [ ] Personal appointments
- [ ] Learning deadlines
- [ ] Certification dates
- [ ] Upcoming competitions
- [ ] Revision sessions
- [ ] Goal milestones
- [ ] Support recurring events and configurable reminders.
- [ ] Allow drag-and-drop rescheduling.
- [ ] Display upcoming commitments on the dashboard.
- [ ] Design the calendar architecture to support optional future external calendar integrations.

## 29. Analytics and Historical Progress
- [ ] Create a sophisticated analytics center.
- [ ] Daily completion trends
- [ ] Weekly productivity
- [ ] Monthly performance
- [ ] Yearly activity summaries
- [ ] Study time by subject
- [ ] Quiz score history
- [ ] Knowledge mastery trends
- [ ] Knowledge retention
- [ ] Strongest subjects
- [ ] Weakest subjects
- [ ] Frequently incorrect topics
- [ ] Learning consistency
- [ ] Goal completion
- [ ] Roadmap progress
- [ ] CTF statistics
- [ ] XP progression
- [ ] AI recommendation history
- [ ] Activity heatmaps
- [ ] Line charts
- [ ] Bar charts
- [ ] Radar charts
- [ ] Circular progress indicators
- [ ] Calendar heatmaps
- [ ] Skill trees
- [ ] Knowledge maps
- [ ] Date range
- [ ] Subject
- [ ] Part
- [ ] Goal
- [ ] Difficulty
- [ ] Activity type
- [ ] Support daily, weekly, monthly, yearly and all-time views.
- [ ] Allow me to open the underlying records behind calculated statistics.

## 30. AI Architecture and Cost Management
- [ ] Create a centralized AI service layer.
- [ ] Paid operations stay disabled until the owner explicitly configures spending. A configured key alone does not enable spending or authorize disclosure.
- [ ] Do not scatter provider-specific API calls throughout the application.
- [ ] Summarization
- [ ] Quiz generation
- [ ] Question validation
- [ ] Answer evaluation
- [ ] Detailed explanations
- [ ] Conversational mentoring
- [ ] Daily analysis
- [ ] News summarization
- [ ] Educational visual generation
- [ ] Allow different models to be configured for different tasks.
- [ ] Structured response validation
- [ ] Usage tracking
- [ ] Token consumption monitoring
- [ ] Estimated cost tracking
- [ ] Daily and monthly spending limits
- [ ] Response caching
- [ ] Timeouts
- [ ] Retry handling
- [ ] Error reporting
- [ ] Rate limiting
- [ ] Configurable model preferences
- [ ] Avoid unnecessary AI requests.
- [ ] Reuse persistent summaries and previously generated explanations where appropriate.
- [ ] Generate fresh assessment content when requested.
- [ ] The application must remain usable when AI services are unavailable.
- [ ] Provide clear feedback when an AI operation cannot be completed.
- [ ] Never expose AI API keys in frontend code.

## 31. Database Design
- [ ] Design a normalized PostgreSQL database.
- [ ] User
- [ ] UserProfile
- [ ] UserPreference
- [ ] DashboardLayout
- [ ] RoutineTemplate
- [ ] DailyPlan
- [ ] Task
- [ ] TaskCompletion
- [ ] Goal
- [ ] Roadmap
- [ ] Milestone
- [ ] LearningActivity
- [ ] Subject
- [ ] SubjectPart
- [ ] LearningMaterial
- [ ] Summary
- [ ] SummaryVersion
- [ ] RevisionSession
- [ ] RevisionSchedule
- [ ] Quiz
- [ ] Question
- [ ] QuestionOption
- [ ] QuizAttempt
- [ ] SubmittedAnswer
- [ ] QuestionExplanation
- [ ] SavedQuestion
- [ ] QuestionDispute
- [ ] MasterySnapshot
- [ ] StudySession
- [ ] AIConversation
- [ ] AIMessage
- [ ] MentorMemory
- [ ] AIReport
- [ ] AIRecommendation
- [ ] AIUsage
- [ ] CTFRecord
- [ ] NewsSource
- [ ] NewsArticle
- [ ] Bookmark
- [ ] Achievement
- [ ] XPTransaction
- [ ] CalendarEvent
- [ ] Notification
- [ ] AuditLog
- [ ] ScheduledJob
- [ ] This list is a starting point.
- [ ] Refine the schema to avoid unnecessary duplication and overengineering.
- [ ] Use stable identifiers, appropriate relationships, constraints, indexes and timestamps.
- [ ] Preserve historical snapshots where future edits could otherwise change the meaning of past records.

## 32. Permanent Data Preservation Policy
- [ ] THIS IS A CRITICAL PROJECT REQUIREMENT.
- [ ] I will continuously modify this application through AI-assisted development.
- [ ] Existing personal data must survive future code changes, redesigns, deployments and feature updates.
- [ ] Never automatically reset the production database.
- [ ] Never overwrite existing personal records with demo data.
- [ ] Never use destructive migrations without explicit approval.
- [ ] Never delete production data to resolve development errors.
- [ ] Never remove existing data because a module is redesigned.
- [ ] Never treat persistent user data as disposable test data.
- [ ] Keep production data separate from application source code.
- [ ] Maintain persistent database and file storage.
- [ ] Use incremental migrations.
- [ ] Preserve historical records.
- [ ] Prefer archiving where appropriate.
- [ ] Create backups before significant schema changes.
- [ ] Support tested database restoration.
- [ ] Maintain separate development and test databases.
- [ ] Preserve uploaded documents independently of deployment.
- [ ] Support portable data exports.
- [ ] Support importing previously exported data.
- [ ] Protect backups with appropriate access controls.
- [ ] A deployment must not recreate or erase existing data.
- [ ] If a proposed change could cause data loss, explain the risk and request explicit approval before proceeding.
- [ ] Provide recovery and rollback documentation.

## 33. Authentication, Security and Privacy
- [ ] This application is intended exclusively for me.
- [ ] Secure authentication
- [ ] Disabled public registration
- [ ] Single-owner access
- [ ] Optional multi-factor authentication
- [ ] Secure session management
- [ ] HTTPS-ready deployment
- [ ] CSRF protection
- [ ] Input validation
- [ ] Secure file uploads
- [ ] API access controls
- [ ] Rate limiting
- [ ] Secure secret management
- [ ] Protected database access
- [ ] Backup protection
- [ ] Security-relevant audit logging
- [ ] Never expose private data or credentials through frontend bundles, public repositories or application logs.
- [ ] Minimize personal information sent to external AI providers.
- [ ] Allow me to configure which information the AI mentor can access.
- [ ] Do not automatically send uploaded documents to third-party services without the appropriate configured permission.

## 34. Mobile and Cross-Device Experience
- [ ] **Current scope is laptop only.** Support responsive windows, keyboard navigation, concurrent tabs and durable sessions on the local laptop. The following original goals are deferred possibilities. They introduce no current mobile, cross-device, remote access or PWA delivery requirement.
- [ ] Desktop computers
- [ ] Laptops
- [ ] Android phones
- [ ] Tablets
- [ ] Use a responsive, mobile-first approach where appropriate.
- [ ] Implement Progressive Web App functionality when practical.
- [ ] Installable application experience
- [ ] Touch-friendly interactions
- [ ] Mobile bottom navigation
- [ ] Fast progress reporting
- [ ] Responsive charts
- [ ] Cross-device synchronization
- [ ] Persistent authenticated sessions
- [ ] Lightweight mobile animations
- [ ] Use the backend database as the authoritative source of data.
- [ ] Do not rely exclusively on browser local storage.
- [ ] Handle concurrent edits and synchronization failures safely.

## 35. Settings and Customization
- [ ] Provide a comprehensive settings page.
- [ ] Personal profile
- [ ] Timezone
- [ ] Daily reset time
- [ ] Work schedule
- [ ] Learning preferences
- [ ] Daily goals
- [ ] Routine templates
- [ ] AI mentor personality
- [ ] AI models
- [ ] AI spending limits
- [ ] Report execution time
- [ ] Dashboard layout
- [ ] Themes
- [ ] Accent colors
- [ ] Animation quality
- [ ] 3D effects
- [ ] Sound effects
- [ ] Notifications
- [ ] Gamification
- [ ] Quiz preferences
- [ ] News sources
- [ ] Revision intervals
- [ ] Backup and export preferences
- [ ] Avoid requiring code changes for ordinary customization.

## 36. Reliability and Testing
- [ ] Authentication
- [ ] User access restrictions
- [ ] Task completion
- [ ] Daily progress calculations
- [ ] Roadmap progress
- [ ] Quiz generation validation
- [ ] Quiz scoring
- [ ] Bookmark persistence
- [ ] Assessment history
- [ ] Mastery calculations
- [ ] Database migrations
- [ ] Data exports
- [ ] Backup restoration
- [ ] AI service failures
- [ ] Scheduled job execution
- [ ] Duplicate background task prevention
- [ ] Timezone behavior
- [ ] Server persistence across sessions and tabs, with cross-device tests if adopted
- [ ] Include frontend component tests, backend tests and end-to-end tests for critical workflows.
- [ ] Use isolated test databases.
- [ ] Test responsive behavior at laptop window sizes. Add mobile checks only if mobile support is adopted.
- [ ] Ensure all implemented buttons, forms, navigation links, charts and interactive elements work correctly.
- [ ] Do not deliver placeholder functionality disguised as completed functionality.

## 37. Documentation for Future AI Coding Agents
- [ ] README.md
- [ ] AGENTS.md
- [ ] PROJECT_SPEC.md
- [ ] CONTRIBUTING.md
- [ ] ARCHITECTURE.md
- [ ] DATA_POLICY.md
- [ ] DATABASE.md
- [ ] API.md
- [ ] AI_INTEGRATION.md
- [ ] DEPLOYMENT.md
- [ ] CHANGELOG.md
- [ ] ROADMAP.md
- [ ] .env.example
- [ ] Project structure
- [ ] Architecture
- [ ] Database relationships
- [ ] Development conventions
- [ ] Setup instructions
- [ ] Testing instructions
- [ ] Deployment procedures
- [ ] Persistent storage
- [ ] Backup and recovery procedures
- [ ] AI configuration
- [ ] Known limitations
- [ ] Future development plans
- [ ] Keep documentation updated when significant changes are made.
- [ ] Future AI coding agents must read the relevant project documentation before changing existing functionality.

## 38. GitHub Development Rules
- [ ] Never commit or push directly to main, master, production or any protected branch.
- [ ] Create a dedicated branch for each task or related set of changes.
- [ ] Keep changes focused on the requested task.
- [ ] You may create, modify, refactor, test and commit code within task-specific branches.
- [ ] Submit proposed changes through pull requests.
- [ ] Provide clear pull request titles and descriptions.
- [ ] Include testing results, risks, migration requirements and significant architectural changes.
- [ ] Never approve or merge pull requests.
- [ ] Never enable automatic merging.
- [ ] Never force-push or rewrite shared branch history.
- [ ] Never delete repositories, existing branches, tags or releases without explicit authorization.
- [ ] Never modify repository permissions, credentials, secrets or security settings without explicit approval.
- [ ] Follow the principle of least privilege.
- [ ] I retain final authority over merging and sensitive repository operations.

## 39. Recommended Development Phases
- [ ] Implement the project incrementally. Phase 0 establishes governance, documentation, repository boundaries and integrity checks. Use the [roadmap](ROADMAP.md) for release gates. The original Phase 9 checklist is a final review of safeguards introduced from the first relevant phase.

### Phase 1 — Foundation
- [ ] Project architecture
- [ ] Repository structure
- [ ] Database configuration
- [ ] Authentication
- [ ] Persistent storage
- [ ] Docker configuration
- [ ] Design system
- [ ] Responsive laptop navigation
- [ ] Core documentation
- [ ] Automated backups and verified isolated restoration
- [ ] Migration safety, export/import baseline and environment isolation
- [ ] Security, accessibility and end-to-end tests for delivered workflows

### Phase 2 — Daily Management
- [ ] Interactive dashboard
- [ ] Daily planner
- [ ] Routine templates
- [ ] Daily progress indicators
- [ ] Main goal roadmap
- [ ] Side goals
- [ ] Quick external activity reporting

### Phase 3 — Knowledge Management
- [ ] Subjects
- [ ] Parts
- [ ] Learning materials
- [ ] File uploads
- [ ] AI integration
- [ ] Comprehensive summaries
- [ ] Summary versioning

### Phase 4 — Intelligent Learning
- [ ] Revision workflow
- [ ] Dynamic quizzes
- [ ] Immediate answer feedback
- [ ] More Explanation functionality
- [ ] Saved questions
- [ ] Quiz scoring
- [ ] Knowledge mastery
- [ ] Revision scheduling

### Phase 5 — AI Mentor
- [ ] Conversational AI mentor
- [ ] Contextual assistance
- [ ] Persistent mentor memory
- [ ] Automated daily analysis
- [ ] Weekly and monthly reports
- [ ] Personalized recommendations
- [ ] AI cost monitoring

### Phase 6 — Analytics and Gamification
- [ ] Advanced analytics
- [ ] Interactive charts
- [ ] Learning heatmaps
- [ ] XP and levels
- [ ] Achievements
- [ ] Skill trees
- [ ] Progress celebrations

### Phase 7 — Additional Modules
- [ ] News aggregation
- [ ] Calendar
- [ ] CTF progress management
- [ ] Notifications
- [ ] Additional integrations

### Phase 8 — Advanced Visual Experience
- [ ] Three-dimensional progress indicators
- [ ] Animated AI mentor orb
- [ ] Interactive 3D roadmap
- [ ] Advanced visual effects
- [ ] Mobile performance optimization only if mobile support is adopted

### Phase 9 — Production Readiness
- [ ] Automated backups
- [ ] Restoration testing
- [ ] Security review
- [ ] Performance optimization
- [ ] Accessibility review
- [ ] End-to-end testing
- [ ] Production deployment documentation

## 40. Instructions for the AI Coding Agent
- [ ] Analyze the complete project requirements.
- [ ] Inspect the existing repository if one exists.
- [ ] Identify important ambiguities and technical dependencies.
- [ ] Propose the system architecture.
- [ ] Design the initial database schema.
- [ ] Define the frontend page structure.
- [ ] Define the API architecture.
- [ ] Explain how persistent data will be protected.
- [ ] Establish the visual design system.
- [ ] Create a clear implementation roadmap.
- [ ] Ask questions only when a decision materially affects the project or requires my authorization.
- [ ] Make reasonable engineering decisions independently for ordinary implementation details.
- [ ] Do not attempt to build every feature in one uncontrolled implementation.
- [ ] Implement complete, functional vertical sections incrementally.
- [ ] Each phase must produce working, tested functionality before being considered complete.
- [ ] Understand existing functionality.
- [ ] Preserve existing data.
- [ ] Reuse existing components where appropriate.
- [ ] Maintain architectural consistency.
- [ ] Implement the complete user workflow.
- [ ] Test the implementation.
- [ ] Update relevant documentation.
- [ ] Report limitations honestly.
- [ ] Use realistic demonstration data only in isolated development environments.
- [ ] Never populate production analytics with fabricated statistics.
- [ ] Never claim a feature is complete when it is only a visual mockup or when essential integrations are missing.
- [ ] If external credentials are required, provide clear setup instructions and a working fallback where possible.
- [ ] Avoid unnecessary complexity.
- [ ] Prioritize a polished, functional, reliable application over a large collection of unfinished features.

## 41. Definition of Success
- [ ] Open my personal dashboard every day.
- [ ] Immediately understand my priorities.
- [ ] Manage my daily routine.
- [ ] Review previously learned subjects.
- [ ] Generate educational summaries from my materials.
- [ ] Complete fresh AI-generated quizzes.
- [ ] Receive immediate feedback and explanations.
- [ ] Save valuable questions.
- [ ] Track knowledge mastery and retention.
- [ ] Record external learning progress effortlessly.
- [ ] Follow my long-term learning roadmap.
- [ ] Receive realistic guidance from an AI mentor.
- [ ] Receive automated daily performance reports.
- [ ] Read important cybersecurity and technology news.
- [ ] Manage additional personal objectives.
- [ ] Visualize my development over months and years.
- [ ] Access everything locally from my laptop. Phone access is deferred.
- [ ] Continuously redesign and extend the application without losing my accumulated personal data.
- [ ] Build this application as a long-term personal management and learning platform that can evolve alongside my life, education, professional development and future ambitions.
