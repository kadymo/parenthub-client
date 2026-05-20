export interface MockTestimonial {
  id: number;
  author: string;
  text: string;
  avatar: string;
}

export const testimonialMockFactory = (
  overrides?: Partial<MockTestimonial>
): MockTestimonial => {
  const defaults: MockTestimonial = {
    id: 1,
    author: 'John Doe',
    text: 'This is an amazing service that changed my life.',
    avatar: '1',
  };

  return { ...defaults, ...overrides };
};

export const createMockTestimonials = (
  count: number = 3,
  overrides?: Partial<MockTestimonial>
): MockTestimonial[] => {
  return Array.from({ length: count }, (_, index) =>
    testimonialMockFactory({
      id: index + 1,
      author: `User ${index + 1}`,
      avatar: String((index % 9) + 1),
      ...overrides,
    })
  );
};

/**
 * Portuguese testimonials mock data
 */
export const mockTestimonialsPT = [
  {
    id: 1,
    author: 'Lucas M.',
    text: 'Passei a infância e adolescência sozinho. Quando conheci meu mentor no ParentHub, não foi só sobre aprender a gravata ou entrevista. Ele me ensinou a reconhecer o reflexo no espelho. A acreditar que eu merecia cuidado. Pela primeira vez na vida, alguém disse "estou aqui pra você" e realmente cumpriu. Não é só mentorado. É quem cura o que a ausência deixou.',
    avatar: '3',
  },
  {
    id: 2,
    author: 'Bia Rodrigues',
    text: 'Eu precisava de alguém para me ensinar a trocar o pneu. Meu "pai" do ParentHub foi incrível.',
    avatar: '5',
  },
  {
    id: 3,
    author: 'Gabriel F.',
    text: 'Os conselhos de carreira e a presença dele na minha formadura foram o que me deram forças.',
    avatar: '8',
  },
];

/**
 * English testimonials mock data
 */
export const mockTestimonials = [
  {
    id: 1,
    author: 'Lucas M.',
    text: 'I never had anyone to teach me how to dress for an interview. My "parent" from ParentHub didn\'t just teach me the tie; he taught me to be proud of who I am.',
    avatar: '3',
  },
  {
    id: 2,
    author: 'Bia Rodrigues',
    text: 'I needed someone to teach me how to change a tire. My "dad" from ParentHub was incredible.',
    avatar: '5',
  },
  {
    id: 3,
    author: 'Gabriel F.',
    text: 'The career advice and his presence at my graduation were what gave me strength.',
    avatar: '8',
  },
];
