# Nexus Office 1.5

Oficina personal sin conexión para documentos, expedientes y estudio. Esta publicación es independiente de Nexus Secretaría.

[**Descargar Office completo para Windows x64**](https://github.com/andresleonvabogado-blip/nexus-office/releases/download/v1.5.0/Nexus-Office-1.5-Completo-Windows-x64.zip) · [HTML local](https://github.com/andresleonvabogado-blip/nexus-office/releases/download/v1.5.0/Nexus-Office-1.5-Local.html) · [Código completo](https://github.com/andresleonvabogado-blip/nexus-office/releases/download/v1.5.0/Nexus-Office-1.5-Codigo.zip)

![Reader con una cita subrayada en el documento de práctica](Reader.png)

## Qué abrir

- **Windows x64 completo**. Extrae todo el ZIP en una carpeta nueva y corta, por ejemplo Descargas\Nexus. Entra en Nexus Office. Usa REVISAR.cmd para ensayar con material ficticio. Abre ABRIR.cmd y mantén la consola minimizada hasta pulsar Salir. El programa usa Edge o el navegador predeterminado y servicios locales bajo demanda. No requiere una instalación de Python. La distribución es portátil y no tiene firma propia. Mantén activadas las protecciones de Windows.
- **HTML local**. Descarga Nexus-Office-1.5-Local.html, guárdalo en una carpeta fija y ábrelo con Edge o Chrome. No lo abras en un visor de correo. El modelo de voz y el OCR están incluidos. Usa el mismo perfil y evita el modo privado. Un cambio de carpeta, de perfil o de navegador puede separar los datos. Conserva una copia.

## Antes de cambiar de versión

1. Abre la versión que ya usas y entra en **Respaldo → Descargar copia completa**. Protege ese ZIP, que contiene documentos originales sin cifrar. La opción de copia NXV cifra respaldos de hasta 32 MiB.
2. En la versión nueva elige **Respaldo → Elegir copia ZIP**. Comprueba que se vean las notas y los documentos antes de retirar la anterior. La restauración prioriza el registro más reciente. No fusiona notas modificadas por separado.
3. Legal y Deep Focus tienen copias propias. En el HTML, las fichas de Legal también forman parte del respaldo de Office y se consultan en Lex al abrirlo en el escritorio. El índice de carpetas se crea de nuevo en el equipo de destino. El JSON de Legal del navegador y la copia SQLite de Legal de Windows son formatos diferentes.
4. Para repartir la app envía únicamente el ZIP de distribución original o el HTML. No adjuntes bibliotecas ni respaldos.

## Ejemplo práctico de Reader

1. Entra en **Reader → Guía** y pulsa **Abrir PDF de ejemplo**. Para trabajar en un archivo tuyo usa **Abrir PDF** u **Otros archivos** para documentos DOCX.
2. En PDF, pulsa **Seleccionar texto**. Si solo hay una imagen, usa **Reconocer página · OCR** y comprueba los nombres y las cifras. En DOCX puedes seleccionar directamente.
3. Selecciona una frase y pulsa **Subrayar y anotar**. En la práctica también puedes pulsar **Seleccionar una frase**. Escribe por qué te interesa, por ejemplo «Verificar el plazo pactado», y pulsa **Guardar marca**.
4. Abre **Cuaderno**. Filtra las notas y usa **Ir a la página** para regresar al párrafo. **Practicar en Repaso** crea tarjetas solo con las citas que tienen explicación.
5. En Repaso revela la respuesta, indica cuándo quieres verla de nuevo y descarga el mazo JSON. Vuelve a importarlo para continuar. Para una copia de estudio en Word, Reader ofrece **Word con comentarios**.

## Otros recorridos

- **Reader → Enviar a Anexos**. Envía un PDF original sin las notas de Reader. Agrega otros PDF, cambia títulos y orden y descarga la copia con índice o el inventario CSV. Máximo 90 MB por lote. Los originales con marcas de censura no se transfieren directamente. Si necesitas ocultar datos, exporta desde Redact y comprueba la copia página por página.
- **Audio → Pasar a Actas**. Transcribe un archivo autorizado o pega el texto. Corrige los nombres y la transcripción. En Actas completa los asistentes y usa los botones de acuerdo y tarea. Escribe el responsable y la fecha. Descarga Word, TXT o un calendario ICS. El calendario no envía invitaciones.
- **PDF Studio → PDF a Word · DOCX**. Elige el documento y pulsa Descargar cuando termine. Si ya importaste páginas, se usa esa selección. Se puede volver a ejecutar el OCR. Revisa la numeración, las cifras y los saltos. El DOCX contiene texto editable y puede perder diseño, tablas, imágenes y firmas. También se ofrecen TXT, JPG en ZIP y PDF estándar, comprimido o con OCR.
- **Automate** lee tablas CSV y XLSX, limpia valores repetidos y genera cartas por fila. Usa campos con el nombre exacto de las columnas. Comprueba la vista previa y el lote resultante.
- **Deep Focus** ofrece tareas, reloj, planificador, revisión e historial. Guarda su JSON por separado desde Ajustes.
- **Legal y Files** permite registrar actuaciones y fechas manuales, indexar carpetas autorizadas, encontrar coincidencias y descargar CSV. No calcula plazos jurídicos.
- **Vault** cifra una copia con una frase secreta. Prueba la recuperación antes de confiarle documentos. El original no se borra.
- **PC Monitor** muestra CPU, RAM, disco y procesos en la edición de Windows. El HTML limita las mediciones a la información que expone el navegador.

Cada módulo tiene una franja con pasos y un botón Guía. Consulta el manual completo desde **Guía → Descargar manual** o abre GUIA.html en la carpeta de Windows. Guarda los resultados de Anexos, Actas y Repaso antes de cerrar. Las descargas se guardan en claro salvo las que cifres explícitamente.

## Diferencias entre ediciones

El escáner WIA y los procesos de Windows necesitan la edición completa. La cámara y la captura de sonido dependen de permisos y hardware. El HTML requiere elegir la carpeta que se va a indexar y compartir el audio que se va a transcribir. Los motores de PDF, formatos de respaldo y límites de memoria pueden diferir. Se recomienda dividir expedientes grandes.

## Código y pruebas

Con Python 3.12 ejecuta `python construir.py --verificar` para generar el HTML de referencia en salida. Las fuentes de la página se encuentran en src/office15. Los tres módulos incorporados están en el objeto desks de app.js. Los motores de escritorio se encuentran en windows/app y windows/extras. El constructor HTML recalcula la política de scripts. Para compilar cambios propios omite --verificar.

Guarda también el ZIP de Windows. `python reconstruir_windows.py "Nexus-Office-1.5-Completo-Windows-x64.zip"` comprueba las huellas y combina los archivos editables de windows con los binarios de runtime, nativo y ocr del ZIP de referencia. Si cambias archivos fuente existentes usa --editado. Conserva las licencias de terceros. El ZIP de código no contiene los binarios de Windows.

Se incluyen pruebas de desarrollo con datos ficticios. Los scripts pruebas/flujos.py, pruebas/pdf.py y pruebas/modulos.py usan Playwright con Chromium, python-docx, pypdf, openpyxl y psutil en Linux. Genera el HTML antes de correrlos. Para elegir otra instalación de Chromium, configura la variable CHROMIUM. Se probaron la interfaz y motores en Linux con Chromium, con la biblioteca de voz de Linux para probar el motor de escritorio. Se verificó el contenido del paquete de Windows. El inicio nativo en Windows, el micrófono, el sonido del equipo, la cámara y los controladores WIA requieren pruebas físicas. No hay certificación externa de seguridad.

## Trabajar desde la rama principal

El repositorio muestra las fuentes de la interfaz local. La plantilla `index.html` requiere compilación. Para usar la aplicación de inmediato, elige la descarga de la parte superior.

1. Descarga [**Nexus-Office-1.5-Codigo.zip**](https://github.com/andresleonvabogado-blip/nexus-office/releases/download/v1.5.0/Nexus-Office-1.5-Codigo.zip) para obtener todas las dependencias, licencias y pruebas. Los archivos automáticos de GitHub con el nombre «Source code» corresponden al contenido de la rama en el momento de la etiqueta.
2. Si solo necesitas el proyecto completo de esa edición, extrae el ZIP de código y sigue las instrucciones de su README.
3. Si editaste los archivos de esta rama, coloca el ZIP de código sin extraer junto a `preparar_proyecto.py`. Con Python 3.12, ejecuta en la carpeta del repositorio las siguientes órdenes.

```sh
python preparar_proyecto.py
python proyecto/construir.py --verificar
```

La primera orden comprueba la huella del paquete y crea una carpeta nueva con las fuentes de la rama. La segunda valida que la compilación original coincide con la descarga publicada. Si editaste el código, omite `--verificar`. El HTML queda en `proyecto/salida`. Para repetir la preparación sin sobrescribir tu trabajo elige otra carpeta con `--destino`.

SHA-256 del ZIP de código

```text
e1efd0393b3f267d14d2b5a72a6283e2873f56376b7174edca1f6d7107f3aa37
```
