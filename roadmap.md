# Roadmap

- [x] Compactar portada "/" (LandingGateway) en móvil
- [x] Compactar /inicio en móvil (hero, buscador, stats, carrusel, inquilinos, footer, header)
- [x] Explicar diferencia con www.nazarihomes.com — el dominio apunta a GitHub Pages (emilioflorentin.github.io), no a este proyecto Lovable; este proyecto no está publicado.

## En curso
- [x] Mantener visibles las zonas tras seleccionar una provincia para poder acercarse y elegir un municipio.
- [x] Roomie Finder: tarjeta Descubrir clicable entera + CTA prominente + tarjeta compacta en móvil (verificado con Playwright)
- [x] Overlay "¿Dónde buscas?": cubre la cabecera en el preview (verificado); pendiente republicar para la web pública
- [x] Búsqueda geográfica: conservar coordenadas y radio, filtrar resultados por distancia y geolocalizar viviendas nuevas y existentes
- [x] Búsqueda por zonas directamente sobre el mapa: contornos provinciales y municipios al acercar, seleccionables en toda España.

## Puesta a punto legal y de seguridad (titular: PisoGo SL; NIF y domicilio pendientes de respuesta)
- [x] Base de datos: cerrar formularios abiertos, subida de fotos de incidencias y listado de carpetas
- [x] Recibos de costes: carpeta privada, visibles solo para mantenimiento con enlaces temporales
- [x] Aviso de cookies con rechazo real, configuración y enlace permanente en el pie
- [x] Casilla de aceptación de privacidad en registros (PisoGo, empresa, Roomie Finder)
- [x] Borrado de cuenta por el propio usuario
- [x] Páginas legales creadas; falta NIF, domicilio y datos registrales del titular (espera respuesta del usuario)
- [x] Componentes actualizados salvo el editor de planos (fabric 7 cambia el posicionamiento; necesita prueba con cuenta real)
- [x] Quitar valoraciones y teléfono inventados de los datos para buscadores
- [ ] Decisión del usuario: ocultar o no el email del anunciante en los anuncios (perfiles de anunciantes siguen legibles públicamente)
- [ ] Fotos de incidencias: siguen visibles por enlace; hacerlas privadas requiere un acceso firmado para el inquilino sin cuenta
- [ ] Avisos menores de la revisión a fondo: asesores desactivados conservan acceso a datos de empresa; servicios de pago no limitados en base de datos
- [ ] Ajustes que solo el usuario puede hacer en Supabase: protección de contraseñas filtradas, actualización de Postgres, caducidad de códigos

## Registro de profesionales por oficio
- [x] «PisoGo» en lugar de «Nazarí Homes» en el registro
- [x] Tipo de profesional (inmobiliario, carpintero, electricista, fontanero, albañil, pladurista) con CIF/NIF, zona, radio y palabras clave
- [x] Oficios: cuenta directa y sin poder publicar viviendas ni habitaciones (bloqueado también en la base de datos)
- [x] Ampliar a sectores principales de la vivienda (climatización, pintura, cerrajería…); cada profesional detalla lo que hace con palabras clave
- [x] Buscador «Encuentra tu profesional» (/profesionales): filtro por sector, necesidad y zona; tarjetas con logo y contacto
- [x] Logo de profesionales: subir y cambiar desde la cuenta, visible en el buscador, máximo 2 cambios cada 6 meses
