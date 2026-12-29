# Art, Understood. — Development Task List

**Based on:** Technical Design Document v1.2  
**Development Strategy:** Web First, Mobile Later  
**Target:** Build and launch the first usable Web MVP

---

## 0. Task Status Management

Use the following status labels to track each task:

- `[ ] Not Started`
- `[In Progress]`
- `[Completed]`
- `[Blocked]`

Update the status by replacing the label in front of each task.

Examples:

- `[ ] T00.01 — Check Node.js Environment`
- `[In Progress] T00.02 — Inspect Next.js Project`
- `[Completed] T00.03 — Verify TypeScript Configuration`
- `[Blocked] T00.04 — Configure Supabase Environment Variables`

### Definition of Done

A task can be marked as Completed when:

1. All required implementation or configuration work is finished.
2. Its acceptance criteria are satisfied.
3. Relevant tests have passed, where applicable.
4. Necessary code changes have been committed to Git.

---

# Phase 0 — Existing Project Assessment

**Goal:** Inspect the existing project and avoid repeating work that has already been completed.

## 0.1 Development Environment Assessment

- [Completed] **T00.01 — Check Node.js Environment**
  - Confirm that Node.js LTS is installed.
  - Run `node -v`.
  - Acceptance Criteria:
    - Node.js version is displayed successfully.

- [Completed] **T00.02 — Check pnpm Environment**
  - Run `pnpm -v`.
  - Verify that pnpm can install project dependencies.
  - Acceptance Criteria:
    - pnpm is installed and working correctly.

- [Completed] **T00.03 — Check Git Environment**
  - Confirm that Git is installed.
  - Check whether the project has already been initialized as a Git repository.
  - Acceptance Criteria:
    - Git commands can be executed successfully.

## 0.2 Next.js Project Assessment

- [Completed] **T00.04 — Inspect Next.js Project Structure**
  - Confirm that the project uses the `src` directory.
  - Check whether `src/app` exists.
  - Inspect `package.json`.
  - Acceptance Criteria:
    - The existing Next.js project structure is understood and documented.

- [Completed] **T00.05 — Verify TypeScript Configuration**
  - Inspect `tsconfig.json`.
  - Verify that TypeScript compilation works.
  - Acceptance Criteria:
    - No TypeScript configuration errors exist.

- [Completed] **T00.06 — Verify Tailwind CSS Configuration**
  - Confirm that Tailwind CSS is correctly configured.
  - Acceptance Criteria:
    - Tailwind CSS styles are applied correctly.

- [Completed] **T00.07 — Review Existing Pages**
  - Inspect the Home page.
  - Inspect the Artwork Introduction page.
  - Record existing pages and reusable components.
  - Acceptance Criteria:
    - An inventory of existing implementation work is available.

## 0.3 Supabase Assessment

- [Completed] **T00.08 — Check Supabase Project**
  - Confirm that a Supabase project has been created.
  - Verify access to the Supabase Dashboard.
  - Acceptance Criteria:
    - The Supabase project is accessible.

- [Completed] **T00.09 — Check Supabase Client**
  - Inspect `src/lib/supabase/client.ts`.
  - Verify the client initialization approach.
  - Acceptance Criteria:
    - Next.js can initialize the Supabase Client successfully.

- [Completed] **T00.10 — Review Existing Database Migrations**
  - Inspect `supabase/migrations/`.
  - Review existing SQL migration files.
  - Check which tables have already been created in Supabase.
  - Acceptance Criteria:
    - An inventory of the current database schema is available.

- [Completed] **T00.11 — Document Current Project Status**
  - Mark completed tasks as `[Completed]`.
  - Keep unfinished tasks as `[ ] Not Started`.
  - Acceptance Criteria:
    - The task list accurately reflects the current development status.

---

# Phase 1 — Development Environment & Project Foundation

**Goal:** Establish a stable and maintainable Next.js development environment.

## 1.1 Project Configuration

- [Completed] **T01.01 — Review Project Dependencies**
  - Inspect `package.json`.
  - Remove dependencies that are confirmed to be unnecessary.
  - Verify Next.js, React, TypeScript, and Tailwind CSS versions.
  - Acceptance Criteria:
    - Dependencies install successfully.
    - The application starts without errors.

- [Completed] **T01.02 — Configure Development Scripts**
  - Configure the `dev` script.
  - Configure the `build` script.
  - Configure the `start` script.
  - Configure the `lint` script using the appropriate tooling for the current Next.js version.
  - Acceptance Criteria:
    - All configured scripts execute successfully.

- [Completed] **T01.03 — Configure Code Formatting**
  - Establish consistent indentation and coding conventions.
  - Configure the required formatting tools.
  - Acceptance Criteria:
    - The project follows consistent code formatting rules.

- [Completed] **T01.04 — Verify Next.js App Router**
  - Confirm that the project uses App Router.
  - Verify the root layout at `src/app/layout.tsx`.
  - Acceptance Criteria:
    - The application starts and renders correctly.

## 1.2 GitHub Repository

- [Completed] **T01.05 — Create GitHub Repository**
  - Create a remote GitHub repository.
  - Configure the local Git remote.
  - Acceptance Criteria:
    - The local project can be pushed to GitHub.

- [Completed] **T01.06 — Configure `.gitignore`**
  - Exclude `node_modules`.
  - Exclude `.next`.
  - Exclude `.env.local`.
  - Exclude other local build artifacts and sensitive files.
  - Acceptance Criteria:
    - Sensitive environment variables are not committed to Git.

- [Completed] **T01.07 — Create Project README**
  - Introduce the project.
  - Document the technology stack.
  - Document dependency installation.
  - Document local development instructions.
  - Acceptance Criteria:
    - A new development environment can run the project by following the README.

## 1.3 Environment Variables

- [Completed] **T01.08 — Configure Local Environment Variables**
  - Create `.env.local`.
  - Configure the Supabase Project URL.
  - Configure the Supabase Publishable/Anon Key, depending on the key type used by the project.
  - Acceptance Criteria:
    - The application can read the required public environment variables.

