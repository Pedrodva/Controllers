import { License } from "../types/license.js";

const SORT_COMPARATORS = {
    "price-asc": (a, b) => a.finalPrice - b.finalPrice,
    "price-desc": (a, b) => b.finalPrice - a.finalPrice,
    "name": (a, b) => a.name.localeCompare(b.name, "es", { numeric: true }),
    "discount": (a, b) => b.discount - a.discount,
};

export class LicenseController {
    constructor(rawLicenses) {
        this.licenses = rawLicenses.map((data) => new License(data));
        // El orden aleatorio se calcula una vez por visita para que no cambie al filtrar.
        this.randomOrder = this.shuffle(this.licenses);
    }

    // Los primeros `count` destacados.
    renderFeatured(count, parent) {
        const featured = this.licenses.filter((license) => license.featured);
        this.renderList(featured.slice(0, count), parent);
    }

    // Los `count` productos con más descuento, de mayor a menor.
    renderOffers(count, parent) {
        const offers = this.licenses
            .filter((license) => license.hasDiscount())
            .sort(SORT_COMPARATORS.discount);
        this.renderList(offers.slice(0, count), parent);
    }

    // La última versión de cada software; se muestran las `count` más recientes.
    renderLatest(count, parent) {
        const latest = this.getSoftwareNames()
            .map((name) => this.getNewestVersion(name))
            .sort((a, b) => b.releaseYear - a.releaseYear || b.id - a.id);
        this.renderList(latest.slice(0, count), parent);
    }

    // `count` licencias en orden aleatorio (todas si no se indica). `criteria` aplica los filtros.
    renderAll(count, parent, criteria = {}) {
        const filtered = this.filter(this.randomOrder, criteria);
        const comparator = SORT_COMPARATORS[criteria.sort];
        if (comparator) filtered.sort(comparator);

        this.renderList(filtered.slice(0, count), parent);
        return filtered.length;
    }

    renderList(licenses, parent) {
        parent.replaceChildren();
        licenses.forEach((license) => license.render(parent));
    }

    filter(licenses, { search = "", software = "", category = "", maxPrice = Infinity, onlyOffers = false } = {}) {
        const text = search.trim().toLowerCase();
        return licenses.filter((license) =>
            license.name.toLowerCase().includes(text)
            && (software === "" || license.software === software)
            && (category === "" || license.category === category)
            && license.finalPrice <= maxPrice
            && (!onlyOffers || license.hasDiscount()));
    }

    getNewestVersion(softwareName) {
        return this.licenses
            .filter((license) => license.software === softwareName)
            .reduce((newest, license) => (license.releaseYear > newest.releaseYear ? license : newest));
    }

    getSoftwareNames() {
        return [...new Set(this.licenses.map((license) => license.software))].sort();
    }

    getCategories() {
        return [...new Set(this.licenses.map((license) => license.category))].sort();
    }

    getMaxPrice() {
        return Math.ceil(Math.max(...this.licenses.map((license) => license.price)));
    }

    getById(id) {
        return this.licenses.find((license) => license.id === id);
    }

    // Fisher-Yates: devuelve una copia mezclada.
    shuffle(items) {
        const shuffled = [...items];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}
