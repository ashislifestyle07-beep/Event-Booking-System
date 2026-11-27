
const eventsData = {
    music: {
        name: "Music Night Live",
        date: "December 20, 2026",
        time: "6:00 PM – 10:00 PM",
        venue: "City Auditorium, Kolkata"
    },
    tech: {
        name: "Future Tech Expo",
        date: "December 25, 2026",
        time: "10:00 AM – 5:00 PM",
        venue: "Science City, Kolkata"
    },
    art: {
        name: "Art & Culture Fest",
        date: "December 28, 2026",
        time: "4:00 PM – 9:00 PM",
        venue: "Rabindra Sadan, Kolkata"
    },
    food: {
        name: "Kolkata Food Carnival",
        date: "January 5, 2027",
        time: "12:00 PM – 8:00 PM",
        venue: "Eco Park, Kolkata"
    },
    sport: {
        name: "Sports Championship",
        date: "January 10, 2027",
        time: "9:00 AM – 4:00 PM",
        venue: "Salt Lake Stadium, Kolkata"
    },
    party: {
        name: "Winter Party Night",
        date: "January 15, 2027",
        time: "7:00 PM – 11:00 PM",
        venue: "Banquet Hall, Kolkata"
    }
};

const ticketPrices = {
    A: 1500,
    B: 1500,
    C: 1000,
    D: 1000,
    E: 500,
    F: 500,
    G: 500,
    H: 500
};

// Initial booked seats for demo
const initialBookedSeats = [
    "A3", "A6", "B2", "B7",
    "C4", "C8", "D1", "D5",
    "E3", "E7", "F2", "F6",
    "G4", "H1", "H8"
];

// Current event from URL
const params = new URLSearchParams(window.location.search);
const currentEventId = params.get("event") || "music";
const currentEvent = eventsData[currentEventId] || eventsData.music;

// Get stored bookings safely
function getStoredData(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch {
        return fallback;
    }
}

// Save data
function saveStoredData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Booking page
const seatLayout = document.getElementById("seat-layout");

if (seatLayout) {
    initializeBookingPage();
}

function initializeBookingPage() {
    document.getElementById("event-name").textContent = currentEvent.name;
    document.getElementById("event-details").textContent =
        `📅 ${currentEvent.date} · 📍 ${currentEvent.venue}`;

    const bookedKey = "eventify_booked_" + currentEventId;
    const bookedSeats = getStoredData(bookedKey, initialBookedSeats);
    const selectedSeats = new Set();

    // Create 8 rows with 8 seats each
    for (let row = 0; row < 8; row++) {
        const rowName = String.fromCharCode(65 + row);

        const rowDiv = document.createElement("div");
        rowDiv.className = "seat-row";

        const label = document.createElement("span");
        label.className = "row-label";
        label.textContent = rowName;

        rowDiv.appendChild(label);

        for (let number = 1; number <= 8; number++) {
            const seatId = rowName + number;
            const seat = document.createElement("button");

            seat.className = "seat";
            seat.textContent = number;
            seat.type = "button";
            seat.title = "Seat " + seatId;

            if (bookedSeats.includes(seatId)) {
                seat.classList.add("occupied");
                seat.disabled = true;
            }

            seat.addEventListener("click", () => {
                if (bookedSeats.includes(seatId)) return;

                if (selectedSeats.has(seatId)) {
                    selectedSeats.delete(seatId);
                    seat.classList.remove("chosen");
                } else {
                    selectedSeats.add(seatId);
                    seat.classList.add("chosen");
                }

                updateBookingSummary(selectedSeats);
            });

            rowDiv.appendChild(seat);
        }

        seatLayout.appendChild(rowDiv);
    }

    // Update booking summary
    function updateBookingSummary(selected) {
        const seats = [...selected].sort();

        let total = 0;

        seats.forEach(seatId => {
            total += ticketPrices[seatId[0]];
        });

        document.getElementById("selected-seats").textContent =
            seats.length ? seats.join(", ") : "None";

        document.getElementById("ticket-count").textContent = seats.length;

        document.getElementById("total-price").textContent =
            "₹" + total.toLocaleString("en-IN");
    }

    // Booking form submission
    const form = document.getElementById("booking-form");
    const message = document.getElementById("booking-message");

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const name = document.getElementById("customer-name").value.trim();
        const email = document.getElementById("customer-email").value.trim();
        const phone = document.getElementById("customer-phone").value.trim();

        message.className = "message";
        message.textContent = "";

        if (selectedSeats.size === 0) {
            showBookingMessage("Please select at least one seat.", "error");
            return;
        }

        if (name.length < 3) {
            showBookingMessage("Name must be at least 3 characters.", "error");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            showBookingMessage("Please enter a valid email address.", "error");
            return;
        }

        const phoneRegex = /^[6-9]\d{9}$/;

        if (!phoneRegex.test(phone)) {
            showBookingMessage("Enter a valid 10-digit Indian phone number.", "error");
            return;
        }

        const seats = [...selectedSeats].sort();
        let total = 0;

        seats.forEach(seatId => {
            total += ticketPrices[seatId[0]];
        });

        const booking = {
            bookingId: "EVT" + Date.now().toString().slice(-8),
            eventId: currentEventId,
            eventName: currentEvent.name,
            eventDate: currentEvent.date,
            eventTime: currentEvent.time,
            eventVenue: currentEvent.venue,
            customerName: name,
            email: email,
            phone: phone,
            seats: seats,
            ticketCount: seats.length,
            totalPrice: total,
            bookingDate: new Date().toLocaleString("en-IN")
        };

        // Store booking
        saveStoredData("eventify_latest_booking", booking);

        // Update booked seats
        const updatedBookedSeats = [...bookedSeats, ...seats];
        saveStoredData(bookedKey, updatedBookedSeats);

        // Display success message
        message.className = "message success";

        const heading = document.createElement("h3");
        heading.textContent = "Booking Successful! 🎉";

        const details = document.createElement("p");
        details.textContent =
            `Your ${currentEvent.name} booking is confirmed.`;

        const link = document.createElement("a");
        link.href = "my-booking.html";
        link.className = "btn btn-small";
        link.textContent = "View My Ticket →";

        message.appendChild(heading);
        message.appendChild(details);
        message.appendChild(link);

        // Clear selection
        selectedSeats.clear();
        updateBookingSummary(selected);

        // Reset form
        form.reset();

        // Disable newly booked seats
        seats.forEach(seatId => {
            const rowIndex = seatId.charCodeAt(0) - 65;
            const seatIndex = Number(seatId.slice(1)) - 1;

            const seatButton = seatLayout.children[rowIndex]
                .querySelectorAll(".seat")[seatIndex];

            seatButton.classList.remove("chosen");
            seatButton.classList.add("occupied");
            seatButton.disabled = true;
        });
    });

    function showBookingMessage(text, type) {
        message.className = "message " + type;
        message.textContent = text;
    }
}