- [Completed] **T01.09 — Create Environment Variable Example File**
  - Create `.env.example`.
  - Include variable names without real credentials.
  - Acceptance Criteria:
    - Other development environments can be configured using the example file.

---

# Phase 2 — Supabase Integration

**Goal:** Establish a reliable integration between Next.js and Supabase.

## 2.1 Supabase Client

- [Completed] **T02.01 — Implement Browser Supabase Client**
  - Organize `src/lib/supabase/client.ts`.
  - Initialize the client using public environment variables.
  - Acceptance Criteria:
    - Browser-side code can access Supabase successfully.

- [Completed] **T02.02 — Implement Server Supabase Client**
  - Create a server-side client based on the Next.js Server Components and Server Actions requirements.
  - Handle user sessions and cookies correctly.
  - Acceptance Criteria:
    - Server-side code can access Supabase securely when required.

- [Completed] **T02.03 — Standardize Supabase Initialization**
  - Centralize Supabase client initialization.
  - Avoid duplicating client initialization across pages.
  - Acceptance Criteria:
    - Pages and service modules use consistent Supabase client entry points.

## 2.2 Supabase Connection

- [Completed] **T02.04 — Verify Database Connection**
  - Implement a simple database query test.
  - Retrieve a record from Supabase.
  - Acceptance Criteria:
    - Next.js can successfully retrieve data from the database.

- [Completed] **T02.05 — Verify Error Handling**
  - Test database connection failures.
  - Test query failures.
  - Acceptance Criteria:
    - Errors are handled properly.
    - Database failures do not cause unexpected application crashes.

---

# Phase 3 — Database Implementation

**Goal:** Implement the database schema and access permissions defined in the Technical Design Document.

## 3.1 Database Schema Design

- [Completed] **T03.01 — Finalize Database Field Definitions**
  - Define all fields for the 10 database tables.
  - Confirm field types, nullability, and default values.
  - Define primary keys, foreign keys, and unique constraints.
  - Clarify fields that are not fully specified in the technical document.
  - Acceptance Criteria:
    - A complete and executable database schema is documented.

- [Completed] **T03.02 — Define Database Relationships**
  - Artist → Artworks: One-to-Many.
  - Artwork → Lesson: One-to-One, or another relationship consistent with the confirmed data model.
  - Lesson → Observations: One-to-Many.
  - Lesson → Quiz Questions: One-to-Many.
  - Quiz Question → Quiz Options: One-to-Many.
  - User → Favorites / Progress / Quiz Attempts: One-to-Many.
  - Acceptance Criteria:
    - All relationships and foreign keys are clearly defined.

## 3.2 Create Database Tables

- [Completed] **T03.03 — Create `artists` Table**
  - Store artist information.
  - Define the primary key and required constraints.
  - Acceptance Criteria:
    - Artist records can be created and queried successfully.

- [Completed] **T03.04 — Create `artworks` Table**
  - Create fields for artwork information.
  - Include `id`, `title`, `artist_id`, `year`, `medium`, `dimensions`, and `description`.
  - Include `image_url`, `image_source`, `image_license`, `image_attribution`, and `created_at`.
  - Establish the relationship with `artists`.
  - Acceptance Criteria:
    - Artwork records can be associated with artists.
    - Image source and copyright information can be stored.

- [Completed] **T03.05 — Create `lessons` Table**
  - Store learning content associated with each artwork.
  - Establish the relationship with `artworks`.
  - Acceptance Criteria:
    - An artwork can be associated with its lesson.

- [Completed] **T03.06 — Create `observations` Table**
  - Store visual observation content for lessons.
  - Establish the relationship with `lessons`.
  - Acceptance Criteria:
    - A lesson can contain multiple observations.

- [Completed] **T03.07 — Create `quiz_questions` Table**
  - Store quiz questions.
  - Establish the relationship with `lessons`.
  - Acceptance Criteria:
    - A lesson can contain multiple quiz questions.

- [Completed] **T03.08 — Create `quiz_options` Table**
  - Store answer options for each quiz question.
  - Establish the relationship with `quiz_questions`.
  - Acceptance Criteria:
    - Each quiz question can contain multiple answer options.

- [Completed] **T03.09 — Create `user_profiles` Table**
  - Store additional user information.
  - Establish the relationship with Supabase Auth users.
  - Acceptance Criteria:
    - Each user can be associated with their own profile.

- [Completed] **T03.10 — Create `favorites` Table**
  - Store users' favorite artworks.
  - Establish the relationship between users and artworks.
  - Prevent the same user from saving the same artwork multiple times.
  - Acceptance Criteria:
    - User favorites can be saved and retrieved successfully.

- [Completed] **T03.11 — Create `user_progress` Table**
  - Store users' lesson progress.
  - Establish the relationship between users and lessons.
  - Acceptance Criteria:
    - User learning progress can be saved and retrieved.

- [Completed] **T03.12 — Create `quiz_attempts` Table**
  - Store users' quiz attempts and results.
  - Establish the required relationships with users and quiz-related data.
  - Acceptance Criteria:
    - Quiz results can be saved successfully.

## 3.3 Migration Management

- [Completed] **T03.13 — Create Database Migrations**
  - Place database creation SQL files in `supabase/migrations/`.
  - Organize migrations according to table dependencies.
  - Acceptance Criteria:
    - The database schema can be recreated using migration files.

- [Completed] **T03.14 — Create Seed SQL**
  - Create `supabase/seed.sql`.
  - Prepare initial test data.
  - Acceptance Criteria:
    - Test data can be imported into the development database.

- [Completed] **T03.15 — Verify Database Schema**
  - Check all 10 tables.
  - Verify foreign key relationships.
  - Verify unique constraints and required indexes.
  - Acceptance Criteria:
    - The database schema matches the finalized design.

## 3.4 Database Security

