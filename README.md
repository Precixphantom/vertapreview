# Verta frontend (React + Vite)

Phone-first career guide for JSS and SSS students. Works on desktop too.
Built from the "Launch screens" designs (Night theme, green / pink / yellow).

## 1. Run it on your computer (step by step)

You need **Node.js 18 or newer** (check with `node -v`).

```bash
npm install        # downloads the tools the project uses (first time only)
npm run dev        # starts the app; open the address it prints (usually http://localhost:5173)
```

That is all. The app starts with a **fake backend built in** (`VITE_USE_MOCK=true`), so every screen works
without the Node.js server. Sign up with any email, take the assessment, see a result, browse courses, chat with Olu.

Other commands: `npm run build` (make the real files for hosting, in `dist/`), `npm test` (runs the sample journey test).

## 2. Connect the real Node.js backend

1. Open the file `.env` (copy `.env.example` if it is missing).
2. Change it to:
   ```
   VITE_USE_MOCK=false
   VITE_API_URL=http://localhost:3000/api
   ```
3. Restart `npm run dev`.
4. The backend must allow requests from the frontend address (CORS), for example `http://localhost:5173`.

### The API the frontend expects (agree this with the backend teammate)

All requests and replies are JSON. After login, the frontend sends `Authorization: Bearer <token>`.
A `401` on a logged-in request sends the student to Log in with "You've been logged out".

| Screen | Request | Reply |
|---|---|---|
| Sign up | `POST /auth/signup` `{fullName, email, password, level}` (`level` = `JSS` or `SSS`) | `{token, user:{id, fullName, email, level}}` (`409` if email exists) |
| Log in | `POST /auth/login` `{email, password}` | `{token, user}` (`401` if wrong) |
| Assessment | `GET /assessment/questions` | `{sections:[{name, questions:[{id, text, options?}]}]}`. A question with `options:[{id,label}]` is shown as A / B / C choices; without `options` it is a 1 to 5 rating |
| Submit answers | `POST /assessment/submit` `{answers:[{questionId, rating}` or `{questionId, optionId}], department}` | `{status:'done'}` or `{status:'close_call', options:['science','commercial']}` |
| Close call choice | `POST /assessment/choose` `{track}` | `{status:'done'}` |
| Result / Home | `GET /result` | `{track, scores:{science,commercial,arts}, matchesDepartment: true/false/null, department}` or `null` if not taken |
| Course list | `GET /courses?track=science` | `[{id, name, track}]` |
| Course detail | `GET /courses/:id` | `{id, name, track, description, jambSubjects, oLevel, salary:{ngnMin,ngnMax,usdMin,usdMax}, universities:[{name,state,type,verified,score,session}]}` |
| Olu | `POST /olu/chat` `{messages:[{role,text}]}` | `{reply}` |

Missing values (`null`) show "Not available yet". Nothing is invented on screen.

## 3. Where things are

```
src/
  App.jsx            all the routes (pages)
  styles.css         colours and look. Colours are at the top (:root). Change them there.
  config/settings.js track names on screen, minimum password length
  api/client.js      every call to the backend (one place)
  api/mock.js        the fake backend used while developing
  components/ui.jsx  buttons, fields, loading / error / offline screens, logo placeholder
  pages/             one file per screen
  flow.test.jsx      sample test of the main journey
```

## 4. Things to change later

* **Launch date and time (important):** open `src/config/launch.js` and set `LAUNCH_AT` to the official launch moment, for example
  `'2027-02-01T09:00:00+01:00'` (+01:00 is Nigerian time). The date in the file now is a **placeholder**.
  The landing page counts down to it and says "Verta is live!" when the time arrives.
  Set `LAUNCH_GATE = true` if the landing page buttons should say "Opens on launch day" until then (it is `false` so the team can test).
* **Logo and branding:** the logo is one block in `src/components/ui.jsx`; colours and fonts are at the top of `src/styles.css`.
* **Track names:** after the team decides on the new curriculum names, edit only the `label` values in `src/config/settings.js`.
* **Password length:** `MIN_PASSWORD_LENGTH` in `src/config/settings.js` (the spec says to confirm).
* **Landing page words:** `src/content/landing.js`.
* Text in [square brackets] is still to be decided.

## 5. What is built, and what is not

Built:
* **Landing page** exactly as in the Day and Night designs: hero with the student illustration, launch countdown, Explore by interest, Three steps, Simple plans (Scholar marked **Coming soon**), FAQ, "Ready to find your course?" band and footer. Works on phone and desktop. The Day / Night toggle sits in the top bar.
* Sign up, Log in, Terms and Privacy, assessment intro (with the department question for SSS), the quiz (1 to 5 ratings and A / B / C choices), section changes, Close call, Result, Home with track tabs, Course detail, Olu chat.
* **Account / settings:** profile photo (add, change, remove), edit name, email and level, Night / Day / My device theme, Scholar plan (Coming soon), Terms and Privacy, saved result, log out. The profile photo shows in a circle at the top right.
* **Motion:** landing page entrance and scroll reveals, floating student illustration and chips, slowly drifting glows and twinkling stars, books that grow up along the bottom, flip animation on the countdown, page and quiz-question transitions, bars that fill, pop on selected answers, Olu bubbles. It all switches off automatically for people who have "reduce motion" turned on in their device.
* **Scholar and payment screens**, switched off and marked **Coming soon** (`/scholar`).
* Friendly states: loading blocks, "Verta is waking up", error, offline, session ended, page not found.

Not built yet: Skills Hub, working payment, track / roadmap / skills pages (draft content).

## 6. Extra endpoint for the settings page

| Screen | Request | Reply |
|---|---|---|
| Account | `PATCH /me` `{fullName?, avatar?}` (`avatar` is a small JPEG as a `data:image/jpeg;base64,...` text, or `null` to remove) | the updated `{id, fullName, email, level, avatar}` |

The backend should keep the photo size small (the frontend shrinks it to 256 by 256 pixels).

## 7. Notes from the old site (screenshots)

1. "Trusted by 10,000+ students" and "4.9/5 rating" were on the old site. The spec says never invent numbers, so they are not used.
2. "No account" and "Completely free" conflict with the spec, which needs sign up and login.
3. The old quiz had 10 A / B / C questions and asked for the level before the quiz. The new test has 21 (JSS) or 15 (SSS, per department) rating questions, and Science seniors keep the old 24 until their new set is complete, and the level is chosen at sign up. The app supports both formats.
4. The hero chip "Streak: 12 days" is a decorative sample from the landing design, not a feature.
