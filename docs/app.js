const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const pt = (params.get("lang") || navigator.language)
  .toLowerCase()
  .startsWith("pt");
const t = (br, en) => (pt ? br : en);
const money = (value) =>
  "R$\u00a0" + value.toFixed(2).replace(".", t(",", "."));
const heading = t("Da busca ao estoque", "From search to stock");
const repo = $("repo").href;
const copy = {
  title: heading,
  kicker: t(
    "Estudo de caso   /   Node.js + PostgreSQL",
    "Case study   /   Node.js + PostgreSQL",
  ),
  lead: t(
    "Uma busca por “sabonete” encontra quatro produtos. Por que só dois chegam à resposta da API? Veja como cruzei o catálogo com estoque e preços pelo código de barras (EAN).",
    "A search for “sabonete” (soap) finds four products. Why does the API return only two? See how I matched catalog items to stock and pricing by barcode (EAN).",
  ),
  choose: t("Escolha uma consulta gravada", "Choose a recorded query"),
  scope: t("Minha contribuição", "My contribution"),
  work: t(
    "Em um projeto de equipe, implementei a busca textual e vetorial, a ordenação dos resultados e o cruzamento por EAN. Também escrevi testes para avaliar quais produtos aparecem nas primeiras posições.",
    "On a team project, I implemented text and vector search, result ranking and matching by EAN. I also wrote tests to check which products appear near the top of the results.",
  ),
  how: t("Como registrei os resultados", "How the runs were recorded"),
  setup: t(
    "Os módulos originais rodaram localmente com PostgreSQL em memória, oito produtos fictícios e um ERP simulado. A interface foi criada para o portfólio e lê um JSON estático. A busca vetorial ficou fora destas execuções.",
    "The original modules ran locally with in-memory PostgreSQL, eight fictional products and a mock ERP. This portfolio viewer reads a static JSON file. These runs cover text search only.",
  ),
  note: t(
    "Os produtos, códigos, estoques e preços são fictícios. As consultas e respostas estão gravadas. Nenhum sistema de cliente é acessado.",
    "Products, barcodes, stock and prices are fictional. These are recorded queries and responses. No customer system is accessed.",
  ),
  data: t("Consultar os dados em JSON ↗", "Inspect the JSON data ↗"),
  method: t("Ler o estudo no GitHub ↗", "Read the case on GitHub ↗"),
  lang: t("EN", "PT"),
};
for (const [id, value] of Object.entries(copy)) $(id).textContent = value;
document.documentElement.lang = t("pt-BR", "en");
document.title = heading + " · Gabriel Takaki";
$("lang").hreflang = t("en", "pt-BR");
$("lang").setAttribute("aria-label", t("Read in English", "Ler em português"));
$("method").href = repo + t("/blob/main/README.pt-BR.md", "#readme");
$("switches").setAttribute("aria-label", copy.choose);
$("tabs").setAttribute("aria-label", t("Etapa da busca", "Search stage"));
let view = params.get("view") === "rank" ? 1 : 0;
let scenario = Number(params.get("case"));
const modes = [
  t("Catálogo + ERP", "Catalog + ERP"),
  t("Ordem dos resultados", "Search ranking"),
];
const scenarios = [
  [
    t("Por nome", "Name"),
    t("Sem acento", "No accent"),
    t("EAN em estoque", "In stock"),
    t("EAN sem estoque", "Out of stock"),
    t("EAN ausente no ERP", "Missing in ERP"),
    t("Sem resultados", "No results"),
  ],
  [
    t("Nome e volume", "Name and size"),
    t("Erro de digitação", "Typo"),
    t("Outro volume", "Different size"),
    t("Só o volume coincide", "Only size matches"),
  ],
];
if (!Number.isInteger(scenario) || !scenarios[view][scenario]) scenario = 0;
const notes = [
  [
    t(
      "Um produto não tinha registro no ERP e outro estava sem estoque. Dos dois disponíveis, um recebeu 20% de desconto e o outro já tinha preço promocional.",
      "One item had no ERP record and another had zero stock. Of the two available items, one received 20% off and the other had a promotional price.",
    ),
    t(
      "“Líquido” aparece em primeiro, mesmo sem acento na consulta. O sabonete neutro continua na lista porque a busca também encontrou “sabonete”.",
      "The liquid soap ranks first despite the missing accent in the query. The plain soap still appears because it also matches “sabonete”.",
    ),
    t(
      "O código identifica um único item. O ERP simulado informou o preço promocional e o módulo retornou esse valor.",
      "The barcode identifies a single item. The module returned the promotional price supplied by the mock ERP.",
    ),
    t(
      "O código existe nos dois sistemas. O estoque é zero. Nesta execução, o serviço ampliou a busca e consultou o ERP simulado de novo, sem encontrar um item disponível.",
      "Both systems recognized the barcode. Stock was zero. In this run the service widened the search and checked the mock ERP again, still finding no available item.",
    ),
    t(
      "O catálogo reconheceu o código, mas o ERP não retornou uma linha para ele. A quantidade em estoque é desconhecida.",
      "The catalog recognized the barcode, but the ERP returned no row for it. The stock level is unknown.",
    ),
    t(
      "A busca não encontrou candidatos. Sem códigos para consultar, o serviço nem acionou o ERP simulado.",
      "There were no candidates. With no barcodes to look up, the service skipped the mock ERP entirely.",
    ),
  ],
  [
    t(
      "As duas embalagens aparecem. A de 250 ml ocupa a primeira posição. Compare com “Outro volume”.",
      "Both sizes appear. The 250 ml bottle ranks first. Compare this with “Different size”.",
    ),
    t(
      "Falta um “o” em “shampo”. Neste catálogo, a ordem dos resultados foi a mesma da consulta com a grafia completa.",
      "“Shampo” is missing an “o”. For this catalog, the order is identical to the correctly spelled query.",
    ),
    t(
      "Ao mudar de 250 para 400 ml, as duas embalagens trocam de posição. A outra opção continua visível.",
      "Changing 250 to 400 ml swaps the two bottles in the ranking. The other size is still visible.",
    ),
    t(
      "Há produtos de 250 ml no catálogo. O volume por si só não trouxe nenhum deles para a consulta “inexistente 250 ml”.",
      "Several products contain 250 ml. The size alone did not bring any of them into the results for “inexistente 250 ml”.",
    ),
  ],
];
function el(tag, cls, text) {
  const node = document.createElement(tag);
  node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}