- [Completed] **T03.16 — Enable RLS on User Data Tables**
  - Enable Row Level Security on `user_profiles`, `favorites`, `user_progress`, and `quiz_attempts`.
  - Acceptance Criteria:
    - RLS is enabled on all user-related tables.

- [Completed] **T03.17 — Configure User Data Read Policies**
  - Allow users to read only their own profiles and learning records.
  - Acceptance Criteria:
    - Users cannot read another user's private data.

- [Completed] **T03.18 — Configure User Data Write Policies**
  - Allow users to create, update, and delete only their own favorites, progress, and quiz records.
  - Acceptance Criteria:
    - Cross-user write operations are rejected.

- [Completed] **T03.19 — Configure Public Content Access Policies**
  - Define which artists, artworks, and lessons can be accessed by unauthenticated users.
  - Acceptance Criteria:
    - Guests can access public learning content.

- [Completed] **T03.20 — Verify Sensitive Key Security**
  - Review frontend code and environment variables.
  - Ensure that the Supabase Service Role Key is never exposed in browser-side code.
  - Acceptance Criteria:
    - Only appropriate public keys are used in frontend code.

---

# Phase 4 — Artwork and Lesson Content Preparation

**Goal:** Prepare the initial collection of 30–50 famous paintings and their corresponding learning content.

## 4.1 Artwork Data

- [Completed] **T04.01 — Define Artwork Data Format**
  - Define the artwork data format based on the `artworks` table.
  - Standardize title, artist, year, medium, dimensions, and description fields.
  - Acceptance Criteria:
    - All artwork records follow a consistent format.

- [Completed] **T04.02 — Collect Initial Artwork List**
  - Prepare 10 famous paintings.
  - Collect artwork titles, artist names, creation years, and other relevant information.
  - Acceptance Criteria:
    - An initial artwork collection list is available.

- [Completed] **T04.03 — Prepare Artist Data**
  - Collect artist information for the selected artworks.
  - Avoid creating duplicate artist records.
  - Acceptance Criteria:
    - Each artwork is associated with the correct artist.

- [Completed] **T04.04 — Collect Artwork Images**
  - Find an image URL for each artwork.
  - Record the image source.
  - Acceptance Criteria:
    - Artwork images are accessible.

- [Completed] **T04.05 — Record Image Licensing Information**
  - Record image sources, licenses, and attributions.
  - Do not assume that every artwork image is free to use.
  - Acceptance Criteria:
    - Every image has traceable copyright and source information.

## 4.2 Lesson Content

- [Completed] **T04.06 — Define Lesson Content Template**
  - Artwork Introduction.
  - Why the Artwork Is Famous.
  - Three Visual Observations.
  - Historical and Artistic Context.
  - Quiz Questions.
  - Reflection Prompt.
  - Acceptance Criteria:
    - The template covers all lesson content requirements in the technical document.

- [Completed] **T04.07 — Write Artwork Introductions**
  - Write concise, beginner-friendly introductions for the selected artworks.
  - Acceptance Criteria:
    - Every artwork has an introduction.

- [Completed] **T04.08 — Explain Why Each Artwork Is Famous**
  - Explain the artwork's artistic, historical, or cultural significance.
  - Acceptance Criteria:
    - Every artwork has an explanation of its significance.

- [Completed] **T04.09 — Write Three Visual Observations**
  - Prepare three observation points for each lesson.
  - Guide users to notice visual details in the artwork.
  - Acceptance Criteria:
    - Every lesson contains three visual observations.

- [Completed] **T04.10 — Write Historical and Artistic Context**
  - Add relevant historical background and artistic context.
  - Distinguish established facts from art-historical interpretations.
  - Acceptance Criteria:
    - Content is accurate and beginner-friendly.

- [Completed] **T04.11 — Write Quiz Questions**
  - Prepare 1–3 questions for each lesson.
  - Define answer options and correct answers.
  - Acceptance Criteria:
    - Every lesson contains at least one usable quiz question.

- [Completed] **T04.12 — Write Reflection Prompts**
  - Prepare one reflection prompt for each lesson.
  - Acceptance Criteria:
    - Every lesson contains a reflection prompt.

- [Completed] **T04.13 — Review Lesson Content**
  - Check factual accuracy.
  - Ensure uncertain interpretations are clearly identified.
  - Check that the content is suitable for beginners.
  - Acceptance Criteria:
    - Each lesson meets the target learning duration of 3–5 minutes.

## 4.3 Import Content

- [Completed] **T04.14 — Import Artist Data**
  - Insert artist records into the database.
  - Acceptance Criteria:
    - Artist records can be queried successfully.

- [Completed] **T04.15 — Import Artwork Data**
  - Insert artwork records into the database.
  - Acceptance Criteria:
    - Artwork-to-artist relationships are correct.

- [Completed] **T04.16 — Import Lesson Data**
  - Insert lesson introductions and background information.
  - Acceptance Criteria:
    - Each artwork can retrieve its associated lesson.

- [Completed] **T04.17 — Import Observation Data**
  - Insert visual observation records.
  - Acceptance Criteria:
    - Each lesson can retrieve its three observations.

- [Completed] **T04.18 — Import Quiz Data**
  - Insert quiz questions and answer options.
  - Acceptance Criteria:
    - Quiz questions and options are correctly associated.

- [Completed] **T04.19 — Verify Content Completeness**
  - Check artwork images.
  - Check artwork information.
  - Check lesson content.
  - Check quiz data.
  - Acceptance Criteria:
    - A complete lesson can be delivered using database content.

---

# Phase 5 — Shared UI and Application Architecture

**Goal:** Establish reusable page structures and a maintainable data access layer.

## 5.1 Project Structure

- [Completed] **T05.01 — Organize `src/app`**
  - Create the required page and route directories.
  - Acceptance Criteria:
    - The route structure follows the technical design.

- [Completed] **T05.02 — Organize `src/components`**
  - Create `layout/`.
  - Create `artwork/`.
  - Create `lesson/`.
  - Create `common/`.
  - Acceptance Criteria:
    - Components are organized by responsibility.

