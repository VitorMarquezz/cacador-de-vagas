// =====================================================
// TRANSFORMAR A RESPOSTA DA IA EM JSON (nó Code do n8n)
// Ligar na saída "done" do Loop Over Items
// Modo do nó: "Run Once for All Items"
// =====================================================

// Tenta extrair um objeto JSON do texto da IA.
// Devolve o objeto ou null se não conseguir.
function extrairJson(texto) {
  // Remove blocos de código markdown (```json ... ```)
  const limpo = (texto || '').replace(/```json/gi, '').replace(/```/g, '').trim();

  // Pega do primeiro "{" até o último "}", ignorando texto antes ou depois
  const inicio = limpo.indexOf('{');
  const fim = limpo.lastIndexOf('}');
  if (inicio === -1 || fim === -1) return null;

  try {
    return JSON.parse(limpo.slice(inicio, fim + 1));
  } catch (erro) {
    return null;
  }
}

// Busca a vaga original que gerou esta resposta.
// itemMatching segue o "fio" (paired item) que o n8n guarda entre os nós,
// o que é mais seguro do que confiar só na posição (índice).
function buscarVaga(index) {
  try {
    return $('Code in JavaScript').itemMatching(index).json;
  } catch (erro) {
    // Plano B: usa a mesma posição na lista
    return $('Code in JavaScript').all()[index]?.json || {};
  }
}

const resultados = $input.all().map((item, index) => {
  const vaga = buscarVaga(index);
  const analise = extrairJson(item.json.text);

  // Se o LLM Chain falhou (On Error: Continue), a mensagem vem em item.json.error
  let erro = null;
  if (item.json.error) erro = 'Falha na chamada da IA: ' + item.json.error;
  else if (!analise) erro = 'A IA não devolveu um JSON válido';

  return {
    json: {
      jobId: vaga.id || null,
      title: vaga.title || 'Título não informado',
      company: vaga.companyName || 'Empresa não informada',
      location: vaga.location || '',
      url: vaga.link || '',
      // ?? só troca quando o valor é null/undefined (0 e false continuam valendo)
      score: analise?.score ?? null,
      area: analise?.area ?? null,
      tipo_vaga: analise?.tipo_vaga ?? null,
      elegivel: analise?.elegivel ?? null,
      anos_experiencia_exigidos: analise?.anos_experiencia_exigidos ?? null,
      remoto: analise?.remoto ?? null,
      pontos_fortes: analise?.pontos_fortes ?? [],
      requisitos_faltantes: analise?.requisitos_faltantes ?? [],
      resumo_vaga: analise?.resumo_vaga ?? '',
      erro
    }
  };
});

// Ordena do maior score para o menor (vagas com erro vão para o fim)
return resultados.sort((a, b) => (b.json.score ?? -1) - (a.json.score ?? -1));
