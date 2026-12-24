/**
 * Personal profile and contact details.
 * Anything marked TODO has not been provided yet — fill it in and rebuild.
 */
export const profile = {
  name: 'Elmer Urbina Meneses',
  location: 'Juigalpa, Nicaragua',
  university: 'Universidad Nacional de Ingeniería (UNI)',
};

export const links = {
  email: 'elmerurbina570@gmail.com',
  linkedin: 'https://www.linkedin.com/in/elmer-urbina-meneses-290a3b208',
  github: 'https://github.com/elmerurbina',
  aiLounge: 'https://lounge.ai/@elmerurbina',
};

/** The CV is generated from the site data at build time, one PDF per language. */
export const cvPath = (file: string) => `/cv/${file}`;

/**
 * Contact form endpoint (e.g. a Formspree form URL). Set it with the
 * PUBLIC_CONTACT_ENDPOINT environment variable. When empty, the form opens the
 * visitor's email app with the message pre-filled instead.
 */
export const contactEndpoint: string = import.meta.env.PUBLIC_CONTACT_ENDPOINT ?? '';