- [Completed] **T05.03 — Organize `src/lib`**
  - Maintain Supabase clients.
  - Organize common utilities.
  - Organize constants.
  - Acceptance Criteria:
    - Shared infrastructure logic has a consistent location.

- [Completed] **T05.04 — Create `src/services`**
  - Put database queries and write operations in service modules.
  - Avoid scattering Supabase queries across page components.
  - Acceptance Criteria:
    - Pages retrieve business data through services.

- [Completed] **T05.05 — Create `src/types`**
  - Define TypeScript types for Artist, Artwork, Lesson, and other core entities.
  - Acceptance Criteria:
    - Core business data has clearly defined types.

- [Completed] **T05.06 — Organize `src/lib/utils`**
  - Put reusable utility functions in this directory.
  - Acceptance Criteria:
    - Shared utility logic is not unnecessarily duplicated.

## 5.2 Data Access Layer

- [Completed] **T05.07 — Create Artist Service**
  - Implement artist queries.
  - Acceptance Criteria:
    - Artist data can be retrieved through the service.

- [Completed] **T05.08 — Create Artwork Service**
  - Implement artwork detail queries.
  - Implement artwork list queries.
  - Acceptance Criteria:
    - Pages do not need to implement database queries directly.

- [Completed] **T05.09 — Create Lesson Service**
  - Implement lesson queries.
  - Implement observation and quiz data queries.
  - Acceptance Criteria:
    - All data required for a lesson can be retrieved through the service.

- [Completed] **T05.10 — Create Favorite Service**
  - Implement favorite queries and write operations.
  - Acceptance Criteria:
    - User favorites can be managed through the service.

- [Completed] **T05.11 — Create Progress Service**
  - Implement learning progress queries and updates.
  - Acceptance Criteria:
    - User learning progress can be managed through the service.

- [Completed] **T05.12 — Create Quiz Service**
  - Implement quiz data retrieval.
  - Implement quiz attempt persistence.
  - Acceptance Criteria:
    - Quiz data and results can be managed through the service.

## 5.3 Validation and Common UI

- [Completed] **T05.13 — Introduce Zod**
  - Install and configure Zod.
  - Acceptance Criteria:
    - Zod schemas can be defined and used in the project.

- [Completed] **T05.14 — Create Core Data Validation Schemas**
  - Create schemas for data and forms that require validation.
  - Acceptance Criteria:
    - Invalid data can be identified correctly.

- [Completed] **T05.15 — Introduce shadcn/ui**
  - Configure the required UI components.
  - Acceptance Criteria:
    - Base UI components can be used successfully.

- [Completed] **T05.16 — Build Shared Application Layout**
  - Implement Header.
  - Implement Main Navigation.
  - Implement the main page content container.
  - Acceptance Criteria:
    - Pages share a consistent application layout.

- [Completed] **T05.17 — Implement Common UI States**
  - Implement Loading states.
  - Implement Empty states.
  - Implement Error states.
  - Acceptance Criteria:
    - Data loading and error scenarios provide clear feedback.

- [Completed] **T05.18 — Establish Responsive Layout Foundation**
  - Support Desktop Browsers.
  - Support Mobile Browsers.
  - Acceptance Criteria:
    - The base layout adapts to desktop and mobile browser screens.

---

# Phase 6 — Home and Artwork Discovery

**Goal:** Implement the Home page, daily featured artwork, Explore page, and artwork details.

## 6.1 Home Page

- [Completed] **T06.01 — Implement Home Route**
  - Create `src/app/page.tsx`.
  - Acceptance Criteria:
    - The Home page is accessible at `/`.

- [Completed] **T06.02 — Implement Featured Artwork Query**
  - Retrieve the featured artwork from the database.
  - Acceptance Criteria:
    - The Home page does not rely on hardcoded artwork data.

- [Completed] **T06.03 — Implement Featured Artwork Display**
  - Display artwork image.
  - Display artwork title and artist.
  - Display relevant artwork introduction.
  - Acceptance Criteria:
    - The Home page displays the featured artwork correctly.

- [Completed] **T06.04 — Handle Featured Artwork Error States**
  - Handle cases where no featured artwork is available.
  - Handle artwork image loading failures.
  - Acceptance Criteria:
    - The Home page remains usable in error scenarios.

- [Completed] **T06.05 — Implement Daily Featured Artwork Logic**
  - Define the daily featured artwork selection rule.
  - Implement the corresponding query or data retrieval logic.
  - Acceptance Criteria:
    - The daily featured artwork follows the confirmed selection rule.
  - Note: The technical document specifies Daily Featured Artwork but does not define the recommendation algorithm. The selection rule must be confirmed before implementation.

## 6.2 Artwork Detail

- [Completed] **T06.06 — Implement Artwork Detail Route**
  - Create `/artworks/[id]`.
  - Acceptance Criteria:
    - An artwork detail page can be accessed using its ID.

- [Completed] **T06.07 — Retrieve Artwork Details**
  - Query the Artwork record.
  - Query the associated Artist.
  - Acceptance Criteria:
    - The correct artwork and artist information are displayed.

- [Completed] **T06.08 — Display Artwork Image**
  - Display the artwork image.
  - Handle image loading failures.
  - Acceptance Criteria:
    - The artwork image displays correctly.

- [Completed] **T06.09 — Display Artwork Information**
  - Display title.
  - Display artist.
  - Display creation year.
  - Display medium and dimensions.
  - Display artwork description.
  - Acceptance Criteria:
    - All displayed information matches the database.

- [Completed] **T06.10 — Add Lesson Entry Point**
  - Provide an entry point to the lesson associated with the artwork.
  - Acceptance Criteria:
    - Users can navigate from artwork details to the corresponding lesson.

- [Completed] **T06.11 — Handle Missing Artwork**
  - Handle invalid artwork IDs.
  - Acceptance Criteria:
    - A reasonable Not Found state is displayed.

## 6.3 Explore

