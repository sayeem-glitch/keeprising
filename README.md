# Keep Rising 365 / এগিয়ে চলো ৩৬৫

Habit tracker with a 30-day challenge and a full year of statistics. Works offline, installs on Android, syncs between phone and laptop. Bangla and English.

## Step 1: Put it online (GitHub Pages, free) / ধাপ ১: অনলাইনে রাখুন

1. Create a free account at github.com and make a new **public** repository, e.g. `keeprising`.
2. Upload **all files and folders from this folder** (index.html, app.js, sw.js, vendor, icons, ...) to the repository.
3. Repository **Settings → Pages → Branch: main → / (root) → Save**.
4. After a minute your app is at `https://YOUR-NAME.github.io/keeprising/`.

(Netlify Drop or Cloudflare Pages also work: just drag this folder in.)

## Step 2: Turn on sync between devices (Firebase, free) / ধাপ ২: সিঙ্ক চালু করুন

Skip this step if you only want the app on one device.

1. Go to console.firebase.google.com → **Add project** (turn Analytics off).
2. **Build → Authentication → Get started → Email/Password → Enable**.
3. Still in Authentication → **Settings → Authorized domains → Add domain**: `YOUR-NAME.github.io`.
4. **Build → Firestore Database → Create database** (production mode, any region).
5. Firestore → **Rules** tab → paste the contents of `firestore.rules` → **Publish**.
6. Project settings (gear icon) → **Your apps → Web (`</>`)** → register an app → copy the `firebaseConfig` values.
7. Open `firebase-config.js`, replace each `PASTE_HERE` with your values, and upload the file to GitHub again.

In the app: **Settings → Account & sync** → Create account, then sign in with the same email on your phone and laptop.

## Step 3: Install on Android / ধাপ ৩: Android-এ ইনস্টল

Open your app link in **Chrome** on the phone → menu (⋮) → **Install app** (or **Add to Home screen**). It then opens full screen with its own icon and works without internet.

On the laptop, open the same link in Chrome or Edge and click the install icon in the address bar (optional).

## Good to know

- Data is always saved on the device first, so ticking works offline. It syncs when the internet is back.
- If you change a file later, edit `VERSION` in `sw.js` (v1 → v2) so phones pick up the update.
- Sync keeps the most recently changed copy. If you edit on two devices while both are offline, the later edit wins.
- Use **Settings → Download backup** now and then.
