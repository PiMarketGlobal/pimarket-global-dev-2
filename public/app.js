// PiMarket Global - Main App

let piReady = false;
let accessToken = null;
let piUser = null;

const loginButton = document.getElementById("login");
const sellButton = document.getElementById("sell");
const listingsContainer = document.getElementById("listings");
const titleInput = document.getElementById("title");
const priceInput = document.getElementById("price");

// Create status message
let statusElement = document.getElementById("status");

if (!statusElement) {
  statusElement = document.createElement("p");
  statusElement.id = "status";
  loginButton.insertAdjacentElement("afterend", statusElement);
}

function showStatus(message) {
  statusElement.textContent = message;
}

// Initialize Pi SDK
async function initializePi() {
  try {
    if (!window.Pi) {
      throw new Error("Pi SDK not found.");
    }

    await window.Pi.init({
      version: "2.0",
      sandbox: false
    });

    piReady = true;

    showStatus("Pi SDK ready. You can sign in.");

  } catch (error) {
    console.error("Pi initialization error:", error);
    showStatus("Pi SDK error: " + error.message);
  }
}

// Incomplete payment callback
function onIncompletePaymentFound(payment) {
  console.log("Incomplete payment:", payment);
}

// Sign in with Pi
loginButton.addEventListener("click", async function () {
  if (!piReady) {
    showStatus("Pi SDK is not ready yet.");
    return;
  }

  if (piUser) {
    showStatus("Already signed in as " + piUser.username);
    return;
  }

  loginButton.disabled = true;
  showStatus("Connecting to Pi...");

  try {
    const auth = await window.Pi.authenticate(
      ["username"],
      onIncompletePaymentFound
    );

    if (!auth || !auth.accessToken || !auth.user) {
      throw new Error("Invalid authentication response.");
    }

    accessToken = auth.accessToken;
    piUser = auth.user;

    loginButton.textContent =
      "Signed in: " + piUser.username;

    showStatus(
      "Welcome to PiMarket Global, " +
      piUser.username + "!"
    );

  } catch (error) {
    console.error("Pi sign-in error:", error);

    showStatus(
      "Sign-in failed: " +
      (error.message || "Unknown error")
    );

  } finally {
    loginButton.disabled = false;
  }
});

// Load products
async function loadListings() {
  try {
    const response = await fetch("/api/listings");

    if (!response.ok) {
      throw new Error("Could not load products.");
    }

    const data = await response.json();

    listingsContainer.textContent = "";

    if (!data.listings || data.listings.length === 0) {
      listingsContainer.textContent = "No products yet.";
      return;
    }

    data.listings.forEach(function (item) {
      const card = document.createElement("div");

      const name = document.createElement("h3");
      name.textContent = item.title;

      const price = document.createElement("p");
      price.textContent = item.price + " Pi";

      const description = document.createElement("p");
      description.textContent = item.description || "";

      card.appendChild(name);
      card.appendChild(price);
      card.appendChild(description);

      listingsContainer.appendChild(card);
    });

  } catch (error) {
    console.error("Listings error:", error);
    listingsContainer.textContent = "Could not load products.";
  }
}

// Publish product
sellButton.addEventListener("click", async function () {
  if (!accessToken) {
    showStatus("Please sign in with Pi first.");
    return;
  }

  const title = titleInput.value.trim();
  const price = Number(priceInput.value);

  if (!title || !Number.isFinite(price) || price <= 0) {
    showStatus("Enter a valid product name and price.");
    return;
  }

  sellButton.disabled = true;
  showStatus("Publishing your product...");

  try {
    const response = await fetch("/api/listings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + accessToken
      },
      body: JSON.stringify({
        title: title,
        price: price
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Publishing failed.");
    }

    titleInput.value = "";
    priceInput.value = "";

    showStatus("Product published successfully!");

    await loadListings();

  } catch (error) {
    console.error("Publish error:", error);
    showStatus(error.message);

  } finally {
    sellButton.disabled = false;
  }
});

// Start app
initializePi();
loadListings();
