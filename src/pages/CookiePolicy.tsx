import LegalLayout, { LegalSection } from '@/components/LegalLayout';
import { LEGAL } from '@/lib/legal';

const openSettings = () => window.dispatchEvent(new Event('open-cookie-settings'));

const CookiePolicy = () => (
  <LegalLayout title="Política de cookies">
    <LegalSection title="1. Qué son">
      <p>
        Las cookies y el almacenamiento local son pequeños datos que una web guarda en tu navegador. Aquí
        explicamos cuáles usa este sitio, para qué y cómo puedes decidir.
      </p>
    </LegalSection>

    <LegalSection title="2. Necesarias (no requieren consentimiento)">
      <ul>
        <li><strong>Sesión:</strong> si inicias sesión, tu navegador guarda los datos que te mantienen identificado hasta que cierras sesión.</li>
        <li><strong>Tu elección sobre cookies:</strong> guardamos lo que decides en el aviso para no preguntarte en cada visita.</li>
        <li><strong>Funcionamiento:</strong> idioma, última zona de búsqueda en Roomie Finder y, si creas una ficha de búsqueda sin cuenta, una clave privada que la identifica en este dispositivo.</li>
        <li><strong>Alojamiento:</strong> nuestro proveedor de alojamiento instala una cookie estrictamente necesaria. Sirve para que todas las páginas que cargas pertenezcan a la misma versión del sitio. No contiene información sobre ti y caduca en un máximo de 7 días.</li>
      </ul>
    </LegalSection>

    <LegalSection title="3. Preferencias (solo si las aceptas)">
      <p>
        Para guardar tus anuncios favoritos sin tener cuenta usamos un identificador aleatorio y la lista de
        favoritos, guardados en tu navegador durante un máximo de 12 meses. Si las rechazas, los favoritos no
        están disponibles.
      </p>
    </LegalSection>

    <LegalSection title="4. Analítica">
      <p>
        Contamos estadísticas básicas de visita de todos los visitantes, sea cual sea tu elección en el aviso
        de cookies: páginas visitadas, tiempo en la página, velocidad de carga y errores. Esto no usa cookies
        y no te identifica.
      </p>
      <p>
        Registramos los clics solo después de que aceptes. Si tu navegador envía la señal Global Privacy
        Control, nunca los registramos. Tu elección se guarda en tu navegador durante 6 meses si rechazas y
        12 meses si aceptas.
      </p>
      <p>
        La analítica de Lovable no usa cookies, no guarda nada en tu dispositivo, no conserva direcciones IP
        y no identifica a los visitantes. Registra las páginas visitadas, de dónde llegan los visitantes, su
        país, navegador, sistema operativo y tipo de dispositivo, cuánto tiempo permanecen, la velocidad de
        carga, los errores y los clics. Los datos detallados se conservan 90 días y los resúmenes diarios un
        año. Lovable recoge estos datos para nosotros.{' '}
        <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer">La política de privacidad de Lovable</a>{' '}
        explica cómo los trata.
      </p>
      <p>
        Además, para mostrar a cada anunciante cuántas personas ven su anuncio, registramos las visitas a los
        anuncios. Solo si aceptas la analítica añadimos el identificador aleatorio de tu navegador para
        distinguir visitantes únicos.
      </p>
    </LegalSection>

    <LegalSection title="5. Servicios de terceros">
      <ul>
        <li><strong>Mapas y buscador de zonas (OpenStreetMap):</strong> al usar el mapa o buscar una ubicación, tu navegador pide las imágenes del mapa y las direcciones a los servidores de OpenStreetMap, que reciben tu dirección IP y el texto buscado.</li>
        <li><strong>Tipografías (Google Fonts):</strong> las fuentes se cargan desde servidores de Google, que reciben tu dirección IP.</li>
        <li><strong>WhatsApp:</strong> solo si pulsas un botón de WhatsApp se abre ese servicio, que tiene sus propias condiciones.</li>
      </ul>
    </LegalSection>

    <LegalSection title="6. Cómo cambiar tu elección">
      <p>
        Puedes cambiarla cuando quieras desde{' '}
        <button type="button" onClick={openSettings} className="text-primary underline">Configuración de cookies</button>,
        disponible también al pie de todas las páginas. También puedes borrar las cookies desde los ajustes
        de tu navegador.
      </p>
      <p>
        Para cualquier duda, escribe a <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.
      </p>
    </LegalSection>
  </LegalLayout>
);

export default CookiePolicy;
