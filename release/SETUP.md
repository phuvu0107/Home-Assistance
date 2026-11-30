# Set up Hometide

Hometide is a shared home screen for your fridge tablet and your phones: chores, calendar,
money, inventory, notes and a bucket list. You host it yourself, for free. There is no
subscription and nothing to install from an app store.

**Part 1** puts it on one screen in about 5 minutes. **Part 2** (about 10 more minutes) lets
your fridge screen and everyone's phones share the same household.

---

## Part 1: Put it online and install it (5 minutes)

### 1. Put the app online, free

1. Unzip the download. You get a folder called `hometide`.
2. Make a free account at [netlify.com](https://app.netlify.com/signup) (sign in with Google or email).
3. Open [app.netlify.com/drop](https://app.netlify.com/drop) and drag the whole `hometide` folder onto the page.
4. After a few seconds Netlify shows your site's address, like `https://cheerful-otter-12ab.netlify.app`.
   Under **Site configuration › Change site name** you can make it nicer, for example `rivera-home.netlify.app`.

Prefer Cloudflare? In the Cloudflare dashboard go to **Workers & Pages › Create › Pages › Upload assets**
and upload the same folder. Any host that serves plain files over https works.

### 2. Install it on each screen

Open your site's address, then:

- **Surface Pro or any Windows tablet (Edge):** tap **⋯ › Apps › Install this site as an app**. It opens full screen like a normal app.
- **iPhone or iPad (Safari):** tap **Share › Add to Home Screen**.
- **Android (Chrome):** tap **⋮ › Install app** (or **Add to Home screen**).

### 3. Add your household

The first time it opens, Hometide asks **Who shares this home?** Type everyone's name and
**tap the colored dot** next to a name to pick that person's color. Tap **Start**.

You can rename people, change colors or add someone later in **Settings › Household**.
Also set your city in **Settings › Weather location**.

That's it for one screen. Without Part 2 everything stays on that one device.

---

## Part 2: Share one household across the fridge and phones (10 minutes)

Hometide keeps the shared household in your own free Firebase database (Google's). Only people
you invite can see it. You do this once.

### 1. Create the database

1. Go to [console.firebase.google.com](https://console.firebase.google.com) and click **Create a project**. Any name works; you can turn Google Analytics off.
2. In the left menu open **Build › Firestore Database › Create database**. Pick a location near you and **Start in production mode**.
3. Open the **Rules** tab. Delete what's there, paste everything from the `firestore.rules` file in your `hometide` folder, and click **Publish**.

### 2. Turn on Google sign-in

1. Open **Build › Authentication › Get started**, choose **Google**, switch it on, pick your support email and **Save**.
2. Still in Authentication, open **Settings › Authorized domains › Add domain** and add your site's domain without `https://` (for example `rivera-home.netlify.app`).

### 3. Connect the app to it

1. Click the gear next to **Project overview › Project settings**. Under **Your apps** click the **</>** (Web) button, give it any nickname and click **Register app**.
2. Firebase shows a `firebaseConfig = { ... }` block. Open `sync-config.js` from your `hometide` folder in Notepad (or TextEdit) and replace `export default null;` with:

   ```js
   export default {
     apiKey: "…",
     authDomain: "…",
     projectId: "…",
     storageBucket: "…",
     messagingSenderId: "…",
     appId: "…"
   };
   ```

   using the values Firebase showed you. Save the file.
3. Upload the folder again: in Netlify open your site › **Deploys** and drag the `hometide` folder onto the box at the bottom. (Cloudflare: **Create deployment** and upload it again.)

### 4. Start your household and invite everyone

1. Open the app on the fridge screen. It now asks you to **Sign in with Google**. Sign in, tap **Start a household**, name it and add who lives there.
2. In **Settings › Household** tap **Make an invite code**.
3. On each phone, open the site, sign in with that person's own Google account, tap **Join a household** and type the code. Each code works once, for a week.

Changes now show on every screen within a second or two, and keep working offline.

---

## Fridge screen tips

- **Keep it awake:** turn on **Settings › Keep screen on** in Hometide, and in Windows go to
  **Settings › System › Power & battery › Screen and sleep** and set both to **Never** while plugged in.
- **Open on start-up:** press **Win + R**, type `shell:startup`, and drag the Hometide shortcut from the Start menu into that folder.
- **Night mode:** **Settings › Theme › Auto** goes dark from 9 PM to 6 AM.

## Good to know

- **Your data:** it lives in your own Firebase project and on your devices. The seller can't see it.
  **More › Privacy** explains what's kept; anyone can delete their account there or in Settings.
- **Free limits:** Firebase's free plan is far more than one household needs.
- **Updates:** when a new version comes out, unzip it, copy your `sync-config.js` into the new
  folder, and upload the folder to your site again. Open screens update themselves within ten minutes.
- **Not included:** the summary email, Fitbit health and PG&E energy extras need a developer setup and
  aren't part of this package.

## Something not working?

- **"Sign in" does nothing or shows an error:** check step 2.2, the site's domain must be in
  Authorized domains, exactly as it appears in the address bar.
- **Sign-in works but the household won't start:** the rules from step 1.3 weren't published, or the
  database wasn't created. Publish them again.
- **Still stuck:** use **More › Feedback** in the app to email us.
