# Assessment Portal (proof of concept)

A small web app for looking up student exam results stored in Supabase.

- **Students**: search by name, class, national ID or IATC ID
- **Student profile**: best result per exam, everything not yet passed, and every attempt
- **Exams**: candidates, attempts, average score and pass rates for every exam

Staff sign in with their existing Supabase accounts (Authentication > Users).

## Run it on your computer

1. Install **Node.js 20 or newer** from https://nodejs.org (the LTS installer).
2. Unzip this folder, open a terminal in it, and run:

   ```
   npm install
   npm run dev
   ```

3. Open http://localhost:3000 and sign in.

`.env.local` already points at your Supabase project.

## How it reads data

The app only reads three views in Supabase, which only logged-in users can query:

| View | What it holds |
|---|---|
| `app_students` | student details (no password column) plus exams taken/passed, attempts, last exam date |
| `app_student_results` | every exam attempt with the exam's title and module |
| `app_exam_summary` | one row per exam with attempt and candidate pass rates |

## Put it online (optional)

1. Push this folder to a GitHub repository.
2. Import it at https://vercel.com/new.
3. Add the two values from `.env.local` as environment variables, then deploy.
