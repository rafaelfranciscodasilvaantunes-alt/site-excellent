// Escopo da Obra · versão de campo (EXC-283).
// Página estática: sem servidor, sem fetch, sem analytics. Tudo fica no
// IndexedDB deste aparelho. O formato de exportação é escopo_obra_v1
// (docs/produto/escopo-obra-json.md).
import {
  MEIOS,
  SECOES,
  SITUACOES,
  TEXTO_ACEITE_PADRAO,
  TODOS_OS_CAMPOS,
} from './secoes.js';

export const ESQUEMA = 'escopo_obra_v1';
const VERSAO_APP = 'escopo-campo/1';
const TAMANHO_MAX_FOTO = 1600;
const QUALIDADE_JPEG = 0.82;
const LIMITE_ARQUIVO = 15 * 1024 * 1024;

// Bloqueio de moldura (EXC-150): a página só aparece quando é a janela de cima.
const NO_TOPO = (() => {
  try {
    return window.top === window.self;
  } catch {
    return false;
  }
})();

// ---------- utilidades ----------
const $ = (sel) => document.querySelector(sel);
const hoje = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const agoraIso = () => new Date().toISOString();
const novoId = () =>
  crypto.randomUUID
    ? crypto.randomUUID()
    : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2);
const rotuloRev = (n) => 'R' + String(n).padStart(2, '0');
const dataBr = (iso) => {
  if (!iso) return '';
  const [a, m, d] = iso.slice(0, 10).split('-');
  return d && m && a ? `${d}/${m}/${a}` : iso;
};
const horaBr = (iso) =>
  new Date(iso).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
const nomeMeio = (m) => (MEIOS.find(([k]) => k === m) || [m, m])[1];
const nomeSituacao = (s) => (SITUACOES.find(([k]) => k === s) || [s, s])[1];
const vazio = (v) =>
  v == null ||
  (typeof v === 'string' && v.trim() === '') ||
  (Array.isArray(v) && v.length === 0);
const el = (tag, attrs = {}, ...filhos) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v !== 'string') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat()) if (f != null) e.append(f);
  return e;
};
const definicaoCampo = (k) => TODOS_OS_CAMPOS.find((c) => c.k === k);

// ---------- IndexedDB ----------
const BANCO = 'escopo-campo';
let bancoPromessa;
function abrirBanco() {
  bancoPromessa ??= new Promise((ok, erro) => {
    const req = indexedDB.open(BANCO, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      db.createObjectStore('escopos', { keyPath: 'id' });
      const anexos = db.createObjectStore('anexos', { keyPath: 'id' });
      anexos.createIndex('escopo_id', 'escopo_id');
    };
    req.onsuccess = () => ok(req.result);
    req.onerror = () => erro(req.error);
  });
  return bancoPromessa;
}
async function tx(lojas, modo, fn) {
  const db = await abrirBanco();
  return new Promise((ok, erro) => {
    const t = db.transaction(lojas, modo);
    let resultado;
    Promise.resolve(fn(t)).then((r) => (resultado = r));
    t.oncomplete = () => ok(resultado);
    t.onerror = () => erro(t.error);
    t.onabort = () => erro(t.error || new Error('transação abortada'));
  });
}
const pedido = (req) =>
  new Promise((ok, erro) => {
    req.onsuccess = () => ok(req.result);
    req.onerror = () => erro(req.error);
  });
const listarEscopos = () =>
  tx(['escopos'], 'readonly', (t) => pedido(t.objectStore('escopos').getAll()));
const lerEscopo = (id) =>
  tx(['escopos'], 'readonly', (t) => pedido(t.objectStore('escopos').get(id)));
const gravarEscopo = (e) =>
  tx(['escopos'], 'readwrite', (t) => t.objectStore('escopos').put(e));
// Anexos são guardados como ArrayBuffer, não Blob: o Safari em navegação
// privada (e o WebKit efêmero) recusa Blob no IndexedDB.
const lerAnexo = async (id) => {
  const reg = await tx(['anexos'], 'readonly', (t) =>
    pedido(t.objectStore('anexos').get(id)),
  );
  if (!reg) return reg;
  return {
    ...reg,
    blob:
      reg.blob ??
      new Blob([reg.bytes], { type: reg.tipo || 'application/octet-stream' }),
  };
};
const gravarAnexo = async ({ blob, ...resto }) => {
  const bytes = await blob.arrayBuffer();
  return tx(['anexos'], 'readwrite', (t) =>
    t.objectStore('anexos').put({ ...resto, tipo: blob.type, bytes }),
  );
};
const apagarAnexo = (id) =>
  tx(['anexos'], 'readwrite', (t) => t.objectStore('anexos').delete(id));
const anexosDoEscopo = (escopoId) =>
  tx(['anexos'], 'readonly', (t) =>
    pedido(t.objectStore('anexos').index('escopo_id').getAll(escopoId)),
  );
async function apagarEscopo(id) {
  const anexos = await anexosDoEscopo(id);
  await tx(['escopos', 'anexos'], 'readwrite', (t) => {
    t.objectStore('escopos').delete(id);
    for (const a of anexos) t.objectStore('anexos').delete(a.id);
  });
}

// ---------- modelo ----------
function proximoNumero(escopos) {
  const ano = new Date().getFullYear();
  let maior = 0;
  for (const e of escopos) {
    const m = /^ESC-(\d+)\/(\d{4})$/.exec(e.numero || '');
    if (m && Number(m[2]) === ano) maior = Math.max(maior, Number(m[1]));
  }
  return `ESC-${String(maior + 1).padStart(4, '0')}/${ano}`;
}

function novoEscopo(numero) {
  const d = hoje();
  const e = {
    esquema: ESQUEMA,
    id: novoId(),
    numero,
    revisao: 0,
    data: d,
    situacao: 'rascunho',
    revisao_anterior_id: null,
    criado_em: agoraIso(),
    atualizado_em: agoraIso(),
    ultimo_backup_em: null,
    origem_padrao: { quem: '', meio: 'visita', data: d },
    campos: {},
    tabelas: {},
    anexos: [],
  };
  for (const s of SECOES)
    for (const c of s.campos)
      if (c.tipo === 'tabela')
        e.tabelas[c.k] = c.linhas.map((item) => ({
          id: novoId(),
          item,
          fixa: true,
          valores: {},
          origem: null,
        }));
  e.campos.ac_texto = { valor: TEXTO_ACEITE_PADRAO, origem: null };
  e.tabelas.revisoes.push({
    id: novoId(),
    item: null,
    fixa: false,
    valores: {
      rev: 'R00',
      data: d,
      o_que_mudou: 'Emissão inicial (levantamento em campo)',
    },
    origem: null,
  });
  return e;
}

