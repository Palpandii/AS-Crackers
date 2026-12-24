// true  = orders closed (products can only be viewed)
// false = orders open (site works normally)
export const ORDERS_CLOSED = true;

const MESSAGE = "Orders are closed now. You can only view products.";

function isWhatsAppUrl(url) {
    return /^(whatsapp:|https?:\/\/(wa\.me|([a-z0-9-]+\.)?whatsapp\.com)(\/|\?|$))/i.test(
        String(url || "").trim()
    );
}

let hideTimer;

export function showClosedMessage() {
    let box = document.getElementById("orders-closed-message");
    if (!box) {
        box = document.createElement("div");
        box.id = "orders-closed-message";
        box.setAttribute("role", "alert");
        box.style.cssText =
            "position:fixed;left:50%;top:24px;transform:translateX(-50%);z-index:2147483647;" +
            "background:#b91c1c;color:#fff;padding:14px 20px;border-radius:8px;" +
            "font:600 16px/1.4 sans-serif;max-width:90vw;text-align:center;";
        document.body.appendChild(box);
    }
    box.textContent = MESSAGE;
    box.style.display = "block";
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
        box.style.display = "none";
    }, 4000);
}

if (ORDERS_CLOSED) {
    // Orders sent with window.open("https://wa.me/...")
    const originalOpen = window.open;
    window.open = function (url, ...rest) {
        if (isWhatsAppUrl(url)) {
            showClosedMessage();
            return null;
        }
        return originalOpen.call(window, url, ...rest);
    };

    // Orders sent by code that creates a link and calls link.click()
    const originalClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
        if (isWhatsAppUrl(this.href)) {
            showClosedMessage();
            return;
        }
        originalClick.call(this);
    };

    // Normal <a href="https://wa.me/..."> links
    document.addEventListener(
        "click",
        (event) => {
            const link = event.target.closest?.("a[href]");
            if (link && isWhatsAppUrl(link.href)) {
                event.preventDefault();
                event.stopImmediatePropagation();
                showClosedMessage();
            }
        },
        true
    );
}