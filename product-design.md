# Art, Understood.
## UI/UX Design Specification v1.1 — Web First

**Document Version:** 1.1  
**Product:** Art, Understood.  
**Design Direction:** Web First, Responsive Design  
**Status:** MVP Design Specification

---

## 1. Product Overview

### 1.1 Product Vision

Art, Understood. is an art appreciation learning platform that helps ordinary people learn how to observe, understand, and appreciate famous artworks.

Rather than simply presenting art history facts, the product teaches users how to look at an artwork and discover the meaning behind it.

**Core promise:** A little art, a deeper perspective.

### 1.2 Target Users

- People interested in art but without formal art education.
- Beginners who find famous paintings difficult to understand.
- People who want to learn art appreciation through short, interactive lessons.
- Curious learners who enjoy discovering artists, paintings, and art history.

### 1.3 Product Principles

1. **Easy to understand:** Use accessible language instead of academic explanations.
2. **Visual first:** Let users experience the artwork before reading explanations.
3. **Interactive learning:** Encourage users to observe and think, not just read.
4. **Short lessons:** Aim for 3–5 minutes per artwork.
5. **Reliable content:** Distinguish historical facts from interpretations.

---

## 2. Platform Strategy

### 2.1 First-Stage Platform

The first release will be a responsive web application.

| Platform | First-stage support |
|---|---|
| Desktop Web | Primary experience |
| Tablet Web | Responsive support |
| Mobile Web | Responsive support |
| iOS App | Future phase |
| Android App | Future phase |

### 2.2 Design Strategy

The design should prioritize desktop browsing while remaining comfortable on smaller screens.

The application should not be designed as a mobile app stretched across a desktop screen. Desktop layouts should make good use of available space, especially when displaying large artworks and learning content.

At the same time, the design should avoid interactions that only work with a mouse. All major interactions should also support touch and keyboard input.

### 2.3 Responsive Breakpoints

| Screen type | Width | Layout |
|---|---:|---|
| Desktop | 1200px and above | Full desktop navigation |
| Tablet | 768–1199px | Compact navigation |
| Mobile | Below 768px | Mobile navigation |

These are initial design breakpoints and can be adjusted during implementation.

### 2.4 Layout Guidelines

- Maximum main content width: approximately 1440px.
- Long-form reading width: approximately 650–800px.
- Desktop lesson pages may use two-column layouts.
- Artwork images should preserve their original aspect ratio.
- Avoid unnecessary horizontal scrolling.
- Keep important actions visible and easy to reach.
- Use consistent spacing and alignment across pages.

---

## 3. Information Architecture

### 3.1 Main Navigation

The application contains four primary sections:

| Section | Purpose |
|---|---|
| Home | Discover featured artworks and continue learning |
| Explore | Browse artworks, artists, and art movements |
| My Collection | View saved artworks |
| My Learning | Track learning progress and completed lessons |

### 3.2 Navigation by Screen Size

**Desktop**

Use a persistent left sidebar or a clear top navigation bar.

Recommended desktop structure:

- Logo and product name
- Home
- Explore
- My Collection
- My Learning
- User profile / settings

**Tablet**

Use a compact sidebar or top navigation. Navigation labels may collapse into icons when necessary.

**Mobile**

Use a compact menu or bottom navigation with the four main sections.

The navigation should remain consistent across all screen sizes.

---

## 4. Core User Journey

The main learning experience follows this sequence:

1. Discover an artwork.
2. Read a short introduction.
3. Observe the artwork.
4. Understand its story and meaning.
5. Complete a short quiz.
6. Review the lesson and save the artwork.

**Primary flow:**

Home → Artwork Introduction → Observe → Understand → Quiz → Completion

Each lesson should take approximately 3–5 minutes.

---

## 5. Screen Specifications

The MVP contains ten main screens.

### S01. Welcome / Onboarding

**Purpose:** Introduce the product and explain its value.

**Main elements:**
- Product logo and name.
- Short product introduction.
- Featured artwork image.
- Primary CTA: Start Exploring.
- Optional sign-in / sign-up entry.

**Desktop layout:**
- Two-column editorial layout.
- Product introduction on one side.
- Large artwork image on the other.

**Mobile layout:**
- Single-column layout.
- Artwork and introduction stacked vertically.

**Interaction:**
- Start Exploring navigates to Home.
- Sign-in opens the authentication flow.

### S02. Home

**Purpose:** Help users discover an artwork and continue learning.

**Main elements:**
- Navigation.
- Welcome message.
- Featured Artwork section.
- Daily artwork card.
- Short artwork introduction.
- Continue Learning section.
- Recommended artworks.

