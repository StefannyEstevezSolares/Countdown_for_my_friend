


const APPS_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbwrSnzDTt3M0UXz3ppwiP68WVB2WBAuP3cJ-jQc_M8JJTIbYm9hBw8ZYK2N9meIXv2qxA/exec";


// Fecha: 18 de diciembre de 2026, 7 PM Guatemala.
const EVENT_DATE = new Date(
    "2026-12-18T19:00:00-06:00"
);

const $ = selector => document.querySelector(selector);

const form = $("#rsvp-form");
const submitButton = $("#submit-button");
const buttonLabel = $("#button-label");
const message = $("#form-message");
const frame = $("#submit-frame");
const nonceInput = $("#nonce");

let waitingForResponse = false;
let submittedNonce = "";

// COUNTDOWN
function updateCountdown() {

    const remaining = EVENT_DATE.getTime() - Date.now();

    if (remaining <= 0) {
        $("#days").textContent = "00";
        $("#hours").textContent = "00";
        $("#minutes").textContent = "00";
        $("#seconds").textContent = "00";

        $("#countdown-note").textContent =
            "¡Llegó el día del convivio! 🍻";

        return;
    }

    const totalSeconds = Math.floor(remaining / 1000);

    const days = Math.floor(totalSeconds / 86400);

    const hours = Math.floor(
        (totalSeconds % 86400) / 3600
    );

    const minutes = Math.floor(
        (totalSeconds % 3600) / 60
    );

    const seconds = totalSeconds % 60;

    $("#days").textContent =
        String(days).padStart(2, "0");

    $("#hours").textContent =
        String(hours).padStart(2, "0");

    $("#minutes").textContent =
        String(minutes).padStart(2, "0");

    $("#seconds").textContent =
        String(seconds).padStart(2, "0");
}

updateCountdown();

setInterval(updateCountdown, 1000);


// LOADING
window.addEventListener("load", () => {

    setTimeout(() => {
        $("#loader").classList.add("is-hidden");
    }, 650);

});


// CONFETI
function celebrate() {

    if (typeof confetti !== "function") return;

    const end = Date.now() + 1300;

    function burst() {

        confetti({
            particleCount: 45,
            spread: 360,
            startVelocity: 28,
            origin: { x: 0.15, y: 0.65 }
        });

        confetti({
            particleCount: 45,
            spread: 360,
            startVelocity: 28,
            origin: { x: 0.85, y: 0.65 }
        });

        if (Date.now() < end) {
            setTimeout(burst, 220);
        }
    }

    burst();
}


// ESTADO DEL BOTÓN
function setBusy(isBusy) {

    submitButton.disabled = isBusy;

    buttonLabel.textContent = isBusy
        ? "Enviando..."
        : "Enviar confirmación";
}


// CONFIRMACIÓN EXITOSA
function showSuccess(attendance) {

    waitingForResponse = false;

    setBusy(false);

    form.hidden = true;

    $("#success-panel").hidden = false;

    const yes = attendance === "Sí";

    $("#success-icon").textContent =
        yes ? "🍻" : "💛";

    $("#success-title").textContent =
        yes
            ? "¡Nos vemos en el convivio!"
            : "¡Gracias por avisar!";

    $("#success-copy").textContent =
        yes
            ? "Tu asistencia quedó registrada. ¡Ve preparando el plan! 🎉"
            : "Tu respuesta quedó registrada. ¡Te vamos a extrañar!";

    celebrate();

    $("#success-panel").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}



 // ENVÍO DEL FORMULARIO
form.addEventListener("submit", event => {

    event.preventDefault();

    message.textContent = "";

    if (!form.reportValidity()) return;

    if (
        !APPS_SCRIPT_URL.startsWith(
            "https://script.google.com/macros/s/"
        ) ||
        !APPS_SCRIPT_URL.endsWith("/exec")
    ) {
        message.textContent =
            "Falta configurar la conexión con Google.";
        return;
    }

    const attendance = form.querySelector(
        'input[name="attendance"]:checked'
    )?.value;

    if (!attendance) {
        message.textContent =
            "Selecciona si vas a asistir o no.";
        return;
    }

    submittedNonce =
        window.crypto?.randomUUID?.() ||
        `${Date.now()}-${Math.random()}`;

    nonceInput.value = submittedNonce;

    form.action = APPS_SCRIPT_URL;
    form.method = "POST";
    form.target = "submit-frame";

    // Enviar los datos sin esperar la respuesta de Google.
    form.submit();

    // Mostrar agradecimiento inmediatamente.
    showSuccess(attendance);

});



// RESPUESTA DE GOOGLE APPS SCRIPT
window.addEventListener("message", event => {

    if (!waitingForResponse) return;

    if (event.source !== frame.contentWindow) return;

    const data = event.data;

    if (
        !data ||
        data.type !== "CONVIVIO_RSVP_RESULT" ||
        data.nonce !== submittedNonce
    ) {
        return;
    }

    if (data.ok) {

        const attendance = form.querySelector(
            'input[name="attendance"]:checked'
        )?.value;

        showSuccess(attendance);

    } else {

        waitingForResponse = false;

        setBusy(false);

        message.textContent =
            "No se pudo guardar tu respuesta. Inténtalo nuevamente.";
    }

});


// CAMBIAR RESPUESTA
$("#edit-response").addEventListener("click", () => {

    $("#success-panel").hidden = true;

    form.hidden = false;

    message.textContent = "";

    form.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

});
