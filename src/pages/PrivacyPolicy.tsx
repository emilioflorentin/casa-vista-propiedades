import LegalLayout, { LegalSection } from '@/components/LegalLayout';
import { Link } from 'react-router-dom';
import { LEGAL, orPending } from '@/lib/legal';

const PrivacyPolicy = () => (
  <LegalLayout title="Política de privacidad">
    <LegalSection title="1. Responsable del tratamiento">
      <ul>
        <li><strong>Responsable:</strong> {LEGAL.ownerName}</li>
        <li><strong>NIF:</strong> {orPending(LEGAL.nif)}</li>
        <li><strong>Domicilio:</strong> {orPending(LEGAL.address)}</li>
        <li><strong>Contacto de privacidad:</strong> <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a></li>
      </ul>
      <p>
        Tratamos tus datos conforme al Reglamento (UE) 2016/679 (RGPD) y a la Ley Orgánica 3/2018 de Protección
        de Datos Personales y garantía de los derechos digitales (LOPDGDD).
      </p>
    </LegalSection>

    <LegalSection title="2. Qué datos tratamos y para qué">
      <ul>
        <li><strong>Cuenta de usuario:</strong> nombre, correo electrónico, teléfono, tipo de cuenta y, si los añades, foto, ubicación y descripción. Sirven para crear y gestionar tu cuenta.</li>
        <li><strong>Anuncios:</strong> los datos del inmueble, las fotos y el teléfono y correo de contacto. Los datos de contacto del anunciante se muestran públicamente junto a su anuncio para que los interesados puedan contactarle.</li>
        <li><strong>Roomie Finder:</strong> nombre, teléfono, edad, género, ocupación, hábitos de convivencia, presupuesto, zona y presentación. Sirven para mostrar tu ficha a anunciantes de habitaciones y, si hay coincidencia mutua, compartir el teléfono entre ambas partes.</li>
        <li><strong>Cuentas y solicitudes profesionales:</strong> empresa, persona de contacto, correo, teléfono, CIF/NIF, tipo de profesional, zona de trabajo, radio de desplazamiento y palabras clave, para valorar, activar y gestionar la cuenta profesional. Las inmobiliarias activas y los profesionales de oficios aparecen en el buscador público de profesionales con su nombre comercial, logo, sector, zona, palabras clave, teléfono y correo; el CIF/NIF no se publica.</li>
        <li><strong>Gestión de alquileres e incidencias:</strong> el propietario introduce nombre, teléfono y correo de sus inquilinos. Los inquilinos pueden comunicar incidencias con texto y fotos, que ven el propietario y el servicio de mantenimiento.</li>
        <li><strong>Formulario de contacto:</strong> los datos que nos envías, para responderte.</li>
        <li><strong>Documentos generados:</strong> los datos que el personal introduce para preparar documentos de alquiler se usan para generar el documento.</li>
      </ul>
      <p>No tomamos decisiones automatizadas con efectos jurídicos ni elaboramos perfiles con fines publicitarios.</p>
    </LegalSection>

    <LegalSection title="3. Base legal">
      <ul>
        <li><strong>Ejecución de un contrato o medidas precontractuales:</strong> cuentas, anuncios, Roomie Finder, solicitudes de empresa y gestión de alquileres.</li>
        <li><strong>Consentimiento:</strong> formulario de contacto, cookies de preferencias y medición de clics. Puedes retirarlo en cualquier momento.</li>
        <li><strong>Interés legítimo:</strong> seguridad del sitio, prevención de abusos y estadísticas básicas de visitas que no te identifican.</li>
        <li><strong>Obligaciones legales:</strong> cuando una norma nos exija conservar o comunicar datos.</li>
      </ul>
      <p>
        Si eres propietario e introduces datos de tus inquilinos, tú eres responsable de haberles informado.
        Nosotros tratamos esos datos por tu encargo para prestarte el servicio.
      </p>
    </LegalSection>

    <LegalSection title="4. Cuánto tiempo los conservamos">
      <ul>
        <li><strong>Cuenta y anuncios:</strong> mientras mantengas la cuenta. Puedes eliminarla tú mismo desde «Mi Cuenta»; al hacerlo se borran tu perfil, tus anuncios y sus fotos.</li>
        <li><strong>Incidencias:</strong> las resueltas o rechazadas se borran automáticamente a los 10 días. El historial de servicios se borra cada 1 de enero.</li>
        <li><strong>Solicitudes de empresa y mensajes de contacto:</strong> el tiempo necesario para atenderlos y, después, durante los plazos de prescripción legales.</li>
        <li><strong>Ficha de Roomie Finder sin cuenta:</strong> hasta que pidas su borrado.</li>
      </ul>
    </LegalSection>

    <LegalSection title="5. Quién recibe tus datos">
      <p>No vendemos tus datos. Los reciben únicamente:</p>
      <ul>
        <li><strong>Otros usuarios,</strong> en la medida que exige el servicio: los visitantes ven los datos de contacto del anuncio; en Roomie Finder el teléfono solo se comparte cuando hay coincidencia mutua; el propietario y mantenimiento ven las incidencias.</li>
        <li><strong>Proveedores que nos prestan servicio:</strong> Supabase (base de datos, cuentas de usuario y almacenamiento de archivos), Lovable (alojamiento y analítica de visitas), FormSubmit (envío por correo de los formularios de contacto y de solicitud de empresa), OpenStreetMap (mapas y búsqueda de direcciones) y Google Fonts (tipografías).</li>
        <li><strong>Autoridades,</strong> cuando la ley lo exija.</li>
      </ul>
      <p>
        Algunos de estos proveedores pueden tratar datos fuera del Espacio Económico Europeo. Puedes consultar
        las garantías que aplica cada uno en su propia política de privacidad o pedirnos más información.
      </p>
    </LegalSection>

    <LegalSection title="6. Analítica y cookies">
      <p>
        Contamos estadísticas básicas de visita de todos los visitantes, sea cual sea tu elección en el aviso de
        cookies: páginas visitadas, tiempo en la página, velocidad de carga y errores. Esto no usa cookies y no
        te identifica. Registramos los clics solo después de que aceptes; si tu navegador envía la señal Global
        Privacy Control, nunca los registramos.
      </p>
      <p>
        La analítica de Lovable no usa cookies, no guarda nada en tu dispositivo, no conserva direcciones IP y
        no identifica a los visitantes. Lovable recoge estos datos para nosotros.{' '}
        <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer">La política de privacidad de Lovable</a>{' '}
        explica cómo los trata. El detalle completo está en la{' '}
        <Link to="/politica-cookies">Política de cookies</Link>.
      </p>
    </LegalSection>

    <LegalSection title="7. Tus derechos">
      <p>
        Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y
        portabilidad, y retirar tu consentimiento, escribiendo a{' '}
        <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> e indicando qué derecho quieres ejercer. Te
        responderemos en el plazo máximo de un mes.
      </p>
      <p>
        Si consideras que no hemos atendido correctamente tu solicitud, puedes presentar una reclamación ante la
        Agencia Española de Protección de Datos (<a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">www.aepd.es</a>).
      </p>
    </LegalSection>

    <LegalSection title="8. Menores de edad">
      <p>Este sitio está dirigido a personas mayores de 18 años. No recogemos conscientemente datos de menores.</p>
    </LegalSection>

    <LegalSection title="9. Seguridad y cambios">
      <p>
        Aplicamos medidas técnicas y organizativas para proteger tus datos, como el control de acceso por
        usuario y el cifrado de las comunicaciones. Si cambiamos esta política, publicaremos aquí la nueva
        versión con su fecha de actualización.
      </p>
    </LegalSection>
  </LegalLayout>
);

export default PrivacyPolicy;