// Garante as tabelas e linhas fixas mesmo em escopos importados de versões antigas.
function normalizar(e) {
  e.campos ??= {};
  e.tabelas ??= {};
  e.anexos ??= [];
  e.origem_padrao ??= { quem: '', meio: 'visita', data: e.data || hoje() };
  for (const s of SECOES)
    for (const c of s.campos)
      if (c.tipo === 'tabela') {
        e.tabelas[c.k] ??= [];
        for (const item of c.linhas)
          if (!e.tabelas[c.k].some((l) => l.fixa && l.item === item))
            e.tabelas[c.k].push({
              id: novoId(),
              item,
              fixa: true,
              valores: {},
              origem: null,
            });
      }
  return e;
}

// ---------- estado da tela ----------
let atual = null; // escopo aberto
let temporizador = null;
const urlsDeAnexo = new Map();

function bloqueado() {
  return atual?.situacao === 'assinado';
}

function agendarSalvar() {
  if (!atual) return;
  atual.atualizado_em = agoraIso();
  $('#ed-salvo').textContent = 'Salvando…';
  clearTimeout(temporizador);
  temporizador = setTimeout(salvarAgora, 300);
}
async function salvarAgora() {
  clearTimeout(temporizador);
  temporizador = null;
  if (!atual) return;
  try {
    await gravarEscopo(structuredClone(atual));
    $('#ed-salvo').textContent = `Salvo no aparelho às ${horaBr(agoraIso())}`;
  } catch (erro) {
    console.error(erro);
    $('#ed-salvo').textContent =
      'ERRO ao salvar no aparelho. Exporte o arquivo agora.';
  }
}
// Ao sair da página ou mandar para segundo plano, grava o que estiver pendente.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && temporizador) salvarAgora();
});
window.addEventListener('pagehide', () => {
  if (temporizador) salvarAgora();
});

// ---------- origem ----------
function resumoOrigem(o) {
  if (!o) return 'origem';
  return [nomeMeio(o.meio), dataBr(o.data), o.quem].filter(Boolean).join(' · ');
}
function origemPadrao() {
  return { ...atual.origem_padrao };
}
async function editarOrigem(rotulo, origemAtual) {
  const dlg = $('#dlg-origem');
  const o = origemAtual || origemPadrao();
  $('#origem-rotulo').textContent = rotulo;
  $('#og-quem').value = o.quem || '';
  $('#og-meio').value = o.meio || 'visita';
  $('#og-data').value = o.data || hoje();
  dlg.returnValue = '';
  dlg.showModal();
  await new Promise((ok) => dlg.addEventListener('close', ok, { once: true }));
  if (dlg.returnValue !== 'ok') return null;
  return {
    quem: $('#og-quem').value.trim(),
    meio: $('#og-meio').value,
    data: $('#og-data').value,
  };
}

// ---------- pendências ----------
function pendenciaLigada(chave) {
  const lista = atual.tabelas.pendencias || [];
  const i = lista.findIndex((l) => l.campo === chave);
  return i < 0 ? null : { linha: lista[i], numero: i + 1 };
}
async function mandarParaPendencias(chave, rotulo) {
  const dlg = $('#dlg-pendencia');
  $('#pd-pergunta').value =
    `${rotulo}: qual é a informação? (não informado na visita)`;
  $('#pd-responsavel').value = '';
  $('#pd-prazo').value = '';
  dlg.returnValue = '';
  dlg.showModal();
  await new Promise((ok) => dlg.addEventListener('close', ok, { once: true }));
  if (dlg.returnValue !== 'ok') return;
  const o = origemPadrao();
  atual.tabelas.pendencias.push({
    id: novoId(),
    item: null,
    fixa: false,
    campo: chave,
    valores: {
      tipo: 'N',
      descricao: $('#pd-pergunta').value.trim() || `${rotulo}: não informado`,
      quem_onde: [nomeMeio(o.meio), dataBr(o.data), o.quem]
        .filter(Boolean)
        .join(' · '),
      responsavel: $('#pd-responsavel').value.trim(),
      prazo: $('#pd-prazo').value,
      situacao: 'Aberta',
    },
    origem: o,
  });
  agendarSalvar();
  desenharFormulario();
  mostrarAviso(`Pendência N criada na seção 12.`);
}

// ---------- formulário ----------
function controle(def, valor, aoMudar, id) {
  const comum = { id, name: id };
  switch (def.tipo) {
    case 'area': {
      const t = el('textarea', { ...comum, rows: 3 });
      t.value = valor ?? '';
      t.addEventListener('input', () => aoMudar(t.value));
      return t;
    }
    case 'data':
    case 'numero':
    case 'texto': {
      const i = el('input', {
        ...comum,
        type: def.tipo === 'data' ? 'date' : 'text',
        inputmode: def.tipo === 'numero' ? 'decimal' : null,
        autocomplete: 'off',
      });
      i.value = valor ?? '';
      i.addEventListener('input', () => aoMudar(i.value));
      return i;
    }
    case 'opcao': {
      const s = el(
        'select',
        comum,
        el('option', { value: '', text: '—' }),
        def.opcoes.map((o) => el('option', { value: o, text: o })),
      );
      s.value = valor ?? '';
      s.addEventListener('change', () => aoMudar(s.value));
      return s;
    }
    case 'multi': {
      const marcados = new Set(Array.isArray(valor) ? valor : []);
      const caixa = el('div', { class: 'multi', id, role: 'group' });
      for (const o of def.opcoes) {
        const cb = el('input', {
          type: 'checkbox',
          value: o,
          checked: marcados.has(o),
        });
        cb.addEventListener('change', () => {
          const sel = [...caixa.querySelectorAll('input:checked')].map(
            (x) => x.value,
          );
          aoMudar(sel);
        });
        caixa.append(el('label', { class: 'chip' }, cb, ' ', o));
      }
      return caixa;
    }
    default:
      return el('span', { text: '?' });
  }
}

function botaoOrigem(rotulo, obterOrigem, definirOrigem) {
  const b = el('button', { type: 'button', class: 'origem' });
  const atualizar = () => {
    const o = obterOrigem();
    b.textContent = resumoOrigem(o);
    b.classList.toggle('com-origem', !!o);
  };
  atualizar();
  b.addEventListener('click', async () => {
    const nova = await editarOrigem(rotulo, obterOrigem());
    if (nova) {
      definirOrigem(nova);
      agendarSalvar();
      atualizar();
    }
  });
  b.atualizar = atualizar;
  return b;
}

