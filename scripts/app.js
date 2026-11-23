import { LicenseController } from "./controllers/licenseController.js";

const DATA_URL = "data/licenses.json";
const FEATURED_COUNT = 4;
const OFFERS_COUNT = 4;
const LATEST_COUNT = 1;
const ALL_COUNT = 8;

class App {
    constructor() {
        this.controller = null;
        this.container = document.querySelector("#products");
    }

    async start() {
        const rawLicenses = await this.loadData();
        this.controller = new LicenseController(rawLicenses);
        this.renderSections();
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
            { title: "Destacados", render: (grid) => this.controller.renderFeatured(FEATURED_COUNT, grid) },
            { title: "Ofertas", render: (grid) => this.controller.renderOffers(OFFERS_COUNT, grid) },
            { title: "Últimas versiones", render: (grid) => this.controller.renderLatest(LATEST_COUNT, grid) },
            { title: "Todo el catálogo", render: (grid) => this.renderCatalog(grid) },
        ];

        sections.forEach((section) => this.createSection(section));
    }

    createSection({ title, render }) {
        const section = document.createElement("section");

        const heading = document.createElement("h2");
        heading.textContent = title;

        const grid = document.createElement("div");
        grid.className = "product-grid";

        section.append(heading, grid);
        this.container.appendChild(section);
        render(grid);
    }

    // Catálogo completo con un filtro por software.
    renderCatalog(grid) {
        const label = document.createElement("label");
        label.className = "filter";
        label.append("Filtrar por software: ");

        const select = document.createElement("select");
        select.add(new Option("Todos", ""));
        this.controller.getSoftwareNames().forEach((name) => select.add(new Option(name, name)));

        select.addEventListener("change", () => {
            grid.replaceChildren();
            this.controller.renderAll(ALL_COUNT, grid, select.value);
        });

        label.append(select);
        grid.before(label);
        this.controller.renderAll(ALL_COUNT, grid);
    }
}

const app = new App();
app.start().catch((error) => {
    document.querySelector("#products").textContent = error.message;
});