function buttons(id, labels, active, select) {
  const group = $(id);
  group.replaceChildren(
    ...labels.map((label, i) => {
      const b = el("button", "", label);
      b.type = "button";
      b.setAttribute("aria-pressed", String(i === active));
      b.onclick = () => {
        select(i);
        group.children[i].focus({ preventScroll: true });
      };
      return b;
    }),
  );
}
function stat(label, n) {
  const box = el("div", "stat");
  box.append(el("strong", "", n), el("span", "", label));
  return box;
}
function cell(title, subtitle, cls = "") {
  const c = el("td", cls);
  c.append(el("strong", "", title));
  if (subtitle) c.append(el("small", "", subtitle));
  return c;
}
function show(data) {
  const table = el("table", "");
  const head = table.createTHead().insertRow();
  const labels = view
    ? [t("Posição", "Rank"), t("Produto", "Product")]
    : [
        t("Produto · EAN", "Product · EAN"),
        t("Dados do ERP", "ERP input"),
        t("Resposta da API", "API output"),
      ];
  labels.forEach((label) => {
    const th = el("th", "", label);
    th.scope = "col";
    head.append(th);
  });
  const body = table.createTBody();
  const run = (view ? data.text : data.runs)[scenario];
  const result = $("result");
  const top = el("div", "top");
  const query = el("div", "query");
  query.append(
    el("span", "small", t("Consulta", "Query")),
    el("code", "", run.query),
  );
  top.append(
    query,
    stat(t("No catálogo", "Candidates"), run.candidates.length),
  );
  if (!view)
    top.append(
      stat(t("No ERP", "Matched in ERP"), run.counts.matched),
      stat(t("Disponíveis", "Available"), run.counts.returned),
    );
  result.replaceChildren(top);
  for (const [idx, ean] of run.candidates.entries()) {
    const name = data.catalog.find((item) => item.ean === ean).name;
    const row = body.insertRow();
    if (view) {
      row.append(
        cell(String(idx + 1).padStart(2, "0"), null, "rank"),
        cell(name, ean, "product"),
      );
    } else {
      const input = data.inventory.find((item) => item.ean === ean);
      const pos = run.visible.findIndex((item) => item.ean === ean);
      const out = run.visible[pos];
      const unit = (n) => n + " " + t("un.", n === 1 ? "unit" : "units");
      const base = input ? money(input.price) : "";
      const offer = input?.percentOff
        ? " − " + input.percentOff + "%"
        : input?.promoPrice
          ? " → " + money(input.promoPrice)
          : "";
      row.append(
        cell(name, ean, "product"),
        cell(input ? unit(input.units) : "—", base + offer),
        out
          ? cell(
              money(out.salePrice),
              t("Posição ", "Rank ") + (pos + 1),
              "yes",
            )
          : cell(
              input
                ? t("Sem estoque", "Out of stock")
                : t("Sem registro", "No match"),
              t("Excluído", "Excluded"),
              "no",
            ),
      );
    }
  }
  if (run.candidates.length) result.append(table);
  else
    result.append(
      el("div", "empty", t("Nenhum produto encontrado.", "No products found.")),
    );
  const caption = el("div", "caption");
  caption.append(
    el(
      "span",
      "small",
      view
        ? t("Busca textual · antes do ERP", "Text search · before ERP")
        : t("Consultas ao ERP simulado", "Mock ERP lookups") +
            " · " +
            run.inventoryLookups,
    ),
    el("p", "", notes[view][scenario]),
  );
  result.append(caption);
}
function refresh(data) {
  buttons("tabs", modes, view, (i) => {
    view = i;
    scenario = 0;
    refresh(data);
  });
  buttons("switches", scenarios[view], scenario, (i) => {
    scenario = i;
    refresh(data);
  });
  const suffix = "&view=" + (view ? "rank" : "erp") + "&case=" + scenario;
  const link = (br) => "?lang=" + (br ? "pt" : "en") + suffix;
  $("lang").href = link(!pt);
  history.replaceState(null, "", link(pt));
  show(data);
}
try {
  const res = await fetch("./runs.json");
  if (!res.ok) throw Error();
  refresh(await res.json());
} catch {
  $("result").textContent = t(
    "Falha ao carregar os dados. Consulte o JSON abaixo.",
    "Data unavailable. See the JSON below.",
  );
}
