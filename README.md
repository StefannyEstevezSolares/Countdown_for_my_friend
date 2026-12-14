# El Convivio

Invitación web para un convivio con contador regresivo y formulario de confirmación de asistencia.

## Tecnologías

- HTML
- CSS
- JavaScript
- Google Apps Script
- Google Sheets
- GitHub Pages

## Funcionalidades

- Contador regresivo.
- Formulario de asistencia (Sí / No).
- Registro de respuestas en Google Sheets.
- Animación de carga.
- Efecto de confeti.
- Diseño responsive.

## Estructura

```text
el-convivio/
│
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── app.js
└── README.md
```

## Google Apps Script

El proyecto utiliza Google Apps Script para recibir las confirmaciones y guardarlas en Google Sheets.

Código utilizado en `Code.gs`:

```javascript
function doPost(e) {

    const nonce = e.parameter.nonce || "";

    const result = {
        type: "CONVIVIO_RSVP_RESULT",
        ok: false,
        nonce: nonce
    };

    try {

        const name = String(
            e.parameter.name || ""
        ).trim();

        const attendance = String(
            e.parameter.attendance || ""
        ).trim();

        if (
            !name ||
            name.length > 80 ||
            !["Sí", "No"].includes(attendance)
        ) {
            throw new Error("Datos inválidos");
        }

        const spreadsheetId =
            PropertiesService
                .getScriptProperties()
                .getProperty("SPREADSHEET_ID");

        if (!spreadsheetId) {
            throw new Error(
                "No se configuró el ID de Google Sheets"
            );
        }

        const spreadsheet =
            SpreadsheetApp.openById(spreadsheetId);

        let sheet =
            spreadsheet.getSheetByName("Respuestas");

        if (!sheet) {
            sheet = spreadsheet.insertSheet("Respuestas");
        }

        if (sheet.getLastRow() === 0) {
            sheet.appendRow([
                "Fecha de respuesta",
                "Nombre",
                "Asistencia"
            ]);
        }

        sheet.appendRow([
            new Date(),
            name,
            attendance
        ]);

        result.ok = true;

    } catch (error) {

        console.error(error);
        result.ok = false;

    }

    const response = JSON.stringify(result)
        .replace(/</g, "\\u003c");

    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
        </head>
        <body>
            <script>
                window.top.postMessage(
                    ${response},
                    "*"
                );
            <\/script>
        </body>
        </html>
    `;

    return HtmlService
        .createHtmlOutput(html)
        .setXFrameOptionsMode(
            HtmlService.XFrameOptionsMode.ALLOWALL
        );

}
```

## Configuración

1. Crear una hoja de cálculo en Google Sheets.
2. Abrir **Extensiones → Apps Script**.
3. Pegar el código en `Code.gs`.
4. Configurar la propiedad `SPREADSHEET_ID` con el ID de Google Sheets.
5. Implementar como aplicación web.
6. Copiar la URL terminada en `/exec`.
7. Pegarla en `js/app.js`:

```javascript
const APPS_SCRIPT_URL =
    "TU_URL_DE_GOOGLE_APPS_SCRIPT";
```

## Ejecutar

Abrir `index.html` con Live Server desde Visual Studio Code.


---
