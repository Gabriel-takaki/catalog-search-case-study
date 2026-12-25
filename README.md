# From search to stock

[Português](./README.pt-BR.md) · [Explore the recorded queries ↗](https://gabriel-takaki.github.io/catalog-search-case-study/?lang=en) · [Inspect the data](./docs/runs.json)

The catalog finds four kinds of soap. The API returns two. How can you tell whether the other two were missing from the store's system or simply out of stock?

[![Four products matched the query. Three had an ERP record and two were available.](./media/flow-en.png)](https://gabriel-takaki.github.io/catalog-search-case-study/?lang=en)

## My contribution

On a team project, I implemented product search in **Node.js and PostgreSQL**, including text and vector search, result ranking and matching catalog products with ERP records by barcode (EAN). I also wrote tests for the merge logic and checks for which products appear in the top results.

The catalog answers “what product might this be?” The ERP answers “what can this store sell, and at what price?” Keeping those steps separate lets me distinguish a matching problem from an availability problem.

## Three ways to get an empty result

| Recorded query | What the service found | What that tells us |
| --- | --- | --- |
| [Unknown term](https://gabriel-takaki.github.io/catalog-search-case-study/?lang=en&view=erp&case=5) | No catalog candidates. No ERP lookup. | Check the search terms and catalog coverage first. |
| [Barcode absent from the ERP response](https://gabriel-takaki.github.io/catalog-search-case-study/?lang=en&view=erp&case=4) | A catalog item, but no matching row. | Stock is unknown. Check whether the barcode exists in both systems. |
| [Out-of-stock item](https://gabriel-takaki.github.io/catalog-search-case-study/?lang=en&view=erp&case=3) | A matching row with zero units. The service widened the search and queried the mock ERP again. | The barcode matched. Availability rules excluded the product. |

This distinction matters when investigating an empty response. Repeating a stock lookup can also cost an extra request even when a specific barcode leaves no other candidate. The recorded example shows that trade-off.

## Does the right item come first?

A separate set of [catalog ranking runs](https://gabriel-takaki.github.io/catalog-search-case-study/?lang=en&view=rank&case=1) stops before the ERP step. Removing one “o” from “shampoo” kept the same two results in order. Switching from 250 ml to 400 ml reversed their order. A query with only the volume in common returned nothing.

## What you can verify here

- The original search and matching modules ran locally with PGlite (in-memory PostgreSQL), `pg_trgm`, eight fictional products and a mock ERP. The minimum stock for these examples was one unit.
- The [published JSON](./docs/runs.json) contains the fictional inputs and selected output fields from six search and ERP runs and four independent ranking queries. The interface was built for this case study. It reads those records and makes no live search, ERP or AI requests.
- Separately, 52 existing tests across nine selected test files passed in isolation. Those include ranking, product mapping, search quality and merging. The examples exercise text search only and do not measure production accuracy, latency or business impact.
- The application code, its test suite and all operational data remain private. Run `node --test checks.test.mjs` to check the consistency of the published examples. These checks were written for the case study.

[Gabriel Takaki](https://github.com/Gabriel-takaki)
