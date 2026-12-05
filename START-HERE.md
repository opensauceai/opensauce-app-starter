# Start here

On the template's GitHub page, click **Use this template → Create a new repository**. Open your new repo and keep it open while you set up Firebase.

## Your kit companions

This page is the fast path. Three companions travel with it — keep them nearby:

- **The Worksheets (1–9)** — this same path, slowed down, with blanks to fill in as you go: your Project ID, your live address, your invite code, all written down by you. When a step here feels quick, the matching worksheet walks it.
- **The Fix Library** — when a screen does not match what this page or a worksheet says, look there first. Every fix has the same shape: what you see, what it means, the fix. Most stucks are already in it.
- **The Install Steps** — when your app is live, that document puts it on your phone's home screen like a real app, one platform at a time.

**Stuck? Go in this order:** the Fix Library first. If your problem is not in it, copy the exact words of the error, paste them to your AI, and say: *"I'm a beginner, walk me through the fix."* That move works on anything in this kit.

1. Open the [Firebase console](https://console.firebase.google.com/) and click **Create a project**. Pick a name and follow the prompts. You can leave Google Analytics off. If you see **App Hosting**, skip it. OurList uses classic **Hosting**.
   - **It worked when** you see your project's overview.
   - **Common mistake** opening App Hosting. The deploy workflow sets up your classic Hosting site.

2. In the left menu, under **Project shortcuts**, open **Authentication**. Click **Get started**, then open the **Sign-in method** tab. Choose **Email/Password**, turn on **Email/Password** and **Email link (passwordless sign-in)**, then save. Choose **Google**, turn it on, pick your support email if asked, then save.
   - **It worked when** Email/Password and Google both show as enabled and the email-link switch is on.
   - **Common mistake** saving Email/Password without turning on its email-link switch.

3. In the left menu, click **Firestore** under **Project shortcuts** (or open **Databases & Storage → NoSQL → Firestore Database**), then click **Create database**. Choose the Standard edition if asked, keep the database ID as **(default)**, choose the location it suggests, then select **Start in production mode** and create the database. Test mode locks your database after 30 days.
   - **It worked when** you see the empty database and its **Data** tab.
   - **Common mistake** choosing Realtime Database or giving your Firestore database a custom ID.

4. Click the gear beside **Project Overview → Project settings**. Under **Your apps**, click the web app icon **</>**, give the app a nickname, and click **Register app**. Copy the object between the braces of `firebaseConfig`, including the braces. In your new GitHub repo, open **public → firebase-config.js → pencil icon**. Replace the braces and placeholder values after `window.FIREBASE_CONFIG =` with the object you copied. Keep `window.FIREBASE_CONFIG =` at the start and the semicolon at the end. Click **Commit changes** and save to `main`.
   - **It worked when** the file in your repo shows your own project ID and app ID.
   - **Common mistake** copying the full SDK example or leaving any of the four placeholders.

5. Give GitHub permission to deploy to your project.
   - **5a.** In Firebase, open **Project settings → Service accounts → Generate new private key** and download the JSON file. If there is no **Generate new private key** button on your screen, the Fix Library's **F-16** has the other way to get a key — follow that fix exactly. Open the downloaded file in a text editor. In GitHub, go to **Settings → Secrets and variables → Actions → Secrets → New repository secret**. Name it `FIREBASE_SERVICE_ACCOUNT` and paste the whole JSON file into the secret box.
   - **5b.** On the same GitHub Actions settings page, click **Variables → New repository variable**. Name it `FIREBASE_PROJECT_ID`. Paste the project ID from Firebase **Project settings → General** as the value.
   - **It worked when** the Actions settings show the secret name and the project ID variable. The secret value is hidden.
   - **Common mistake** pasting the project name or full web address into the variable. Use only the project ID. Keep your password and key private.

6. In Firebase, open **Authentication → Settings → Authorized domains → Add domain**. Enter `PROJECT-ID.web.app`, swapping in your real project ID.
   - **It worked when** your web address shows in the domain list.
   - **Common mistake** typing `https://` or leaving `PROJECT-ID` in the address.

7. In GitHub, open **Actions → Deploy to Firebase Hosting → Run workflow**. Choose `main` and click the green **Run workflow** button. When the run shows a green check, open `https://PROJECT-ID.web.app` with your own project ID. Sign in, add an item, and share the code with someone you want on the list. They can sign in with their own account and enter the code under **Invite**.
   - **It worked when** the app opens and both of you see the same item after joining the same list.
   - **Common mistake** opening the site before the run finishes. If the run shows a red X, open it and click the failed step to see what needs fixing.
