// ===== DOM ELEMENTS =====
const form = document.getElementById("receipt-form");
const receiptList = document.getElementById("receipt-list");
const saveBtn = document.getElementById("save-btn");
const cancelBtn = document.getElementById("cancel-btn");
const emptyState = document.getElementById("empty-state");
const themeToggleBtn = document.getElementById("theme-toggle");

// Sidebar elements
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebar-overlay");
const menuToggleBtn = document.getElementById("menu-toggle");
const navLinks = document.querySelectorAll(".nav-link");

// ===== STATE =====
let receipts = [];
let currentView = 'home';

// ===== VIEW MANAGEMENT =====
function showView(section) {
  // Hide all sections first
  document.querySelectorAll('.content-section').forEach(el => el.hidden = true);
  
  // Show the requested section
  if (section === 'home') {
    // For home view, show both add receipt form and receipt list
    document.getElementById('section-add-receipt').hidden = false;
    document.getElementById('section-receipts-list').hidden = false;
  } else {
    const sectionElement = document.getElementById(`section-${section}`);
    if (sectionElement) {
      sectionElement.hidden = false;
    }
  }
  
  currentView = section;
  
  // Update active state in navigation
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.getAttribute('data-section') === section) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// ===== LOCALSTORAGE FUNCTIONS =====
// Load receipts from browser localStorage
function loadReceipts() {
  const stored = localStorage.getItem("receipts");
  receipts = stored ? JSON.parse(stored) : [];
}

// Save receipts to browser localStorage
function saveReceipts() {
  localStorage.setItem("receipts", JSON.stringify(receipts));
}

// ===== DARK MODE TOGGLE =====
// Apply dark or light theme
function applyTheme(theme) {
  if (theme === "dark") {
    document.body.classList.add("dark-theme");
  } else {
    document.body.classList.remove("dark-theme");
  }
}

// Initialize theme from localStorage or default to light
function initTheme() {
  const savedTheme = localStorage.getItem("theme") || "light";
  applyTheme(savedTheme);
  themeToggleBtn.textContent = savedTheme === "dark" ? "☀️" : "🌙";
}

// Toggle theme on button click
themeToggleBtn.addEventListener("click", function () {
  // Toggle between light and dark modes and keep settings in sync
  const current = localStorage.getItem('theme') || 'light';
  const theme = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', theme);
  applyTheme(theme);
  themeToggleBtn.textContent = theme === 'dark' ? '☀️' : '🌙';

  // Update settings radio if present
  const radio = document.querySelector(`input[name="settings-theme"][value="${theme}"]`);
  if (radio) radio.checked = true;
});

// ===== SIDEBAR NAVIGATION =====
// Check if we're on mobile/tablet (where sidebar should be togglable)
function isMobileOrTablet() {
  return window.innerWidth < 1024;
}

// Open sidebar
function openSidebar() {
  if (!sidebar || !sidebarOverlay) return;
  
  sidebar.classList.add("open");
  sidebarOverlay.classList.add("active");
  document.body.classList.add("sidebar-open");
  
  // Save state to localStorage (only on mobile/tablet)
  if (isMobileOrTablet()) {
    localStorage.setItem("sidebarOpen", "true");
  }
}

// Close sidebar
function closeSidebar() {
  if (!sidebar || !sidebarOverlay) return;
  
  sidebar.classList.remove("open");
  sidebarOverlay.classList.remove("active");
  document.body.classList.remove("sidebar-open");
  
  // Save state to localStorage (only on mobile/tablet)
  if (isMobileOrTablet()) {
    localStorage.setItem("sidebarOpen", "false");
  }
}

// Toggle sidebar
function toggleSidebar() {
  if (!sidebar) return;
  
  if (sidebar.classList.contains("open")) {
    closeSidebar();
  } else {
    openSidebar();
  }
}

// Initialize sidebar state
function initSidebar() {
  if (!sidebar) return;
  
  // On desktop (≥1024px), sidebar is always visible by CSS
  if (window.innerWidth >= 1024) {
    // Ensure sidebar is open on desktop
    sidebar.classList.add("open");
    return;
  }
  
  // On mobile/tablet, check localStorage for saved state
  const savedState = localStorage.getItem("sidebarOpen");
  if (savedState === "true") {
    openSidebar();
  } else {
    closeSidebar();
  }
}

