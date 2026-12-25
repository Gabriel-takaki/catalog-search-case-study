# Da busca ao estoque

[English](./README.md) · [Ver as consultas gravadas ↗](https://gabriel-takaki.github.io/catalog-search-case-study/?lang=pt) · [Conferir os dados](./docs/runs.json)

O catálogo encontra quatro sabonetes e a API retorna dois. Como descobrir se os outros dois estão sem estoque ou se faltam informações no sistema da loja?

[![Quatro produtos encontrados, três com registro no ERP e dois disponíveis.](./media/flow-pt.png)](https://gabriel-takaki.github.io/catalog-search-case-study/?lang=pt)

## Minha contribuição

Em um projeto de equipe, implementei a busca de produtos em **Node.js e PostgreSQL**. Trabalhei na busca textual e vetorial, na ordenação dos resultados e no cruzamento dos produtos com o ERP pelo código de barras (EAN). Também escrevi testes para o cruzamento e para verificar quais itens aparecem nas primeiras posições.

O catálogo responde “qual produto a pessoa está procurando?”. O ERP responde “o que a loja tem para vender e a que preço?”. Separar essas etapas ajuda a identificar em qual delas o produto saiu da lista.

## Três motivos para a API devolver uma lista vazia

| Consulta gravada | O que aconteceu | O que investigar |
| --- | --- | --- |
| [Termo desconhecido](https://gabriel-takaki.github.io/catalog-search-case-study/?lang=pt&view=erp&case=5) | O catálogo não encontrou candidatos. O serviço nem consultou o ERP. | Conferir o termo e a cobertura do catálogo. |
| [Código ausente na resposta do ERP](https://gabriel-takaki.github.io/catalog-search-case-study/?lang=pt&view=erp&case=4) | O produto apareceu na busca, mas o ERP não retornou uma linha para ele. | O estoque é desconhecido. Conferir o cadastro do código nos dois sistemas. |
| [Estoque zerado](https://gabriel-takaki.github.io/catalog-search-case-study/?lang=pt&view=erp&case=3) | O ERP informou zero unidades. O serviço ampliou a busca e voltou a consultar o ERP simulado. | O código estava correto. A regra de disponibilidade excluiu o item. |

Essa distinção ajuda a investigar uma resposta vazia. A última consulta também mostra um custo da estratégia de ampliar a busca. Mesmo com um código específico e sem outro candidato, houve uma segunda chamada ao ERP simulado.

## O produto certo aparece primeiro?

Em [quatro consultas de ordenação](https://gabriel-takaki.github.io/catalog-search-case-study/?lang=pt&view=rank&case=1), observei apenas o catálogo. Retirar um “o” de “shampoo” manteve a ordem dos resultados. Trocar 250 ml por 400 ml inverteu a posição das duas embalagens. Quando só o volume coincidiu, a lista veio vazia.

## O que dá para conferir aqui

- Os módulos originais de busca e cruzamento rodaram localmente com PGlite (PostgreSQL em memória), `pg_trgm`, oito produtos fictícios e um ERP simulado. O estoque mínimo nos exemplos foi de uma unidade.
- O [JSON publicado](./docs/runs.json) contém as entradas fictícias e campos selecionados de seis execuções da busca integrada ao ERP e quatro consultas independentes de ordenação. A interface foi criada para o portfólio. Ela lê esses registros sem consultar a aplicação, um ERP ou um modelo de IA.
- Em separado, 52 testes existentes de nove arquivos selecionados passaram em ambiente isolado. Eles cobrem, entre outros pontos, ordenação, mapeamento de produtos, qualidade da busca e cruzamento. Os exemplos exercitam apenas a busca textual e não medem precisão, latência ou impacto em produção.
- O código da aplicação, seus testes e os dados operacionais seguem privados. Para verificar a consistência dos exemplos publicados, execute `node --test checks.test.mjs`. Essas verificações foram criadas para o estudo de caso.

[Gabriel Takaki](https://github.com/Gabriel-takaki)
