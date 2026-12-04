/**
 * Recebe as solicitações de associação enviadas pelo site (associe-se.html)
 * e grava cada uma como uma linha na planilha onde este script está instalado.
 *
 * Instalação: veja google-apps-script/LEIA-ME.md
 */

// E-mail que recebe o aviso de cada nova inscrição.
// Deixe vazio ('') para não enviar aviso.
const EMAIL_AVISO = '';

const NOME_ABA = 'Inscrições';

const CAMPOS = [
  ['recebido_em', 'Recebido em'],
  ['nome', 'Nome completo'],
  ['cpf', 'CPF'],
  ['nascimento', 'Data de nascimento'],
  ['email', 'E-mail'],
  ['telefone', 'Telefone / WhatsApp'],
  ['endereco', 'Endereço'],
  ['cidade_uf', 'Cidade / UF'],
  ['contribuicao', 'Contribuição mensal'],
  ['contribuicao_outro', 'Outro valor informado'],
  ['declaracao', 'Aceitou a declaração'],
  ['lgpd', 'Aceitou a Política de Privacidade'],
  ['status', 'Status'],
];

const OBRIGATORIOS = ['nome', 'cpf', 'nascimento', 'email', 'telefone', 'endereco', 'cidade_uf', 'contribuicao', 'declaracao', 'lgpd'];

function doPost(e) {
  const dados = (e && e.parameter) || {};

  // Campo invisível no formulário: se veio preenchido, é robô.
  if (dados.website) return resposta({ ok: true });

  const faltando = OBRIGATORIOS.filter((campo) => !String(dados[campo] || '').trim());
  if (dados.contribuicao === 'outro' && !String(dados.contribuicao_outro || '').trim()) {
    faltando.push('contribuicao_outro');
  }
  if (faltando.length) return resposta({ ok: false, erro: 'campos_obrigatorios', campos: faltando });

  const trava = LockService.getScriptLock();
  trava.waitLock(10000);
  try {
    const aba = obterAba();
    const linha = CAMPOS.map(([campo]) => {
      if (campo === 'recebido_em') return new Date();
      if (campo === 'status') return 'Aguardando análise';
      if (campo === 'declaracao' || campo === 'lgpd') return dados[campo] ? 'Sim' : 'Não';
      return comoTexto(dados[campo]);
    });
    aba.appendRow(linha);
  } finally {
    trava.releaseLock();
  }

  if (EMAIL_AVISO) {
    MailApp.sendEmail({
      to: EMAIL_AVISO,
      subject: 'Nova solicitação de associação — ' + limpar(dados.nome),
      body:
        'Uma nova solicitação de associação foi recebida pelo site.\n\n' +
        'Nome: ' + limpar(dados.nome) + '\n' +
        'Cidade / UF: ' + limpar(dados.cidade_uf) + '\n' +
        'Contribuição: ' + limpar(dados.contribuicao === 'outro' ? dados.contribuicao_outro : dados.contribuicao) + '\n\n' +
        'Os dados completos estão na planilha:\n' + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
    });
  }

  return resposta({ ok: true });
}

// Permite abrir a URL do app no navegador para conferir se está no ar.
function doGet() {
  return resposta({ ok: true, servico: 'Inscrições ACESA' });
}

function obterAba() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  let aba = planilha.getSheetByName(NOME_ABA);
  if (!aba) {
    aba = planilha.insertSheet(NOME_ABA);
    aba.appendRow(CAMPOS.map(([, titulo]) => titulo));
    aba.setFrozenRows(1);
    aba.getRange(1, 1, 1, CAMPOS.length).setFontWeight('bold');
  }
  return aba;
}

// Guarda tudo como texto (CPF e telefone não perdem zeros) e impede que um
// valor começando com = + - @ seja interpretado como fórmula na planilha.
function comoTexto(valor) {
  const texto = limpar(valor);
  return texto ? "'" + texto : '';
}

function limpar(valor) {
  return String(valor || '').trim().slice(0, 500);
}

function resposta(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}
