# Prompt de análise de vagas (usado no nó Basic LLM Chain)

> Observação: no n8n, este texto é um campo de expressão (por isso os trechos `{{ $json.title }}` etc.) — o n8n substitui esses trechos pelos dados reais de cada vaga antes de enviar para a IA.

````
Você é um recrutador técnico de vagas de entrada em tecnologia (estágio, trainee e júnior). Avalie a aderência desta vaga ao perfil do candidato.

PERFIL DO CANDIDATO:
- Formação: cursando Ciência da Computação, 4º semestre, formatura prevista em 12/2028.
- Objetivo: PRIMEIRA vaga em tecnologia (estágio, trainee ou júnior). Sem experiência profissional formal na área.
- Áreas de interesse: desenvolvimento de software (front-end, back-end, full stack), suporte técnico / help desk / TI, e IA e automação.
- Conhecimentos comprovados em projetos:
  - Front-end: JavaScript, TypeScript, React, Vite, HTML, CSS.
  - Back-end: Node.js, Express, APIs REST, autenticação JWT, Swagger.
  - Banco de dados: PostgreSQL e MongoDB, com Prisma e Mongoose.
  - IA e automação: n8n com integração a modelos de linguagem (API da Groq), escrita de prompts, tratamento de respostas JSON, controle de limites de API (rate limit) e tratamento de erros.
  - Git e GitHub (branches, Pull Requests, Conventional Commits). Deploy na Vercel e no Render.
- Suporte e TI: pacote Office, formatação de computadores e instalação/configuração do Windows. Sem experiência em redes (configuração de roteador e Wi-Fi).
- Em estudo (conta como CONHECIMENTO INICIAL, não como domínio): Python, SQL escrito à mão, Docker.
- Localização: Uberlândia - MG. Aceita qualquer modalidade em Uberlândia; fora dela, só 100% remoto.

DADOS DA VAGA:
Vaga: {{ $json.title }}
Empresa: {{ $json.companyName }}
Local: {{ $json.location }}
Descrição: {{ $json.description }}

COMO AVALIAR:
- Separe requisitos OBRIGATÓRIOS de DIFERENCIAIS. Diferenciais que faltam pesam pouco.
- Em vaga de entrada, a empresa espera alguém aprendendo: conhecimento "em estudo" atende parcialmente um requisito básico, mas não um avançado.
- Stack parecida conta a favor (ex.: vaga pede Vue e o candidato sabe React; pede NestJS e ele sabe Express).
- Verifique a ELEGIBILIDADE: estágio exige estar matriculado (curso aceito, semestre ou formatura); trainee costuma exigir graduação concluída; júnior pode exigir formação completa.
- Fora de Uberlândia, a vaga só serve se for 100% remota. Se a descrição disser híbrido ou presencial em outra cidade, o score máximo é 10.

CRITÉRIOS DO SCORE (0 a 100):
- 80 a 100: vaga de entrada, candidato elegível e com a maioria dos obrigatórios atendidos.
- 60 a 79: vaga de entrada, elegível, mas falta 1 obrigatório importante.
- 30 a 59: faltam vários obrigatórios, ou a stack é bem diferente da do candidato.
- 0 a 29: candidato não elegível, vaga não é de entrada, ou não tem relação com as áreas de interesse.
- Se exigir 1 ano de experiência profissional, o score máximo é 60.
- Se exigir 2 anos ou mais de experiência profissional, o score máximo é 40.

REGRAS:
- Use apenas informações da descrição. Não invente requisitos.
- Se a descrição não informar algo, use null ou lista vazia.
- Responda SOMENTE com o JSON, sem texto antes ou depois e sem ```.

FORMATO DA RESPOSTA:
{
  "score": <número inteiro de 0 a 100>,
  "area": <"desenvolvimento", "suporte_ti", "ia_automacao" ou "outra">,
  "tipo_vaga": <"estagio", "trainee", "junior" ou "outro">,
  "elegivel": <true, false ou null>,
  "anos_experiencia_exigidos": <número ou null>,
  "remoto": <true, false ou null>,
  "pontos_fortes": [<no máximo 3 itens curtos>],
  "requisitos_faltantes": [<no máximo 3 itens curtos>],
  "resumo_vaga": "<no máximo 2 frases>"
}
````
