# Caçador de Vagas

Automação que busca vagas de estágio e emprego júnior em tecnologia, analisa a compatibilidade de cada uma com o meu perfil usando IA e me avisa no Telegram apenas das que realmente valem a pena olhar.

Criei este projeto para resolver um problema real: procurar vaga por vaga manualmente no LinkedIn é lento e cansativo. Prefiro gastar esse tempo estudando e aplicando — então deixei a máquina fazer a triagem por mim.

## Como funciona

O fluxo roda em [n8n](https://n8n.io/) (automação open source, auto-hospedada) e segue estes passos:

1. **Busca as vagas** — o [Apify](https://apify.com/) roda um scraper do LinkedIn para várias URLs de busca (estágio/júnior em desenvolvimento, suporte técnico, help desk, TI e IA, em Uberlândia-MG ou 100% remoto no Brasil).
2. **Evita repetição** — antes de gastar tokens de IA analisando uma vaga, o fluxo confere numa Data Table (`vagas_vistas`) se aquela vaga já foi vista antes.
3. **Filtra localmente com código** — um filtro em JavaScript (sem IA, sem custo) descarta na hora vagas fora do meu perfil: senioridade errada, stack muito distante da minha, vaga híbrida/presencial fora da minha cidade, etc. Isso evita gastar tokens de IA com vagas óbvias.
4. **Analisa com IA** — as vagas que passam pelo filtro vão para um LLM (via [Groq](https://groq.com/)) com um prompt que avalia aderência ao meu perfil e devolve um score de 0 a 100, em JSON.
5. **Decide e avisa** — vagas com score alto (≥ 60) me chegam como mensagem no Telegram, com link, resumo e pontos fortes/fracos. As demais só ficam salvas na Data Table, para eu nunca analisar a mesma vaga duas vezes.

```
Apify (scraping)
   → verifica duplicata (Data Table)
   → filtro local em JavaScript
   → IA (Groq) avalia e dá um score
   → salva o resultado (Data Table)
   → score ≥ 60? → Telegram
```

Veja o fluxo completo em [`docs/fluxo.png`](docs/fluxo.png).

## O que tem neste repositório

```
cacador-de-vagas/
├── workflow/
│   └── cacador-de-vagas.json      # exportação do workflow do n8n (pronta para importar)
├── codigo/
│   ├── filtro-vagas.js            # filtro local (sem IA) que descarta vagas fora do perfil
│   └── transformar-resposta-ia.js # organiza e valida a resposta da IA antes de salvar/enviar
├── prompts/
│   └── analise-de-vagas.md        # prompt usado para a IA avaliar cada vaga
└── docs/
    └── fluxo.png                  # print do workflow completo no n8n
```

O arquivo `workflow/cacador-de-vagas.json` está sanitizado: removi meu Chat ID do Telegram e o identificador da minha instalação do n8n antes de publicar. As credenciais (chave da API do Groq, token do bot do Telegram) nunca ficam salvas no export do n8n — só o nome da credencial — e por isso não aparecem em nenhum arquivo aqui.

## Principais decisões técnicas

- **Filtro em código antes da IA**: chamar um LLM para cada vaga custa tokens e tempo. Filtrar localmente primeiro (por palavra, não por substring — evitando, por exemplo, que "java" dê match dentro de "javascript") reduz bastante o número de vagas que precisam passar pela IA.
- **Controle de limite de requisições (rate limit) da Groq**: a Groq limita tokens por minuto numa janela deslizante de 60 segundos. O fluxo usa um nó de espera entre cada chamada à IA para não estourar esse limite.
- **Deduplicação em duas pontas**: uma Data Table guarda o ID de toda vaga já analisada, então rodar o fluxo de novo não reanalisa (e não reenvia) a mesma vaga.
- **Cuidado com vagas híbridas disfarçadas de remotas**: a busca "remota" do LinkedIn também retorna vagas híbridas/presenciais. O filtro verifica o texto da vaga para descartar essas, já que moro em Uberlândia-MG e só aceito vaga fora daqui se for 100% remota.

## Sobre o uso de IA na construção deste projeto

Usei o **Claude (Anthropic)** como apoio ao longo da construção deste projeto: para pensar a arquitetura do fluxo no n8n, revisar e corrigir bugs no meu código JavaScript (incluindo os erros de filtro por substring e de `||` vs `??` que eu mesmo não tinha percebido), ajustar o prompt de análise da IA e diagnosticar problemas de configuração (como um bug de rede IPv6/Node.js que travava o envio das mensagens no Telegram).

Não terceirizei o entendimento do projeto: entendo e sei explicar cada trecho do código e cada decisão aqui, linha por linha — é assim que estudo. Estou documentando esse uso porque acho importante ser transparente sobre como construo meus projetos, e porque saber usar IA como ferramenta de trabalho, sem depender cegamente dela, é também uma habilidade técnica relevante no mercado hoje.

## Autor

Vitor Marquez — estudante de Ciência da Computação, em busca do primeiro estágio em tecnologia.
[GitHub](https://github.com/VitorMarquezz)
