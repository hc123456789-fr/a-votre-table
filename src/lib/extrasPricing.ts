/** Monthly cost of the introduction service for n extras, in € HT. */
export const extrasPricing = (n: number) => ({ unite: 39 * n, abonnement: 49 + 19 * n });
