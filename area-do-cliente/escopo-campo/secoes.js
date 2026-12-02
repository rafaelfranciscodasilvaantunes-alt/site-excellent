// Estrutura aprovada do Escopo da Obra (EXC-282): cabeçalho, seções 1 a 15 e a
// tabela de pendências N/C/M/P (seção 12). As chaves (k) são o contrato do
// arquivo escopo_obra_v1 (docs/produto/escopo-obra-json.md): nunca renomeie uma
// chave publicada; crie outra e documente.
//
// Tipos de campo: texto, area, data, numero, opcao (uma), multi (várias),
// tabela, anexos, aviso (texto fixo, não é dado).
// tec: true = dado técnico. Vazio, ele não recebe suposição: vira pendência N.

export const MEIOS = [
  ['visita', 'Visita'],
  ['email', 'E-mail'],
  ['documento', 'Documento'],
  ['telefone', 'Telefone'],
];

export const SITUACOES = [
  ['rascunho', 'Rascunho'],
  ['em_revisao', 'Em revisão'],
  ['assinado', 'Assinado'],
];

export const TIPOS_PENDENCIA = [
  ['N', 'N · Não informado (perguntar ao cliente)'],
  ['C', 'C · Informado de dois jeitos (decisão interna)'],
  ['M', 'M · Mudança anunciada pelo cliente'],
  ['P', 'P · Premissa nossa'],
];

export const TEXTO_ACEITE_PADRAO =
  'Este Escopo da Obra, nesta revisão, orienta todas as compras e contratações da obra. ' +
  'Qualquer mudança só vale como nova revisão aprovada pelas duas partes.';

const QUEM_PROVIDENCIA = ['Cliente', 'Excellent', 'Terceiro', 'A definir'];

