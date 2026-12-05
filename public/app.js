"use strict";

const byId = (id) => document.getElementById(id);
const showNotice = (message) => { byId("notice").textContent = message; };
const config = window.FIREBASE_CONFIG;
const requiredKeys = ["apiKey", "authDomain", "projectId", "appId"];

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {
    // A browser can still use the online app if it cannot install the shell.
  });
}

if (config && requiredKeys.some((key) => !config[key] || config[key].includes("PASTE-YOURS-HERE"))) {
  byId("setup").hidden = false;
} else if (!config || !window.firebase || !firebase.auth || !firebase.firestore) {
  showNotice("OurList couldn't load everything it needs. Connect to the internet and reload.");
} else {
  start().catch((error) => showError(error, "OurList couldn't start. Check your setup and reload."));
}

function showError(error, message) {
  const explanations = {
    "auth/network-request-failed": "Check your internet connection and try again.",
    "auth/unauthorized-domain": "Add this site's address under Authorized domains in Firebase Authentication.",
    "auth/operation-not-allowed": "Turn on this sign-in method in Firebase Authentication.",
    "auth/too-many-requests": "There have been too many sign-in attempts. Try again later.",
    "auth/quota-exceeded": "The email sign-in limit was reached. Try Google or come back later.",
    "auth/invalid-action-code": "This link has expired or already been used. Ask for a new sign-in link.",
    "auth/expired-action-code": "This link has expired. Ask for a new sign-in link.",
    "auth/popup-closed-by-user": "The Google sign-in window closed. Try again when you're ready.",
    unavailable: "Check your internet connection and try again."
  };
  showNotice(explanations[error.code] || message);
}

function storedValue(key, value) {
  // Some browsers block local storage. You can still enter your email or invite code by hand.
  try {
    if (value === undefined) return localStorage.getItem(key);
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    return null;
  }
}

function createCode() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const random = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(random, (number) => letters[number % letters.length]).join("");
}

