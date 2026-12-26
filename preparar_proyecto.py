"""Prepara una copia editable sin conexión, sin ejecutar nada del paquete."""
from pathlib import Path
import argparse
import hashlib
import shutil
import tempfile
import zipfile

BASE = Path(__file__).resolve().parent
NOMBRE = "Nexus-Office-1.5-Codigo.zip"
HUELLA = "e1efd0393b3f267d14d2b5a72a6283e2873f56376b7174edca1f6d7107f3aa37"
RAIZ = "nexus-office"
ARCHIVOS = {
    "app.js": "src/office15/app.js",
    "creditos.html": "src/office15/creditos.html",
    "estilos.css": "src/office15/estilos.css",
    "icono.svg": "src/office15/icono.svg",
    "index.html": "src/office15/index.html",
    "manual.html": "src/office15/manual.html",
    "motor.js": "comun/motor.js",
    "paquete.json": "src/office15/paquete.json",
    "pdf.ttf": "src/office15/pdf.ttf",
    "studio.html": "src/office15/studio.html",
    "studio.js": "src/office15/studio.js"
}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("paquete", nargs="?", type=Path, default=BASE / NOMBRE)
    parser.add_argument("--destino", type=Path, default=BASE / "proyecto")
    args = parser.parse_args()
    destino = args.destino.resolve()
    if destino.exists():
        parser.error("Elige una carpeta nueva con --destino para conservar tu proyecto actual.")
    if not args.paquete.is_file():
        parser.error(f"Descarga {NOMBRE} desde el enlace de código de README.md.")
    with args.paquete.open("rb") as archivo:
        if hashlib.file_digest(archivo, "sha256").hexdigest() != HUELLA:
            parser.error("El ZIP no coincide con la edición publicada. Revisa la versión y el origen.")
        archivo.seek(0)
        with tempfile.TemporaryDirectory(dir=destino.parent) as tmp:
            with zipfile.ZipFile(archivo) as paquete:
                paquete.extractall(tmp)  # Solo el ZIP de referencia con huella verificada.
            proyecto = Path(tmp) / RAIZ
            for nombre, ruta in ARCHIVOS.items():
                shutil.copyfile(BASE / nombre, proyecto / ruta)
            proyecto.rename(destino)
    print("Proyecto preparado en", destino)
    print("Para construir el HTML ejecuta python construir.py dentro del proyecto.")

if __name__ == "__main__":
    main()
