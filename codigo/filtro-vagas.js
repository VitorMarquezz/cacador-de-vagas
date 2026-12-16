// =====================================================
// FILTRO DE VAGAS: DEV JÚNIOR, ESTÁGIO, SUPORTE/HELP DESK, TI E IA (nó Code do n8n)
// Modo do nó: "Run Once for All Items"
// =====================================================

// ===== CONFIGURAÇÃO =====

// 1. ÁREA: pelo menos um destes termos precisa estar no TÍTULO
const titulosFoco = [
  // Desenvolvimento de software
  'desenvolvedor', 'desenvolvedora', 'desenvolvimento', 'developer', 'programador',
  'programadora', 'software', 'engenheiro de software', 'software engineer',
  'frontend', 'front end', 'backend', 'back end', 'fullstack', 'full stack',
  'javascript', 'typescript', 'react', 'node', 'nodejs', 'node.js',
  // Suporte e help desk de TI
  'suporte tecnico', 'suporte de ti', 'suporte ti', 'analista de suporte',
  'tecnico de suporte', 'suporte n1', 'suporte n2', 'help desk', 'helpdesk',
  'service desk', 'technical support', 'it support', 'ti',
  'tecnologia da informacao',
  // IA e automação
  'ia', 'ai', 'inteligencia artificial', 'artificial intelligence',
  'machine learning', 'llm', 'automacao', 'automation'
];

// 2. NÍVEL: o título precisa indicar vaga de entrada...
const titulosNivel = [
  'estagio', 'estagiario', 'estagiaria', 'trainee', 'intern', 'internship',
  'junior', 'jr', 'assistente', 'auxiliar', 'entry level'
];
// ...OU o LinkedIn precisa ter classificado a vaga como de entrada
const senioridadesDeEntrada = ['internship', 'entry level'];

// 3. Termos que DESCARTAM a vaga pelo TÍTULO
const termosDescarte = [
  // Senioridade e cargos de gestão
  'senior', 'sr', 'pleno', 'pl', 'especialista', 'specialist',
  'staff', 'principal', 'lead', 'head', 'manager', 'gerente',
  'coordenador', 'director', 'diretor',
  // Stacks distantes da sua (JavaScript/TypeScript)
  'java', 'php', 'c#', '.net', 'asp.net', 'golang', 'ruby', 'kotlin',
  'delphi', 'cobol', 'abap', 'sap', 'salesforce',
  // Mobile
  'mobile', 'ios', 'android', 'flutter', 'swift', 'react native',
  // Outras áreas
  'qa', 'tester', 'devops', 'sre',
  'engenheiro de dados', 'data engineer', 'cientista de dados', 'data scientist'
];

// Fora de Uberlândia, a vaga precisa ser remota. Estes termos no título
// ou no local denunciam que ela é híbrida ou presencial.
const termosHibrido = ['hibrido', 'hibrida', 'hybrid', 'presencial', 'on site', 'onsite'];

// 4. LOCALIZAÇÃO: a vaga passa se for da sua cidade (qualquer modalidade)
//    OU se for remota (qualquer lugar do Brasil)
const cidadesAceitas = ['uberlandia'];

// Palavras que indicam vaga remota no título ou no local
const termosRemoto = ['remoto', 'remota', 'remote', 'home office', 'anywhere', 'teletrabalho'];

// 5. SENIORIDADE informada pelo LinkedIn (campo "seniorityLevel")
//    Valores possíveis incluem: Internship, Entry level, Associate,
//    Mid-Senior level, Director, Executive, Not Applicable
const senioridadesDescartadas = ['mid-senior level', 'director', 'executive'];

// Teto de segurança. O limite de verdade (50) fica no nó Limit,
// DEPOIS de tirar as vagas já vistas na Data Table.
const LIMITE_VAGAS = 1000; // o limite real fica no nó Limit, depois da memória

// Tamanho máximo da descrição enviada para a IA (economiza tokens)
const TAMANHO_DESCRICAO = 1200;

// ===== FUNÇÕES AUXILIARES =====