async function start() {
  // On the default Hosting site, serve the Google redirect helper from this same site.
  const onHosting = location.hostname === config.projectId + ".web.app";
  firebase.initializeApp(onHosting ? { ...config, authDomain: location.hostname } : config);
  const auth = firebase.auth();
  const db = firebase.firestore();
  const lists = db.collection("lists");
  const fields = firebase.firestore.FieldValue;
  let session;
  let stopItems;
  let currentList;

  async function findOrCreateList(uid) {
    const result = await lists.where("memberIds", "array-contains", uid).get();
    const preferred = storedValue("ourlistList:" + uid);
    if (!result.empty) return result.docs.find((doc) => doc.id === preferred) || result.docs[0];

    // Reserve the code with the list so a deleted list's address can never be reused.
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const code = createCode();
      const list = lists.doc(code);
      const batch = db.batch();
      batch.set(db.collection("usedInviteCodes").doc(code), { ownerId: uid });
      batch.set(list, {
        title: "Our Household List",
        ownerId: uid,
        memberIds: [uid],
        inviteCode: code,
        createdAt: fields.serverTimestamp()
      });
      try {
        await batch.commit();
        return await list.get();
      } catch (error) {
        if (error.code !== "permission-denied" || attempt === 2) throw error;
      }
    }
  }

  function openList(doc, activeSession) {
    if (session !== activeSession) return;
    if (stopItems) stopItems();
    currentList = doc.ref;
    storedValue("ourlistList:" + activeSession.uid, doc.id);
    byId("list-title").textContent = doc.data().title;
    byId("invite-code").textContent = doc.data().inviteCode;
    byId("items").replaceChildren();
    byId("empty-list").hidden = true;
    byId("list-view").hidden = false;

    // Firestore sends a new snapshot when either person's device changes an item.
    const list = currentList;
    stopItems = list.collection("items").orderBy("createdAt").onSnapshot((snapshot) => {
      if (session !== activeSession || currentList !== list) return;
      const rows = snapshot.docs.map((item) => {
        const data = item.data();
        const row = document.createElement("li");
        const label = document.createElement("label");
        const checkbox = document.createElement("input");
        const name = document.createElement("span");
        const remove = document.createElement("button");
        checkbox.type = "checkbox";
        checkbox.checked = data.done;
        name.textContent = data.text;
        remove.type = "button";
        remove.className = "secondary";
        remove.textContent = "Delete";
        remove.setAttribute("aria-label", "Delete " + data.text);

        checkbox.addEventListener("change", () => {
          item.ref.update({ done: checkbox.checked }).catch((error) => {
            checkbox.checked = data.done;
            showError(error, "Couldn't change this item. Try again.");
          });
        });
        remove.addEventListener("click", () => {
          item.ref.delete().catch((error) => showError(error, "Couldn't delete this item. Try again."));
        });
        label.append(checkbox, name);
        row.append(label, remove);
        return row;
      });
      byId("items").replaceChildren(...rows);
      byId("empty-list").hidden = !snapshot.empty;
    }, (error) => {
      if (session === activeSession && currentList === list) {
        showError(error, "Couldn't load the items. Reload to try again.");
      }
    });
  }

  function perform(button, work, message) {
    button.disabled = true;
    showNotice("");
    return Promise.resolve().then(work).catch((error) => showError(error, message))
      .finally(() => { button.disabled = false; });
  }

  byId("email-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const email = byId("email").value.trim();
    perform(event.submitter, async () => {
      await auth.sendSignInLinkToEmail(email, { url: location.href, handleCodeInApp: true });
      storedValue("ourlistEmail", email);
      showNotice("Check your inbox for a sign-in link.");
    }, "Couldn't send a sign-in link. Check the address and try again.");
  });

  byId("google-button").addEventListener("click", (event) => {
    perform(event.currentTarget, async () => {
      const provider = new firebase.auth.GoogleAuthProvider();
      try {
        await auth.signInWithPopup(provider);
      } catch (error) {
        if (error.code !== "auth/popup-blocked") throw error;
        await auth.signInWithRedirect(provider);
      }
    }, "Couldn't sign in with Google. Try again or use email.");
  });

  byId("sign-out").addEventListener("click", (event) => {
    perform(event.currentTarget, () => auth.signOut(), "Couldn't sign out. Try again.");
  });

  byId("add-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = byId("item-text");
    const text = input.value.trim();
    if (!text || !currentList) return;
    const list = currentList;
    const uid = session.uid;
    input.value = "";
    list.collection("items").add({
      text, done: false, addedBy: uid, createdAt: fields.serverTimestamp()
    }).catch((error) => {
      if (currentList !== list || session?.uid !== uid) return;
      if (!input.value) input.value = text;
      showError(error, "Couldn't add the item. Try again.");
    });
  });

  byId("join-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = byId("join-code");
    const code = input.value.trim().toUpperCase();
    if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) {
      showNotice("Enter the six characters from the invite.");
      return;
    }
    const activeSession = session;
    perform(event.submitter, async () => {
      if (session !== activeSession) return;
      const list = lists.doc(code);
      // The code gives us the list address. Firestore checks the membership update.
      await list.update({ memberIds: fields.arrayUnion(activeSession.uid) });
      const doc = await list.get();
      if (session !== activeSession) return;
      openList(doc, activeSession);
      input.value = "";
      showNotice("You're on this list.");
    }, "Couldn't join the list. Check the invite code and try again.");
  });

  // Finish an email or Google redirect before deciding which view to show.
  if (auth.isSignInWithEmailLink(location.href)) {
    const link = location.href;
    history.replaceState(null, "", location.pathname);
    const email = storedValue("ourlistEmail") || window.prompt("Enter the email address you signed in with.");
    if (email) {
      try {
        await auth.signInWithEmailLink(email.trim(), link);
        storedValue("ourlistEmail", null);
      } catch (error) {
        showError(error, "Couldn't use that link. Request a fresh link and try again.");
      }
    } else {
      showNotice("Enter your email below to request a new sign-in link.");
    }
  } else {
    try {
      await auth.getRedirectResult();
    } catch (error) {
      showError(error, "Couldn't finish signing in with Google. Try again or use email.");
    }
  }

  auth.onAuthStateChanged(async (user) => {
    if (stopItems) stopItems();
    stopItems = null;
    currentList = null;
    session = user ? { uid: user.uid } : null;
    const activeSession = session;
    byId("list-view").hidden = true;
    byId("sign-in").hidden = Boolean(user);
    byId("sign-out").hidden = !user;
    byId("items").replaceChildren();
    byId("item-text").value = "";
    byId("join-code").value = "";
    if (!user) return;

    showNotice("Opening your list…");
    try {
      const doc = await findOrCreateList(user.uid);
      if (session !== activeSession) return;
      openList(doc, activeSession);
      showNotice("");
    } catch (error) {
      if (session === activeSession) {
        showError(error, "Couldn't open your list. Check your connection or ask the site owner to check the Firestore rules.");
      }
    }
  }, (error) => showError(error, "Couldn't check your sign-in. Reload to try again."));
}
