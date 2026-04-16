/**
 * main.js — LakasGMS Landing Page JavaScript
 *
 * This file handles all interactive behavior:
 *   1. Dark / Light Theme Toggle
 *   2. Mobile Menu (Hamburger)
 *   3. Smooth Close on Mobile Link Click
 *   4. Scroll Animations (IntersectionObserver)
 *   5. Active Nav Link Highlight on Scroll
 *   6. Contact Form Submission Handler
 *   7. Footer Year Auto-update
 *
 * KEY CONCEPT: We wait for the DOM to fully load before running
 * any JavaScript. The 'DOMContentLoaded' event fires when the
 * HTML is parsed — before images and fonts load.
 */

document.addEventListener("DOMContentLoaded", () => {
  // ============================================================
  // HELPER: Select a single element (shorthand for querySelector)
  // ============================================================
  const qs = (selector) => document.querySelector(selector);
  const qsa = (selector) => document.querySelectorAll(selector);

  // ============================================================
  // 1. DARK / LIGHT THEME TOGGLE
  //
  // How it works:
  // - We read/write the "data-theme" attribute on <html>
  // - CSS variables automatically switch based on that attribute
  // - We save the user's preference to localStorage so it
  //   persists on their next visit
  // ============================================================

  const html = document.documentElement; // <html> element
  const themeToggle = qs("#themeToggle");

  // On page load, check if user has a saved preference
  const savedTheme = localStorage.getItem("lakas-theme");
  if (savedTheme) {
    html.setAttribute("data-theme", savedTheme);
  }

  themeToggle.addEventListener("click", () => {
    // Read the current theme
    const currentTheme = html.getAttribute("data-theme");

    // Toggle to the opposite theme
    const newTheme = currentTheme === "dark" ? "light" : "dark";

    // Apply the new theme to <html>
    html.setAttribute("data-theme", newTheme);

    // Save preference so it persists on next visit
    localStorage.setItem("lakas-theme", newTheme);
  });

  // ============================================================
  // 2. MOBILE MENU (HAMBURGER)
  //
  // How it works:
  // - Clicking the hamburger button toggles the .is-open class
  //   on both the button and the menu drawer
  // - CSS handles the actual show/hide and animation
  // - aria-expanded tells screen readers if the menu is open
  // ============================================================

  const hamburger = qs("#hamburger");
  const mobileMenu = qs("#mobileMenu");

  hamburger.addEventListener("click", () => {
    // Toggle .is-open on both elements
    hamburger.classList.toggle("is-open");
    mobileMenu.classList.toggle("is-open");

    // Update accessibility attribute
    const isOpen = mobileMenu.classList.contains("is-open");
    hamburger.setAttribute("aria-expanded", isOpen);
  });

  // ============================================================
  // 3. CLOSE MOBILE MENU WHEN A LINK IS CLICKED
  //
  // Without this, the menu stays open after the user taps a link.
  // We select all anchor tags inside the mobile menu and close
  // the menu when any of them is clicked.
  // ============================================================

  const mobileLinks = qsa(".mobile-link");

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => {
      hamburger.classList.remove("is-open");
      mobileMenu.classList.remove("is-open");
      hamburger.setAttribute("aria-expanded", false);
    });
  });

  // ============================================================
  // 4. SCROLL ANIMATIONS — IntersectionObserver
  //
  // IntersectionObserver watches elements and fires a callback
  // when they enter or leave the viewport.
  //
  // How it works:
  // - All elements with .fade-up start invisible (CSS)
  // - When they enter the viewport, we add .is-visible
  // - CSS transitions handle the actual animation
  //
  // threshold: 0.15 means the callback fires when 15% of the
  // element is visible.
  // ============================================================

  const fadeElements = qsa(".fade-up");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Element is in view — make it visible
          entry.target.classList.add("is-visible");

          // Once animated, stop observing to save performance
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15, // trigger when 15% of element is visible
    },
  );

  // Start observing each .fade-up element
  fadeElements.forEach((el) => observer.observe(el));

  // ============================================================
  // 5. ACTIVE NAV LINK HIGHLIGHT ON SCROLL
  //
  // As the user scrolls, we detect which section is in view
  // and highlight the corresponding nav link.
  //
  // How it works:
  // - We observe each section with IntersectionObserver
  // - When a section is intersecting, we find the matching
  //   nav link (by href matching the section's id) and add
  //   an .is-active class to it
  // ============================================================

  const sections = qsa("section[id]");
  const navLinks = qsa(".nav-links a");

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");

          // Remove active class from all links
          navLinks.forEach((link) => link.classList.remove("is-active"));

          // Add active class to the matching link
          const activeLink = qs(`.nav-links a[href="#${id}"]`);
          if (activeLink) activeLink.classList.add("is-active");
        }
      });
    },
    {
      // rootMargin: fire when section is near the top of viewport
      rootMargin: "-40% 0px -55% 0px",
    },
  );

  sections.forEach((section) => navObserver.observe(section));

  // Add styles for the active nav link dynamically
  // (could also go in CSS — kept here to show the connection)
  const styleTag = document.createElement("style");
  styleTag.textContent = `.nav-links a.is-active { color: var(--accent); }`;
  document.head.appendChild(styleTag);

  // ============================================================
  // 6. CONTACT FORM SUBMISSION HANDLER
  //
  // We intercept the default form submission (which would reload
  // the page) and instead show a success message.
  //
  // In a real project, you'd replace the console.log with a
  // fetch() call to send data to a backend API or service
  // like EmailJS, Formspree, etc.
  // ============================================================

  const contactForm = qs("#contactForm");
  const formFeedback = qs("#formFeedback");

  contactForm.addEventListener("submit", (event) => {
    // Prevent the browser from reloading the page
    event.preventDefault();

    // Collect form data into an object
    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData.entries());

    // Basic validation: check required fields are not empty
    if (!data.firstName || !data.lastName || !data.email) {
      formFeedback.textContent = "Please fill in all required fields.";
      formFeedback.className = "form-feedback error";
      return; // stop execution here
    }

    // In a real app, you'd send data to a server here:
    // fetch('/api/contact', { method: 'POST', body: JSON.stringify(data) })

    console.log("Form submitted:", data); // for development/debugging

    // Show success message
    formFeedback.textContent =
      "✓ Message sent! We'll get back to you within 24 hours.";
    formFeedback.className = "form-feedback success";

    // Reset the form fields
    contactForm.reset();

    // Clear the feedback message after 5 seconds
    setTimeout(() => {
      formFeedback.textContent = "";
      formFeedback.className = "form-feedback";
    }, 5000);
  });

  // ============================================================
  // 7. AUTO-UPDATE FOOTER COPYRIGHT YEAR
  //
  // Instead of hardcoding the year, we get it dynamically.
  // This way, it updates automatically every year.
  // ============================================================

  const yearSpan = qs("#currentYear");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
}); // end DOMContentLoaded
