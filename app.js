// PiMarket Global - frontend authentication test scaffold.
// IMPORTANT: client-side username is for display only. A secure backend must
// validate the accessToken with Pi Platform API before treating a user as signed in.
const loginBtn = document.getElementById("loginBtn");
const userStatus = document.getElementById("userStatus");

let piReady = false;

async function initializePi() {
  if (!window.Pi) {
    userStatus.textContent = "Open this app inside Pi Browser to test Pi Sign-In.";
    return;
  }
  try {
    // Testnet development mode. Use sandbox:false only after production setup.
    await window.Pi.init({ version: "2.0", sandbox: true });
    piReady = true;
    userStatus.textContent = "Pi SDK ready. Sign in to test.";
  } catch (error) {
    console.error("Pi SDK initialization failed:", error);
    userStatus.textContent = "Pi SDK could not initialize. Open in Pi Browser and try again.";
  }
}

loginBtn.addEventListener("click", async () => {
  if (!window.Pi || !piReady) {
    userStatus.textContent = "Please open PiMarket Global in Pi Browser (Testnet/Sandbox).";
    return;
  }
  loginBtn.disabled = true;
  userStatus.textContent = "Waiting for Pi sign-in...";
  try {
    // Request username only for this initial test. Do not request payments yet.
    const auth = await window.Pi.authenticate(
      ["username"],
      (payment) => {
        console.warn("Incomplete payment callback received:", payment);
      }
    );
    const username = auth && auth.user && auth.user.username
      ? auth.user.username
      : "Pi user";
    userStatus.textContent = "Pi SDK sign-in response received for @" + username +
      ". Backend verification is still required.";
    alert("Pi sign-in response received for @" + username +
      ". This is a frontend test only; secure backend verification is not configured yet.");
    // Do not store or expose auth.accessToken in browser storage or logs.
    // A future backend must verify it with GET /v2/me using Bearer authorization.
  } catch (error) {
    console.error("Pi authentication error:", error);
    userStatus.textContent = "Sign-in was cancelled or failed. Try again in Pi Browser.";
    alert("Pi sign-in did not complete. Please try again inside Pi Browser.");
  } finally {
    loginBtn.disabled = false;
  }
});

document.getElementById("searchInput").addEventListener("input", (event) => {
  const query = event.target.value.trim().toLowerCase();
  document.querySelectorAll(".card").forEach(card => {
    card.hidden = !card.innerText.toLowerCase().includes(query);
  });
});

document.getElementById("sellBtn").addEventListener("click", () => {
  alert("Selling is a preview feature. Seller accounts, listing storage, moderation, and payments need a secure backend.");
});

initializePi();