// My Booking page
const ticketContainer = document.getElementById("booking-ticket");

if (ticketContainer) {
    displayMyBooking();
}

function displayMyBooking() {
    const booking = getStoredData("eventify_latest_booking", null);

    if (!booking) {
        const empty = document.createElement("div");
        empty.className = "empty-booking";

        const heading = document.createElement("h2");
        heading.textContent = "No Bookings Yet";

        const paragraph = document.createElement("p");
        paragraph.textContent =
            "You haven't booked any tickets yet. Explore our events and book your experience!";

        const link = document.createElement("a");
        link.href = "events.html";
        link.className = "btn";
        link.textContent = "Explore Events →";

        empty.append(heading, paragraph, link);
        ticketContainer.appendChild(empty);
        return;
    }

    const card = document.createElement("div");
    card.className = "ticket-card";

    // Ticket header
    const top = document.createElement("div");
    top.className = "ticket-top";

    const badge = document.createElement("p");
    badge.textContent = "EVENTIFY · BOOKING CONFIRMED";

    const eventTitle = document.createElement("h2");
    eventTitle.textContent = booking.eventName;

    const dateTime = document.createElement("p");
    dateTime.textContent = `📅 ${booking.eventDate} · ${booking.eventTime}`;

    const venue = document.createElement("p");
    venue.textContent = `📍 ${booking.eventVenue}`;

    top.append(badge, eventTitle, dateTime, venue);

    // Ticket details
    const body = document.createElement("div");
    body.className = "ticket-body";

    addDetail(body, "Booking ID", booking.bookingId);
    addDetail(body, "Customer Name", booking.customerName);
    addDetail(body, "Email", booking.email);
    addDetail(body, "Phone", booking.phone);
    addDetail(body, "Seat Numbers", booking.seats.join(", "));
    addDetail(body, "Total Tickets", booking.ticketCount);
    addDetail(body, "Booking Date", booking.bookingDate);

    // Ticket total
    const bottom = document.createElement("div");
    bottom.className = "ticket-bottom";

    const totalLabel = document.createElement("p");
    totalLabel.textContent = "TOTAL PAID / BOOKING AMOUNT";

    const total = document.createElement("h2");
    total.textContent = "₹" + Number(booking.totalPrice).toLocaleString("en-IN");

    bottom.append(totalLabel, total);

    card.append(top, body, bottom);
    ticketContainer.appendChild(card);
}

function addDetail(container, label, value) {
    const detail = document.createElement("div");
    detail.className = "ticket-detail";

    const p = document.createElement("p");
    p.textContent = label;

    const h3 = document.createElement("h3");
    h3.textContent = value;

    detail.append(p, h3);
    container.appendChild(detail);
}
