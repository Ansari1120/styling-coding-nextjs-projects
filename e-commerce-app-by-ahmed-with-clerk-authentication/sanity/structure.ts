import type { StructureResolver } from "sanity/desk";

const list = (S: any, title: string, filter: string, params: Record<string, any> = {}) =>
  S.listItem()
    .title(title)
    .child(
      S.documentList()
        .title(title)
        .filter(filter)
        .params(params)
        .defaultOrdering([{ field: "_createdAt", direction: "desc" }])
    );

const orderStatus = (S: any, title: string, statuses: string[]) =>
  list(S, title, '_type == "order" && status in $s', { s: statuses });

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Store")
    .items([
      S.listItem()
        .title("Orders")
        .child(
          S.list()
            .title("Orders")
            .items([
              list(S, "All orders", '_type == "order"'),
              orderStatus(S, "Paid / To ship", ["paid", "processing"]),
              orderStatus(S, "Shipped", ["shipped"]),
              orderStatus(S, "Delivered", ["delivered"]),
              orderStatus(S, "Refunded", ["refunded"]),
            ])
        ),
      S.listItem()
        .title("Products")
        .child(
          S.list()
            .title("Products")
            .items([
              list(S, "All products", '_type == "product"'),
              list(
                S,
                "Low stock",
                '_type == "product" && defined(stock) && stock > 0 && stock <= coalesce(lowStockThreshold, 5)'
              ),
              list(S, "Out of stock", '_type == "product" && defined(stock) && stock <= 0'),
            ])
        ),
      S.documentTypeListItem("category").title("Categories"),
      S.documentTypeListItem("subscriber").title("Newsletter subscribers"),
    ]);