// Hamburger menu button click handler
if (menuToggleBtn) {
  menuToggleBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    toggleSidebar();
  });
}

// Overlay click closes sidebar
if (sidebarOverlay) {
  sidebarOverlay.addEventListener("click", function () {
    closeSidebar();
  });
}

// Close sidebar when navigation link is clicked (mobile/tablet only)
// This maximizes content screen space on smaller devices
navLinks.forEach(link => {
  link.addEventListener("click", function (e) {
    // Prevent default anchor behavior if needed
    e.preventDefault();
    
    // Get the section target from data attribute
    const section = link.getAttribute("data-section");
    
    // Show the selected section
    showView(section);
    
    // Update URL hash
    window.location.hash = section;
    
    // Auto-close sidebar on mobile/tablet to maximize content view
    if (isMobileOrTablet() && sidebar && sidebar.classList.contains("open")) {
      // Small delay ensures smooth transition if view changes
      setTimeout(() => {
        closeSidebar();
      }, 150);
    }
  });
});

// Close sidebar on Escape key
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && sidebar && sidebar.classList.contains("open") && isMobileOrTablet()) {
    closeSidebar();
  }
});

// Handle window resize - reset sidebar state appropriately
window.addEventListener("resize", function () {
  if (window.innerWidth >= 1024) {
    // Desktop: sidebar always visible, remove mobile classes
    if (sidebar) sidebar.classList.add("open");
    document.body.classList.remove("sidebar-open");
    if (sidebarOverlay) sidebarOverlay.classList.remove("active");
  } else {
    // Mobile/Tablet: maintain or close sidebar based on state
    initSidebar();
  }
});

// ===== RENDER RECEIPT LIST =====
// Dynamically render all receipts in the list
function renderReceiptList() {
  receiptList.innerHTML = "";
  
  if (receipts.length === 0) {
    emptyState.hidden = false;
    return;
  }
  
  emptyState.hidden = true;
  
  receipts.forEach((receipt, index) => {
    const li = document.createElement("li");
    li.className = "receipt-item";
    
    // Format amount to 2 decimal places
    const amount = parseFloat(receipt.amount || 0).toFixed(2);
    
    li.innerHTML = `
      <div class="receipt-details">
        <strong>${receipt.date} - $${amount}</strong>
        <br>
        ${receipt.category || "Uncategorized"} | ${receipt.store}
        <br>
        <small>${receipt.notes || "No notes"}</small>
      </div>
      <div class="receipt-actions">
        <button class="edit-btn" data-index="${index}">Edit</button>
        <button class="delete-btn" data-index="${index}">Delete</button>
      </div>
    `;
    
    // Attach event listeners for edit and delete buttons
    const editBtn = li.querySelector(".edit-btn");
    const deleteBtn = li.querySelector(".delete-btn");
    
    editBtn.addEventListener("click", () => editReceipt(index));
    deleteBtn.addEventListener("click", () => deleteReceipt(index));
    
    receiptList.appendChild(li);
  });
}

// ===== FORM HANDLING =====
// Handle form submission - save new receipt or update existing
form.addEventListener("submit", function (e) {
  if (!form) return;
  e.preventDefault();
  
  // Get form values
  const receiptData = {
    date: document.getElementById("date").value,
    amount: document.getElementById("amount").value,
    category: document.getElementById("category").value,
    store: document.getElementById("store").value,
    notes: document.getElementById("notes").value
  };
  
  // Check if editing existing receipt (by checking hidden id field)
  const receiptId = document.getElementById("receipt-id").value;
  
  if (receiptId !== "") {
    // Update existing receipt
    receipts[parseInt(receiptId)] = receiptData;
  } else {
    // Add new receipt
    receipts.push(receiptData);
  }
  
  // Save to localStorage
  saveReceipts();
  
  // Update the displayed list and analytics
  renderReceiptList();
  updateAnalytics();
  
  // Reset form
  form.reset();
  saveBtn.textContent = "Add Receipt";
  cancelBtn.hidden = true;
  document.getElementById("receipt-id").value = "";
});