- [Completed] **T06.12 — Implement Explore Route**
  - Create `/explore`.
  - Acceptance Criteria:
    - The Explore page is accessible.

- [Completed] **T06.13 — Retrieve Artwork List**
  - Retrieve artworks through Artwork Service.
  - Acceptance Criteria:
    - Artwork list data comes from the database.

- [Completed] **T06.14 — Implement Artwork List**
  - Use reusable Artwork Cards.
  - Display artwork images, titles, and artists.
  - Acceptance Criteria:
    - Users can browse the artwork collection.

- [Completed] **T06.15 — Implement Artwork Detail Navigation**
  - Allow users to open artwork details by selecting an artwork card.
  - Acceptance Criteria:
    - Navigation uses the correct artwork ID.

- [Completed] **T06.16 — Handle Artwork List States**
  - Loading.
  - Empty.
  - Error.
  - Acceptance Criteria:
    - All list states are displayed correctly.

---

# Phase 7 — Core Learning Experience

**Goal:** Implement a complete artwork appreciation lesson.

Learning sequence:

Artwork Detail → Lesson Introduction → Observe → Understand → Quiz → Completion

## 7.1 Lesson Introduction

- [Completed] **T07.01 — Implement Lesson Introduction Route**
  - Create `/lessons/[id]/intro`.
  - Acceptance Criteria:
    - The lesson introduction page is accessible.

- [Completed] **T07.02 — Retrieve Lesson Introduction Data**
  - Query the lesson and its associated artwork.
  - Acceptance Criteria:
    - The lesson and artwork are correctly associated.

- [Completed] **T07.03 — Display Lesson Introduction**
  - Display Artwork Introduction.
  - Display Why the Artwork Is Famous.
  - Acceptance Criteria:
    - All introduction content is displayed correctly.

- [Completed] **T07.04 — Implement Start Learning Navigation**
  - Provide a way to enter the Observe page.
  - Acceptance Criteria:
    - Users can proceed to the next lesson step.

## 7.2 Observe

- [Completed] **T07.05 — Implement Observe Route**
  - Create `/lessons/[id]/observe`.
  - Acceptance Criteria:
    - The Observe page is accessible.

- [Completed] **T07.06 — Retrieve Observation Data**
  - Query the observations associated with the lesson.
  - Acceptance Criteria:
    - The three observations for the lesson can be retrieved.

- [Completed] **T07.07 — Display Visual Observations**
  - Display the three visual observation points.
  - Acceptance Criteria:
    - Observation content matches the database.

- [Completed] **T07.08 — Implement Lesson Navigation**
  - Provide a way to enter the Understand page.
  - Acceptance Criteria:
    - Users can proceed to the next lesson step.

## 7.3 Understand

- [Completed] **T07.09 — Implement Understand Route**
  - Create `/lessons/[id]/understand`.
  - Acceptance Criteria:
    - The Understand page is accessible.

- [Completed] **T07.10 — Retrieve Historical and Artistic Context**
  - Query the relevant lesson content.
  - Acceptance Criteria:
    - Context data can be retrieved successfully.

- [Completed] **T07.11 — Display Historical and Artistic Context**
  - Display historical background.
  - Display artistic context and relevant interpretations.
  - Acceptance Criteria:
    - Content is complete and readable.

- [Completed] **T07.12 — Implement Quiz Navigation**
  - Provide a way to enter the Quiz page.
  - Acceptance Criteria:
    - Users can proceed to the quiz.

## 7.4 Quiz

- [Completed] **T07.13 — Implement Quiz Route**
  - Create `/lessons/[id]/quiz`.
  - Acceptance Criteria:
    - The Quiz page is accessible.

- [Completed] **T07.14 — Retrieve Quiz Questions**
  - Query questions associated with the lesson.
  - Query the answer options for each question.
  - Acceptance Criteria:
    - Questions and answer options are correctly associated.

- [Completed] **T07.15 — Display Quiz Questions**
  - Display questions.
  - Display answer options.
  - Acceptance Criteria:
    - Users can see all required quiz content.

- [Completed] **T07.16 — Implement Answer Selection**
  - Allow users to select answers.
  - Maintain the current answer state.
  - Acceptance Criteria:
    - Users can select answers for the quiz questions.

- [Completed] **T07.17 — Implement Answer Validation**
  - Compare selected answers with the correct answers.
  - Calculate the quiz result.
  - Acceptance Criteria:
    - Quiz results are calculated correctly.

- [Completed] **T07.18 — Save Quiz Results**
  - Save quiz attempts for authenticated users.
  - Keep the required quiz result data for Guest users in the current session.
  - Acceptance Criteria:
    - A quiz result is available after the quiz is completed.
  - Note: Persistent storage of Guest quiz attempts should be confirmed as part of the Guest Progress design.

## 7.5 Completion

- [Completed] **T07.19 — Implement Completion Route**
  - Create `/lessons/[id]/complete`.
  - Acceptance Criteria:
    - The Completion page is accessible.

- [Completed] **T07.20 — Display Lesson Completion**
  - Display lesson completion status.
  - Display quiz results.
  - Display the Reflection Prompt.
  - Acceptance Criteria:
    - All required completion information is displayed.

- [Completed] **T07.21 — Complete the End-to-End Lesson Flow**
  - Start from Intro.
  - Complete Observe.
  - Complete Understand.
  - Complete Quiz.
  - Navigate to Completion.
  - Acceptance Criteria:
    - Users can complete an entire lesson successfully.

---

# Phase 8 — Authentication and User Accounts

**Goal:** Implement user registration, login, logout, and basic account management.

## 8.1 Authentication Setup

- [Completed] **T08.01 — Configure Supabase Auth**
  - Review Supabase Auth settings.
  - Confirm the authentication method to use.
  - Acceptance Criteria:
    - Supabase Auth is configured and working.
  - Note: The technical document does not specify the exact login method. Confirm it before implementation.

