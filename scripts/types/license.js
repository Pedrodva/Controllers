function formatPrice(amount) {
    return amount.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
}

export class License {
    constructor({ id, software, version, price, key, featured, discount }) {
        this.id = id;
        this.software = software;
        this.version = version;
        this.price = price;
        this.key = key;
        this.featured = featured;
        this.discount = discount;
    }
    hasDiscount() {
        return this.discount > 0;
    }

    getFinalPrice() {
        return this.price * (1 - this.discount / 100);
    }
    render(parent) {
        const card = document.createElement("article");
        card.className = 'license-card';

        const title = document.createElement("h3");
        title.textContent = `${this.software} ${this.version}`;

        const price = document.createElement("p");
        if (this.hasDiscount()) {
            price.textContent = `${formatPrice(this.price)} => ${formatPrice(this.getFinalPrice())} (-${this.discount}%)`;
        } else {
            price.textContent = formatPrice(this.price);
        }

        const buyButton = document.createElement("button");
        buyButton.textContent = "Comprar";
        buyButton.addEventListener("click", () => this.buy());

        card.append(title, price, buyButton);
        parent.appendChild(card);
    }
    buy() {
        const dialog = document.createElement("dialog");

        const message = document.createElement("p");
        message.textContent = `Tu clave de ${this.software} ${this.version}: ${this.key}`;

        const closeButton = document.createElement("button");
        closeButton.textContent = "Cerrar";
        closeButton.addEventListener("click", () => dialog.close());

        dialog.addEventListener("close", () => dialog.remove());
        dialog.append(message, closeButton);
        document.body.appendChild(dialog);
        dialog.showModal();
    }
}