function botaoPendencia(chave, rotulo, estaVazio) {
  const p = pendenciaLigada(chave);
  if (p)
    return el('span', {
      class: 'selo-pendencia',
      text: `Pendência ${p.linha.valores.tipo} nº ${p.numero}`,
    });
  if (!estaVazio) return null;
  return el('button', {
    type: 'button',
    class: 'mandar-pendencia',
    text: '→ Mandar para pendências',
    onclick: () => mandarParaPendencias(chave, rotulo),
  });
}

function campoSimples(def) {
  const reg = (atual.campos[def.k] ??= {
    valor: def.tipo === 'multi' ? [] : '',
    origem: null,
  });
  const id = 'c-' + def.k;
  const rotulo = el('label', { for: id, class: 'rotulo', text: def.rotulo });
  const ferramentas = el('div', { class: 'ferramentas' });
  const origem = botaoOrigem(
    def.rotulo,
    () => reg.origem,
    (o) => (reg.origem = o),
  );
  const desenharPendencia = () => {
    ferramentas.querySelector('.mandar-pendencia, .selo-pendencia')?.remove();
    if (def.tec) {
      const b = botaoPendencia(def.k, def.rotulo, vazio(reg.valor));
      if (b) ferramentas.append(b);
    }
  };
  ferramentas.append(origem);
  const caixa = el('div', {
    class: 'campo' + (def.alerta ? ' campo-alerta' : ''),
    'data-k': def.k,
  });
  const ctrl = controle(
    def,
    reg.valor,
    (v) => {
      reg.valor = v;
      if (!reg.origem && !vazio(v)) {
        reg.origem = origemPadrao();
        origem.atualizar();
      }
      if (def.alerta) caixa.classList.toggle('alerta-ativo', !vazio(v));
      desenharPendencia();
      agendarSalvar();
    },
    id,
  );
  desenharPendencia();
  if (def.alerta && !vazio(reg.valor)) caixa.classList.add('alerta-ativo');
  caixa.append(rotulo, ctrl);
  if (def.ajuda) caixa.append(el('p', { class: 'ajuda', text: def.ajuda }));
  caixa.append(ferramentas);
  return caixa;
}

function campoTabela(def) {
  const linhas = atual.tabelas[def.k];
  const caixa = el('div', { class: 'tabela-campo', 'data-k': def.k });
  if (def.k !== 'pendencias' && def.k !== 'revisoes')
    caixa.append(el('h3', { class: 'subtitulo', text: def.rotulo }));
  const lista = el('ol', { class: 'linhas' });
  linhas.forEach((linha, i) => {
    const chaveLinha = `${def.k}#${linha.id}`;
    const tituloLinha =
      linha.item ||
      (def.k === 'pendencias'
        ? `Pendência nº ${i + 1}`
        : def.k === 'revisoes'
          ? `Revisão ${linha.valores.rev || i + 1}`
          : `${def.permiteAdicionar || 'Linha'} ${i + 1}`);
    const li = el('li', { class: 'linha', 'data-linha': linha.id });
    const cab = el('div', { class: 'linha-cab' });
    if (linha.fixa) cab.append(el('strong', { text: linha.item }));
    else if (def.k === 'pendencias' || def.k === 'revisoes')
      cab.append(el('strong', { text: tituloLinha }));
    else {
      const nome = el('input', {
        type: 'text',
        class: 'nome-linha',
        placeholder: 'Nome do item',
        'aria-label': 'Nome do item',
      });
      nome.value = linha.item || '';
      nome.addEventListener('input', () => {
        linha.item = nome.value;
        agendarSalvar();
      });
      cab.append(nome);
    }
    if (linha.campo) {
      const def2 = definicaoCampo(linha.campo.split('#')[0]);
      if (def2)
        cab.append(
          el('span', { class: 'ligado', text: `campo: ${def2.rotulo}` }),
        );
    }
    li.append(cab);
    const grade = el('div', { class: 'grade' });
    const linhaVazia = () =>
      def.colunas.every((c) => vazio(linha.valores[c.k]));
    const ferramentas = el('div', { class: 'ferramentas' });
    const origem = botaoOrigem(
      `${def.rotulo}: ${tituloLinha}`,
      () => linha.origem,
      (o) => (linha.origem = o),
    );
    const desenharPendencia = () => {
      ferramentas.querySelector('.mandar-pendencia, .selo-pendencia')?.remove();
      if (def.tec) {
        const b = botaoPendencia(
          chaveLinha,
          `${def.rotulo} · ${linha.item || tituloLinha}`,
          linhaVazia(),
        );
        if (b) ferramentas.prepend(b);
      }
    };
    for (const col of def.colunas) {
      const id = `t-${def.k}-${linha.id}-${col.k}`;
      const ctrl = controle(
        col,
        linha.valores[col.k],
        (v) => {
          linha.valores[col.k] = v;
          if (!linha.origem && !vazio(v) && def.k !== 'revisoes') {
            linha.origem = origemPadrao();
            origem.atualizar();
          }
          desenharPendencia();
          agendarSalvar();
        },
        id,
      );
      grade.append(
        el(
          'div',
          { class: 'campo' },
          el('label', { for: id, class: 'rotulo', text: col.rotulo }),
          ctrl,
        ),
      );
    }
    li.append(grade);
    desenharPendencia();
    if (def.k !== 'revisoes') ferramentas.append(origem);
    if (!linha.fixa)
      ferramentas.append(
        el('button', {
          type: 'button',
          class: 'remover',
          text: 'Remover',
          onclick: () => {
            if (!confirm('Remover esta linha?')) return;
            linhas.splice(linhas.indexOf(linha), 1);
            agendarSalvar();
            desenharFormulario();
          },
        }),
      );
    li.append(ferramentas);
    lista.append(li);
  });
  caixa.append(lista);
  if (def.permiteAdicionar)
    caixa.append(
      el('button', {
        type: 'button',
        class: 'secundario pequeno',
        text: `+ ${def.permiteAdicionar}`,
        onclick: () => {
          const nova = {
            id: novoId(),
            item: null,
            fixa: false,
            valores: {},
            origem: null,
          };
          if (def.k === 'pendencias')
            nova.valores = { tipo: 'N', situacao: 'Aberta' };
          if (def.k === 'revisoes')
            nova.valores = { rev: rotuloRev(atual.revisao), data: hoje() };
          linhas.push(nova);
          agendarSalvar();
          desenharFormulario(`[data-linha="${nova.id}"]`);
        },
      }),
    );
  return caixa;
}