- [Completed] **T08.02 — Implement Session Management**
  - Retrieve the user session.
  - Handle authentication state.
  - Acceptance Criteria:
    - The application can identify the current user's authentication state.

- [Completed] **T08.03 — Implement Authentication State Synchronization**
  - Handle state changes after login and logout.
  - Acceptance Criteria:
    - User authentication state is updated correctly throughout the application.

## 8.2 Sign Up

- [Completed] **T08.04 — Implement Sign Up Route**
  - Create `/signup`.
  - Acceptance Criteria:
    - The registration page is accessible.

- [Completed] **T08.05 — Implement Registration Form**
  - Create registration form fields.
  - Validate inputs using Zod.
  - Acceptance Criteria:
    - Invalid inputs are rejected.

- [Completed] **T08.06 — Integrate Supabase Sign Up**
  - Submit registration information.
  - Handle successful and failed registration results.
  - Acceptance Criteria:
    - Users can create accounts successfully.

- [Completed] **T08.07 — Create User Profile**
  - Create an associated profile after registration.
  - Acceptance Criteria:
    - Users can retrieve their own profiles.

## 8.3 Login

- [Completed] **T08.08 — Implement Login Route**
  - Create `/login`.
  - Acceptance Criteria:
    - The login page is accessible.

- [Completed] **T08.09 — Implement Login Form**
  - Implement form inputs and validation.
  - Acceptance Criteria:
    - Invalid inputs are identified.

- [Completed] **T08.10 — Integrate Supabase Sign In**
  - Implement the login logic.
  - Handle authentication errors.
  - Acceptance Criteria:
    - Users with valid accounts can log in successfully.

- [Completed] **T08.11 — Implement Logout**
  - Implement the logout function.
  - Clear the authentication session.
  - Acceptance Criteria:
    - The user is logged out and the application state is updated correctly.

## 8.4 Account Management

- [Completed] **T08.12 — Implement Authentication-Aware Navigation**
  - Display navigation options based on authentication state.
  - Acceptance Criteria:
    - Navigation behaves correctly for authenticated and unauthenticated users.

- [Completed] **T08.13 — Handle Protected User Features**
  - Provide a login entry point when unauthenticated users access account-required features.
  - Acceptance Criteria:
    - Users are clearly informed when authentication is required.

---

# Phase 9 — Guest Mode

**Goal:** Allow users to browse artworks and complete lessons without creating an account.

## 9.1 Guest Access

- [Completed] **T09.01 — Implement Guest State Identification**
  - Distinguish between Guest and Authenticated User.
  - Acceptance Criteria:
    - The application can identify both user states.

- [Completed] **T09.02 — Enable Public Artwork Access**
  - Allow Guests to access Home.
  - Allow Guests to access Explore.
  - Allow Guests to access Artwork Detail.
  - Acceptance Criteria:
    - Unauthenticated users can browse artworks.

- [Completed] **T09.03 — Enable Public Lesson Access**
  - Allow Guests to access all lesson steps.
  - Acceptance Criteria:
    - Unauthenticated users can complete lessons.

## 9.2 Guest Progress

- [Completed] **T09.04 — Design Guest Progress Data Structure**
  - Define the lesson progress information that needs to be stored locally.
  - Acceptance Criteria:
    - The local progress data structure is documented.

- [Completed] **T09.05 — Implement Local Progress Storage**
  - Use browser local storage to save Guest Progress.
  - Acceptance Criteria:
    - Guest progress can be restored after refreshing the page.

- [Completed] **T09.06 — Implement Local Progress Retrieval**
  - Retrieve Guest Progress when the page initializes.
  - Acceptance Criteria:
    - Guests can resume their previous learning progress.

- [Completed] **T09.07 — Implement Local Progress Updates**
  - Update progress when lesson steps are completed.
  - Acceptance Criteria:
    - Guest progress changes are saved correctly.

## 9.3 Guest to Account Migration

- [Completed] **T09.08 — Define Guest Progress Migration Rules**
  - Decide whether Guest Progress should be transferred after registration or login.
  - Define how duplicate records should be handled.
  - Acceptance Criteria:
    - Guest Progress migration rules are documented.
  - Note: The technical document lists this as a consideration, not a mandatory MVP requirement.

- [Completed] **T09.09 — Implement Guest Progress Migration (If Included in MVP)**
  - Retrieve local progress after registration or login.
  - Transfer the required data to the user's account.
  - Acceptance Criteria:
    - Transferred progress is visible in the user's account.

- [Completed] **T09.10 — Clean Up Migrated Local Progress**
  - Handle local data only after successful server-side persistence.
  - Acceptance Criteria:
    - Repeated migration does not create duplicate or inconsistent records.

---

# Phase 10 — Favorites and Learning Progress

**Goal:** Allow authenticated users to save artworks and track their learning progress.

## 10.1 Favorites

- [Completed] **T10.01 — Implement Favorite Retrieval**
  - Retrieve the current user's favorite artworks.
  - Acceptance Criteria:
    - Users can only retrieve their own favorites.

- [Completed] **T10.02 — Implement Add to Favorites**
  - Add an artwork to Favorites.
  - Acceptance Criteria:
    - Favorite records are saved successfully.

- [Completed] **T10.03 — Implement Remove from Favorites**
  - Delete the corresponding favorite record.
  - Acceptance Criteria:
    - Removed favorites no longer appear in the user's collection.

- [Completed] **T10.04 — Implement Favorite Status Display**
  - Display favorite status on relevant artwork pages.
  - Acceptance Criteria:
    - The displayed favorite status matches the database.

- [Completed] **T10.05 — Implement Collection Route**
  - Create `/collection`.
  - Acceptance Criteria:
    - Authenticated users can access the Collection page.

- [Completed] **T10.06 — Implement Collection List**
  - Retrieve the user's favorite artworks.
  - Display the favorite artwork list.
  - Acceptance Criteria:
    - Users can browse their saved artworks.

