# Mapa de contenido

El contenido se descubre automáticamente al ejecutar `npm run dev`, `npm test` o `npm run build`. No se mantiene una lista manual de unidades en el código.

## Añadir una unidad

1. Crear una carpeta raíz `utN-slug/`, por ejemplo `ut3-monitorizacion/`.
2. Añadir `README.md` como documento principal. Las imágenes/diagramas deben usar rutas relativas y residir dentro de la unidad o en `assets/diagrams/`.
3. El script detecta la carpeta, copia los ficheros permitidos, calcula rutas de origen/descarga y genera `web/public/content-manifest.json`.
4. Opcionalmente, añadir `unit.json` en esa misma carpeta para sobreescribir `title`, `description`, `status` u `order`. Sin metadata se usa el primer encabezado, una descripción derivada y el número de UT.

El descubridor informa de errores si encuentra una carpeta UT sin README o metadata inválida. El manifiesto y las copias son artefactos generados y están ignorados por Git. No registrar la unidad en una segunda lista. Los enlaces originales se construyen con `CONTENT_REF`, `GITHUB_REF_NAME` o, en local, `master`.

## Recursos admitidos

Se sincronizan los documentos y recursos públicos versionados de las carpetas UT, los recursos de `assets/` y los ficheros MakeCode de la raíz (`main.ts`, `main.blocks`, `pxt.json`, `test.ts`, además del README y Makefile). Se excluyen directorios ocultos, dependencias, caches y archivos locales; `.atl/` nunca es fuente de contenido ni se copia. Cada STL se analiza durante la sincronización; archivos sin triángulos válidos o con dimensiones no finitas detienen la compilación.

En cada unidad y recurso, la interfaz conserva un enlace a su ruta original del repositorio. El acceso a MakeCode apunta al editor oficial `https://makecode.microbit.org/`; no se generan enlaces compartidos de proyecto sin una URL comprobada.

## Cobertura académica

La matriz de `README-COVERAGE.md` corresponde al README raíz y verifica la portada. Las unidades futuras no requieren modificar esa matriz ni una lista de rutas para ser descubiertas.
