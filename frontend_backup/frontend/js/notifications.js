/* ==========================================================================
   RAISE IT — notifications.js
   Renders notification cards from a data store (localStorage-backed, ready
   to be swapped for a Django REST endpoint), and wires up search, filters,
   and read/delete actions.
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "raiseit_notifications";

  const ICONS = {
    assigned: "fa-clipboard-list",
    escalated: "fa-triangle-exclamation",
    resolved: "fa-circle-check",
    reply: "fa-comments",
    system: "fa-screwdriver-wrench",
    login: "fa-shield-halved"
  };

  const STATUS_BADGE = {
    assigned: { label: "Assigned", cls: "badge-info" },
    escalated: { label: "Escalated", cls: "badge-danger" },
    resolved: { label: "Resolved", cls: "badge-success" },
    reply: { label: "Reply", cls: "badge-info" },
    system: { label: "System", cls: "badge-warning" },
    login: { label: "Security", cls: "badge-neutral" }
  };

  const DEFAULT_NOTIFICATIONS = [
    {
      id: "n1", type: "assigned",
      title: "New complaint assigned",
      desc: "Complaint #GRV-2401 (broken streetlight, Ward 6) has been assigned to you.",
      date: "31 Jul 2026", time: "09:14 AM", read: false
    },
    {
      id: "n2", type: "escalated",
      title: "Complaint escalated",
      desc: "Complaint #GRV-2388 (drainage overflow, Ward 3) was escalated after 48 hours with no action.",
      date: "30 Jul 2026", time: "05:42 PM", read: false
    },
    {
      id: "n3", type: "resolved",
      title: "Complaint resolved",
      desc: "Complaint #GRV-2350 (garbage collection delay, Ward 9) was marked resolved by the sanitation team.",
      date: "30 Jul 2026", time: "01:05 PM", read: true
    },
    {
      id: "n4", type: "reply",
      title: "Citizen replied",
      desc: "Lakshmi Devi added a comment on complaint #GRV-2401 with an updated photo.",
      date: "29 Jul 2026", time: "11:27 AM", read: false
    },
    {
      id: "n5", type: "system",
      title: "System maintenance",
      desc: "Raise It will undergo scheduled maintenance on 2 Aug 2026 from 1:00 AM to 3:00 AM.",
      date: "28 Jul 2026", time: "07:00 PM", read: true
    },
    {
      id: "n6", type: "login",
      title: "Login alert",
      desc: "A new sign-in to your officer account was detected from a Chrome browser in Siddipet.",
      date: "27 Jul 2026", time: "08:52 AM", read: false
    }
  ];

  let notifications = [];
  let activeFilter = "all";
  let searchTerm = "";

  /* ---------------------- Persistence ---------------------- */
  function load() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      notifications = Array.isArray(stored) ? stored : DEFAULT_NOTIFICATIONS.slice();
    } catch (e) {
      notifications = DEFAULT_NOTIFICATIONS.slice();
    }
    if (!Array.isArray(notifications) || notifications.length === 0 && localStorage.getItem(STORAGE_KEY) === null) {
      notifications = DEFAULT_NOTIFICATIONS.slice();
    }
    save(false);
  }

  function save(refreshBadge) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    if (refreshBadge !== false) updateBadge();
  }

  function updateBadge() {
    const pill = document.getElementById("notifTotalPill");
    if (pill) pill.textContent = String(notifications.filter(function (n) { return !n.read; }).length);
    const topbarBadge = document.querySelector('[data-role="notif-count"]');
    if (topbarBadge) {
      const unread = notifications.filter(function (n) { return !n.read; }).length;
      topbarBadge.textContent = unread > 9 ? "9+" : String(unread);
      topbarBadge.style.display = unread > 0 ? "flex" : "none";
    }
  }

  /* ---------------------- Rendering ---------------------- */
  function matchesFilter(n) {
    if (activeFilter === "all") return true;
    if (activeFilter === "unread") return !n.read;
    if (activeFilter === "resolved") return n.type === "resolved";
    if (activeFilter === "escalated") return n.type === "escalated";
    return true;
  }

  function matchesSearch(n) {
    if (!searchTerm) return true;
    const haystack = (n.title + " " + n.desc).toLowerCase();
    return haystack.includes(searchTerm.toLowerCase());
  }

  function render() {
    const list = document.getElementById("notifList");
    const emptyState = document.getElementById("notifEmptyState");
    const template = document.getElementById("notifCardTemplate");
    if (!list || !template) return;

    list.innerHTML = "";

    const visible = notifications.filter(function (n) { return matchesFilter(n) && matchesSearch(n); });

    if (visible.length === 0) {
      emptyState.hidden = false;
      list.hidden = true;
      // Tailor empty-state copy for search vs. genuinely empty inbox
      const heading = emptyState.querySelector("h3");
      const body = emptyState.querySelector("p");
      if (notifications.length === 0) {
        heading.textContent = "No notifications";
        body.textContent = "You're all caught up. New complaint activity will show up here as it happens.";
      } else {
        heading.textContent = "No matching notifications";
        body.textContent = "Try a different search term or switch filters.";
      }
      updateBadge();
      return;
    }

    emptyState.hidden = true;
    list.hidden = false;

    visible.forEach(function (n) {
      const node = template.content.cloneNode(true);
      const card = node.querySelector(".notif-card");
      card.dataset.id = n.id;
      card.dataset.type = n.type;
      if (!n.read) card.classList.add("is-unread");

      card.querySelector(".notif-card__icon i").className = "fa-solid " + (ICONS[n.type] || "fa-bell");
      card.querySelector(".notif-card__title").textContent = n.title;
      card.querySelector(".notif-card__desc").textContent = n.desc;
      card.querySelector(".notif-card__date span").textContent = n.date;
      card.querySelector(".notif-card__time span").textContent = n.time;

      const statusEl = card.querySelector(".notif-card__status");
      const statusInfo = STATUS_BADGE[n.type] || { label: "Update", cls: "badge-neutral" };
      statusEl.textContent = n.read ? statusInfo.label : "Unread";
      statusEl.className = "badge notif-card__status " + (n.read ? statusInfo.cls : "badge-danger");

      const readBtn = card.querySelector(".notif-card__read-btn");
      if (n.read) {
        readBtn.style.display = "none";
      } else {
        readBtn.addEventListener("click", function () { markAsRead(n.id); });
      }

      card.querySelector(".notif-card__delete-btn").addEventListener("click", function () { deleteNotification(n.id, card); });

      list.appendChild(node);
    });

    updateBadge();
  }

  /* ---------------------- Actions ---------------------- */
  function markAsRead(id) {
    const n = notifications.find(function (x) { return x.id === id; });
    if (n) n.read = true;
    save();
    render();
    window.RaiseIt && window.RaiseIt.showToast("Marked as read", "The notification was updated.");
  }

  function markAllRead() {
    if (notifications.length === 0) return;
    notifications.forEach(function (n) { n.read = true; });
    save();
    render();
    window.RaiseIt && window.RaiseIt.showToast("All caught up", "Every notification is now marked as read.");
  }

  function deleteNotification(id, cardEl) {
    if (cardEl) cardEl.classList.add("removing");
    setTimeout(function () {
      notifications = notifications.filter(function (n) { return n.id !== id; });
      save();
      render();
    }, 180);
  }

  function clearAll() {
    if (notifications.length === 0) return;
    const confirmed = window.confirm("Clear all notifications? This cannot be undone.");
    if (!confirmed) return;
    notifications = [];
    save();
    render();
    window.RaiseIt && window.RaiseIt.showToast("Notifications cleared", "Your notification list is now empty.");
  }

  /* ---------------------- Wiring ---------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    load();
    render();

    const searchInput = document.getElementById("notifSearch");
    searchInput && searchInput.addEventListener("input", function (e) {
      searchTerm = e.target.value.trim();
      render();
    });

    document.querySelectorAll(".filter-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        document.querySelectorAll(".filter-chip").forEach(function (c) {
          c.classList.remove("active");
          c.setAttribute("aria-selected", "false");
        });
        chip.classList.add("active");
        chip.setAttribute("aria-selected", "true");
        activeFilter = chip.dataset.filter;
        render();
      });
    });

    const markAllBtn = document.getElementById("markAllReadBtn");
    markAllBtn && markAllBtn.addEventListener("click", markAllRead);

    const clearBtn = document.getElementById("clearAllBtn");
    clearBtn && clearBtn.addEventListener("click", clearAll);
  });
})();
