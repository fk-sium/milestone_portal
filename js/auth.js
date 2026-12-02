import { auth, db } from "./firebase-config.js";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const form = document.getElementById("loginForm");
const submitButton = form?.querySelector('button[type="submit"]');
const message = document.getElementById("loginMessage");

function showMessage(text, type = "danger") {
  if (!message) return;
  message.className = "alert alert-" + type;
  message.textContent = text;
  message.classList.remove("d-none");
}

async function getActiveProfile(user) {
  const snapshot = await getDoc(doc(db, "users", user.uid));
  if (!snapshot.exists()) throw new Error("Your Milestone user profile has not been created. Contact the administrator.");
  const profile = snapshot.data();
  if (profile.active !== true) throw new Error("This account is inactive. Contact the administrator.");
  if (!["admin", "office_executive"].includes(profile.role)) throw new Error("This account does not have a valid portal role.");
  return profile;
}

onAuthStateChanged(auth, async user => {
  if (!user) return;
  try {
    await getActiveProfile(user);
    window.location.replace("dashboard.html");
  } catch (error) {
    await signOut(auth);
    showMessage(error.message || "Unable to verify your account.");
  }
});

form?.addEventListener("submit", async event => {
  event.preventDefault();
  if (submitButton) { submitButton.disabled = true; submitButton.textContent = "Signing in..."; }
  if (message) message.classList.add("d-none");
  try {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const credential = await signInWithEmailAndPassword(auth, email, password);
    await getActiveProfile(credential.user);
    window.location.replace("dashboard.html");
  } catch (error) {
    console.error(error);
    if (auth.currentUser) await auth.signOut();
    const messageText = error.code === "auth/invalid-credential"
      ? "Incorrect email or password."
      : error.code === "auth/too-many-requests"
        ? "Too many attempts. Please try again later."
        : error.message || "Login failed. Please try again.";
    showMessage(messageText);
  } finally {
    if (submitButton) { submitButton.disabled = false; submitButton.textContent = "Login"; }
  }
});