// Edit receipt - populate form with receipt data
function editReceipt(index) {
  const receipt = receipts[index];
  
  document.getElementById("date").value = receipt.date || "";
  document.getElementById("amount").value = receipt.amount || "";
  document.getElementById("category").value = receipt.category || "";
  document.getElementById("store").value = receipt.store || "";
  document.getElementById("notes").value = receipt.notes || "";
  document.getElementById("receipt-id").value = String(index);
  
  saveBtn.textContent = "Update Receipt";
  cancelBtn.hidden = false;
}

// Delete receipt
function deleteReceipt(index) {
  if (confirm("Are you sure you want to delete this receipt?")) {
    receipts.splice(index, 1);
    saveReceipts();
    renderReceiptList();
    updateAnalytics();
  }
}

// Cancel edit - reset form
cancelBtn.addEventListener("click", function () {
  form.reset();
  saveBtn.textContent = "Add Receipt";
  cancelBtn.hidden = true;
  document.getElementById("receipt-id").value = "";
});

// ===== ANALYTICS FUNCTIONS =====
function updateAnalytics() {
  const analyticsSection = document.getElementById('analytics-summary');
  const analyticsChart = document.getElementById('analytics-chart');
  
  if (!analyticsSection || !analyticsChart || !receipts.length) {
    if (analyticsSection) {
      analyticsSection.innerHTML = '<p>No receipts available for analysis.</p>';
    }
    return;
  }

  // Calculate total spending
  const total = receipts.reduce((sum, receipt) => sum + parseFloat(receipt.amount || 0), 0);
  
  // Calculate spending by category
  const categoryTotals = receipts.reduce((acc, receipt) => {
    const category = receipt.category || 'Uncategorized';
    acc[category] = (acc[category] || 0) + parseFloat(receipt.amount || 0);
    return acc;
  }, {});

  // Calculate store frequencies
  const storeCounts = receipts.reduce((acc, receipt) => {
    const store = receipt.store || 'Unknown';
    acc[store] = (acc[store] || 0) + 1;
    return acc;
  }, {});

  // Find most frequent store
  const mostFrequentStore = Object.entries(storeCounts)
    .sort(([,a], [,b]) => b - a)[0][0];

  // Format summary HTML
  const summaryHTML = `
    <div class="analytics-card">
      <h3>Total Spending</h3>
      <p class="analytics-value">$${total.toFixed(2)}</p>
    </div>
    <div class="analytics-grid">
      ${Object.entries(categoryTotals).map(([category, amount]) => `
        <div class="analytics-card">
          <h4>${category}</h4>
          <p class="analytics-value">$${amount.toFixed(2)}</p>
          <p class="analytics-percent">${((amount/total) * 100).toFixed(1)}%</p>
        </div>
      `).join('')}
    </div>
    <div class="analytics-card">
      <h3>Most Frequent Store</h3>
      <p>${mostFrequentStore} (${storeCounts[mostFrequentStore]} receipts)</p>
    </div>
  `;

  analyticsSection.innerHTML = summaryHTML;
}

// ===== SETTINGS HANDLING =====
function initSettings() {
  // Initialize settings UI to match saved preferences
  const savedTheme = localStorage.getItem('theme') || 'light';
  const radio = document.querySelector(`input[name="settings-theme"][value="${savedTheme}"]`);
  if (radio) radio.checked = true;

  // Listen for changes from the settings UI
  document.querySelectorAll('input[name="settings-theme"]').forEach(r => {
    r.addEventListener('change', function () {
      const theme = this.value;
      localStorage.setItem('theme', theme);
      applyTheme(theme);
      themeToggleBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
    });
  });
}

// ===== INITIALIZATION =====
// Initialize app on page load
function init() {
  initTheme();
  initSidebar();
  loadReceipts();
  renderReceiptList();
  updateAnalytics();
  initSettings();
  
  // Show initial view (home)
  showView('home');
  
  // Set active navigation based on hash or default to home
  const hash = window.location.hash.slice(1) || 'home';
  showView(hash);
}

// Run initialization when DOM is ready
init();
