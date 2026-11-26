# Art, Understood.
## Technical Design Document — Simplified Version

**Version:** 1.2  
**Development approach:** Web first, mobile later  
**Initial product:** Art appreciation learning application

---

## 1. Project Goals

Build a responsive web application where users can learn to appreciate famous artworks through short, interactive lessons.

The first version will support:

- Desktop browsers
- Mobile browsers
- Daily featured artwork
- Artwork introductions and learning content
- Interactive quizzes
- Favorites and learning progress
- Basic user accounts

**Future goal:** Add iOS and Android apps without rebuilding the backend.

---

## 2. Technology Stack

Use the following technologies for Phase 1.

| Area | Technology | Purpose |
|---|---|---|
| Frontend | Next.js | Build the web application |
| UI framework | React | Build reusable interface components |
| Programming language | TypeScript | Add type safety to JavaScript |
| Styling | Tailwind CSS | Build responsive page layouts |
| UI components | shadcn/ui | Reuse common interface components |
| Database | Supabase PostgreSQL | Store application data |
| Authentication | Supabase Auth | Manage user accounts |
| Image storage | Supabase Storage | Store artwork images when appropriate |
| Data validation | Zod | Validate data and forms |
| Deployment | Vercel | Publish the web application |
| Code hosting | GitHub | Manage source code |
| Package manager | pnpm | Install and manage dependencies |

### Why this stack?

- It builds on your existing JavaScript and HTML knowledge.
- TypeScript makes larger projects easier to maintain.
- Next.js provides the foundation for a modern web application.
- Supabase provides database, authentication, and storage without requiring you to build a backend from scratch.
- React Native with Expo can be introduced later for mobile apps.

**For now, do not install React Native or Expo.**

---

## 3. Overall Architecture

The first version uses a simple architecture:

```text
User
  |
  v
Next.js Web Application
  |
  v
Supabase
  |
  +-- PostgreSQL Database
  |
  +-- Authentication
  |
  +-- Image Storage
```

### Responsibilities

**Next.js**
- Display application pages.
- Handle user interactions.
- Load and submit application data.
- Manage page navigation.

**Supabase**
- Store artwork and artist information.
- Store lesson content and quiz questions.
- Manage user accounts.
- Save favorites and learning progress.
- Control data access through database security policies.

You do not need to build a separate Node.js/Express backend for the MVP.

---

## 4. Application Pages

Build these pages first:

| Page | Route | Purpose |
|---|---|---|
| Home | `/` | Show today's featured artwork |
| Explore | `/explore` | Browse artworks |
| Artwork Detail | `/artworks/[id]` | View artwork information |
| Lesson Introduction | `/lessons/[id]/intro` | Introduce the artwork |
| Observe | `/lessons/[id]/observe` | Guide users to notice visual details |
| Understand | `/lessons/[id]/understand` | Explain context and meaning |
| Quiz | `/lessons/[id]/quiz` | Test understanding |
| Completion | `/lessons/[id]/complete` | Show lesson results |
| Collection | `/collection` | View saved artworks |
| Learning | `/learning` | View learning progress |
| Login | `/login` | Sign in |
| Sign Up | `/signup` | Create an account |

### Main Navigation

1. Home
2. Explore
3. Collection
4. Learning

The learning experience follows this sequence:

**Discover → Observe → Understand → Interact → Reflect**

---

## 5. Database Design

Use Supabase PostgreSQL.

Start with these tables:

| Table | Purpose |
|---|---|
| `artists` | Artist information |
| `artworks` | Artwork information |
| `lessons` | Learning content for each artwork |
| `observations` | Visual details users should notice |
| `quiz_questions` | Quiz questions |
| `quiz_options` | Quiz answer options |
| `user_profiles` | Additional user information |
| `favorites` | User's saved artworks |
| `user_progress` | Lesson completion and progress |
| `quiz_attempts` | User quiz results |

### Important Relationships

- One artist can have multiple artworks.
- One artwork can have a lesson.
- One lesson can have multiple observations.
- One lesson can have multiple quiz questions.
- One quiz question can have multiple answer options.
- One user can have multiple favorites and learning records.

### Artwork Information

The `artworks` table should include at least:

- `id`
- `title`
- `artist_id`
- `year`
- `medium`
- `dimensions`
- `description`
- `image_url`
- `image_source`
- `image_license`
- `image_attribution`
- `created_at`

Keep image source, license, and attribution information. Do not assume every artwork image is free to use.

### Security

Enable Supabase Row Level Security (RLS) for user-related tables.

Users should only be able to access or modify their own favorites, progress, and quiz records.

Never expose the Supabase service-role key in frontend code.

---

## 6. Project Structure

Use a simple project structure initially:

```text
art-understood/
│
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── explore/
│   │   ├── artworks/
│   │   ├── lessons/
│   │   ├── collection/
│   │   ├── learning/
│   │   └── login/
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── artwork/
│   │   ├── lesson/
│   │   └── common/
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   ├── utils/
│   │   └── constants/
│   │
│   ├── services/
│   │
│   ├── types/
│   │
│   └── styles/
│
├── supabase/
│   ├── migrations/
│   └── seed.sql
│
├── public/
│   └── images/
│
├── docs/
│
├── .env.local
├── package.json
└── README.md
```

