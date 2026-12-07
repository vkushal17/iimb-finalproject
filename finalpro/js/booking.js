/**
 * Fusion Unisex Salon — Smart Slot & Time Assignment Engine
 */

window.BookingEngine = (function () {
  const STORAGE_KEY = "fusion_unisex_salon_bookings_v1";
  const SEED_FLAG_KEY = "fusion_unisex_salon_seeded_v1";

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function toLocalDateStr(dateObj) {
    return `${dateObj.getFullYear()}-${pad2(dateObj.getMonth() + 1)}-${pad2(dateObj.getDate())}`;
  }

  function getTodayDateStr() {
    return toLocalDateStr(new Date());
  }

  function minutesToTimeStr(totalMinutes) {
    const h24 = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    const period = h24 >= 12 ? "PM" : "AM";
    let h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    return `${h12}:${pad2(m)} ${period}`;
  }

  function formatDuration(mins) {
    if (!mins || mins <= 0) return "0 mins";
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    if (hrs === 0) return `${rem} mins`;
    if (rem === 0) return `${hrs} hr${hrs > 1 ? "s" : ""}`;
    return `${hrs} hr${hrs > 1 ? "s" : ""} ${rem} mins`;
  }

  function formatFriendlyDate(dateStr) {
    if (!dateStr) return "—";
    const parts = dateStr.split("-").map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function getBookings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveBookings(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota errors in restricted modes
    }
  }

  /**
   * Seed a few realistic existing appointments for today/tomorrow so users
   * immediately observe live conflict checking in the slot grid.
   */
  function seedInitialBookingsIfNeeded() {
    try {
      if (localStorage.getItem(SEED_FLAG_KEY)) return;
      const today = getTodayDateStr();
      const tomorrowObj = new Date();
      tomorrowObj.setDate(tomorrowObj.getDate() + 1);
      const tomorrow = toLocalDateStr(tomorrowObj);

      const seeded = [
        {
          id: "FUS-1042",
          isDemoSeed: true,
          branchId: "main",
          gender: "women",
          stylistId: "mamatha",
          stylistName: "Mamatha",
          date: today,
          startMin: 12 * 60, // 12:00 PM
          endMin: 13 * 60,   // 1:00 PM
          duration: 60,
          services: ["Luxe Radiance Facial"],
          totalPrice: 1000,
          customerName: "Priya N.",
          customerPhone: "9845000001",
          notes: "Booked slot"
        },
        {
          id: "FUS-1043",
          isDemoSeed: true,
          branchId: "circle",
          gender: "men",
          stylistId: "kaleem",
          stylistName: "Kaleem",
          date: today,
          startMin: 17 * 60 + 30, // 5:30 PM
          endMin: 19 * 60,        // 7:00 PM
          duration: 90,
          services: ["The Fusion Classic Grooming Combo"],
          totalPrice: 605,
          customerName: "Karthik R.",
          customerPhone: "9845000002",
          notes: "Booked slot"
        },
        {
          id: "FUS-1044",
          isDemoSeed: true,
          branchId: "main",
          gender: "men",
          stylistId: "manu",
          stylistName: "Manu",
          date: tomorrow,
          startMin: 10 * 60, // 10:00 AM
          endMin: 11 * 60,   // 11:00 AM
          duration: 60,
          services: ["Chromatic Hair Colour"],
          totalPrice: 300,
          customerName: "Vikram S.",
          customerPhone: "9845000003",
          notes: "Booked slot"
        }
      ];

      const existing = getBookings();
      if (existing.length === 0) {
        saveBookings(seeded);
      }
      localStorage.setItem(SEED_FLAG_KEY, "1");
    } catch {
      // Ignore if localStorage unavailable
    }
  }

  function getOperatingWindow(gender) {
    if (gender === "women") {
      return {
        openMin: 11 * 60, // 11:00 AM
        closeMin: 18 * 60, // 6:00 PM
        label: "11:00 AM – 6:00 PM (Ladies' Window @ Main Branch)"
      };
    }
    return {
      openMin: 8 * 60,  // 8:00 AM
      closeMin: 20 * 60, // 8:00 PM
      label: "8:00 AM – 8:00 PM (Salon Hours)"
    };
  }

  function getEligibleStylists(branchId, gender) {
    return window.SALON_DATA.staff.filter(
      (s) => s.branchId === branchId && s.gendersServed.includes(gender)
    );
  }

  function intervalsOverlap(startA, endA, startB, endB) {
    return startA < endB && endA > startB;
  }

  function isStylistFree(stylistId, dateStr, startMin, endMin, allBookings) {
    return !allBookings.some(
      (b) =>
        b.date === dateStr &&
        b.stylistId === stylistId &&
        intervalsOverlap(startMin, endMin, b.startMin, b.endMin)
    );
  }

  /**
   * Computes all 30-min candidate slots for the given parameters and totalDuration.
   */
  function computeSlots({ branchId, gender, stylistChoice, dateStr, totalDuration }) {
    const { openMin, closeMin, label } = getOperatingWindow(gender);
    const eligibleStylists = getEligibleStylists(branchId, gender);
    const allBookings = getBookings();

    const now = new Date();
    const isToday = dateStr === toLocalDateStr(now);
    const currentMinWithBuffer = now.getHours() * 60 + now.getMinutes() + 15;

    const effectiveDuration = totalDuration > 0 ? totalDuration : 30;
    const step = 30;
    const slots = [];

    for (let startMin = openMin; startMin < closeMin; startMin += step) {
      const endMin = startMin + effectiveDuration;

      // Skip past times for today
      if (isToday && startMin < currentMinWithBuffer) {
        continue;
      }

      if (endMin > closeMin) {
        slots.push({
          startMin,
          endMin,
          status: "overflow",
          reason: `Ends at ${minutesToTimeStr(endMin)}, past ${minutesToTimeStr(closeMin)} closing`,
          assignedStylist: null
        });
        continue;
      }

      let assignedStylist = null;

      if (stylistChoice === "any") {
        assignedStylist =
          eligibleStylists.find((st) =>
            isStylistFree(st.id, dateStr, startMin, endMin, allBookings)
          ) || null;
      } else {
        const chosen = eligibleStylists.find((st) => st.id === stylistChoice);
        if (chosen && isStylistFree(chosen.id, dateStr, startMin, endMin, allBookings)) {
          assignedStylist = chosen;
        }
      }

      if (assignedStylist) {
        slots.push({
          startMin,
          endMin,
          status: "available",
          assignedStylist
        });
      } else {
        slots.push({
          startMin,
          endMin,
          status: "booked",
          reason: "Stylist already booked in this window",
          assignedStylist: null
        });
      }
    }

    return {
      slots,
      windowLabel: label,
      openMin,
      closeMin
    };
  }

  function createBooking(payload) {
    const bookings = getBookings();
    const code = "FUS-" + Math.floor(1000 + Math.random() * 9000);
    const record = {
      id: code,
      createdAt: new Date().toISOString(),
      isDemoSeed: false,
      ...payload
    };
    bookings.push(record);
    saveBookings(bookings);
    return record;
  }

  function cancelBooking(bookingId) {
    const updated = getBookings().filter((b) => b.id !== bookingId);
    saveBookings(updated);
    return updated;
  }

  function getUserBookings() {
    return getBookings().filter((b) => !b.isDemoSeed);
  }

  return {
    seedInitialBookingsIfNeeded,
    getTodayDateStr,
    toLocalDateStr,
    minutesToTimeStr,
    formatDuration,
    formatFriendlyDate,
    getOperatingWindow,
    getEligibleStylists,
    computeSlots,
    createBooking,
    cancelBooking,
    getUserBookings
  };
})();
