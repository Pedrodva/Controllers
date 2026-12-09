import { createElement, formatPrice } from "../utils/dom.js";

export const ADD_TO_CART_EVENT = "license:add-to-cart";

export class License {
    constructor({ id, software, version, price, key, featured, discount, category, description, releaseYear, image }) {
        this.id = id;
        this.software = software;
        this.version = version;
        this.price = price;
        this.key = key;
        this.featured = featured;
        this.discount = discount;
        this.category = category;
        this.description = description;
        this.releaseYear = releaseYear;
        this.image = image;
    }

    get name() {
        return `${this.software} ${this.version}`;
    }

    get finalPrice() {
        return this.price * (1 - this.discount / 100);
    }

    hasDiscount() {
        return this.discount > 0;
    }

    // Pinta la tarjeta del producto dentro de `parent`.
    render(parent) {
        const card = createElement("article", { className: "license-card" });
        card.append(this.createBadges(), this.createImage(), this.createInfo(), this.createActions());
        parent.appendChild(card);
    }

    createBadges() {
        const badges = createElement("div", { className: "badges" });
        if (this.featured) badges.append(createElement("span", { className: "badge badge-featured", text: "Destacado" }));
        if (this.hasDiscount()) badges.append(createElement("span", { className: "badge badge-discount", text: `-${this.discount}%` }));
        return badges;
    }

    createImage() {
        return createElement("img", {
            className: "license-image",
            attrs: { src: this.image, alt: `Logo de ${this.software}`, loading: "lazy" },
        });
    }

    createInfo() {
        const price = createElement("p", { className: "price" });
        price.append(createElement("span", { className: "price-final", text: formatPrice(this.finalPrice) }));
        if (this.hasDiscount()) {
            price.append(createElement("span", { className: "price-old", text: formatPrice(this.price) }));
        }

        return createElement("div", {
            className: "license-info",
            children: [
                createElement("p", { className: "license-category", text: `${this.category} · ${this.releaseYear}` }),
                createElement("h3", { text: this.name }),
                createElement("p", { className: "license-description", text: this.description }),
                price,
            ],
        });
    }

    createActions() {
        const buyButton = createElement("button", { className: "btn btn-primary", text: "Comprar", attrs: { type: "button" } });
        buyButton.addEventListener("click", () => this.buy());

        const cartButton = createElement("button", {
            className: "btn btn-secondary",
            text: "Al carrito",
            attrs: { type: "button", "aria-label": `Añadir ${this.name} al carrito` },
        });
        cartButton.addEventListener("click", () => {
            cartButton.dispatchEvent(new CustomEvent(ADD_TO_CART_EVENT, { bubbles: true, detail: this }));
        });

        return createElement("div", { className: "license-actions", children: [buyButton, cartButton] });
    }

    // Muestra la clave de esta licencia en una ventanita.
    buy() {
        License.showKeys([this]);
    }

    // Ventana modal con las claves de una o varias licencias (también la usa el carrito al pagar).
    static showKeys(licenses) {
        const dialog = createElement("dialog", { className: "modal" });
        const list = createElement("ul", { className: "key-list" });

        licenses.forEach((license) => {
            const copyButton = createElement("button", { className: "btn btn-secondary", text: "Copiar", attrs: { type: "button" } });
            copyButton.addEventListener("click", async () => {
                await navigator.clipboard.writeText(license.key);
                copyButton.textContent = "¡Copiada!";
            });

            list.append(createElement("li", {
                children: [
                    createElement("span", { className: "key-name", text: license.name }),
                    createElement("code", { className: "key-value", text: license.key }),
                    copyButton,
                ],
            }));
        });

        const closeButton = createElement("button", { className: "btn btn-primary", text: "Cerrar", attrs: { type: "button" } });
        closeButton.addEventListener("click", () => dialog.close());

        dialog.append(createElement("h2", { text: "¡Gracias por tu compra!" }), list, closeButton);
        dialog.addEventListener("close", () => dialog.remove());
        document.body.appendChild(dialog);
        dialog.showModal();
    }
}