**Desktop layout:**
- Large featured artwork section.
- Artwork image and introduction displayed side by side.
- Recommended artworks displayed in a multi-column grid.

**Mobile layout:**
- Featured artwork displayed vertically.
- Recommendation cards displayed in a single column or horizontal list.

**Interaction:**
- Click featured artwork to open its lesson.
- Click recommendation cards to explore other artworks.
- Continue Learning resumes an unfinished lesson.

### S03. Artwork Introduction

**Purpose:** Introduce the artwork before the learning experience begins.

**Main elements:**
- Large artwork image.
- Artwork title.
- Artist name.
- Creation year.
- Medium and dimensions, when available.
- Short introduction.
- Save / favorite button.
- Start Learning button.

**Desktop layout:**
- Artwork image on the left.
- Artwork information on the right.
- Comfortable spacing and readable text width.

**Mobile layout:**
- Artwork image displayed first.
- Metadata and introduction below.

**Interaction:**
- Save / unsave artwork.
- Start Learning navigates to Observe.

### S04. Observe the Artwork

**Purpose:** Teach users how to look at an artwork before explaining its meaning.

**Main elements:**
- Artwork image.
- Observation instructions.
- Three observation topics:
  - Color and contrast.
  - Composition and visual balance.
  - Movement, brushwork, and details.
- Observation explanations.
- Continue button.

**Desktop layout:**
- Artwork displayed in a large left column.
- Observation topics and explanations displayed in a right column.
- Both columns should remain visually balanced.

**Mobile layout:**
- Artwork displayed at the top.
- Observation topics displayed below as expandable cards.

**Interaction:**
- Users can expand and collapse observation cards.
- Each card reveals a short explanation.
- Users can revisit observations before continuing.

**Future enhancement:** Add clickable hotspots on artwork images to highlight important visual details.

### S05. Understand the Artwork

**Purpose:** Explain the artwork's background, meaning, and significance.

**Main elements:**
- Artwork image or detail image.
- Artwork story.
- Historical context.
- Artist background.
- Artistic techniques.
- Why the artwork matters.
- Continue to Quiz button.

**Content structure:**

1. The Story — What is happening in the artwork?
2. The Context — What was happening when it was created?
3. The Technique — How did the artist create it?
4. Why It Matters — Why is this artwork important?

**Desktop layout:**
- Editorial reading layout.
- Artwork image and explanatory content may appear side by side.
- Long-form text should have a limited reading width.

**Mobile layout:**
- Single-column reading experience.
- Images and content stacked vertically.

**Interaction:**
- Expand optional explanations.
- Display definitions for unfamiliar art terms.
- Continue to Quiz.

### S06. Interactive Quiz

**Purpose:** Reinforce what users have learned.

**Main elements:**
- Quiz progress.
- One question at a time.
- Multiple-choice answers.
- Submit / Next button.
- Answer feedback and explanation.

**Recommended MVP scope:**
- 1–3 questions per artwork.
- Multiple-choice questions.
- Immediate feedback after answering.

**Desktop layout:**
- Centered quiz panel.
- Comfortable reading width.
- Artwork thumbnail may appear alongside the question.

**Mobile layout:**
- Single-column quiz panel.
- Large, touch-friendly answer options.

**Interaction states:**
- Unanswered.
- Selected.
- Correct.
- Incorrect.
- Explanation displayed.

Users should be able to understand why an answer is correct, rather than only seeing a score.

### S07. Lesson Completion

**Purpose:** Give users a sense of achievement and encourage further learning.

**Main elements:**
- Completion message.
- Artwork thumbnail.
- Quiz result.
- Key learning points.
- Save artwork action.
- Explore Next Artwork button.
- Back to Home button.

**Desktop layout:**
- Centered completion panel.
- Artwork and learning summary displayed together.

**Mobile layout:**
- Single-column completion panel.

**Interaction:**
- Mark lesson as completed.
- Save or unsave artwork.
- Continue exploring.
- Return to Home.

### S08. Explore

**Purpose:** Help users discover more artworks.

**Main elements:**
- Search bar.
- Artwork grid.
- Artist browsing.
- Art movement browsing.
- Curated collections.
- Category filters.

**Initial content categories:**
- Famous Paintings.
- Impressionism.
- Renaissance.
- Modern Art.
- Portraits.
- Landscapes.

**Desktop layout:**
- Search and filter area at the top.
- Artwork grid with multiple columns.
- Optional category navigation on the side.

**Mobile layout:**
- Search and filters at the top.
- One- or two-column artwork grid.

**Interaction:**
- Search artworks by title or artist.
- Filter by category or movement.
- Open an artwork lesson.

### S09. My Collection