function campoAnexos() {
  const caixa = el('div', { class: 'anexos-campo' });
  const lista = el('ul', { class: 'anexos' });
  for (const meta of atual.anexos) {
    const li = el('li', { class: 'anexo' });
    const url = urlsDeAnexo.get(meta.id);
    if (meta.tipo.startsWith('image/') && url)
      li.append(el('img', { src: url, alt: meta.legenda || meta.nome }));
    else li.append(el('div', { class: 'anexo-arquivo', text: meta.nome }));
    const leg = el('input', {
      type: 'text',
      placeholder: 'Legenda',
      'aria-label': 'Legenda do anexo',
    });
    leg.value = meta.legenda || '';
    leg.addEventListener('input', () => {
      meta.legenda = leg.value;
      agendarSalvar();
    });
    const origem = botaoOrigem(
      meta.nome,
      () => meta.origem,
      (o) => (meta.origem = o),
    );
    li.append(
      leg,
      el(
        'div',
        { class: 'ferramentas' },
        origem,
        el('button', {
          type: 'button',
          class: 'remover',
          text: 'Remover',
          onclick: async () => {
            if (!confirm('Remover este anexo do escopo?')) return;
            atual.anexos.splice(atual.anexos.indexOf(meta), 1);
            await apagarAnexo(meta.id);
            agendarSalvar();
            desenharFormulario('#sec-anexos');
          },
        }),
      ),
    );
    lista.append(li);
  }
  const camera = el('input', {
    type: 'file',
    accept: 'image/*',
    capture: 'environment',
    hidden: true,
    id: 'inp-foto',
  });
  const arquivo = el('input', {
    type: 'file',
    accept: 'image/*,application/pdf',
    multiple: true,
    hidden: true,
    id: 'inp-arquivo',
  });
  camera.addEventListener('change', () => adicionarArquivos(camera.files));
  arquivo.addEventListener('change', () => adicionarArquivos(arquivo.files));
  caixa.append(
    el(
      'div',
      { class: 'acoes-anexo' },
      el('label', { class: 'botao primario' }, '📷 Tirar foto', camera),
      el(
        'label',
        { class: 'botao secundario' },
        'Escolher da galeria / arquivo',
        arquivo,
      ),
    ),
    el('p', { id: 'msg-anexo', class: 'mensagem', 'aria-live': 'polite' }),
    lista,
  );
  return caixa;
}