### What belongs where?

- `app/`: Application pages and routes.
- `components/`: Reusable interface components.
- `lib/`: Supabase clients and common utilities.
- `services/`: Functions for reading and writing application data.
- `types/`: Shared TypeScript types.
- `supabase/`: Database setup and migration files.
- `public/`: Static files such as icons and local images.

Keep database operations in `services/` rather than writing Supabase queries throughout your page components.

---

## 7. User Accounts and Guest Access

Users should be able to explore the application before registering.

For the MVP:

- Allow visitors to view artworks and lessons.
- Allow visitors to complete a lesson without an account.
- Save guest progress locally in the browser.
- Require an account for synchronized favorites and learning progress.
- Consider transferring guest progress to the account after registration.

This reduces friction for new users.

---

## 8. Artwork and Lesson Content

Initially prepare 30–50 famous paintings.

Each lesson should contain:

1. Artwork introduction.
2. Why the artwork is famous.
3. Three visual observations.
4. Historical and artistic context.
5. One to three quiz questions.
6. A reflection prompt.

Keep content beginner-friendly and aim for a 3–5 minute lesson.

When writing content, distinguish between:

- Established historical facts.
- Common art-historical interpretations.
- Personal interpretations or possible meanings.

Do not present uncertain interpretations as established facts.

---

## 9. Development and Testing Tools

Use these tools during development:

| Tool | Purpose |
|---|---|
| Visual Studio Code | Write code |
| Node.js LTS | Run the development environment |
| pnpm | Manage packages |
| Git | Track code changes |
| GitHub | Store the repository |
| Supabase Dashboard | Manage database and authentication |
| Browser DevTools | Debug the web application |

Recommended testing tools:

- Vitest: Test individual functions.
- React Testing Library: Test React components.
- Playwright: Test complete user journeys in a browser.

You do not need to configure every testing tool on the first day. Start with the application, then add tests as features are developed.

---

## 10. Deployment

Use:

- **GitHub:** Store the source code.
- **Vercel:** Host the Next.js application.
- **Supabase:** Host the database, authentication, and storage.

Maintain two environments when the project grows:

- Development: For building and testing.
- Production: For the live application.

Do not commit `.env.local` or other secret environment files to GitHub.

---

## 11. Future Mobile App

Mobile development will be Phase 2.

Recommended technology:

- React Native
- Expo
- Expo Router
- TypeScript
- Existing Supabase backend

The future architecture will look like this:

```text
             Supabase
                 |
          ----------------
          |              |
          v              v
     Next.js Web    React Native
      Application      Mobile App
                         |
                    iOS / Android
```

### What can be reused?

- Supabase database
- Authentication
- Artwork and lesson content
- TypeScript data types
- Zod validation schemas
- Business logic and data-access contracts

### What will need to be developed separately?

- Mobile interface
- Mobile navigation
- Native device features
- Mobile-specific interactions

Do not try to make web and mobile interfaces share all their components. Focus on reusing data and business logic.

---

## 12. Implementation Roadmap

Build the application in this order.

### Phase 1 — Development Environment

- Install Node.js LTS.
- Install pnpm.
- Install Visual Studio Code.
- Create a GitHub repository.
- Create a Next.js project with TypeScript and Tailwind CSS.
- Run the application locally.

**Result:** A working Next.js web application.

### Phase 2 — Supabase Setup

- Create a Supabase project.
- Connect Next.js to Supabase.
- Configure environment variables.
- Create the database tables.
- Add initial artwork and artist data.
- Configure basic database security.

**Result:** The application can read artwork data from the database.

### Phase 3 — Core User Experience

Build these features in order:

1. Home page.
2. Featured artwork.
3. Artwork detail page.
4. Lesson introduction.
5. Observe page.
6. Understand page.
7. Interactive quiz.
8. Lesson completion page.

**Result:** Users can complete a full art appreciation lesson.

### Phase 4 — User Features

- User registration and login.
- Favorites.
- Learning progress.
- Guest progress.
- Basic account management.

**Result:** Users can save artworks and track learning.

### Phase 5 — Testing and Launch

- Test desktop and mobile browser layouts.
- Test the complete learning journey.
- Check database access permissions.
- Add initial artwork content.
- Deploy to Vercel.
- Invite a small group of beta users.

**Result:** A usable first version of Art, Understood.

---

## 13. Key Technical Decisions

| Decision | Choice |
|---|---|
| Initial platform | Responsive web application |
| Frontend framework | Next.js + React |
| Programming language | TypeScript |
| Database | Supabase PostgreSQL |
| Backend | Supabase; no separate backend initially |
| Hosting | Vercel |
| Source control | GitHub |
| Package manager | pnpm |
| Mobile technology later | React Native + Expo |
| Initial content | 30–50 paintings |

### Final Development Principle

Keep the first version simple.

Do not build a complicated backend, microservices, AI chatbot, subscription system, or mobile application before the core learning experience works.

**First make one complete lesson work well. Then expand it into a complete product.**