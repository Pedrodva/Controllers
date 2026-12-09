import { License } from "../types/license.js";
import { createElement, formatPrice } from "../utils/dom.js";

const STORAGE_KEY = "licenseshop-cart";

export class CartController {
    // `findLicense(id)` devuelve la licencia de un id; `onChange` avisa a la App de cada cambio.
    constructor(findLicense, onChange) {
        this.findLicense = findLicense;
        this.onChange = onChange;
        this.items = this.load();
    }

    get count() {
        return this.items.length;
    }

    get total() {
        return this.items.reduce((sum, license) => sum + license.finalPrice, 0);
    }

    has(license) {
        return this.items.some((item) => item.id === license.id);
    }

    // Cada licencia es única, así que no se puede añadir dos veces.
    add(license) {
        if (this.has(license)) return false;
        this.items.push(license);
        this.save();
        return true;
    }

    remove(license) {
        this.items = this.items.filter((item) => item.id !== license.id);
        this.save();
    }

    // Simula el pago: muestra las claves y vacía el carrito.
    checkout() {
        if (this.count === 0) return;
        License.showKeys(this.items);
        this.items = [];
        this.save();
    }

    render(parent) {
        parent.replaceChildren();
        if (this.count === 0) {
            parent.append(createElement("p", { className: "empty-message", text: "Tu carrito está vacío." }));
            return;
        }
        this.items.forEach((license) => parent.append(this.createRow(license)));
    }

    createRow(license) {
        const removeButton = createElement("button", {
            className: "btn-icon",
            text: "✕",
            attrs: { type: "button", "aria-label": `Quitar ${license.name} del carrito` },
        });
        removeButton.addEventListener("click", () => this.remove(license));

        return createElement("li", {
            className: "cart-row",
            children: [
                createElement("span", { className: "cart-name", text: license.name }),
                createElement("span", { className: "cart-price", text: formatPrice(license.finalPrice) }),
                removeButton,
            ],
        });
    }

    save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items.map((license) => license.id)));
        this.onChange();
    }

    load() {
        try {
            const ids = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
            return ids.map((id) => this.findLicense(id)).filter(Boolean);
        } catch {
            return [];
        }
    }
}