async function reduzirImagem(arquivo) {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const maior = Math.max(img.naturalWidth, img.naturalHeight);
    const escala = Math.min(1, TAMANHO_MAX_FOTO / maior);
    const w = Math.round(img.naturalWidth * escala);
    const h = Math.round(img.naturalHeight * escala);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise((ok) =>
      canvas.toBlob(ok, 'image/jpeg', QUALIDADE_JPEG),
    );
    if (!blob) throw new Error('não foi possível gerar o JPEG');
    return { blob, largura: w, altura: h };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function adicionarArquivos(lista) {
  const msg = $('#msg-anexo');
  const arquivos = [...(lista || [])];
  if (!arquivos.length) return;
  msg.textContent = 'Guardando no aparelho…';
  let ultimo = null;
  const falhas = [];
  for (const f of arquivos) {
    try {
      let blob = f;
      let tipo = f.type || 'application/octet-stream';
      let largura = null;
      let altura = null;
      let nome = f.name || 'arquivo';
      if (tipo.startsWith('image/')) {
        const r = await reduzirImagem(f);
        blob = r.blob;
        tipo = 'image/jpeg';
        largura = r.largura;
        altura = r.altura;
        nome = nome.replace(/\.[^.]+$/, '') + '.jpg';
      } else if (f.size > LIMITE_ARQUIVO) {
        falhas.push(`${nome} (maior que 15 MB)`);
        continue;
      }
      const id = novoId();
      await gravarAnexo({ id, escopo_id: atual.id, blob });
      urlsDeAnexo.set(id, URL.createObjectURL(blob));
      atual.anexos.push({
        id,
        nome,
        tipo,
        tamanho: blob.size,
        largura,
        altura,
        legenda: '',
        criado_em: agoraIso(),
        origem: origemPadrao(),
      });
      ultimo = id;
    } catch (erro) {
      console.error('anexo', erro?.name, erro?.message);
      falhas.push(f.name || 'arquivo');
    }
  }
  await salvarAgora();
  desenharFormulario('#sec-anexos');
  const aviso = $('#msg-anexo');
  if (falhas.length) {
    aviso.textContent = `Não foi possível guardar: ${falhas.join(', ')}.`;
    aviso.classList.add('erro');
  } else if (ultimo) aviso.textContent = 'Anexo guardado no aparelho.';
}

async function carregarUrlsDeAnexo() {
  for (const u of urlsDeAnexo.values()) URL.revokeObjectURL(u);
  urlsDeAnexo.clear();
  for (const meta of atual.anexos) {
    const reg = await lerAnexo(meta.id);
    if (reg?.blob) urlsDeAnexo.set(meta.id, URL.createObjectURL(reg.blob));
  }
}

function desenharFormulario(rolarPara) {
  const y = window.scrollY;
  const form = $('#formulario');
  form.replaceChildren();
  for (const s of SECOES) {
    const sec = el('section', {
      class: 'cartao secao',
      id: `sec-${s.id}`,
      'aria-labelledby': `tit-${s.id}`,
    });
    sec.append(
      el('h2', {
        class: 'secao-titulo',
        id: `tit-${s.id}`,
        text: `${s.n}. ${s.titulo}`,
      }),
    );
    for (const c of s.campos) {
      if (c.tipo === 'aviso')
        sec.append(el('p', { class: 'aviso-secao', text: c.texto }));
      else if (c.tipo === 'tabela') sec.append(campoTabela(c));
      else if (c.tipo === 'anexos') sec.append(campoAnexos());
      else sec.append(campoSimples(c));
    }
    form.append(sec);
  }
  form.disabled = bloqueado();
  if (rolarPara)
    document.querySelector(rolarPara)?.scrollIntoView({ block: 'center' });
  else window.scrollTo(0, y);
}

function desenharCabecalho() {
  const rev = rotuloRev(atual.revisao);
  $('#ed-titulo').textContent = `${atual.numero} · ${rev}`;
  $('#cab-numero').value = atual.numero;
  $('#cab-revisao').value = rev;
  $('#cab-data').value = atual.data;
  $('#cab-situacao').value = atual.situacao;
  $('#op-quem').value = atual.origem_padrao.quem || '';
  $('#op-meio').value = atual.origem_padrao.meio || 'visita';
  $('#op-data').value = atual.origem_padrao.data || hoje();
  $('#btn-duplicar').textContent =
    `Duplicar como ${rotuloRev(atual.revisao + 1)}`;
  $('#aviso-assinado').hidden = !bloqueado();
  for (const id of [
    '#cab-numero',
    '#cab-data',
    '#op-quem',
    '#op-meio',
    '#op-data',
  ])
    $(id).disabled = bloqueado();
}

async function abrirEscopo(id) {
  const e = await lerEscopo(id);
  if (!e) return;
  atual = normalizar(e);
  await carregarUrlsDeAnexo();
  desenharCabecalho();
  desenharFormulario();
  $('#ed-salvo').textContent = `Salvo no aparelho`;
  $('#tela-lista').hidden = true;
  $('#tela-editor').hidden = false;
  window.scrollTo(0, 0);
  history.replaceState(null, '', `#escopo=${encodeURIComponent(id)}`);
}

async function voltarParaLista() {
  await salvarAgora();
  atual = null;
  $('#tela-editor').hidden = true;
  $('#tela-lista').hidden = false;
  history.replaceState(null, '', location.pathname + location.search);
  await desenharLista();
}

// ---------- lista ----------
function mostrarAviso(texto, erro = false) {
  const alvo = atual ? $('#ed-salvo') : $('#msg-lista');
  alvo.textContent = texto;
  alvo.classList.toggle('erro', erro);
}

async function desenharLista() {
  const escopos = (await listarEscopos()).sort((a, b) =>
    (b.atualizado_em || '').localeCompare(a.atualizado_em || ''),
  );
  const ol = $('#lista-escopos');
  ol.replaceChildren();
  $('#lista-vazia').hidden = escopos.length > 0;
  for (const e of escopos) {
    const cliente = e.campos?.cli_nome?.valor || 'Cliente não informado';
    const obra = e.campos?.obra_nome?.valor || 'Obra sem nome';
    const semBackup =
      !e.ultimo_backup_em || e.ultimo_backup_em < e.atualizado_em;
    const abertas = (e.tabelas?.pendencias || []).filter(
      (l) => l.valores?.situacao !== 'Respondida',
    ).length;
    ol.append(
      el(
        'li',
        { class: 'cartao item-escopo', 'data-id': e.id },
        el(
          'div',
          { class: 'item-cab' },
          el('strong', { text: `${e.numero} · ${rotuloRev(e.revisao)}` }),
          el('span', {
            class: `situacao s-${e.situacao}`,
            text: nomeSituacao(e.situacao),
          }),
        ),
        el('p', { class: 'item-nome', text: `${cliente} — ${obra}` }),
        el('p', {
          class: 'item-meta',
          text: `Alterado em ${dataBr(e.atualizado_em)} ${horaBr(e.atualizado_em)} · ${abertas} pendência(s) aberta(s)`,
        }),
        semBackup
          ? el('p', {
              class: 'sem-backup',
              text: 'Alterado depois do último backup: exporte.',
            })
          : null,
        el(
          'div',
          { class: 'item-acoes' },
          el('button', {
            type: 'button',
            class: 'primario pequeno',
            text: 'Abrir',
            onclick: () => abrirEscopo(e.id),
          }),
          el('button', {
            type: 'button',
            class: 'secundario pequeno',
            text: 'Exportar',
            onclick: () => exportar([e.id]),
          }),
          el('button', {
            type: 'button',
            class: 'secundario pequeno',
            text: `Duplicar como ${rotuloRev(e.revisao + 1)}`,
            onclick: () => duplicar(e.id),
          }),
          el('button', {
            type: 'button',
            class: 'remover',
            text: 'Excluir do aparelho',
            onclick: async () => {
              if (
                !confirm(
                  `Excluir ${e.numero} ${rotuloRev(e.revisao)} deste aparelho? Exporte antes se ainda não exportou. Não dá para desfazer.`,
                )
              )
                return;
              await apagarEscopo(e.id);
              desenharLista();
            },
          }),
        ),
      ),
    );
  }
}

async function criarNovo() {
  const e = novoEscopo(proximoNumero(await listarEscopos()));
  await gravarEscopo(e);
  await abrirEscopo(e.id);
}

// ---------- revisões ----------
async function duplicar(id) {
  if (atual) await salvarAgora();
  const base = normalizar(await lerEscopo(id));
  const prox = rotuloRev(base.revisao + 1);
  const dlg = $('#dlg-duplicar');
  $('#dup-titulo').textContent = `Duplicar ${base.numero} como ${prox}`;
  $('#dup-mudou').value = '';
  $('#dup-pedido').value = '';
  $('#dup-impacto').value = '';
  $('#dup-erro').hidden = true;
  let texto;
  for (;;) {
    dlg.returnValue = '';
    dlg.showModal();
    await new Promise((ok) =>
      dlg.addEventListener('close', ok, { once: true }),
    );
    if (dlg.returnValue !== 'ok') return;
    texto = $('#dup-mudou').value.trim();
    if (texto) break;
    $('#dup-erro').hidden = false;
  }
  const nova = structuredClone(base);
  nova.id = novoId();
  nova.revisao = base.revisao + 1;
  nova.revisao_anterior_id = base.id;
  nova.situacao = 'em_revisao';
  nova.data = hoje();
  nova.criado_em = agoraIso();
  nova.atualizado_em = agoraIso();
  nova.ultimo_backup_em = null;
  nova.origem_padrao = { ...base.origem_padrao, data: hoje() };
  nova.o_que_mudou = texto;
  nova.tabelas.revisoes.push({
    id: novoId(),
    item: null,
    fixa: false,
    valores: {
      rev: prox,
      data: hoje(),
      o_que_mudou: texto,
      pedido_por: $('#dup-pedido').value.trim(),
      impacto: $('#dup-impacto').value.trim(),
    },
    origem: null,
  });
  // Os anexos são copiados: apagar um na revisão nova não mexe na anterior.
  nova.anexos = [];
  for (const meta of base.anexos) {
    const reg = await lerAnexo(meta.id);
    if (!reg) continue;
    const idNovo = novoId();
    await gravarAnexo({ id: idNovo, escopo_id: nova.id, blob: reg.blob });
    nova.anexos.push({ ...meta, id: idNovo });
  }
  await gravarEscopo(nova);
  await abrirEscopo(nova.id);
  mostrarAviso(
    `${prox} criada. A ${rotuloRev(base.revisao)} continua guardada.`,
  );
}

// ---------- exportar / importar ----------
const blobParaBase64 = (blob) =>
  new Promise((ok, erro) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(',')[1] || '');
    r.onerror = () => erro(r.error);
    r.readAsDataURL(blob);
  });
function base64ParaBlob(b64, tipo) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: tipo });
}