- [Completed] **T10.07 — Handle Collection Page States**
  - Loading.
  - Empty.
  - Error.
  - Acceptance Criteria:
    - All Collection page states are handled correctly.

## 10.2 Learning Progress

- [Completed] **T10.08 — Define Learning Progress States**
  - Define lesson completion states and progress fields.
  - Acceptance Criteria:
    - Learning progress states are clearly defined.

- [Completed] **T10.09 — Implement Progress Retrieval**
  - Retrieve learning records for the current user.
  - Acceptance Criteria:
    - Users can only retrieve their own learning progress.

- [Completed] **T10.10 — Implement Progress Updates**
  - Update progress when a user completes a lesson.
  - Acceptance Criteria:
    - Lesson completion status is persisted successfully.

- [Completed] **T10.11 — Implement Learning Route**
  - Create `/learning`.
  - Acceptance Criteria:
    - Authenticated users can access the Learning page.

- [Completed] **T10.12 — Implement Learning Progress Display**
  - Display the user's learning records.
  - Display completed lessons.
  - Acceptance Criteria:
    - The Learning page matches the user's database records.

- [Completed] **T10.13 — Handle Learning Page States**
  - Loading.
  - Empty.
  - Error.
  - Acceptance Criteria:
    - All Learning page states are handled correctly.

---

# Phase 11 — Testing and Quality Assurance

**Goal:** Verify application functionality, data security, and desktop/mobile browser compatibility.

## 11.1 Testing Foundation

- [ ] **T11.01 — Configure Vitest**
  - Install and configure Vitest.
  - Acceptance Criteria:
    - Unit tests can be executed successfully.

- [ ] **T11.02 — Configure React Testing Library**
  - Install and configure React Testing Library.
  - Acceptance Criteria:
    - React components can be tested successfully.

- [ ] **T11.03 — Configure Playwright**
  - Install and configure Playwright.
  - Acceptance Criteria:
    - Browser automation tests can be executed successfully.

## 11.2 Unit Tests

- [ ] **T11.04 — Test Data Validation Logic**
  - Test Zod schemas.
  - Cover valid and invalid data.
  - Acceptance Criteria:
    - Validation logic behaves as expected.

- [ ] **T11.05 — Test Business Utility Functions**
  - Test shared utility functions.
  - Acceptance Criteria:
    - Core utility functions have appropriate test coverage.

- [ ] **T11.06 — Test Service Layer**
  - Test data retrieval and write operations.
  - Acceptance Criteria:
    - Both successful and failed service scenarios are covered.

## 11.3 Component Tests

- [ ] **T11.07 — Test Artwork Components**
  - Test artwork cards and artwork display components.
  - Acceptance Criteria:
    - Main artwork components behave correctly.

- [ ] **T11.08 — Test Lesson Components**
  - Test lesson display and interaction components.
  - Acceptance Criteria:
    - Lesson components behave correctly.

- [ ] **T11.09 — Test Common Components**
  - Test navigation, Loading, Empty, and Error components.
  - Acceptance Criteria:
    - Shared UI components work correctly.

## 11.4 End-to-End Tests

- [ ] **T11.10 — Test Home Journey**
  - Open the Home page.
  - View the featured artwork.
  - Acceptance Criteria:
    - The main Home page journey works correctly.

- [ ] **T11.11 — Test Artwork Journey**
  - Navigate from the artwork list to an artwork detail page.
  - Acceptance Criteria:
    - The artwork browsing journey works correctly.

- [ ] **T11.12 — Test Complete Learning Journey**
  - Intro → Observe → Understand → Quiz → Completion.
  - Acceptance Criteria:
    - Users can complete an entire lesson.

- [ ] **T11.13 — Test Guest Journey**
  - Browse artworks as a Guest.
  - Complete a lesson as a Guest.
  - Refresh the page and verify local progress.
  - Acceptance Criteria:
    - Guest functionality behaves as expected.

- [ ] **T11.14 — Test Authentication Journey**
  - Register.
  - Log in.
  - Log out.
  - Acceptance Criteria:
    - The authentication journey works correctly.

- [ ] **T11.15 — Test Favorites Journey**
  - Add an artwork to Favorites.
  - Remove an artwork from Favorites.
  - View the Collection page.
  - Acceptance Criteria:
    - The Favorites journey works correctly.

- [ ] **T11.16 — Test Learning Journey**
  - Complete a lesson.
  - Open the Learning page.
  - Acceptance Criteria:
    - Learning records are saved and displayed correctly.

## 11.5 Security and Responsive QA

- [ ] **T11.17 — Test RLS Policies**
  - Use different user accounts to test data access.
  - Acceptance Criteria:
    - Users cannot access other users' private data.

- [ ] **T11.18 — Test Unauthenticated Access**
  - Test Guest access to public content and account-required features.
  - Acceptance Criteria:
    - Access permissions behave correctly.

- [ ] **T11.19 — Test Desktop Layout**
  - Inspect the main pages in desktop browsers.
  - Acceptance Criteria:
    - No major desktop layout issues exist.

- [ ] **T11.20 — Test Mobile Browser Layout**
  - Inspect the main pages in mobile browsers.
  - Acceptance Criteria:
    - Pages are responsive and usable on mobile browsers.

- [ ] **T11.21 — Test Images and Error States**
  - Test image loading failures.
  - Test missing data.
  - Test network request failures.
  - Acceptance Criteria:
    - The application provides reasonable feedback when errors occur.

- [ ] **T11.22 — Run Production Build**
  - Execute the production build.
  - Fix any build errors.
  - Acceptance Criteria:
    - The Next.js production build completes successfully.

---

# Phase 12 — Deployment and Beta Launch

**Goal:** Deploy the MVP and invite a small group of users to test it.

## 12.1 GitHub

- [ ] **T12.01 — Prepare Release Code**
  - Review uncommitted changes.
  - Check for sensitive configuration.
  - Acceptance Criteria:
    - All release code is committed and pushed.

