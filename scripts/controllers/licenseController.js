import { License } from "../types/license.js";

export class LicenseController {
    constructor(rawLicenses) {
        this.licenses = rawLicenses.map((data) => new License(data));
    }

    renderList(licenses, parent) {
        licenses.forEach((license) => license.render(parent));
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
            .sort((a, b) => b.discount - a.discount);
        this.renderList(offers.slice(0, count), parent);
    }

    // Las `count` últimas versiones de cada software.
    renderLatest(count, parent) {
        const latest = [];

        this.getSoftwareNames().forEach((name) => {
            const versions = this.licenses
                .filter((license) => license.software === name)
                .sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }));
            latest.push(...versions.slice(0, count));
        });
        this.renderList(latest, parent);
    }

    // `count` licencias en orden aleatorio. Si se indica `software`, solo de ese programa.
    renderAll(count, parent, software = "") {
        const filtered = software === "" ?
            this.licenses :
            this.licenses.filter((license) => license.software === software);
        const shuffled = [...filtered];

        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        this.renderList(shuffled.slice(0, count), parent);
    }

    getSoftwareNames() {
        return [...new Set(this.licenses.map((license) => license.software))];
    }
}