export async function montarArquivo(ids) {
  const escopos = [];
  for (const id of ids) {
    const e = normalizar(await lerEscopo(id));
    const semControle = { ...e };
    delete semControle.ultimo_backup_em;
    const anexos = [];
    for (const meta of e.anexos) {
      const reg = await lerAnexo(meta.id);
      anexos.push({
        ...meta,
        dados_base64: reg ? await blobParaBase64(reg.blob) : null,
      });
    }
    escopos.push({ ...semControle, esquema: ESQUEMA, anexos });
  }
  return {
    esquema: ESQUEMA,
    gerado_por: VERSAO_APP,
    exportado_em: agoraIso(),
    escopos,
  };
}

function nomeDoArquivo(arquivo) {
  const d = hoje();
  if (arquivo.escopos.length === 1) {
    const e = arquivo.escopos[0];
    return `escopo-${e.numero.replace(/[^A-Za-z0-9]+/g, '-')}-${rotuloRev(e.revisao)}-${d}.json`;
  }
  return `escopos-backup-${d}.json`;
}

async function marcarBackup(ids) {
  const quando = agoraIso();
  for (const id of ids) {
    if (atual?.id === id) {
      atual.ultimo_backup_em = quando;
      await salvarAgora();
    } else {
      const e = await lerEscopo(id);
      if (e) await gravarEscopo({ ...e, ultimo_backup_em: quando });
    }
  }
}

async function exportar(ids, { compartilhar = false } = {}) {
  if (atual) await salvarAgora();
  if (!ids.length) {
    mostrarAviso('Nenhum escopo para exportar.');
    return;
  }
  const arquivo = await montarArquivo(ids);
  const texto = JSON.stringify(arquivo, null, 2);
  const nome = nomeDoArquivo(arquivo);
  const blob = new Blob([texto], { type: 'application/json' });
  if (compartilhar) {
    const f = new File([blob], nome, { type: 'application/json' });
    try {
      await navigator.share({ files: [f], title: nome });
      await marcarBackup(ids);
      mostrarAviso('Arquivo enviado.');
    } catch (erro) {
      if (erro?.name !== 'AbortError')
        mostrarAviso('Não foi possível enviar. Use Exportar.', true);
    }
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: nome });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  await marcarBackup(ids);
  mostrarAviso(
    `Arquivo “${nome}” gerado. Guarde-o fora do celular (e-mail, Drive).`,
  );
  if (!atual) desenharLista();
}

export function validarArquivo(dados) {
  if (!dados || typeof dados !== 'object')
    return 'O arquivo não é um JSON de escopo.';
  if (dados.esquema !== ESQUEMA)
    return `Formato desconhecido (${dados.esquema ?? 'sem esquema'}). Esperado ${ESQUEMA}.`;
  if (!Array.isArray(dados.escopos))
    return 'O arquivo não tem a lista "escopos".';
  for (const e of dados.escopos) {
    if (
      !e ||
      typeof e.id !== 'string' ||
      typeof e.numero !== 'string' ||
      !Number.isInteger(e.revisao)
    )
      return 'Um dos escopos do arquivo está incompleto (id, numero ou revisao).';
    if (!SITUACOES.some(([k]) => k === e.situacao))
      return `Situação inválida em ${e.numero}.`;
  }
  return null;
}

async function importar(arquivo) {
  let dados;
  try {
    dados = JSON.parse(await arquivo.text());
  } catch {
    mostrarAviso('Não consegui ler o arquivo (não é JSON).', true);
    return;
  }
  const problema = validarArquivo(dados);
  if (problema) {
    mostrarAviso(problema, true);
    return;
  }
  let novos = 0;
  let substituidos = 0;
  for (const e of dados.escopos) {
    const existente = await lerEscopo(e.id);
    if (existente) {
      const ok = confirm(
        `${e.numero} ${rotuloRev(e.revisao)} já está neste aparelho (alterado em ${dataBr(existente.atualizado_em)} ${horaBr(existente.atualizado_em)}).\n` +
          `Substituir pela versão do arquivo (alterada em ${dataBr(e.atualizado_em)} ${horaBr(e.atualizado_em)})?`,
      );
      if (!ok) continue;
      await apagarEscopo(e.id);
      substituidos++;
    } else novos++;
    const anexos = [];
    for (const a of e.anexos || []) {
      const { dados_base64, ...meta } = a;
      if (dados_base64)
        await gravarAnexo({
          id: meta.id,
          escopo_id: e.id,
          blob: base64ParaBlob(dados_base64, meta.tipo),
        });
      anexos.push(meta);
    }
    await gravarEscopo(
      normalizar({ ...e, anexos, ultimo_backup_em: e.atualizado_em }),
    );
  }
  mostrarAviso(`Importado: ${novos} novo(s), ${substituidos} substituído(s).`);
  desenharLista();
}

// ---------- impressão ----------
function textoValor(def, valor) {
  if (vazio(valor)) return null;
  if (def.tipo === 'data') return dataBr(valor);
  if (Array.isArray(valor)) return valor.join(', ');
  return String(valor);
}
function celulaValor(def, valor, chave) {
  const t = textoValor(def, valor);
  if (t != null) return el('span', { class: 'p-valor', text: t });
  const p = chave ? pendenciaLigada(chave) : null;
  return el('span', {
    class: 'p-vazio',
    text: p
      ? `Não informado · ver pendência ${p.linha.valores.tipo} nº ${p.numero}`
      : 'Não informado',
  });
}
const textoOrigem = (o) => (o ? `Origem: ${resumoOrigem(o)}` : '');

function imprimirTabela(def) {
  const linhas = atual.tabelas[def.k] || [];
  const ehPend = def.k === 'pendencias';
  const temItem = linhas.some((l) => l.item) && !ehPend && def.k !== 'revisoes';
  const cab = el(
    'tr',
    {},
    ehPend ? el('th', { text: 'Nº' }) : null,
    temItem ? el('th', { text: 'Item' }) : null,
    def.colunas.map((c) => el('th', { text: c.rotulo })),
    def.k !== 'revisoes' ? el('th', { text: 'Origem' }) : null,
  );
  const corpo = linhas.map((l, i) =>
    el(
      'tr',
      { class: ehPend ? `p-pend-${l.valores.tipo || 'N'}` : null },
      ehPend ? el('td', { text: String(i + 1) }) : null,
      temItem ? el('td', { class: 'p-item', text: l.item || '' }) : null,
      def.colunas.map((c) => {
        const t = textoValor(c, l.valores[c.k]);
        if (t != null) return el('td', { text: t });
        if (c === def.colunas[0] && def.tec) {
          const p = pendenciaLigada(`${def.k}#${l.id}`);
          if (p)
            return el('td', {
              class: 'p-vazio',
              text: `Ver pendência nº ${p.numero}`,
            });
        }
        return el('td', { class: 'p-vazio', text: '—' });
      }),
      def.k !== 'revisoes'
        ? el('td', {
            class: 'p-origem',
            text: l.origem ? resumoOrigem(l.origem) : '',
          })
        : null,
    ),
  );
  const tabela = el(
    'table',
    { class: 'p-tabela' },
    el('thead', {}, cab),
    el('tbody', {}, corpo),
  );
  if (!linhas.length)
    return el('p', {
      class: 'p-vazio',
      text: ehPend ? 'Nenhuma pendência registrada.' : 'Nenhuma linha.',
    });
  return el(
    'div',
    {},
    def.k !== 'pendencias' && def.k !== 'revisoes'
      ? el('h3', { class: 'p-subtitulo', text: def.rotulo })
      : null,
    tabela,
  );
}

