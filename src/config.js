// Configuração centralizada. Valores vêm de variáveis VITE_* (.env) com fallback padrão
const env = import.meta.env;

export const CONFIG = {
  webhookUrl: env.VITE_WEBHOOK_URL || 'https://gwebhook.guesstech.com.br/webhook/alcateia',
  whatsappNumber: (env.VITE_WHATSAPP_NUMBER || '5514997978162').replace(/\D/g, ''),
  leadSource: env.VITE_LEAD_SOURCE || 'landing_page_b2b_alcateia',
  whatsappDefaultMessage:
    'Olá! Vim pelo site da Alcateia Tecnologia e gostaria de solicitar um diagnóstico gratuito para a minha operação.'
};

export const WHATSAPP_NUMBER = CONFIG.whatsappNumber;

export const WHATSAPP_MESSAGES = {
  general:
    'Olá! Vim pelo site da Alcateia Tecnologia e gostaria de solicitar um diagnóstico gratuito para a minha operação.',
  landing_page:
    'Olá! Vim pelo site da Alcateia Tecnologia e gostaria de solicitar um orçamento de Landing Page de alta conversão para a minha operação.',
  starter:
    'Olá! Vim pelo site da Alcateia Tecnologia e tenho interesse no plano Tech Starter. Gostaria de entender os próximos passos.',
  omnichannel:
    'Olá! Vim pelo site da Alcateia Tecnologia e tenho interesse no plano Tech Omnichannel. Gostaria de agendar uma conversa.',
  enterprise:
    'Olá! Vim pelo site da Alcateia Tecnologia e busco uma estrutura sob medida (Consultoria Enterprise) para minha empresa.'
};

export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'];