export const SECOES = [
  {
    n: 1,
    id: 'cliente',
    titulo: 'Cliente',
    campos: [
      { k: 'cli_nome', rotulo: 'Nome / razão social', tipo: 'texto' },
      { k: 'cli_documento', rotulo: 'CPF / CNPJ', tipo: 'texto' },
      { k: 'cli_representante', rotulo: 'Representante', tipo: 'texto' },
      {
        k: 'cli_representante_cargo',
        rotulo: 'Cargo do representante',
        tipo: 'texto',
      },
      {
        k: 'cli_decisor',
        rotulo: 'Quem decide e aprova (nome e contato)',
        tipo: 'area',
      },
      { k: 'cli_outros_contatos', rotulo: 'Outros contatos', tipo: 'area' },
      {
        k: 'cli_responsavel_visita',
        rotulo: 'Responsável pela visita',
        tipo: 'texto',
      },
      {
        k: 'cli_canal_oficial',
        rotulo: 'Canal oficial de comunicação',
        tipo: 'opcao',
        opcoes: [
          'E-mail',
          'WhatsApp',
          'Telefone',
          'Reunião presencial',
          'Outro',
        ],
      },
      {
        k: 'cli_frequencia',
        rotulo: 'Frequência de reuniões e relatórios',
        tipo: 'texto',
      },
      {
        k: 'cli_acesso_app',
        rotulo: 'Quem do cliente terá acesso ao app e o que verá',
        tipo: 'area',
        ajuda: 'Nome, e-mail e o que pode ver (fotos, cronograma, custos…).',
      },
    ],
  },
  {
    n: 2,
    id: 'obra',
    titulo: 'Dados da obra',
    campos: [
      { k: 'obra_nome', rotulo: 'Nome da obra', tipo: 'texto' },
      { k: 'obra_endereco', rotulo: 'Endereço', tipo: 'area' },
      {
        k: 'obra_matricula',
        rotulo: 'Matrícula / inscrição',
        tipo: 'texto',
        tec: true,
      },
      {
        k: 'obra_area_terreno',
        rotulo: 'Área do terreno (m²)',
        tipo: 'numero',
        tec: true,
      },
      {
        k: 'obra_area_construida',
        rotulo: 'Área construída prevista (m²)',
        tipo: 'numero',
        tec: true,
      },
      {
        k: 'obra_pavimentos',
        rotulo: 'Pavimentos / mezanino / pé-direito',
        tipo: 'texto',
        tec: true,
      },
      {
        k: 'obra_tipo',
        rotulo: 'Tipo de obra',
        tipo: 'multi',
        opcoes: [
          'Obra nova',
          'Ampliação',
          'Reforma',
          'Retrofit',
          'Adequação',
          'Demolição',
        ],
      },
      {
        k: 'obra_uso',
        rotulo: 'Uso',
        tipo: 'multi',
        opcoes: [
          'Industrial',
          'Logístico',
          'Comercial',
          'Escritório',
          'Saúde',
          'Residencial',
          'Educacional',
          'Outro',
        ],
      },
      { k: 'obra_uso_outro', rotulo: 'Uso: outro (qual)', tipo: 'texto' },
    ],
  },
  {
    n: 3,
    id: 'objetivo',
    titulo: 'Objetivo e necessidades',
    campos: [
      {
        k: 'obj_descricao',
        rotulo: 'O que o cliente quer (texto livre)',
        tipo: 'area',
      },
      {
        k: 'obj_pessoas_turnos',
        rotulo: 'Nº de pessoas / turnos',
        tipo: 'texto',
        tec: true,
      },
      {
        k: 'obj_equipamentos_cargas',
        rotulo: 'Equipamentos e cargas especiais (t, t/m²)',
        tipo: 'area',
        tec: true,
      },
      { k: 'obj_expansao', rotulo: 'Expansão futura', tipo: 'area' },
      {
        k: 'obj_referencias',
        rotulo: 'Referências (obras, fotos, sites)',
        tipo: 'area',
      },
    ],
  },
  {
    n: 4,
    id: 'contratacao',
    titulo: 'Contratação e pagamento',
    campos: [
      {
        k: 'ct_modalidade',
        rotulo: 'Modalidade',
        tipo: 'opcao',
        opcoes: [
          'Preço fechado',
          'Administração (% com taxa)',
          'Administração (valor fixo)',
          'Gerenciamento',
          'Turn key',
        ],
      },
      { k: 'ct_taxa', rotulo: 'Taxa ou valor da administração', tipo: 'texto' },
      { k: 'ct_teto', rotulo: 'Teto / verba do cliente (R$)', tipo: 'texto' },
      { k: 'ct_origem_recurso', rotulo: 'Origem do recurso', tipo: 'texto' },
      { k: 'ct_medicao', rotulo: 'Medição (como e quando)', tipo: 'area' },
      { k: 'ct_pagamento', rotulo: 'Forma de pagamento', tipo: 'area' },
      {
        k: 'ct_reajuste',
        rotulo: 'Reajuste (índice e data-base)',
        tipo: 'texto',
      },
      { k: 'ct_garantias', rotulo: 'Garantias contratuais', tipo: 'area' },
      { k: 'ct_seguros', rotulo: 'Seguros', tipo: 'area' },
      { k: 'ct_multas', rotulo: 'Multas', tipo: 'area' },
      {
        k: 'ct_condicao_diferente',
        rotulo: 'Condição do cliente diferente do nosso padrão',
        tipo: 'area',
        alerta: true,
        ajuda: 'Preenchido = ALERTA no PDF. Nunca aceitar em silêncio.',
      },
    ],
  },
  {
    n: 5,
    id: 'prazos',
    titulo: 'Prazos e restrições',
    campos: [
      { k: 'pz_inicio', rotulo: 'Início desejado', tipo: 'data' },
      { k: 'pz_limite', rotulo: 'Data-limite', tipo: 'data' },
      { k: 'pz_marco_critico', rotulo: 'Marco crítico', tipo: 'area' },
      {
        k: 'pz_local_funcionando',
        rotulo: 'O local estará em funcionamento durante a obra?',
        tipo: 'opcao',
        opcoes: ['Sim', 'Não', 'Em parte'],
      },
      { k: 'pz_horario_restrito', rotulo: 'Horário restrito', tipo: 'texto' },
      {
        k: 'pz_acesso_carreta',
        rotulo: 'Acesso de carreta',
        tipo: 'texto',
        tec: true,
      },
      { k: 'pz_vizinhanca', rotulo: 'Vizinhança', tipo: 'area' },
      { k: 'pz_condominio', rotulo: 'Regras de condomínio', tipo: 'area' },
    ],
  },
  {
    n: 6,
    id: 'terreno',
    titulo: 'Terreno, documentos e aprovações',
    campos: [
      {
        k: 'doc_aprovacoes',
        rotulo: 'Documentos e aprovações',
        tipo: 'tabela',
        tec: true,
        linhas: [
          'Topografia',
          'Sondagem SPT',
          'Viabilidade / zoneamento',
          'Alvará',
          'Bombeiros / PPCI',
          'Licença ambiental',
          'Concessionárias (energia, água, esgoto, gás)',
          'ART / RRT',
          'Interferências no terreno',
        ],
        colunas: [
          {
            k: 'situacao',
            rotulo: 'Situação',
            tipo: 'opcao',
            opcoes: ['Já existe', 'Falta', 'Não se aplica'],
          },
          {
            k: 'quem_providencia',
            rotulo: 'Quem providencia',
            tipo: 'opcao',
            opcoes: QUEM_PROVIDENCIA,
          },
          { k: 'observacao', rotulo: 'Observação', tipo: 'texto' },
        ],
        permiteAdicionar: 'Outro documento',
      },
      {
        k: 'can_area',
        rotulo: 'Canteiro: área disponível',
        tipo: 'texto',
        tec: true,
      },
      {
        k: 'can_energia',
        rotulo: 'Canteiro: energia provisória',
        tipo: 'texto',
        tec: true,
      },
      {
        k: 'can_agua',
        rotulo: 'Canteiro: água provisória',
        tipo: 'texto',
        tec: true,
      },
      { k: 'can_acesso', rotulo: 'Canteiro: acesso', tipo: 'texto', tec: true },
      {
        k: 'can_estoque',
        rotulo: 'Canteiro: estoque de materiais',
        tipo: 'texto',
        tec: true,
      },
    ],
  },
  {
    n: 7,
    id: 'projetos',
    titulo: 'Projetos por disciplina',
    campos: [
      {
        k: 'proj_disciplinas',
        rotulo: 'Projetos',
        tipo: 'tabela',
        tec: true,
        linhas: [
          'Arquitetura',
          'Fundações',
          'Estrutura',
          'Terraplenagem / drenagem / pavimentação',
          'Elétrica / SPDA',
          'Hidrossanitário / pluvial',
          'Incêndio',
          'Climatização',
          'Dados / CFTV / automação',
          'Acessibilidade (NBR 9050)',
        ],
        colunas: [
          {
            k: 'quem_fornece',
            rotulo: 'Quem fornece',
            tipo: 'opcao',
            opcoes: ['Cliente fornece', 'Nós', 'Terceiro', 'Não se aplica'],
          },
          { k: 'revisao', rotulo: 'Revisão informada', tipo: 'texto' },
          {
            k: 'situacao',
            rotulo: 'Situação',
            tipo: 'opcao',
            opcoes: ['Não existe', 'Em elaboração', 'Pronto', 'Aprovado'],
          },
          { k: 'observacao', rotulo: 'Observação', tipo: 'texto' },
        ],
        permiteAdicionar: 'Outra disciplina',
      },
    ],
  },
  {
    n: 8,
    id: 'especificacoes',
    titulo: 'Especificações técnicas',
    campos: [
      {
        k: 'esp_padrao',
        rotulo: 'Padrão geral',
        tipo: 'opcao',
        tec: true,
        opcoes: ['Econômico', 'Médio', 'Alto', 'Por item'],
      },
      {
        k: 'esp_sistemas',
        rotulo: 'Especificação por sistema',
        tipo: 'tabela',
        tec: true,
        linhas: [
          'Fundação',
          'Estrutura',
          'Cobertura',
          'Fechamentos',
          'Piso (carga, planicidade, acabamento)',
          'Portas / docas / esquadrias',
          'Revestimentos / forros / pintura',
          'Louças / metais',
          'Elétrica (kVA, subestação, gerador)',
          'Iluminação (lux)',
          'Hidráulica',
          'Incêndio',
          'Climatização',
          'Área externa',
        ],
        colunas: [
          { k: 'especificacao', rotulo: 'Especificação', tipo: 'area' },
          {
            k: 'marcas',
            rotulo: 'Marcas aceitas / equivalente técnico',
            tipo: 'texto',
          },
        ],
        permiteAdicionar: 'Outro sistema',
      },
      {
        k: 'esp_nao_aceita',
        rotulo: 'Materiais que o cliente NÃO aceita',
        tipo: 'area',
        tec: true,
      },
    ],
  },
  {
    n: 9,
    id: 'exclusoes',
    titulo: 'Exclusões e responsabilidades do cliente',
    campos: [
      {
        k: 'exc_exclusoes',
        rotulo: 'Exclusões (o que NÃO está no escopo)',
        tipo: 'area',
      },
      {
        k: 'exc_fornecimentos_cliente',
        rotulo: 'Fornecimentos e responsabilidades do cliente',
        tipo: 'area',
      },
    ],
  },
  {
    n: 10,
    id: 'compras',
    titulo: 'Diretrizes de compras e fornecedores',
    campos: [
      {
        k: 'cp_regra_fixa',
        tipo: 'aviso',
        texto:
          'Compra-se só o especificado ou equivalente aprovado por escrito. Troca de material ou marca só com aprovação do cliente.',
      },
      { k: 'cp_min_cotacoes', rotulo: 'Mínimo de cotações', tipo: 'numero' },
      {
        k: 'cp_cotacoes_acima_de',
        rotulo: '… para compras acima de (R$)',
        tipo: 'texto',
      },
      {
        k: 'cp_alcada_engenharia',
        rotulo: 'Alçada: engenharia aprova até (R$)',
        tipo: 'texto',
      },
      {
        k: 'cp_alcada_gestor',
        rotulo: 'Alçada: gestor aprova até (R$); acima disso, o cliente',
        tipo: 'texto',
      },
      {
        k: 'cp_documentos',
        rotulo: 'NF, garantia mínima e laudos exigidos',
        tipo: 'area',
      },
      {
        k: 'cp_seguranca',
        rotulo: 'Segurança (NR-18, NR-35, ASO) e ART',
        tipo: 'area',
      },
      {
        k: 'cp_prazos',
        rotulo: 'Prazos de fornecedores amarrados ao cronograma',
        tipo: 'area',
      },
      {
        k: 'cp_exigencias_extras',
        rotulo: 'Exigências extras do cliente',
        tipo: 'area',
      },
    ],
  },
  {
    n: 11,
    id: 'qualidade',
    titulo: 'Qualidade e entrega',
    campos: [
      {
        k: 'qual_entregas',
        rotulo: 'Entregas de qualidade',
        tipo: 'tabela',
        linhas: [
          'Ensaios',
          'Inspeções com foto',
          'As-built',
          'Databook',
          'Manuais',
          'Garantias',
          'Treinamento',
          'Habite-se / AVCB',
          'Plano de manutenção pós-obra',
          'Visitas de garantia',
        ],
        colunas: [
          {
            k: 'exigido',
            rotulo: 'Exigido?',
            tipo: 'opcao',
            opcoes: ['Sim', 'Não', 'A definir'],
          },
          { k: 'observacao', rotulo: 'Observação', tipo: 'texto' },
        ],
        permiteAdicionar: 'Outra entrega',
      },
    ],
  },
  {
    n: 12,
    id: 'pendencias',
    titulo: 'Pontos em aberto, premissas e riscos',
    campos: [
      {
        k: 'pend_regra',
        tipo: 'aviso',
        texto:
          'Regra: nunca preencher dado técnico por suposição. Se não foi dito, é N. ' +
          'N = não informado (pergunta ao cliente) · C = informado de dois jeitos (decisão interna) · ' +
          'M = mudança anunciada pelo cliente · P = premissa nossa.',
      },
      {
        k: 'pendencias',
        rotulo: 'Pendências',
        tipo: 'tabela',
        linhas: [],
        colunas: [
          {
            k: 'tipo',
            rotulo: 'Tipo',
            tipo: 'opcao',
            opcoes: ['N', 'C', 'M', 'P'],
          },
          { k: 'descricao', rotulo: 'Pergunta / ponto', tipo: 'area' },
          { k: 'quem_onde', rotulo: 'Quem informou / onde', tipo: 'texto' },
          { k: 'responsavel', rotulo: 'Responsável', tipo: 'texto' },
          { k: 'prazo', rotulo: 'Prazo', tipo: 'data' },
          {
            k: 'situacao',
            rotulo: 'Situação',
            tipo: 'opcao',
            opcoes: ['Aberta', 'Respondida'],
          },
        ],
        permiteAdicionar: 'Nova pendência',
      },
    ],
  },
  {
    n: 13,
    id: 'anexos',
    titulo: 'Anexos',
    campos: [
      {
        k: 'anexos',
        rotulo: 'Fotos, croquis, documentos e projetos',
        tipo: 'anexos',
      },
    ],
  },
  {
    n: 14,
    id: 'revisoes',
    titulo: 'Controle de revisões',
    campos: [
      {
        k: 'revisoes',
        rotulo: 'Revisões',
        tipo: 'tabela',
        linhas: [],
        colunas: [
          { k: 'rev', rotulo: 'Rev', tipo: 'texto' },
          { k: 'data', rotulo: 'Data', tipo: 'data' },
          { k: 'o_que_mudou', rotulo: 'O que mudou', tipo: 'area' },
          { k: 'pedido_por', rotulo: 'Pedido por', tipo: 'texto' },
          { k: 'impacto', rotulo: 'Impacto em prazo / custo', tipo: 'texto' },
          { k: 'aprovado_por', rotulo: 'Aprovado por', tipo: 'texto' },
        ],
        permiteAdicionar: 'Nova linha',
      },
    ],
  },
  {
    n: 15,
    id: 'aceite',
    titulo: 'Aceite',
    campos: [
      {
        k: 'ac_texto',
        rotulo: 'Texto do aceite',
        tipo: 'area',
        ajuda: 'Recomendado: revisão jurídica antes da primeira assinatura.',
      },
      {
        k: 'ac_assina_cliente',
        rotulo: 'Assina pelo cliente (nome e cargo)',
        tipo: 'texto',
      },
      {
        k: 'ac_assina_excellent',
        rotulo: 'Assina pela Excellent (nome e cargo)',
        tipo: 'texto',
      },
      { k: 'ac_local', rotulo: 'Local da assinatura', tipo: 'texto' },
      { k: 'ac_data', rotulo: 'Data da assinatura', tipo: 'data' },
    ],
  },
];

// Lista plana de todos os campos (exceto avisos), útil para validação e testes.
export const TODOS_OS_CAMPOS = SECOES.flatMap((s) =>
  s.campos.filter((c) => c.tipo !== 'aviso').map((c) => ({ ...c, secao: s.n })),
);