- [ ] **T12.02 — Review GitHub Repository**
  - Check README.
  - Check `.gitignore`.
  - Verify that `.env.local` has not been committed.
  - Acceptance Criteria:
    - The repository is ready for deployment.

## 12.2 Vercel Deployment

- [ ] **T12.03 — Create Vercel Project**
  - Connect the GitHub repository.
  - Configure the Next.js project.
  - Acceptance Criteria:
    - Vercel recognizes the project successfully.

- [ ] **T12.04 — Configure Production Environment Variables**
  - Configure the production Supabase URL.
  - Configure the production public key.
  - Acceptance Criteria:
    - The production application connects to the correct Supabase project.

- [ ] **T12.05 — Perform Initial Deployment**
  - Deploy the Next.js application.
  - Acceptance Criteria:
    - A publicly accessible production URL is available.

- [ ] **T12.06 — Verify Production Database Connection**
  - Check data retrieval on the deployed application.
  - Verify the Supabase connection.
  - Acceptance Criteria:
    - The production application can retrieve artwork and lesson data.

## 12.3 Production Verification

- [ ] **T12.07 — Verify Production Home Page**
  - Check the Home page and featured artwork.
  - Acceptance Criteria:
    - The production Home page works correctly.

- [ ] **T12.08 — Verify Production Learning Journey**
  - Navigate from artwork details into a lesson.
  - Complete the entire lesson.
  - Acceptance Criteria:
    - The complete learning journey works in production.

- [ ] **T12.09 — Verify Production Authentication**
  - Test registration, login, and logout.
  - Acceptance Criteria:
    - Authentication works correctly in production.

- [ ] **T12.10 — Verify Production User Features**
  - Test Favorites.
  - Test Learning Progress.
  - Acceptance Criteria:
    - User features work correctly in production.

- [ ] **T12.11 — Review Production Security**
  - Check RLS policies.
  - Check environment variables.
  - Check sensitive keys.
  - Acceptance Criteria:
    - No known configuration security issues remain in production.

## 12.4 Beta Launch

- [ ] **T12.12 — Prepare Beta Release**
  - Verify the initial artwork and lesson content.
  - Verify that all main pages are usable.
  - Acceptance Criteria:
    - The application is ready for small-scale testing.

- [ ] **T12.13 — Invite Beta Users**
  - Invite a small group of users to try the application.
  - Collect issues and feedback.
  - Acceptance Criteria:
    - The first round of Beta testing is completed.

- [ ] **T12.14 — Review Beta Feedback**
  - Record functional issues.
  - Record UI/UX issues.
  - Record content-related issues.
  - Acceptance Criteria:
    - A follow-up improvement task list is available.

---

# Phase 13 — Future Mobile Preparation (Not Part of MVP)

**Goal:** Keep the business and data layers reusable for a future React Native + Expo application. Mobile app development is not required in this phase.

- [ ] **T13.01 — Review Shared Data Structures**
  - Ensure core TypeScript types are independent of Web UI components.
  - Acceptance Criteria:
    - Data types can be reused by a future mobile application.

- [ ] **T13.02 — Review Zod Schemas**
  - Ensure validation logic is not tied to browser components.
  - Acceptance Criteria:
    - Validation schemas can be reused independently.

- [ ] **T13.03 — Review Services and Business Logic**
  - Keep data access and business logic separate from page components.
  - Acceptance Criteria:
    - Core business logic does not depend on Web UI components.

- [ ] **T13.04 — Document Supabase Data Access Contracts**
  - Document the main data retrieval and write operations.
  - Acceptance Criteria:
    - Future mobile development can reuse the same backend data access contracts.

- [ ] **T13.05 — Document Mobile Development Direction**
  - Record the future React Native, Expo, and Expo Router technology direction.
  - Document that mobile UI and navigation will need separate implementations.
  - Acceptance Criteria:
    - Future mobile development notes are available.

---

# MVP Completion Checklist

The MVP can be considered ready for release when all the following conditions are satisfied:

- [ ] Next.js Web Application runs successfully.
- [ ] Supabase PostgreSQL database schema is complete.
- [ ] All 10 core database tables have been created.
- [ ] RLS is configured for user-related data.
- [ ] Initial collection of 30–50 paintings has been imported.
- [ ] Artwork images include source and copyright information.
- [ ] Home displays the daily featured artwork.
- [ ] Explore allows users to browse artworks.
- [ ] Artwork Detail displays artwork information.
- [ ] Users can complete a full art appreciation lesson.
- [ ] Quiz supports answering questions and displaying results.
- [ ] Guests can browse artworks and complete lessons.
- [ ] Guest learning progress can be saved locally in the browser.
- [ ] Users can register, log in, and log out.
- [ ] Authenticated users can save favorite artworks.
- [ ] Authenticated users can view their learning progress.
- [ ] Desktop and mobile browser layouts have been tested.
- [ ] Main user journeys have passed testing.
- [ ] Database access permissions have been verified.
- [ ] Production build completes successfully.
- [ ] Application has been deployed to Vercel.
- [ ] One round of small-scale Beta testing has been completed.

---

# Recommended Development Order

Follow this implementation order:

1. Phase 0 — Existing Project Assessment
2. Phase 1 — Development Environment & Project Foundation
3. Phase 2 — Supabase Integration
4. Phase 3 — Database Implementation
5. Phase 4 — Artwork and Lesson Content Preparation
6. Phase 5 — Shared UI and Application Architecture
7. Phase 6 — Home and Artwork Discovery
8. Phase 7 — Core Learning Experience
9. Phase 8 — Authentication and User Accounts
10. Phase 9 — Guest Mode
11. Phase 10 — Favorites and Learning Progress
12. Phase 11 — Testing and Quality Assurance
13. Phase 12 — Deployment and Beta Launch
14. Phase 13 — Future Mobile Preparation

**Important Development Principle**

First, make one complete lesson work well. Then expand the content to 30–50 paintings and complete the remaining user features.

Do not build a separate Express backend, microservices, AI chatbot, subscription system, or mobile application as part of this MVP.
