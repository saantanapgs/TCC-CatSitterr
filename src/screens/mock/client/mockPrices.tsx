export interface ServicePrice {
  type: "diaria" | "pernoite";
  label: string;
  price: number;
  description: string;
}

export interface ServiceRules {
  workingHours: {
    start: string; 
    end: string; 
  };
  intervalMinutes: number; 
}

export interface ContactInfo {
  name: string; 
  whatsapp: string; 
}

const MOCK_PRICES: ServicePrice[] = [
  {
    type: "diaria",
    label: "Diária CatSitter",
    price: 55.0, 
    description: "Visita de 1 hora para alimentação, limpeza da caixa e brincadeiras.",
  },
  {
    type: "pernoite",
    label: "Pernoite CatSitter",
    price: 120.0, 
    description: "Acompanhamento noturno (pernoite) na sua casa, das 19h às 8h do dia seguinte.",
  },
];

const MOCK_RULES: ServiceRules = {
  workingHours: {
    start: "08:00", 
    end: "20:00", 
  },
  intervalMinutes: 60, 
};

const MOCK_CONTACT: ContactInfo = {
    name: "Thay",
    whatsapp: "(11) 99999-9999", 
}

export { MOCK_PRICES, MOCK_RULES, MOCK_CONTACT };