/**
 * Fusion Unisex Salon — Interactive UI & Booking Flow Controller
 */

(function () {
  const DATA = window.SALON_DATA;
  const ENGINE = window.BookingEngine;

  const state = {
    activeFilter: "all",
    gender: "men",
    branchId: "main",
    stylistChoice: "any",
    selectedServiceIds: ["haircut"],
    dateStr: ENGINE.getTodayDateStr(),
    selectedStartMin: null,
    assignedSlotMeta: null
  };

  // DOM References
  const els = {
    servicesGrid: document.getElementById("servicesGrid"),
    filterTabs: document.querySelectorAll(".filter-tab"),
    menuSelectedSummary: document.getElementById("menuSelectedSummary"),

    genderMen: document.getElementById("genderMen"),
    genderWomen: document.getElementById("genderWomen"),
    branchMain: document.getElementById("branchMain"),
    branchCircle: document.getElementById("branchCircle"),
    branchRuleAlert: document.getElementById("branchRuleAlert"),

    bookingServiceSelector: document.getElementById("bookingServiceSelector"),
    clearServicesBtn: document.getElementById("clearServicesBtn"),
    stylistSelect: document.getElementById("stylistSelect"),
    stylistPillGroup: document.getElementById("stylistPillGroup"),
    bookingDateInput: document.getElementById("bookingDateInput"),
    quickDateChips: document.getElementById("quickDateChips"),

    slotWindowHint: document.getElementById("slotWindowHint"),
    timeSlotGrid: document.getElementById("timeSlotGrid"),
    assignedSlotBanner: document.getElementById("assignedSlotBanner"),
    autoAssignSlotBtn: document.getElementById("autoAssignSlotBtn"),

    bookingForm: document.getElementById("bookingForm"),
    customerName: document.getElementById("customerName"),
    customerPhone: document.getElementById("customerPhone"),
    customerNotes: document.getElementById("customerNotes"),
    bookingFormError: document.getElementById("bookingFormError"),

    summaryGender: document.getElementById("summaryGender"),
    summaryBranch: document.getElementById("summaryBranch"),
    summaryStylist: document.getElementById("summaryStylist"),
    summaryDate: document.getElementById("summaryDate"),
    summarySlot: document.getElementById("summarySlot"),
    summaryCount: document.getElementById("summaryCount"),
    summaryServiceList: document.getElementById("summaryServiceList"),
    summaryDuration: document.getElementById("summaryDuration"),
    summaryTotal: document.getElementById("summaryTotal"),
    summaryColourDisclaimer: document.getElementById("summaryColourDisclaimer"),

    mobileStickyMeta: document.getElementById("mobileStickyMeta"),
    mobileStickyTotal: document.getElementById("mobileStickyTotal"),

    myBookingsCount: document.getElementById("myBookingsCount"),
    myBookingsBody: document.getElementById("myBookingsBody"),
    confirmationPassBody: document.getElementById("confirmationPassBody"),
    whatsappConfirmLink: document.getElementById("whatsappConfirmLink"),

    salonToastEl: document.getElementById("salonToast"),
    salonToastText: document.getElementById("salonToastText")
  };

  let toastInstance = null;
  let successModalInstance = null;

  function showToast(message) {
    if (!els.salonToastEl) return;
    els.salonToastText.textContent = message;
    if (!toastInstance) {
      toastInstance = new bootstrap.Toast(els.salonToastEl, { delay: 3200 });
    }
    toastInstance.show();
  }

  function getSelectedServices() {
    return DATA.services.filter((s) => state.selectedServiceIds.includes(s.id));
  }

  function getTotals() {
    const selected = getSelectedServices();
    const totalPrice = selected.reduce((acc, s) => acc + s.price, 0);
    const totalDuration = selected.reduce((acc, s) => acc + s.duration, 0);
    const hasHairColour = selected.some((s) => s.id === "hair-colour");
    return { selected, totalPrice, totalDuration, hasHairColour };
  }

  function isServiceAllowedForGender(service, gender) {
    return service.gender === "unisex" || service.gender === gender;
  }

  function enforceBranchAndGenderRules(triggerSource) {
    if (state.gender === "women") {
      if (state.branchId !== "main") {
        state.branchId = "main";
        showToast("Ladies' services are hosted at Bommasandra Main Branch (11 AM – 6 PM).");
      }
      els.branchCircle.disabled = true;
      els.branchMain.checked = true;
      els.branchCircle.checked = false;

      els.branchRuleAlert.className = "alert-luxury-rose mt-3";
      els.branchRuleAlert.innerHTML = `
        <i class="bi bi-flower1 text-rose-gold me-2"></i>
        <strong>Ladies' Lounge Active:</strong> Exclusively at <strong>Bommasandra (Main Branch)</strong> from <strong>11:00 AM – 6:00 PM</strong> with <strong>Mamatha</strong> or <strong>Manu</strong>.
      `;
    } else {
      els.branchCircle.disabled = false;
      els.branchMain.checked = state.branchId === "main";
      els.branchCircle.checked = state.branchId === "circle";

      if (state.branchId === "circle") {
        els.branchRuleAlert.className = "alert-luxury-gold mt-3";
        els.branchRuleAlert.innerHTML = `
          <i class="bi bi-geo-alt-fill text-gold me-2"></i>
          <strong>Bommasandra Circle Branch:</strong> Open <strong>8:00 AM – 8:00 PM</strong> with <strong>Kaleem</strong> (Men's Grooming Studio).
        `;
      } else if (triggerSource) {
        els.branchRuleAlert.className = "alert-luxury-gold mt-3";
        els.branchRuleAlert.innerHTML = `
          <i class="bi bi-check-circle-fill text-gold me-2"></i>
          <strong>Bommasandra Main Branch:</strong> Open <strong>8:00 AM – 8:00 PM</strong> with <strong>Mamatha</strong> &amp; <strong>Manu</strong>.
        `;
      } else {
        els.branchRuleAlert.className = "mt-3 d-none";
      }
    }

    // Remove services incompatible with current gender
    const beforeLen = state.selectedServiceIds.length;
    state.selectedServiceIds = state.selectedServiceIds.filter((id) => {
      const svc = DATA.services.find((s) => s.id === id);
      return svc && isServiceAllowedForGender(svc, state.gender);
    });
    if (beforeLen !== state.selectedServiceIds.length) {
      state.selectedStartMin = null;
    }

    els.genderMen.checked = state.gender === "men";
    els.genderWomen.checked = state.gender === "women";
  }

  function renderServicesCatalog() {
    const filtered = DATA.services.filter((s) => {
      if (state.activeFilter === "all") return true;
      if (state.activeFilter === "grooming") return s.category === "grooming" || (s.category === "combo" && s.gender === "men");
      if (state.activeFilter === "women") return s.gender === "women";
      return s.category === state.activeFilter;
    });

    els.servicesGrid.innerHTML = filtered
      .map((svc) => {
        const isSelected = state.selectedServiceIds.includes(svc.id);
        const isWomenStyle = svc.gender === "women";
        const badgeLabel =
          svc.gender === "women"
            ? "Ladies' Exclusive"
            : svc.gender === "men"
            ? "Men's Special"
            : "Unisex";

        return `
          <div class="col-md-6 col-xl-4">
            <div class="service-card ${isSelected ? "selected" : ""} ${isWomenStyle ? "women-accent" : ""}">
              <div class="d-flex justify-content-between align-items-center mb-2 gap-2">
                <span class="service-badge ${isWomenStyle ? "service-badge-women" : ""}">${badgeLabel}</span>
                <span class="duration-tag"><i class="bi bi-clock me-1"></i>${svc.duration} mins</span>
              </div>

              <h3 class="h5 font-serif text-champagne mb-2">${svc.name}</h3>
              <p class="small text-muted-light mb-3 flex-grow-1">${svc.description}</p>

              ${
                svc.priceNote
                  ? `<div class="x-small ${isWomenStyle ? "text-rose-gold" : "text-gold"} mb-2"><i class="bi bi-info-circle me-1"></i>${svc.priceNote}</div>`
                  : ""
              }

              <div class="d-flex justify-content-between align-items-center pt-3 border-top border-gold-subtle mt-auto">
                <div>
                  <span class="service-price">₹${svc.price.toLocaleString("en-IN")}</span>
                  <span class="x-small text-muted-light">/-</span>
                </div>
                <button type="button"
                        class="btn btn-sm ${isSelected ? "btn-gold" : isWomenStyle ? "btn-rose-gold" : "btn-outline-gold"} toggle-menu-svc-btn"
                        data-service-id="${svc.id}">
                  ${isSelected ? '<i class="bi bi-check-lg me-1"></i>Added' : '<i class="bi bi-plus-lg me-1"></i>Add to Slot'}
                </button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderBookingServiceSelector() {
    const visibleServices = DATA.services.filter((svc) => isServiceAllowedForGender(svc, state.gender));

    els.bookingServiceSelector.innerHTML = visibleServices
      .map((svc) => {
        const isSelected = state.selectedServiceIds.includes(svc.id);
        return `
          <div class="col-sm-6">
            <div class="booking-svc-pill ${isSelected ? "active" : ""}" data-service-id="${svc.id}" role="button" tabindex="0" aria-pressed="${isSelected}">
              <div class="pe-2">
                <div class="small fw-semibold text-champagne">${svc.name}</div>
                <div class="xx-small text-muted-light">${svc.duration} mins ${svc.isCombo ? "• Combo Value" : ""}</div>
              </div>
              <div class="text-end flex-shrink-0">
                <div class="small fw-bold text-gold">₹${svc.price}</div>
                <div class="xx-small ${isSelected ? "text-gold" : "text-muted-light"}">
                  ${isSelected ? '<i class="bi bi-check-circle-fill"></i> Selected' : "+ Add"}
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderStylistDropdown() {
    const eligible = ENGINE.getEligibleStylists(state.branchId, state.gender);
    let optionsHtml = "";
    const pills = [];

    if (eligible.length > 1) {
      optionsHtml += `<option value="any">Any Available Stylist (${eligible.map((s) => s.name).join(" / ")})</option>`;
      pills.push({ id: "any", label: `Any (${eligible.map((s) => s.name).join(" / ")})` });
    }

    eligible.forEach((st) => {
      optionsHtml += `<option value="${st.id}">${st.name} — ${st.role}</option>`;
      pills.push({ id: st.id, label: st.name });
    });

    els.stylistSelect.innerHTML = optionsHtml;

    const validValues = ["any", ...eligible.map((s) => s.id)];
    if (eligible.length === 1) {
      state.stylistChoice = eligible[0].id;
    } else if (!validValues.includes(state.stylistChoice)) {
      state.stylistChoice = "any";
    }
    els.stylistSelect.value = state.stylistChoice;

    if (els.stylistPillGroup) {
      els.stylistPillGroup.innerHTML = pills
        .map((p) => {
          const active = state.stylistChoice === p.id;
          return `<button type="button" class="date-chip ${active ? "active" : ""}" data-stylist-choice="${p.id}">${p.label}</button>`;
        })
        .join("");
    }
  }

  function renderQuickDateChips() {
    const today = new Date();
    const chips = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const str = ENGINE.toLocalDateStr(d);
      const label =
        i === 0
          ? "Today"
          : i === 1
          ? "Tomorrow"
          : d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
      chips.push({ str, label });
    }

    els.quickDateChips.innerHTML = chips
      .map(
        (c) => `
        <button type="button" class="date-chip ${state.dateStr === c.str ? "active" : ""}" data-date="${c.str}">
          ${c.label}
        </button>
      `
      )
      .join("");
  }

  function renderSlots() {
    const { totalDuration } = getTotals();

    if (totalDuration === 0) {
      els.slotWindowHint.textContent = "Select at least one service in Step 02 to view matching time slots.";
      els.timeSlotGrid.innerHTML = `
        <div class="col-12 text-muted-light small py-3">
          <i class="bi bi-arrow-up-circle text-gold me-1"></i> Choose a service above to calculate duration and unlock available slots.
        </div>
      `;
      state.selectedStartMin = null;
      state.assignedSlotMeta = null;
      els.assignedSlotBanner.classList.add("d-none");
      return;
    }

    const result = ENGINE.computeSlots({
      branchId: state.branchId,
      gender: state.gender,
      stylistChoice: state.stylistChoice,
      dateStr: state.dateStr,
      totalDuration
    });

    els.slotWindowHint.innerHTML = `Showing slots for <strong>${ENGINE.formatDuration(totalDuration)}</strong> within <strong>${result.windowLabel}</strong>.`;

    if (result.slots.length === 0) {
      els.timeSlotGrid.innerHTML = `
        <div class="text-warning small py-3" style="grid-column: 1 / -1;">
          <i class="bi bi-exclamation-triangle me-1"></i> No remaining slots left for today. Please select Tomorrow or a future date!
        </div>
      `;
      state.selectedStartMin = null;
      state.assignedSlotMeta = null;
      els.assignedSlotBanner.classList.add("d-none");
      return;
    }

    // Validate previously selectedStartMin against current slots
    const matchingSelected = result.slots.find(
      (sl) => sl.startMin === state.selectedStartMin && sl.status === "available"
    );
    if (!matchingSelected) {
      state.selectedStartMin = null;
      state.assignedSlotMeta = null;
    } else {
      state.assignedSlotMeta = matchingSelected;
    }

    els.timeSlotGrid.innerHTML = result.slots
      .map((slot) => {
        const startLabel = ENGINE.minutesToTimeStr(slot.startMin);
        const endLabel = ENGINE.minutesToTimeStr(slot.endMin);
        const isSelected = state.selectedStartMin === slot.startMin && slot.status === "available";

        let cls = "slot-btn";
        let sub = `to ${endLabel}`;
        let disabledAttr = "";

        if (slot.status === "booked") {
          cls += " booked";
          sub = "Occupied";
          disabledAttr = "disabled";
        } else if (slot.status === "overflow") {
          cls += " overflow";
          sub = "Past close";
          disabledAttr = "disabled";
        } else if (isSelected) {
          cls += " selected";
          sub = slot.assignedStylist ? `w/ ${slot.assignedStylist.name}` : sub;
        } else {
          sub = slot.assignedStylist ? `${slot.assignedStylist.name}` : sub;
        }

        return `
          <button type="button"
                  class="${cls}"
                  data-start-min="${slot.startMin}"
                  title="${slot.reason || `Slot ${startLabel} – ${endLabel}`}"
                  ${disabledAttr}>
            ${startLabel}
            <span class="slot-sub">${sub}</span>
          </button>
        `;
      })
      .join("");

    renderAssignedSlotBanner();
  }

  function renderAssignedSlotBanner() {
    if (!state.assignedSlotMeta) {
      els.assignedSlotBanner.classList.add("d-none");
      return;
    }
    const { startMin, endMin, assignedStylist } = state.assignedSlotMeta;
    const { totalDuration } = getTotals();

    els.assignedSlotBanner.classList.remove("d-none");
    els.assignedSlotBanner.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <div class="x-small text-uppercase text-gold fw-bold letter-spacing-1">Assigned Appointment Window</div>
          <div class="fs-5 font-serif fw-bold text-champagne">
            ${ENGINE.minutesToTimeStr(startMin)} – ${ENGINE.minutesToTimeStr(endMin)}
            <span class="small text-gold fw-normal ms-1">(${ENGINE.formatDuration(totalDuration)})</span>
          </div>
        </div>
        <div class="text-md-end">
          <div class="small text-champagne">Assigned Stylist: <strong class="text-gold">${assignedStylist.name}</strong></div>
          <div class="x-small text-muted-light">${ENGINE.formatFriendlyDate(state.dateStr)}</div>
        </div>
      </div>
    `;
  }

  function renderSummary() {
    const { selected, totalPrice, totalDuration, hasHairColour } = getTotals();
    const branchObj = DATA.branches.find((b) => b.id === state.branchId);

    els.summaryGender.textContent = state.gender === "women" ? "Women (Ladies' Lounge)" : "Men";
    els.summaryBranch.textContent = branchObj ? branchObj.name : "—";

    if (state.assignedSlotMeta && state.assignedSlotMeta.assignedStylist) {
      els.summaryStylist.textContent = state.assignedSlotMeta.assignedStylist.name;
    } else if (state.stylistChoice === "any") {
      els.summaryStylist.textContent = "Any Available";
    } else {
      const st = DATA.staff.find((s) => s.id === state.stylistChoice);
      els.summaryStylist.textContent = st ? st.name : "—";
    }

    els.summaryDate.textContent = ENGINE.formatFriendlyDate(state.dateStr);
    els.summarySlot.textContent = state.assignedSlotMeta
      ? `${ENGINE.minutesToTimeStr(state.assignedSlotMeta.startMin)} – ${ENGINE.minutesToTimeStr(state.assignedSlotMeta.endMin)}`
      : "Pick a slot in Step 04";

    els.summaryCount.textContent = selected.length;
    els.summaryDuration.textContent = ENGINE.formatDuration(totalDuration);
    els.summaryTotal.textContent = `₹${totalPrice.toLocaleString("en-IN")}`;

    if (selected.length === 0) {
      els.summaryServiceList.innerHTML = `<span class="text-muted-light">No services added yet.</span>`;
    } else {
      els.summaryServiceList.innerHTML = selected
        .map(
          (s) => `
          <div class="d-flex justify-content-between align-items-center mb-1">
            <span>${s.name} <span class="xx-small text-muted-light">(${s.duration}m)</span></span>
            <span class="text-champagne fw-semibold">₹${s.price}</span>
          </div>
        `
        )
        .join("");
    }

    els.summaryColourDisclaimer.classList.toggle("d-none", !hasHairColour);

    // Update top menu summary pill & mobile sticky bar
    els.menuSelectedSummary.textContent = `${selected.length} service${selected.length === 1 ? "" : "s"} (${ENGINE.formatDuration(totalDuration)} • ₹${totalPrice.toLocaleString("en-IN")})`;
    els.mobileStickyMeta.textContent = `${selected.length} service${selected.length === 1 ? "" : "s"} • ${ENGINE.formatDuration(totalDuration)}`;
    els.mobileStickyTotal.textContent = `₹${totalPrice.toLocaleString("en-IN")}`;

    // Update My Bookings Count
    els.myBookingsCount.textContent = ENGINE.getUserBookings().length;
  }

  function refreshAll(triggerSource = false) {
    enforceBranchAndGenderRules(triggerSource);
    renderServicesCatalog();
    renderBookingServiceSelector();
    renderStylistDropdown();
    renderQuickDateChips();
    renderSlots();
    renderSummary();
  }

  function toggleService(serviceId) {
    const svc = DATA.services.find((s) => s.id === serviceId);
    if (!svc) return;

    const idx = state.selectedServiceIds.indexOf(serviceId);
    if (idx > -1) {
      state.selectedServiceIds.splice(idx, 1);
      showToast(`Removed "${svc.name}".`);
    } else {
      // Auto-adapt gender/branch if user adds a gender-specific service from menu/combo
      if (svc.gender === "women" && state.gender !== "women") {
        state.gender = "women";
        state.branchId = "main";
        showToast(`Switched to Ladies' Lounge @ Main Branch for "${svc.name}".`);
      } else if (svc.gender === "men" && state.gender !== "men") {
        state.gender = "men";
        showToast(`Switched to Men's Grooming for "${svc.name}".`);
      } else {
        showToast(`Added "${svc.name}" (${svc.duration} mins • ₹${svc.price}).`);
      }
      state.selectedServiceIds.push(serviceId);
    }
    refreshAll(true);
  }

  function autoAssignEarliestSlot() {
    const { totalDuration } = getTotals();
    if (totalDuration === 0) {
      showToast("Please select at least one service first.");
      return;
    }
    const result = ENGINE.computeSlots({
      branchId: state.branchId,
      gender: state.gender,
      stylistChoice: state.stylistChoice,
      dateStr: state.dateStr,
      totalDuration
    });
    const firstAvail = result.slots.find((s) => s.status === "available");
    if (!firstAvail) {
      showToast("No available slots on this date. Try another date!");
      return;
    }
    state.selectedStartMin = firstAvail.startMin;
    state.assignedSlotMeta = firstAvail;
    renderSlots();
    renderSummary();
    showToast(`Assigned ${ENGINE.minutesToTimeStr(firstAvail.startMin)} – ${ENGINE.minutesToTimeStr(firstAvail.endMin)} with ${firstAvail.assignedStylist.name}!`);
  }

  function renderMyBookingsModal() {
    const list = ENGINE.getUserBookings();
    if (list.length === 0) {
      els.myBookingsBody.innerHTML = `
        <div class="text-center py-4 text-muted-light">
          <i class="bi bi-calendar-x fs-1 text-gold d-block mb-2"></i>
          <p class="mb-2">You haven't booked any slots yet.</p>
          <button type="button" class="btn btn-gold btn-sm" data-bs-dismiss="modal">Book a Slot Now</button>
        </div>
      `;
      return;
    }

    els.myBookingsBody.innerHTML = list
      .slice()
      .reverse()
      .map((b) => {
        const branch = DATA.branches.find((br) => br.id === b.branchId);
        return `
          <div class="stylist-mini-card p-3 mb-3">
            <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
              <div>
                <span class="badge bg-gold text-dark me-2">${b.id}</span>
                <strong class="text-champagne">${ENGINE.formatFriendlyDate(b.date)}</strong>
                <span class="text-gold ms-2 fw-semibold">${ENGINE.minutesToTimeStr(b.startMin)} – ${ENGINE.minutesToTimeStr(b.endMin)}</span>
              </div>
              <button type="button" class="btn btn-outline-danger btn-sm cancel-booking-btn" data-booking-id="${b.id}">
                <i class="bi bi-trash me-1"></i>Cancel Slot
              </button>
            </div>
            <div class="small text-muted-light mb-1">
              <strong>Branch:</strong> ${branch ? branch.name : b.branchId} •
              <strong>Stylist:</strong> <span class="text-champagne">${b.stylistName}</span> •
              <strong>Duration:</strong> ${ENGINE.formatDuration(b.duration)}
            </div>
            <div class="small text-champagne">
              <strong>Services:</strong> ${b.services.join(", ")} — <strong class="text-gold">₹${b.totalPrice.toLocaleString("en-IN")}</strong>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    els.bookingFormError.classList.add("d-none");

    const { selected, totalPrice, totalDuration } = getTotals();
    if (selected.length === 0) {
      els.bookingFormError.textContent = "Please select at least one salon service in Step 02.";
      els.bookingFormError.classList.remove("d-none");
      return;
    }

    if (!state.assignedSlotMeta) {
      els.bookingFormError.textContent = "Please select an available time slot in Step 04 (or click Auto-Assign Earliest Slot).";
      els.bookingFormError.classList.remove("d-none");
      return;
    }

    const name = els.customerName.value.trim();
    const phone = els.customerPhone.value.trim().replace(/\D/g, "");
    const notes = els.customerNotes.value.trim();

    if (name.length < 2) {
      els.bookingFormError.textContent = "Please enter your full name.";
      els.bookingFormError.classList.remove("d-none");
      els.customerName.focus();
      return;
    }

    if (phone.length !== 10) {
      els.bookingFormError.textContent = "Please enter a valid 10-digit mobile number.";
      els.bookingFormError.classList.remove("d-none");
      els.customerPhone.focus();
      return;
    }

    const branchObj = DATA.branches.find((b) => b.id === state.branchId);
    const assignedStylist = state.assignedSlotMeta.assignedStylist;

    const record = ENGINE.createBooking({
      branchId: state.branchId,
      gender: state.gender,
      stylistId: assignedStylist.id,
      stylistName: assignedStylist.name,
      date: state.dateStr,
      startMin: state.assignedSlotMeta.startMin,
      endMin: state.assignedSlotMeta.endMin,
      duration: totalDuration,
      services: selected.map((s) => s.name),
      totalPrice,
      customerName: name,
      customerPhone: phone,
      notes
    });

    const startStr = ENGINE.minutesToTimeStr(record.startMin);
    const endStr = ENGINE.minutesToTimeStr(record.endMin);
    const friendlyDate = ENGINE.formatFriendlyDate(record.date);

    els.confirmationPassBody.innerHTML = `
      <div class="text-center mb-3">
        <div class="badge bg-gold text-dark px-3 py-2 fs-6 mb-2">${record.id}</div>
        <h4 class="font-serif text-champagne mb-1">Confirmed for ${record.customerName}</h4>
        <div class="small text-gold">${friendlyDate} • ${startStr} – ${endStr} (${ENGINE.formatDuration(record.duration)})</div>
      </div>

      <div class="stylist-mini-card p-3 mb-3 small">
        <div class="d-flex justify-content-between mb-2">
          <span class="text-muted-light">Branch</span>
          <strong class="text-champagne text-end">${branchObj.name}</strong>
        </div>
        <div class="d-flex justify-content-between mb-2">
          <span class="text-muted-light">Assigned Stylist</span>
          <strong class="text-gold">${record.stylistName}</strong>
        </div>
        <div class="d-flex justify-content-between mb-2">
          <span class="text-muted-light">Services</span>
          <span class="text-champagne text-end">${record.services.join(", ")}</span>
        </div>
        <div class="d-flex justify-content-between pt-2 border-top border-gold-subtle">
          <span class="text-champagne fw-semibold">Total Estimate</span>
          <strong class="text-gold fs-5">₹${record.totalPrice.toLocaleString("en-IN")}/-</strong>
        </div>
      </div>

      <div class="d-flex justify-content-between align-items-center small">
        <a href="${branchObj.mapsUrl}" target="_blank" rel="noopener noreferrer" class="text-gold text-decoration-none">
          <i class="bi bi-geo-alt-fill me-1"></i>Directions to Branch
        </a>
        <a href="tel:+919945088457" class="text-champagne text-decoration-none">
          <i class="bi bi-telephone me-1 text-gold"></i>Ravi Kumar: 99450 88457
        </a>
      </div>
    `;

    const waText = encodeURIComponent(
      `Hello Fusion Unisex Salon! Booking ID: ${record.id}\n` +
      `Name: ${record.customerName} (${record.customerPhone})\n` +
      `Branch: ${branchObj.name}\n` +
      `Stylist: ${record.stylistName}\n` +
      `Date & Slot: ${friendlyDate}, ${startStr} - ${endStr} (${ENGINE.formatDuration(record.duration)})\n` +
      `Services: ${record.services.join(", ")}\n` +
      `Est. Total: ₹${record.totalPrice}/-`
    );
    els.whatsappConfirmLink.href = `https://wa.me/919945088457?text=${waText}`;

    if (!successModalInstance) {
      successModalInstance = new bootstrap.Modal(document.getElementById("bookingSuccessModal"));
    }
    successModalInstance.show();

    state.selectedStartMin = null;
    state.assignedSlotMeta = null;
    els.customerNotes.value = "";
    refreshAll(false);
  }

  function bindEvents() {
    // Filter Tabs
    els.filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        els.filterTabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        state.activeFilter = tab.dataset.filter;
        renderServicesCatalog();
      });
    });

    // Menu Grid Toggle
    els.servicesGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".toggle-menu-svc-btn");
      if (!btn) return;
      toggleService(btn.dataset.serviceId);
    });

    // Quick Combo Buttons & Ladies Jump
    document.querySelectorAll(".quick-book-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const svcId = btn.dataset.serviceId;
        const targetGender = btn.dataset.gender;
        state.gender = targetGender;
        if (targetGender === "women") state.branchId = "main";
        if (!state.selectedServiceIds.includes(svcId)) {
          state.selectedServiceIds.push(svcId);
        }
        refreshAll(true);
        document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
        showToast("Combo added! Pick your preferred time slot below.");
      });
    });

    document.getElementById("bookWomenJumpBtn").addEventListener("click", () => {
      state.gender = "women";
      state.branchId = "main";
      if (!state.selectedServiceIds.some((id) => {
        const s = DATA.services.find((x) => x.id === id);
        return s && s.gender === "women";
      })) {
        state.selectedServiceIds = ["women-haircut-blowdry"];
      }
      refreshAll(true);
      document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
    });

    // Branch & Stylist Jump Buttons
    document.querySelectorAll(".select-branch-jump").forEach((btn) => {
      btn.addEventListener("click", () => {
        const branch = btn.dataset.branch;
        if (branch === "circle" && state.gender === "women") {
          state.gender = "men";
          showToast("Switched to Men's Studio for Bommasandra Circle Branch.");
        }
        state.branchId = branch;
        state.stylistChoice = "any";
        refreshAll(true);
        document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
      });
    });

    document.querySelectorAll(".select-stylist-jump").forEach((btn) => {
      btn.addEventListener("click", () => {
        const branch = btn.dataset.branch;
        const stylist = btn.dataset.stylist;
        if (branch === "circle" && state.gender === "women") {
          state.gender = "men";
        }
        state.branchId = branch;
        state.stylistChoice = stylist;
        refreshAll(true);
        document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
      });
    });

    // Gender & Branch Radio Changes
    [els.genderMen, els.genderWomen].forEach((radio) => {
      radio.addEventListener("change", (e) => {
        state.gender = e.target.value;
        state.selectedStartMin = null;
        refreshAll(true);
      });
    });

    [els.branchMain, els.branchCircle].forEach((radio) => {
      radio.addEventListener("change", (e) => {
        state.branchId = e.target.value;
        state.stylistChoice = "any";
        state.selectedStartMin = null;
        refreshAll(true);
      });
    });

    // Booking Service Pills
    els.bookingServiceSelector.addEventListener("click", (e) => {
      const pill = e.target.closest(".booking-svc-pill");
      if (!pill) return;
      toggleService(pill.dataset.serviceId);
    });
    els.bookingServiceSelector.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const pill = e.target.closest(".booking-svc-pill");
      if (!pill) return;
      e.preventDefault();
      toggleService(pill.dataset.serviceId);
    });

    els.clearServicesBtn.addEventListener("click", () => {
      state.selectedServiceIds = [];
      state.selectedStartMin = null;
      state.assignedSlotMeta = null;
      refreshAll(false);
    });

    // Stylist Select & Pills
    els.stylistSelect.addEventListener("change", (e) => {
      state.stylistChoice = e.target.value;
      state.selectedStartMin = null;
      renderStylistDropdown();
      renderSlots();
      renderSummary();
    });

    if (els.stylistPillGroup) {
      els.stylistPillGroup.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-stylist-choice]");
        if (!btn) return;
        state.stylistChoice = btn.dataset.stylistChoice;
        state.selectedStartMin = null;
        renderStylistDropdown();
        renderSlots();
        renderSummary();
      });
    }

    // Date Input & Quick Chips
    els.bookingDateInput.min = ENGINE.getTodayDateStr();
    els.bookingDateInput.value = state.dateStr;
    els.bookingDateInput.addEventListener("change", (e) => {
      if (!e.target.value) return;
      state.dateStr = e.target.value;
      state.selectedStartMin = null;
      renderQuickDateChips();
      renderSlots();
      renderSummary();
    });

    els.quickDateChips.addEventListener("click", (e) => {
      const chip = e.target.closest(".date-chip");
      if (!chip) return;
      state.dateStr = chip.dataset.date;
      els.bookingDateInput.value = state.dateStr;
      state.selectedStartMin = null;
      renderQuickDateChips();
      renderSlots();
      renderSummary();
    });

    // Slot Selection
    els.timeSlotGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".slot-btn");
      if (!btn || btn.disabled) return;
      const startMin = Number(btn.dataset.startMin);
      state.selectedStartMin = startMin;
      renderSlots();
      renderSummary();
    });

    els.autoAssignSlotBtn.addEventListener("click", autoAssignEarliestSlot);

    // Form Submit
    els.bookingForm.addEventListener("submit", handleFormSubmit);

    // My Bookings Modal
    document.getElementById("myBookingsModal").addEventListener("show.bs.modal", renderMyBookingsModal);

    els.myBookingsBody.addEventListener("click", (e) => {
      const btn = e.target.closest(".cancel-booking-btn");
      if (!btn) return;
      ENGINE.cancelBooking(btn.dataset.bookingId);
      renderMyBookingsModal();
      renderSlots();
      renderSummary();
      showToast("Appointment cancelled and slot released.");
    });
  }

  function init() {
    ENGINE.seedInitialBookingsIfNeeded();
    document.getElementById("footerYear").textContent = new Date().getFullYear();
    bindEvents();
    refreshAll(false);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
