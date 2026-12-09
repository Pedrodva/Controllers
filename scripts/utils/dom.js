const CURRENCY_FORMAT = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

export function formatPrice(amount) {
    return CURRENCY_FORMAT.format(amount);
}

// Crea un elemento HTML sin usar innerHTML (evita inyecciones y es más legible).
export function createElement(tag, { className = "", text = "", attrs = {}, children = [] } = {}) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    Object.entries(attrs).forEach(([name, value]) => element.setAttribute(name, value));
    element.append(...children);
    return element;
}