// Transforma o HTML da descrição em texto puro.
// Ex.: "<p>Sobre a vaga</p><br><li>React</li>" -> "Sobre a vaga React"
function limparHtml(html) {
  return (html || '')
    .replace(/<[^>]*>/g, ' ')   // troca cada tag <...> por espaço
    .replace(/&nbsp;/g, ' ')    // entidades HTML mais comuns
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

// Deixa o texto num formato padrão: minúsculo, sem acento,
// com "-", "_" e "/" trocados por espaço.
// Ex.: "Front-End Sênior" -> "front end senior"
function normalizar(texto) {
  return (texto || '')
    .toLowerCase()
    .normalize('NFD')                  // separa a letra do acento: "ê" -> "e" + "^"
    .replace(/[̀-ͯ]/g, '')   // remove os acentos que ficaram soltos
    .replace(/[-_/]/g, ' ')            // troca - _ / por espaço
    .replace(/\s+/g, ' ')              // junta espaços repetidos
    .trim();
}

// Caracteres como "." e "+" têm significado especial em regex.
// Esta função faz com que eles sejam lidos como texto comum.
function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Monta uma regex que só encontra o termo como PALAVRA INTEIRA:
// não pode ter letra ou número colado antes nem depois.
// Assim "java" NÃO é encontrado dentro de "javascript".
function criarBusca(termos) {
  const padrao = termos.map(t => escaparRegex(normalizar(t))).join('|');
  return new RegExp(`(?<![a-z0-9])(${padrao})(?![a-z0-9])`);
}

const buscaFoco = criarBusca(titulosFoco);
const buscaNivel = criarBusca(titulosNivel);
const buscaHibrido = criarBusca(termosHibrido);
const buscaDescarte = criarBusca(termosDescarte);
const buscaCidade = criarBusca(cidadesAceitas);
const buscaRemoto = criarBusca(termosRemoto);

// Decide se a vaga é remota.
// 1º olha a URL de busca que trouxe a vaga (campo "inputUrl"):
//    se a busca tinha o filtro f_WT=2, o próprio LinkedIn já disse que é remota;
// 2º procura palavras de "remoto" no título e no local;
// 3º local só com o país ("Brazil") costuma ser vaga remota.
function ehRemota(vaga) {
  if ((vaga.inputUrl || '').includes('f_WT=2')) return true;

  const texto = normalizar(`${vaga.title} ${vaga.location}`);
  if (buscaRemoto.test(texto)) return true;

  const local = normalizar(vaga.location);
  return local === 'brazil' || local === 'brasil';
}

// A vaga serve se for na sua cidade OU se for remota
function localValido(vaga) {
  // Na sua cidade: qualquer modalidade
  if (buscaCidade.test(normalizar(vaga.location))) return true;
  // Fora dela: só remota, e sem "híbrido/presencial" no título ou no local
  const texto = normalizar(`${vaga.title} ${vaga.location}`);
  if (buscaHibrido.test(texto)) return false;
  return ehRemota(vaga);
}

// Descarta pelo nível que o próprio LinkedIn informou
function senioridadeValida(vaga) {
  const nivel = (vaga.seniorityLevel || '').toLowerCase().trim();
  return !senioridadesDescartadas.includes(nivel);
}

// Vaga de entrada: pelo título OU pela classificação do LinkedIn
function nivelValido(vaga, titulo) {
  const nivel = (vaga.seniorityLevel || '').toLowerCase().trim();
  return buscaNivel.test(titulo) || senioridadesDeEntrada.includes(nivel);
}

// ===== FILTRO =====

const vagasFiltradas = $input.all().filter(item => {
  const titulo = normalizar(item.json.title);
  const tituloValido = buscaFoco.test(titulo);
  const ehDescartado = buscaDescarte.test(titulo);
  return tituloValido
    && nivelValido(item.json, titulo)
    && !ehDescartado
    && localValido(item.json)
    && senioridadeValida(item.json);
});

// ===== REMOVE DUPLICADAS =====
// Set = coleção que não aceita valores repetidos.
// ATENÇÃO: confira no n8n o nome real do campo de ID/link que o actor devolve.
const vistos = new Set();
const vagasUnicas = vagasFiltradas.filter(item => {
  const chave = item.json.id || item.json.link || `${item.json.title}|${item.json.companyName}`;
  if (vistos.has(chave)) return false;
  vistos.add(chave);
  return true;
});

// ===== SAÍDA =====
return vagasUnicas.slice(0, LIMITE_VAGAS).map(item => ({
  json: {
    ...item.json,
    // Junta espaços e quebras de linha (que também gastam tokens) e corta o texto
    // O actor devolve "descriptionText" (texto puro) e/ou "descriptionHtml".
    // Usa o texto puro se existir; senão, limpa o HTML.
    description: (item.json.descriptionText || limparHtml(item.json.descriptionHtml) || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, TAMANHO_DESCRICAO)
  }
}));
