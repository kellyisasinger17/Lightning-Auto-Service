(function () {
  const currentPage = (window.location.pathname.split("/").pop() || "").replace(/\.html$/, "");

  function buildDropdown({ href, label, className, pages, links }) {
    const navLink = Array.from(document.querySelectorAll(".nav-links a")).find((link) => {
      return link.getAttribute("href") === href;
    });

    if (!navLink) {
      return;
    }

    const existingWrapper = navLink.closest(".nav-dropdown");
    const wrapper = existingWrapper || document.createElement("div");
    wrapper.classList.add("nav-dropdown", className);

    const trigger = navLink;
    trigger.href = href;
    trigger.textContent = label;
    if (navLink.classList.contains("active") || pages.has(currentPage)) {
      trigger.className = "active";
    } else {
      trigger.classList.remove("active");
    }

    const menu = wrapper.querySelector(".dropdown-menu") || document.createElement("div");
    menu.className = "dropdown-menu";
    menu.replaceChildren();
    links.forEach((item) => {
      const link = document.createElement("a");
      link.href = item.href;
      link.textContent = item.label;
      if (item.href.split("#")[0] === window.location.pathname) {
        link.classList.add("active");
      }
      menu.appendChild(link);
    });

    if (existingWrapper) {
      if (!menu.parentElement) {
        wrapper.appendChild(menu);
      }
      return;
    }

    navLink.replaceWith(wrapper);
    wrapper.append(trigger, menu);
  }

  buildDropdown({
    href: "/about",
    label: "About Us",
    className: "about-dropdown",
    pages: new Set(["about", "john", "chris", "aaron", "locations"]),
    links: [
      { href: "/about", label: "About Us" },
      { href: "/locations", label: "Locations" },
    ],
  });

  buildDropdown({
    href: "/services",
    label: "Services",
    className: "services-dropdown",
    pages: new Set(["services", "insurance"]),
    links: [
      { href: "/services#oems-heading", label: "OEMs We Service" },
      { href: "/services#adas-service-heading", label: "ADAS Calibrations" },
      { href: "/services#diagnostics-service-heading", label: "Diagnostics" },
      { href: "/services#wiring-service-heading", label: "Wiring Harness Repair" },
      { href: "/insurance", label: "Comparison Request" },
    ],
  });

  buildDropdown({
    href: "/partner",
    label: "Partnerships",
    className: "partnerships-dropdown",
    pages: new Set(["partner", "careers"]),
    links: [
      { href: "/partner", label: "Become a Partner" },
      { href: "/careers", label: "Careers" },
    ],
  });

  buildDropdown({
    href: "/resources",
    label: "Resources",
    className: "resources-dropdown",
    pages: new Set(["resources", "blog", "education", "commonadas", "using-revv"]),
    links: [
      { href: "/resources", label: "FAQ" },
      { href: "/blog", label: "Blog" },
      { href: "/education", label: "Education" },
      { href: "/commonadas", label: "Common ADAS Calibrations" },
      { href: "/using-revv", label: "Using Revv" },
    ],
  });

  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (menuToggle && navLinks) {
    const mobile = window.matchMedia("(max-width: 1200px)");
    const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const dropdowns = [];

    function setMenu(open, restoreFocus = false) {
      navLinks.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      if (!open) dropdowns.forEach(({ setOpen }) => setOpen(false));
      if (restoreFocus) menuToggle.focus();
    }

    navLinks.querySelectorAll(".nav-dropdown").forEach((wrapper, index) => {
      const link = wrapper.querySelector(":scope > a");
      const menu = wrapper.querySelector(".dropdown-menu");
      if (!link || !menu) return;
      menu.id = `navigation-dropdown-${index}`;
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "dropdown-toggle";
      toggle.setAttribute("aria-label", `Toggle ${link.textContent.trim()} submenu`);
      toggle.setAttribute("aria-controls", menu.id);
      toggle.textContent = "⌄";
      link.after(toggle);
      function setOpen(open) {
        wrapper.classList.toggle("is-dropdown-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        menu.inert = !open;
      }
      setOpen(false);
      dropdowns.push({ wrapper, toggle, setOpen });
      toggle.addEventListener("click", () => {
        const open = !wrapper.classList.contains("is-dropdown-open");
        dropdowns.forEach((item) => item.setOpen(false));
        setOpen(open);
      });
      wrapper.addEventListener("pointerenter", () => {
        if (hover.matches && !mobile.matches) {
          dropdowns.forEach((item) => item.setOpen(false));
          setOpen(true);
        }
      });
      wrapper.addEventListener("pointerleave", () => {
        if (hover.matches && !mobile.matches && !wrapper.contains(document.activeElement)) setOpen(false);
      });
      wrapper.addEventListener("focusout", (event) => {
        if (!wrapper.contains(event.relatedTarget)) setOpen(false);
      });
    });

    menuToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("is-open")));
    navLinks.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("click", (event) => {
      if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      const dropdown = dropdowns.find(({ wrapper }) => wrapper.classList.contains("is-dropdown-open") && wrapper.contains(document.activeElement));
      if (dropdown) {
        dropdown.setOpen(false);
        dropdown.toggle.focus();
      } else if (navLinks.classList.contains("is-open")) {
        setMenu(false, true);
      }
    });
    mobile.addEventListener("change", () => {
      const focusWasInMenu = navLinks.contains(document.activeElement);
      setMenu(false, mobile.matches && focusWasInMenu);
    });
  }
})();
