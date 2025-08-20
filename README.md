# Chatbot GPT-4o Mini - Vercel

Um chatbot completo com funcionalidades avançadas rodando localmente.

## Funcionalidades

- 🤖 **GPT-4o Mini**: Modelo de IA otimizado
- 🌡️ **Temperature Configurável**: Controle a criatividade das respostas
- ⚙️ **System Prompt Customizável**: Defina o comportamento do assistente
- 📁 **Upload de Arquivos**: Analise documentos (.txt, .pdf, .doc, .md)
- 🌐 **Análise de Websites**: Extraia e analise conteúdo de URLs
- ❓ **Q&A Contextual**: Faça perguntas sobre documentos específicos
- 📝 **Processamento de Texto**: Resumir, analisar e traduzir textos

## Como Rodar

1. **Clone o projeto**
   \`\`\`bash
   git clone [url-do-projeto]
   cd chatbot-vercel
   \`\`\`

2. **Instale as dependências**
   \`\`\`bash
   npm install
   \`\`\`

3. **Configure a API Key**
   - Copie `.env.example` para `.env.local`
   - Adicione sua chave da OpenAI:
     \`\`\`
     OPENAI_API_KEY=sk-sua-chave-aqui
     \`\`\`

4. **Execute o projeto**
   \`\`\`bash
   npm run dev
   \`\`\`

5. **Acesse no navegador**
   \`\`\`
   http://localhost:3000
   \`\`\`

## Como Obter a API Key da OpenAI

1. Acesse [platform.openai.com](https://platform.openai.com)
2. Faça login ou crie uma conta
3. Vá em "API Keys" no menu
4. Clique em "Create new secret key"
5. Copie a chave e cole no arquivo `.env.local`

## Uso

### Chat Básico
- Digite mensagens normalmente
- Configure temperature (0 = preciso, 2 = criativo)
- Personalize o system prompt

### Upload de Arquivos
- Clique na aba "Arquivos"
- Faça upload de .txt, .pdf, .doc, .docx, .md
- O conteúdo será analisado automaticamente

### Análise de Websites
- Vá na aba "Website"
- Cole a URL que deseja analisar
- O conteúdo será extraído e analisado

### Q&A Contextual
- Na aba "Q&A", cole um documento ou contexto
- Faça perguntas específicas sobre o conteúdo
- Receba respostas baseadas apenas no contexto fornecido

### Processamento de Texto
- Aba "Texto" oferece 3 opções:
  - **Resumir**: Cria resumos concisos
  - **Analisar**: Análise detalhada do conteúdo
  - **Traduzir**: Tradução para inglês

## Tecnologias

- **Next.js 15**: Framework React
- **AI SDK**: Integração com modelos de IA
- **OpenAI GPT-4o Mini**: Modelo de linguagem
- **Tailwind CSS**: Estilização
- **shadcn/ui**: Componentes de interface

## Personalização

Você pode personalizar:
- System prompts para diferentes comportamentos
- Temperature para controlar criatividade
- Tipos de arquivo suportados
- Funcionalidades de processamento de texto

## Suporte

Para dúvidas ou problemas:
1. Verifique se a API Key está configurada corretamente
2. Confirme que tem créditos na conta OpenAI
3. Verifique os logs no console do navegador