**Purpose:** Let users revisit saved artworks.

**Main elements:**
- Saved artwork grid.
- Artwork title.
- Artist name.
- Save status.
- Empty state for new users.

**Desktop layout:**
- Multi-column artwork grid.

**Mobile layout:**
- One- or two-column grid.

**Interaction:**
- Open saved artwork.
- Remove artwork from collection.

### S10. My Learning

**Purpose:** Help users track learning progress.

**Main elements:**
- Completed lessons.
- Lessons in progress.
- Total artworks explored.
- Learning history.
- Basic progress summary.

**Desktop layout:**
- Summary area at the top.
- Learning history displayed below.

**Mobile layout:**
- Stacked summary cards.
- Learning history displayed vertically.

**Interaction:**
- Resume an unfinished lesson.
- Revisit a completed lesson.

---

## 6. Visual Design System

### 6.1 Design Direction

The visual style should feel like a modern digital art gallery.

Key characteristics:

- Elegant.
- Calm.
- Minimal.
- Editorial.
- Art-focused.
- Educational without feeling academic.

The interface should give artwork images the most visual attention.

### 6.2 Color Palette

| Role | Color | Hex |
|---|---|---|
| Primary background | Warm Ivory | #F7F4ED |
| Primary text | Charcoal | #25251F |
| Accent | Muted Gold | #A67C52 |
| Secondary background | Sand | #E8E2D6 |
| Secondary accent | Sage | #637568 |
| Highlight | Terracotta | #B66B56 |
| White surface | White | #FFFFFF |

Use accent colors sparingly. Avoid excessive decoration that competes with the artwork.

### 6.3 Typography

**Headings:**
- Cormorant Garamond or a similar elegant serif font.

**Body text:**
- Inter or a similar sans-serif font.

**Guidelines:**
- Clear visual hierarchy.
- Comfortable line height.
- Readable body text.
- Consistent heading sizes.
- Avoid overly small text.

### 6.4 Artwork Presentation

Artwork images are the central visual element.

Guidelines:
- Preserve the original image aspect ratio.
- Avoid cropping important visual details.
- Use high-quality images where licensing permits.
- Provide image descriptions for accessibility.
- Display artwork title, artist, and creation year consistently.
- Use a neutral background around artwork images.

---

## 7. Reusable UI Components

The following components should be designed and implemented for reuse.

| Component | Purpose |
|---|---|
| AppNavigation | Main application navigation |
| ArtworkCard | Artwork preview card |
| FeaturedArtwork | Featured artwork section |
| ArtworkMetadata | Artist, year, medium, dimensions |
| ObservationCard | Expandable observation topic |
| QuizOption | Selectable quiz answer |
| QuizFeedback | Correct / incorrect feedback |
| ProgressIndicator | Lesson progress |
| FavoriteButton | Save / unsave artwork |
| PrimaryButton | Main action button |
| SecondaryButton | Secondary action button |
| SectionHeader | Section title and description |
| EmptyState | Empty collection or learning state |
| LoadingState | Loading feedback |
| ErrorState | Error feedback |

Components should support responsive layouts and consistent interaction states.

---

## 8. Interaction and Behavior Guidelines

### 8.1 General Interaction

- Buttons should provide clear hover, focus, pressed, and disabled states.
- Links should be visually distinguishable.
- Interactive cards should have clear click targets.
- Loading states should appear during asynchronous actions.
- Success and error feedback should be understandable.

### 8.2 Keyboard Support

The web application must support keyboard navigation.

At minimum:
- Tab and Shift+Tab for navigation.
- Enter or Space to activate controls.
- Visible focus indicators.
- Logical focus order.
- Escape to close dialogs or menus when applicable.

### 8.3 Browser Behavior

- Support browser back and forward navigation.
- Use meaningful page URLs.
- Preserve lesson progress when users navigate away, where appropriate.
- Avoid losing quiz answers unexpectedly.
- Provide loading and error states for network requests.

### 8.4 Responsive Interaction

- Support mouse, keyboard, and touch.
- Do not rely only on hover interactions.
- Make mobile touch targets sufficiently large.
- Avoid desktop-only menus or controls.

---

## 9. Accessibility Requirements

The MVP should follow basic WCAG accessibility principles.

Requirements:
- Sufficient text and interface contrast.
- Semantic HTML structure.
- Alternative text for artwork images.
- Keyboard-accessible controls.
- Visible focus states.
- Clear form labels.
- Do not use color alone to communicate quiz results.
- Support browser text scaling.
- Respect reduced-motion preferences.

Artwork descriptions should provide useful visual information rather than simply repeating the artwork title.

---

## 10. Content and Artwork Guidelines

