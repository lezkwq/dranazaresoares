import { clinic, whatsappBase } from './clinic';
import { treatments } from './content';

export function appointmentUrl(name: string, interest: string): string {
  const greeting = `Oi! Meu nome é ${name.trim()}.`;
  const availability = 'Quais horários vocês têm disponíveis?';
  const treatment = treatments.find(({ id }) => id === interest);

  let paragraphs = [greeting, `Gostaria de marcar uma avaliação na ${clinic.name}.`, availability];
  if (interest === 'exames') {
    paragraphs = [greeting, 'Gostaria de saber como agendar um exame na clínica.', 'Quais horários vocês têm disponíveis e o que preciso levar?'];
  } else if (treatment) {
    paragraphs = [greeting, 'Gostaria de marcar uma avaliação.', `Meu interesse é ${treatment.title.toLocaleLowerCase('pt-BR')}.`, availability];
  }

  return `${whatsappBase}?text=${encodeURIComponent(paragraphs.join('\n\n'))}`;
}