function rodapeTexto() {
  return `Escopo da Obra ${atual.numero} · ${rotuloRev(atual.revisao)} · ${dataBr(atual.data)} · ${nomeSituacao(atual.situacao)}`;
}

function montarImpressao() {
  const alvo = $('#impressao');
  alvo.replaceChildren();
  alvo.removeAttribute('data-pronto');
  const v = (k) => atual.campos[k]?.valor;
  // Rodapé: no Chrome/Android vai nas margens da página (@page), com número da
  // página; nos outros navegadores, um rodapé fixo faz o papel.
  const aspas = (t) => '"' + t.replace(/["\\]/g, '') + '"';
  const margens =
    'userAgentData' in navigator && 'adoptedStyleSheets' in document;
  alvo.classList.toggle('com-margem', margens);
  if (margens) {
    const folha = new CSSStyleSheet();
    folha.replaceSync(
      `@media print { @page { ` +
        `@bottom-left { content: ${aspas('Prumo e Rumo · Excellent')}; font-size: 7.5pt; color: #708591; } ` +
        `@bottom-center { content: ${aspas(rodapeTexto())}; font-size: 7.5pt; color: #708591; } ` +
        `@bottom-right { content: "Página " counter(page) " de " counter(pages); font-size: 7.5pt; color: #708591; } } }`,
    );
    document.adoptedStyleSheets = [folha];
  }
  alvo.append(
    el(
      'div',
      { class: 'p-rodape' },
      el('span', { text: 'Prumo e Rumo · Excellent' }),
      el('span', { text: rodapeTexto() }),
    ),
  );
  // Capa / cabeçalho
  alvo.append(
    el(
      'header',
      { class: 'p-capa' },
      el('img', {
        class: 'p-logo',
        src: './logo-horizontal-fundo-claro.svg',
        alt: 'Prumo e Rumo',
      }),
      el(
        'div',
        { class: 'p-capa-texto' },
        el('p', {
          class: 'p-capa-empresa',
          text: 'Excellent · Escopo da Obra',
        }),
        el('h1', { text: `${atual.numero} · ${rotuloRev(atual.revisao)}` }),
        el('p', {
          text: `Data: ${dataBr(atual.data)} · Situação: ${nomeSituacao(atual.situacao)}`,
        }),
        el('p', {
          text: `${v('cli_nome') || 'Cliente não informado'} — ${v('obra_nome') || 'Obra sem nome'}`,
        }),
      ),
    ),
  );
  if (atual.situacao !== 'assinado')
    alvo.append(
      el('p', {
        class: 'p-marca-rascunho',
        text: `${nomeSituacao(atual.situacao).toUpperCase()} · documento ainda não assinado`,
      }),
    );

  for (const s of SECOES) {
    if (s.id === 'aceite') continue; // vai na página de aceite
    const sec = el(
      'section',
      { class: 'p-secao' },
      el('h2', { class: 'p-titulo', text: `${s.n}. ${s.titulo}` }),
    );
    if (s.id === 'anexos') {
      const grade = el('div', { class: 'p-anexos' });
      for (const meta of atual.anexos) {
        const url = urlsDeAnexo.get(meta.id);
        const fig = el('figure', { class: 'p-anexo' });
        if (meta.tipo.startsWith('image/') && url)
          fig.append(el('img', { src: url, alt: meta.legenda || meta.nome }));
        else
          fig.append(
            el('div', {
              class: 'p-anexo-arquivo',
              text: `Arquivo: ${meta.nome}`,
            }),
          );
        fig.append(
          el('figcaption', {
            text: [
              meta.legenda || meta.nome,
              meta.origem ? resumoOrigem(meta.origem) : '',
            ]
              .filter(Boolean)
              .join(' · '),
          }),
        );
        grade.append(fig);
      }
      sec.append(
        atual.anexos.length
          ? grade
          : el('p', { class: 'p-vazio', text: 'Nenhum anexo.' }),
      );
      alvo.append(sec);
      continue;
    }
    let dl = el('dl', { class: 'p-campos' });
    for (const c of s.campos) {
      if (c.tipo === 'aviso') {
        sec.append(el('p', { class: 'p-aviso', text: c.texto }));
        continue;
      }
      if (c.tipo === 'tabela') {
        if (dl.childElementCount) {
          sec.append(dl);
          dl = el('dl', { class: 'p-campos' });
        }
        sec.append(imprimirTabela(c));
        continue;
      }
      const reg = atual.campos[c.k] || {};
      const linha = el(
        'div',
        {
          class: 'p-linha' + (c.alerta && !vazio(reg.valor) ? ' p-alerta' : ''),
        },
        el('dt', {
          text: (c.alerta && !vazio(reg.valor) ? 'ALERTA · ' : '') + c.rotulo,
        }),
        el(
          'dd',
          {},
          celulaValor(c, reg.valor, c.tec ? c.k : null),
          reg.origem && !vazio(reg.valor)
            ? el('small', { class: 'p-origem', text: textoOrigem(reg.origem) })
            : null,
        ),
      );
      dl.append(linha);
    }
    if (dl.childElementCount) sec.append(dl);
    alvo.append(sec);
  }

  // Página de aceite
  const texto = v('ac_texto') || TEXTO_ACEITE_PADRAO;
  const local = v('ac_local');
  const data = v('ac_data') ? dataBr(v('ac_data')) : '';
  const assinatura = (parte, nome, doc) =>
    el(
      'div',
      { class: 'p-assinatura' },
      el('div', { class: 'p-linha-assinatura' }),
      el('p', { class: 'p-parte', text: parte }),
      el('p', { text: nome || 'Nome: ____________________________________' }),
      doc ? el('p', { text: doc }) : null,
      el('p', { text: `Local: ${local || '______________________________'}` }),
      el('p', { text: `Data: ${data || '____/____/________'}` }),
    );
  alvo.append(
    el(
      'section',
      { class: 'p-secao p-aceite' },
      el('h2', { class: 'p-titulo', text: '15. Aceite' }),
      el('p', {
        class: 'p-aceite-ref',
        text: `Escopo da Obra ${atual.numero} · revisão ${rotuloRev(atual.revisao)} · ${dataBr(atual.data)}`,
      }),
      el('p', {
        class: 'p-aceite-partes',
        text: `Cliente: ${v('cli_nome') || '________________________'}${v('cli_documento') ? ` (CPF/CNPJ ${v('cli_documento')})` : ''} · Obra: ${v('obra_nome') || '________________________'}`,
      }),
      el('p', { class: 'p-aceite-texto', text: texto }),
      el(
        'div',
        { class: 'p-assinaturas' },
        assinatura(
          'Pelo cliente',
          v('ac_assina_cliente') || v('cli_representante'),
          v('cli_nome'),
        ),
        assinatura('Pela Excellent', v('ac_assina_excellent'), 'Excellent'),
      ),
    ),
  );
}

async function imprimir() {
  await salvarAgora();
  montarImpressao();
  // Espera as imagens carregarem antes de abrir a impressão.
  const alvo = $('#impressao');
  await Promise.all(
    [...alvo.querySelectorAll('img')].map((img) =>
      img.decode().catch(() => null),
    ),
  );
  alvo.dataset.pronto = '1';
  const tituloAntigo = document.title;
  document.title = `Escopo ${atual.numero.replace('/', '-')} ${rotuloRev(atual.revisao)}`;
  window.print();
  setTimeout(() => (document.title = tituloAntigo), 1000);
}

// ---------- conexão ----------
function mostrarConexao() {
  const c = $('#conexao');
  const on = navigator.onLine;
  c.textContent = on ? 'Online' : 'Sem internet';
  c.classList.toggle('offline', !on);
  c.title = 'Os dados ficam só neste aparelho, com ou sem internet.';
}

// ---------- início ----------
function preencherSelect(sel, pares) {
  sel.replaceChildren(
    ...pares.map(([v, t]) => el('option', { value: v, text: t })),
  );
}

async function registrarServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register('./service-worker.js');
  } catch (erro) {
    console.error('Falha ao preparar o modo offline.', erro);
  }
}

