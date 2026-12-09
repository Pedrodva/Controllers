import { LicenseController } from "./controllers/licenseController.js";
import { CartController } from "./controllers/cartController.js";
import { ADD_TO_CART_EVENT } from "./types/license.js";
import { createElement, formatPrice } from "./utils/dom.js";

const DATA_URL = "data/licenses.json";
const THEME_KEY = "licenseshop-theme";
const FEATURED_COUNT = 3;
const OFFERS_COUNT = 3;
const LATEST_COUNT = 3;
const TOAST_DURATION_MS = 2500;

class App {
    constructor() {
        this.container = document.querySelector("#products");
        this.licenseController = null;
        this.cartController = null;
        this.catalogGrid = null;
        this.resultsCount = null;
        this.criteria = { search: "", category: "", software: "", maxPrice: Infinity, sort: "", onlyOffers: false };
    }

    async start() {
        this.initTheme();
        const rawLicenses = await this.loadData();
        this.licenseController = new LicenseController(rawLicenses);
        this.cartController = new CartController(
            (id) => this.licenseController.getById(id),
            () => this.updateCart(),
        );

        this.renderSections();
        this.initSearch();
        this.initCart();
        this.updateCart();
    }

    async loadData() {
        const response = await fetch(DATA_URL);
        if (!response.ok) {
            throw new Error(`No se pudieron cargar las licencias (${response.status})`);
        }
        return response.json();
    }

    // Aquí se decide qué secciones hay y en qué orden.
    renderSections() {
        const sections = [
            { id: "destacados", title: "Destacados", render: (grid) => this.licenseController.renderFeatured(FEATURED_COUNT, grid) },
            { id: "ofertas", title: "Ofertas", render: (grid) => this.licenseController.renderOffers(OFFERS_COUNT, grid) },
            { id: "novedades", title: "Últimas versiones", render: (grid) => this.licenseController.renderLatest(LATEST_COUNT, grid) },
            { id: "catalogo", title: "Todo el catálogo", render: (grid) => this.renderCatalog(grid), withFilters: true },
        ];

        sections.forEach((section) => this.createSection(section));
    }

    createSection({ id, title, render, withFilters = false }) {
        const grid = createElement("div", { className: "product-grid" });
        const section = createElement("section", {
            className: "product-section",
            attrs: { id },
            children: [createElement("h2", { text: title })],
        });

        if (withFilters) {
            this.resultsCount = createElement("p", { className: "results-count" });
            section.append(this.createFilters(), this.resultsCount);
        }

        section.append(grid);
        this.container.appendChild(section);
        render(grid);
    }

    renderCatalog(grid) {
        this.catalogGrid = grid;
        this.refreshCatalog();
    }

    refreshCatalog() {
        const total = this.licenseController.renderAll(undefined, this.catalogGrid, this.criteria);
        this.resultsCount.textContent = `${total} licencia${total === 1 ? "" : "s"} encontrada${total === 1 ? "" : "s"}`;
        if (total === 0) {
            this.catalogGrid.append(createElement("p", { className: "empty-message", text: "No hay licencias que coincidan con los filtros." }));
        }
    }

    // ---- Filtros ----

    createFilters() {
        const form = document.querySelector("#filters-template").content.firstElementChild.cloneNode(true);
        const { category, software, maxPrice, priceOutput } = form.elements;

        this.licenseController.getCategories().forEach((name) => category.add(new Option(name, name)));
        this.licenseController.getSoftwareNames().forEach((name) => software.add(new Option(name, name)));

        const highestPrice = this.licenseController.getMaxPrice();
        maxPrice.max = highestPrice;
        maxPrice.defaultValue = highestPrice; // para que "Limpiar" vuelva al máximo
        priceOutput.textContent = formatPrice(highestPrice);

        form.addEventListener("input", () => {
            const isAtMaximum = Number(maxPrice.value) >= highestPrice;
            priceOutput.textContent = formatPrice(Number(maxPrice.value));
            Object.assign(this.criteria, {
                category: category.value,
                software: software.value,
                sort: form.elements.sort.value,
                onlyOffers: form.elements.onlyOffers.checked,
                maxPrice: isAtMaximum ? Infinity : Number(maxPrice.value),
            });
            this.refreshCatalog();
        });

        // El reset del formulario restaura los valores después del evento, así que esperamos un tick.
        form.addEventListener("reset", () => setTimeout(() => form.dispatchEvent(new Event("input")), 0));
        return form;
    }

    // ---- Buscador ----

    initSearch() {
        const form = document.querySelector("#search-form");
        const input = document.querySelector("#search-input");

        input.addEventListener("input", () => {
            this.criteria.search = input.value;
            this.refreshCatalog();
        });
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            document.querySelector("#catalogo").scrollIntoView({ behavior: "smooth" });
        });
    }

    // ---- Carrito ----

    initCart() {
        const dialog = document.querySelector("#cart-dialog");

        document.querySelector("#cart-button").addEventListener("click", () => dialog.showModal());
        document.querySelector("#cart-close").addEventListener("click", () => dialog.close());
        document.querySelector("#cart-checkout").addEventListener("click", () => {
            dialog.close();
            this.cartController.checkout();
        });

        // Las tarjetas avisan con un evento y la App decide qué hacer con el carrito.
        document.addEventListener(ADD_TO_CART_EVENT, (event) => {
            const license = event.detail;
            const added = this.cartController.add(license);
            this.showToast(added ? `${license.name} añadida al carrito` : `${license.name} ya está en el carrito`);
        });
    }

    updateCart() {
        document.querySelector("#cart-count").textContent = this.cartController.count;
        document.querySelector("#cart-total").textContent = formatPrice(this.cartController.total);
        document.querySelector("#cart-checkout").disabled = this.cartController.count === 0;
        this.cartController.render(document.querySelector("#cart-list"));
    }

    showToast(message) {
        const toast = document.querySelector("#toast");
        toast.textContent = message;
        toast.classList.add("visible");
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => toast.classList.remove("visible"), TOAST_DURATION_MS);
    }

    // ---- Tema claro/oscuro ----

    initTheme() {
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        this.applyTheme(localStorage.getItem(THEME_KEY) ?? (prefersDark ? "dark" : "light"));

        document.querySelector("#theme-toggle").addEventListener("click", () => {
            const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
            localStorage.setItem(THEME_KEY, next);
            this.applyTheme(next);
        });
    }

    applyTheme(theme) {
        document.documentElement.dataset.theme = theme;
        document.querySelector("#theme-toggle").textContent = theme === "dark" ? "☀️" : "🌙";
    }
}

const app = new App();
app.start().catch((error) => {
    document.querySelector("#products").textContent = error.message;
});
