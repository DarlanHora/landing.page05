/* =====================================================================
   SERVIÇOS E PREÇOS
   Este é o único lugar onde os preços ficam. Mudou aqui, muda na lista
   de serviços, no "Monte seu atendimento", na soma e na mensagem.

   Para trocar um preço: mude o número depois de "preco:" (só o número,
   sem R$; use ponto nos centavos, exemplo 79.90).

   aPartirDe: true          mostra "a partir de" antes do valor
   confirmar: "texto"       mostra [texto] ao lado, para lembrar de confirmar
   ===================================================================== */

const WHATSAPP = "5571996030593";

const AVISO_PRECOS = "Valores sujeitos a alteração. Confirme pelo WhatsApp.";

const SERVICOS = [
  {
    id: "cabelos",
    nome: "Cabelos",
    nota: "Onde aparece “a partir de”, o valor final você combina com o studio antes de começar.",
    itens: [
      { nome: "Escova", preco: 50, aPartirDe: true },
      { nome: "Corte + higienização", preco: 70 },
      { nome: "Corte com finalização (difusor ou escova)", preco: 110 },
      { nome: "Corte + tratamento e finalização", preco: 150 },
      { nome: "Hidratação, nutrição ou reconstrução com escova", preco: 70, confirmar: "confirmar se é “a partir de”" },
      { nome: "Cauterização com escova", preco: 130 },
      { nome: "Coloração", preco: 110, aPartirDe: true },
      { nome: "Botox capilar", preco: 140, aPartirDe: true },
      { nome: "Realinhamento (progressiva)", preco: 270, aPartirDe: true },
      { nome: "Cronograma capilar", preco: 280, aPartirDe: true }
    ]
  },
  {
    id: "sobrancelhas",
    nome: "Sobrancelhas",
    nota: "Dá para fazer só o design ou o design com henna.",
    itens: [
      { nome: "Design de sobrancelhas", preco: 35 },
      { nome: "Design de sobrancelhas com henna", preco: 50 }
    ]
  },
  {
    id: "depilacao",
    nome: "Depilação",
    nota: "No Google, as clientes do studio elogiam a “mão leve”.",
    itens: [
      { nome: "Buço", preco: 20 },
      { nome: "Axila", preco: 27 },
      { nome: "Meia perna", preco: 40 },
      { nome: "Perna completa", preco: 70 },
      { nome: "Virilha completa", preco: 70 }
    ]
  },
  {
    id: "clareamento",
    nome: "Clareamento",
    titulo: "Clareamento de pele",
    detalhe: "pacote de 5 sessões",
    nota: "O valor é do pacote com 5 sessões, não de uma sessão só.",
    itens: [
      { nome: "Axila", preco: 200 },
      { nome: "Virilha", preco: 250 }
    ]
  },
  {
    id: "unhas",
    nome: "Unhas",
    /* Quando tiver a lista de unhas, preencha "itens" igual às outras
       categorias. Enquanto estiver vazio, o site mostra "Consulte pelo WhatsApp". */
    nota: "O studio também cuida das suas unhas. Pergunte pelo WhatsApp quais são os serviços e os valores.",
    itens: []
  }
];
