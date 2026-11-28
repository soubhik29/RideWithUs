
function getSavedAccount() {
    return JSON.parse(localStorage.getItem("rideAccount")) || null;
}

function getBooking() {
    return JSON.parse(localStorage.getItem("rideBooking")) || null;
}

function startBooking(vehicle, price) {
    const booking = {
        vehicle: vehicle,
        price: Number(price)
    };

    localStorage.setItem("rideBooking", JSON.stringify(booking));

    if (localStorage.getItem("rideLoggedIn") === "true") {
        window.location.href = "booking.html";
    } else {
        window.location.href = "login.html";
    }
}

document.addEventListener("click", function(event) {
    const link = event.target.closest('a[href="login.html"]');

    if (!link) return;

    const card = link.closest(".vehicle-card");

    if (card) {
        event.preventDefault();

        const vehicle = card.querySelector("h3").textContent.trim();
        const priceText = card.querySelector(".vehicle-bottom strong").textContent;
        const price = Number(priceText.replace(/[^\d]/g, ""));

        startBooking(vehicle, price);
    }
});

function registerUser(event) {
    event.preventDefault();

    const name = document.getElementById("fullname").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    if (password !== confirmPassword) {
        alert("Passwords do not match.");
        return false;
    }

    const account = {
        name: name,
        email: email,
        phone: phone,
        password: password
    };

    localStorage.setItem("rideAccount", JSON.stringify(account));

    alert("Registration successful! Please log in.");

    window.location.href = "login.html";
    return false;
}

function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const account = getSavedAccount();

    if (!account) {
        alert("No account found. Please register first.");
        window.location.href = "register.html";
        return false;
    }

    if (email !== account.email || password !== account.password) {
        alert("Incorrect email or password. Please try again.");
        return false;
    }

    localStorage.setItem("rideLoggedIn", "true");

    alert("Login successful. Welcome, " + account.name + "!");

    if (getBooking()) {
        window.location.href = "booking.html";
    } else {
        window.location.href = "index.html";
    }

    return false;
}

function saveBooking(event) {
    event.preventDefault();

    const booking = getBooking();

    if (!booking) {
        alert("Please select a vehicle first.");
        window.location.href = "cars.html";
        return false;
    }

    const date = document.getElementById("start-date").value;
    const days = Number(document.getElementById("days").value);

    if (!date || !days) {
        alert("Please select your pickup date and rental duration.");
        return false;
    }

    const selectedDate = new Date(date + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
        alert("Pickup date cannot be in the past.");
        return false;
    }

    booking.date = date;
    booking.days = days;
    booking.total = booking.price * days;

    localStorage.setItem("rideBooking", JSON.stringify(booking));

    window.location.href = "payment.html";
    return false;
}

function updateBookingPage() {
    const booking = getBooking();

    if (!booking) {
        window.location.href = "cars.html";
        return;
    }

    const vehicle = document.getElementById("vehicle");
    const selectedVehicle = document.getElementById("selected-vehicle");
    const dailyPrice = document.getElementById("daily-price");
    const total = document.getElementById("estimated-total");
    const days = document.getElementById("days");
    const date = document.getElementById("start-date");

    if (vehicle) vehicle.value = booking.vehicle;
    if (selectedVehicle) selectedVehicle.textContent = booking.vehicle;
    if (dailyPrice) dailyPrice.textContent = booking.price;

    if (date) {
        const today = new Date();
        const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
            .toISOString().split("T")[0];

        date.min = localDate;
    }

    function calculateTotal() {
        const rentalDays = Number(days.value);
        const amount = booking.price * rentalDays;
        total.textContent = "₹" + amount.toLocaleString("en-IN");
    }

    if (days && total) {
        days.addEventListener("change", calculateTotal);
        calculateTotal();
    }
}

function showPaymentDetails() {
    const booking = getBooking();

    if (!booking || !booking.date || !booking.days || !booking.total) {
        alert("Please complete your booking details first.");
        window.location.href = "booking.html";
        return;
    }

    document.getElementById("summary-vehicle").textContent = booking.vehicle;
    document.getElementById("summary-date").textContent = booking.date;
    document.getElementById("summary-days").textContent = booking.days + " days";
    document.getElementById("summary-total").textContent =
        "₹" + booking.total.toLocaleString("en-IN");
}

function confirmBooking(event) {
    event.preventDefault();

    const method = document.getElementById("payment-method").value;

    if (!method) {
        alert("Please select a payment method.");
        return false;
    }

    const booking = getBooking();

    if (!booking) {
        alert("Your booking details could not be found.");
        window.location.href = "cars.html";
        return false;
    }

    booking.paymentMethod = method;
    booking.status = "Demo Confirmed";

    localStorage.setItem("rideBooking", JSON.stringify(booking));

    window.location.href = "confirmation.html";
    return false;
}

function showConfirmation() {
    const booking = getBooking();

    if (!booking || !booking.paymentMethod) {
        window.location.href = "index.html";
        return;
    }

    document.getElementById("summary-vehicle").textContent = booking.vehicle;
    document.getElementById("summary-date").textContent = booking.date;
    document.getElementById("summary-days").textContent = booking.days + " days";
    document.getElementById("summary-total").textContent =
        "₹" + booking.total.toLocaleString("en-IN");
    document.getElementById("confirmed-method").textContent = booking.paymentMethod;
}

document.addEventListener("DOMContentLoaded", function() {
    if (document.getElementById("start-date")) {
        updateBookingPage();
    }

    if (document.getElementById("payment-method")) {
        showPaymentDetails();
    }

    if (document.getElementById("confirmed-method")) {
        showConfirmation();
    }
});
