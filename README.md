# OurList

OurList is your own real app, with logins and a database. Two people can sign in, share a household list, and see changes live on their own devices. It can run for $0/month within Firebase's free limits.

## Quick Start

Use the [click-by-click guide](START-HERE.md) for the exact buttons, what to expect, and common mistakes.

1. Create your Firebase project.
2. Turn on email-link and Google sign-in.
3. Create a Firestore database in production mode.
4. Register a web app and paste its Firebase config into this repo.
5. Add the deploy key and project ID in GitHub, then authorize your app's web address in Firebase.
6. Run the deploy workflow. Open your app, sign in, and share its invite code with your household.

## Your app is yours

You own the GitHub repo, the Firebase project, and the data. OpenSauce holds no key. Only share the invite code with someone you want on your list.

Apps that store photos need a paid plan. This one doesn't store photos, on purpose.

If you ever outgrow free, that's a success problem. It starts at roughly the price of a coffee, only when it happens.

**Never share your password.** Keep the deploy key private, too. Paste it only into the GitHub Actions secret, never into a file or chat.
