import productsData from "../test-data/products.json";

export class Helpers {
  static getPriceSummary(products: typeof productsData) {
    const subtotalCents = products.reduce(
      (total, product) =>
        total + Math.round(Number(product.price.replace("$", "")) * 100),
      0,
    );
    const totalCents = subtotalCents + Math.round(subtotalCents * 0.08);
    const formatPrice = (cents: number) => `$${(cents / 100).toFixed(2)}`;

    return {
      subtotal: formatPrice(subtotalCents),
      total: formatPrice(totalCents),
    };
  }
}