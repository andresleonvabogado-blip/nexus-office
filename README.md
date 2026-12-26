# Nexus Office 1.7 para Windows

[**Descargar Nexus Office completo para Windows x64 · ZIP**](https://github.com/andresleonvabogado-blip/nexus-office/releases/download/v1.7.0/Nexus-Office-1.7-Completo-Windows-x64.zip)

Toda la aplicación en una sola descarga. Incluye lectura y anotación, PDF Studio, reconocimiento de texto y voz en español, Mi agenda y cinco modelos para preparar documentos en Word. El procesamiento es local. Nexus Secretaría se distribuye por separado.

![Pantalla inicial de la versión completa con Mi agenda y modo Ahorro](Inicio17.png)

## Primer inicio

1. Si ya usas Office, guarda tu copia en **Respaldo → Descargar copia completa**. Haz las copias de Legal y Deep Focus desde cada módulo. Cierra las sesiones con **Salir**.
2. Pulsa **Extraer todo** en el ZIP. Usa una carpeta nueva y corta. Abre la carpeta **Nexus Office** y ejecuta `REVISAR.cmd` para comprobar los componentes. Al finalizar la comprobación, la ventana puede cerrarse.
3. Abre `ABRIR.cmd` y deja la consola minimizada. El programa incluye Python y abre su interfaz en Edge o el navegador predeterminado. Mantén las protecciones de Windows activas. El paquete no tiene firma digital.
4. La edición de escritorio utiliza la biblioteca local de Office del mismo perfil. Si migras desde el HTML, importa tu respaldo desde **Respaldo → Elegir copia ZIP**. Comprueba tus archivos y notas antes de retirar la versión anterior.
5. Pulsa **Guía** o **F1** en cada módulo. La carpeta incluye `GUIA.html` y `LEEME.txt`. Usa **Salir** al terminar para cerrar los procesos de la aplicación.

## Cómo organizar y foliar expedientes

1. En **Biblioteca → Organizar** pulsa Favorito y añade etiquetas separadas por comas. Los favoritos y etiquetas se guardan con las copias de Office.
2. Filtra por etiqueta o favorito y busca dentro del documento. **Índice CSV** descarga la lista filtrada de archivos con sus etiquetas. El índice no incluye las coincidencias por página. Revisa los nombres antes de compartirlo.
3. Abre el PDF desde Reader y usa **Foliar copia** o entra en **Foliar PDF**. Configura prefijo, inicio y posición. Puedes dejar intacta la portada y añadir una marca como BORRADOR. La muestra es ilustrativa. Verifica el resultado y conserva el original.
4. Se admiten PDF de hasta 40 MiB y 400 páginas en la herramienta de foliado. El sello visual no es una firma ni una censura. Si necesitas ocultar información, exporta y verifica la copia de **Redact** antes de foliarla. Evita modificar documentos firmados.

## De una fecha en el documento a tu agenda

- En **Reader → Ver fechas**, revisa la frase y su página. En un escaneo usa primero el OCR. El reconocimiento admite fechas como 23/03/2027, 2027-03-23 o 23 de marzo de 2027. Se muestran hasta 250 coincidencias, una por fecha y página.
- Pulsa **Agendar** en la coincidencia o **Agendar página** para escribir la fecha. Elige la actividad y confirma. No se calculan plazos jurídicos.
- En **Mi agenda** puedes filtrar, editar, completar y reabrir tareas. Pulsa el nombre del documento para volver al punto de lectura. Los avisos aparecen en la aplicación.
- **Excel · CSV** descarga la selección. **Calendario · ICS** exporta títulos y fechas de los pendientes visibles como eventos de día completo. Importa el archivo una sola vez en tu calendario. No hay sincronización automática.
- En **Draft** elige una solicitud de información, remisión de documentos, ficha de jurisprudencia, informe de seguimiento o confirmación de cita. Pulsa **Usar modelo**, completa los campos y revisa la vista previa antes de exportar Word.

## Rendimiento

El modo **Ahorro** ajusta la vista de Reader al espacio disponible. **Detalle** mejora la vista de letra pequeña. La exportación y el OCR conservan su resolución. Desde ese mismo botón puedes cerrar individualmente herramientas que ya no usas. Descarga antes los trabajos pendientes.

En una prueba de apertura con 120 transcripciones ficticias de 120.000 caracteres más una etiqueta, la mediana del pico de memoria del proceso del servicio local pasó de 82,66 MiB en 1.5 a 23,14 MiB en 1.7. Se hicieron cinco ejecuciones independientes por versión en Linux con SQLite, leyendo la primera respuesta de inicio. La prueba excluye el navegador, el OCR y la transcripción en curso. El resultado en Windows puede variar.

## Privacidad y copias

La agenda se guarda con los datos locales de Office y se incluye en Respaldo. Las notas y los archivos descargados en claro pueden incluir información de clientes. Conserva el ZIP en un lugar protegido. Las copias grandes se organizan en partes internas dentro del mismo ZIP. Restáuralas con la versión 1.7. Para compartir el programa utiliza el ZIP de distribución original.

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


![Práctica de lectura y subrayado en Reader](Reader.png)

## Comprobación y desarrollo

- [Fuentes de Windows 1.7, pruebas y constructor](Codigo-Windows-1.7.zip). La reconstrucción toma los motores binarios del ZIP completo. Las instrucciones se incluyen dentro del paquete de código.
- La prueba de Biblioteca y foliado está en `pruebas/biblioteca17.py`. Requiere Playwright, Chromium y PyMuPDF.
- Las pruebas de integración se hicieron en Linux con Chromium y con la biblioteca de voz para Linux. La distribución de Windows se comprobó mediante inventario y reconstrucción. La prueba en un equipo Windows físico, el escáner WIA, la cámara y la captura de audio del sistema siguen pendientes.
- Las fuentes HTML de la raíz corresponden a la [edición portátil anterior 1.5](https://github.com/andresleonvabogado-blip/nexus-office/releases/tag/v1.5.0). La versión 1.7 está pensada para Windows x64.

SHA-256 de la descarga completa de Windows

```text
4954d6dbe2681d156a71d158780206cd98e89baeaf2fc7b78cfb78b52ac7f940
```

<details>
<summary>Desarrollo de la edición HTML 1.5</summary>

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

</details>