Content quality is central to the product.

### 10.1 Lesson Structure

Every artwork lesson should include:

1. Artwork metadata.
2. Short introduction.
3. Three observation points.
4. Historical and artistic context.
5. Explanation of significance.
6. One to three quiz questions.

### 10.2 Writing Style

- Use simple, natural language.
- Explain unfamiliar art terms.
- Keep paragraphs short.
- Avoid excessive academic terminology.
- Encourage users to form their own interpretations.

### 10.3 Content Accuracy

- Separate verifiable historical facts from interpretations.
- Use reliable sources such as museums and established art institutions.
- Record source references for lesson content.
- Review content before publication.

### 10.4 Image Rights

For every artwork image, record:
- Image source.
- Copyright or license information.
- Attribution requirements.
- Permission or public-domain status.
- Image resolution and format.

Do not assume that an image is free to use simply because it is available online.

---

## 11. MVP Scope

### 11.1 Must Have

- Responsive web application.
- Home page.
- Artwork introduction.
- Observe the artwork.
- Understand the artwork.
- Interactive quiz.
- Lesson completion.
- Explore artworks.
- Save / unsave artworks.
- My Collection.
- Basic learning progress.
- Initial library of approximately 10 artworks for validation.

### 11.2 Should Have

- User registration and login.
- Search by artwork title and artist.
- Category filtering.
- Resume unfinished lessons.
- Basic learning history.

### 11.3 Not Included in Initial MVP

- Native iOS and Android applications.
- AI art tutor.
- Social networking.
- User-generated content.
- Audio courses.
- Advanced recommendation algorithms.
- Complex gamification.
- Subscription and payment systems.

These features should be considered after validating the core learning experience.

---

## 12. Design and Technical Handoff

### 12.1 Page and Component Structure

Recommended page structure:

- `/` — Home
- `/explore` — Explore
- `/artworks/:id` — Artwork Introduction
- `/artworks/:id/observe` — Observe
- `/artworks/:id/understand` — Understand
- `/artworks/:id/quiz` — Quiz
- `/artworks/:id/complete` — Completion
- `/collection` — My Collection
- `/learning` — My Learning

Authentication pages may be added as needed.

### 12.2 Future Mobile Compatibility

Although the first release is web-only, the product should be structured to support future mobile applications.

Guidelines:
- Keep business logic separate from presentation components.
- Use reusable UI patterns.
- Keep content and artwork data independent of page layout.
- Use consistent API contracts.
- Avoid relying on browser-specific behavior in core business logic.
- Design navigation and interactions that can be adapted to touch screens.

The web implementation does not need to share every UI component with future native apps. The goal is to reuse product logic, data structures, and service interfaces where practical.

### 12.3 Development Deliverables

Before implementation, prepare:
- Page wireframes for all ten screens.
- Desktop, tablet, and mobile layout references.
- Component specifications.
- Interaction state definitions.
- Artwork image and content requirements.
- Responsive behavior specifications.

---

## 13. Success Metrics

The following are initial hypotheses to validate during MVP testing, not guaranteed targets.

| Metric | Initial target |
|---|---:|
| Lesson completion rate | 60% or higher |
| Day 7 retention | 25% or higher |
| Test users saving at least 3 artworks | 30% |
| Test users interested in future paid features | 10% |

Additional qualitative feedback should measure whether users feel more confident observing and understanding artworks after completing lessons.

---

## 14. Recommended Implementation Priority

### Phase 1 — Core Learning Experience
- Home.
- Artwork Introduction.
- Observe.
- Understand.
- Quiz.
- Completion.

### Phase 2 — Discovery and Personalization
- Explore.
- Search and filters.
- My Collection.
- Favorite functionality.

### Phase 3 — User Progress
- Authentication.
- My Learning.
- Lesson history.
- Resume learning.

### Phase 4 — Validation and Refinement
- Usability testing.
- Responsive layout refinement.
- Content quality review.
- Performance and accessibility improvements.

---

## 15. Final Design Decisions

The following decisions define the first-stage product design:

1. **Platform:** Responsive Web Application.
2. **Primary experience:** Desktop-first, responsive across tablet and mobile.
3. **Future platforms:** iOS and Android.
4. **Product positioning:** Learn art appreciation.
5. **Learning style:** Educational and interactive.
6. **Initial content:** Famous paintings.
7. **Lesson duration:** Approximately 3–5 minutes.
8. **Core experience:** Discover → Observe → Understand → Quiz → Complete.
9. **Visual direction:** Elegant, minimal digital art gallery.
10. **MVP priority:** Validate the core art appreciation learning experience before adding advanced features.

**End of Document — v1.1**