async function iniciar() {
  document.documentElement.classList.add('pagina-no-topo');
  preencherSelect($('#cab-situacao'), SITUACOES);
  preencherSelect($('#op-meio'), MEIOS);
  preencherSelect($('#og-meio'), MEIOS);
  preencherSelect($('#sel-secao'), [
    ['', 'Ir para a seção…'],
    ['cabecalho', 'Cabeçalho'],
    ...SECOES.map((s) => [s.id, `${s.n}. ${s.titulo}`]),
  ]);
  $('#sel-secao').addEventListener('change', (ev) => {
    const id = ev.target.value;
    if (id)
      document.getElementById(`sec-${id}`)?.scrollIntoView({ block: 'start' });
    ev.target.value = '';
  });

  $('#btn-novo').addEventListener('click', criarNovo);
  $('#btn-voltar').addEventListener('click', voltarParaLista);
  $('#btn-imprimir').addEventListener('click', imprimir);
  $('#btn-exportar').addEventListener('click', () => exportar([atual.id]));
  $('#btn-exportar-todos').addEventListener('click', async () =>
    exportar((await listarEscopos()).map((e) => e.id)),
  );
  $('#btn-duplicar').addEventListener('click', () => duplicar(atual.id));
  if (
    navigator.canShare?.({
      files: [new File(['{}'], 'x.json', { type: 'application/json' })],
    })
  ) {
    $('#btn-compartilhar').hidden = false;
    $('#btn-compartilhar').addEventListener('click', () =>
      exportar([atual.id], { compartilhar: true }),
    );
  }
  $('#inp-importar').addEventListener('change', async (ev) => {
    const f = ev.target.files?.[0];
    ev.target.value = '';
    if (f) await importar(f);
  });

  $('#cab-numero').addEventListener('input', (ev) => {
    atual.numero = ev.target.value.trim();
    $('#ed-titulo').textContent =
      `${atual.numero} · ${rotuloRev(atual.revisao)}`;
    agendarSalvar();
  });
  $('#cab-data').addEventListener('input', (ev) => {
    atual.data = ev.target.value;
    agendarSalvar();
  });
  $('#cab-situacao').addEventListener('change', (ev) => {
    const nova = ev.target.value;
    if (atual.situacao === 'assinado' && nova !== 'assinado') {
      if (
        !confirm(
          'Este escopo foi assinado. O certo é criar uma nova revisão (Duplicar). Mesmo assim, reabrir para edição?',
        )
      ) {
        ev.target.value = 'assinado';
        return;
      }
    }
    if (
      nova === 'assinado' &&
      !confirm(
        'Marcar como assinado? Depois disso, mudanças só como nova revisão.',
      )
    ) {
      ev.target.value = atual.situacao;
      return;
    }
    atual.situacao = nova;
    agendarSalvar();
    desenharCabecalho();
    desenharFormulario();
  });
  const origemBar = () => {
    atual.origem_padrao = {
      quem: $('#op-quem').value.trim(),
      meio: $('#op-meio').value,
      data: $('#op-data').value || hoje(),
    };
    agendarSalvar();
  };
  $('#op-quem').addEventListener('input', origemBar);
  $('#op-meio').addEventListener('change', origemBar);
  $('#op-data').addEventListener('input', origemBar);

  // Impressão pelo menu do navegador (sem o botão): monta o documento na hora.
  window.addEventListener('beforeprint', () => {
    if (atual && !$('#impressao').dataset.pronto) montarImpressao();
  });
  window.addEventListener('afterprint', () =>
    $('#impressao').removeAttribute('data-pronto'),
  );

  mostrarConexao();
  window.addEventListener('online', mostrarConexao);
  window.addEventListener('offline', mostrarConexao);

  // Pede ao navegador para não apagar os dados quando faltar espaço.
  navigator.storage?.persist?.().catch(() => null);

  const m = /#escopo=([^&]+)/.exec(location.hash);
  if (m && (await lerEscopo(decodeURIComponent(m[1]))))
    await abrirEscopo(decodeURIComponent(m[1]));
  else await desenharLista();

  registrarServiceWorker();
}

if (NO_TOPO) iniciar();
