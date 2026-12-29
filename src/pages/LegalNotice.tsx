import LegalLayout, { LegalSection } from '@/components/LegalLayout';
import { LEGAL, orPending } from '@/lib/legal';

const LegalNotice = () => (
  <LegalLayout title="Aviso legal">
    <LegalSection title="1. Titular del sitio web">
      <p>
        En cumplimiento de la Ley 34/2002, de servicios de la sociedad de la información y de comercio
        electrónico (LSSI-CE), se informa de los datos del titular de este sitio web:
      </p>
      <ul>
        <li><strong>Titular:</strong> {LEGAL.ownerName}</li>
        <li><strong>NIF:</strong> {orPending(LEGAL.nif)}</li>
        <li><strong>Domicilio:</strong> {orPending(LEGAL.address)}</li>
        <li><strong>Datos registrales:</strong> {orPending(LEGAL.registry)}</li>
        <li><strong>Correo electrónico:</strong> <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a></li>
        <li><strong>Sitio web:</strong> {LEGAL.site}</li>
      </ul>
    </LegalSection>

    <LegalSection title="2. Objeto">
      <p>
        PisoGo es un portal inmobiliario en el que particulares y profesionales pueden publicar y buscar
        inmuebles en venta y alquiler. Incluye Roomie Finder, un servicio para encontrar compañero de piso,
        y herramientas de gestión de alquileres e incidencias. Nazarí Homes es la inmobiliaria de PisoGo.
      </p>
    </LegalSection>

    <LegalSection title="3. Condiciones de uso">
      <ul>
        <li>El acceso al sitio es gratuito. Algunas funciones requieren crear una cuenta.</li>
        <li>El usuario se compromete a facilitar datos veraces y a mantener la confidencialidad de su contraseña.</li>
        <li>No está permitido publicar contenidos falsos, ilícitos, discriminatorios o que vulneren derechos de terceros, ni usar el sitio para enviar comunicaciones no solicitadas o extraer datos de forma automatizada.</li>
        <li>El titular puede retirar anuncios o suspender cuentas que incumplan estas condiciones.</li>
      </ul>
    </LegalSection>

    <LegalSection title="4. Anuncios publicados por terceros">
      <p>
        Los anuncios son publicados por sus anunciantes, que son los únicos responsables de su contenido,
        de su veracidad y de disponer de los derechos sobre los textos e imágenes que suben. Al publicar un
        anuncio, el anunciante acepta que sus datos de contacto se muestren junto al anuncio para que los
        interesados puedan contactarle.
      </p>
      <p>
        El titular no interviene en las operaciones entre anunciantes e interesados, salvo en los inmuebles
        gestionados directamente por Nazarí Homes. Si detectas un anuncio ilícito o inexacto, comunícalo a{' '}
        <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> y lo revisaremos.
      </p>
    </LegalSection>

    <LegalSection title="5. Propiedad intelectual e industrial">
      <p>
        Las marcas, logotipos, diseño y código de este sitio pertenecen a su titular o a sus licenciantes.
        No se permite su reproducción, distribución o transformación sin autorización, salvo el uso personal
        y privado. Los mapas utilizan datos de © OpenStreetMap y sus colaboradores.
      </p>
    </LegalSection>

    <LegalSection title="6. Responsabilidad">
      <p>
        El titular trabaja para que el sitio funcione correctamente y la información sea exacta, pero no
        garantiza la ausencia de interrupciones o errores ni responde del contenido de los anuncios de
        terceros o de los sitios enlazados. Las herramientas de cálculo, como el simulador de hipoteca, son
        orientativas y no constituyen una oferta ni asesoramiento.
      </p>
    </LegalSection>

    <LegalSection title="7. Legislación aplicable">
      <p>
        Este aviso legal se rige por la legislación española. Los consumidores pueden acudir a los juzgados
        de su domicilio. También pueden utilizar los mecanismos de resolución alternativa de litigios en
        materia de consumo.
      </p>
    </LegalSection>
  </LegalLayout>
);

export default LegalNotice;
