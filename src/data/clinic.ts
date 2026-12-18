export const MAPS_OFICIAL = 'https://www.google.com/maps/place/Cl%C3%ADnica+Dra+Nazar%C3%A9+Soares+%7C+Tratamento+Odontol%C3%B3gico+%7C+Implante+%7C+Aparelho+%7C+Facetas+%7C+Clareamento+%7C+Dentista+Marituba+-+PA/@-1.3670336,-48.3308359,17z/data=!4m15!1m8!3m7!1s0x92a45f58457b8475:0x9eba37a48b068046!2sCl%C3%ADnica+Dra+Nazar%C3%A9+Soares+%7C+Tratamento+Odontol%C3%B3gico+%7C+Implante+%7C+Aparelho+%7C+Facetas+%7C+Clareamento+%7C+Dentista+Marituba+-+PA!8m2!3d-1.3670336!4d-48.3308359!10e1!16s%2Fg%2F1tltnfvd!3m5!1s0x92a45f58457b8475:0x9eba37a48b068046!8m2!3d-1.3670336!4d-48.3308359!16s%2Fg%2F1tltnfvd?entry=ttu&g_ep=EgoyMDI2MTIxNS4wIKXMDSoASAFQAw%3D%3D';

export const clinic = {
  name: 'Clínica Dra. Nazaré Soares',
  dentist: 'Dra. Nazaré Soares',
  registration: 'CRO-PA 2567',
  origin: 'https://dranazaresoares.vercel.app',
  street: 'Rua Decouville, 50',
  neighborhood: 'Decouville',
  city: 'Marituba',
  region: 'PA',
  phone: '(91) 98160-4072',
  phoneNumber: '+5591981604072',
  logo: '/images/identidade/logo.png',
  ogImage: '/images/identidade/og-image.png',
  social: [
    { label: 'Instagram @dranazaresoares', href: 'https://www.instagram.com/dranazaresoares/' },
    { label: 'Facebook', href: 'https://pt-br.facebook.com/dentistaemmarituba' },
    { label: 'YouTube', href: 'https://www.youtube.com/@clinicadranazaresoares6739' },
    { label: 'Linktree', href: 'https://linktr.ee/dranazaresoares' },
  ],
} as const;

export const addressLine = `Bairro ${clinic.neighborhood}, ${clinic.city}, ${clinic.region}`;
export const phoneHref = `tel:${clinic.phoneNumber}`;
export const whatsappBase = `https://wa.me/${clinic.phoneNumber.slice(1)}`;

export const directWhatsApp = `${whatsappBase}?text=${encodeURIComponent(
  `Oi! Gostaria de falar com a recepção da ${clinic.name}.\n\nVocês podem me ajudar com o agendamento?`,
)}`;
