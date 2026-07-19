export type ProjectEconomics = {
  contractValue: number;
  revenueReceived: number;
  outstanding: number;
  modelCost: number;
  infrastructureCost: number;
  humanCost: number;
  otherCost: number;
};
export function totalCost(x: ProjectEconomics): number {
  return x.modelCost + x.infrastructureCost + x.humanCost + x.otherCost;
}
export function grossProfit(x: ProjectEconomics): number {
  return Number((x.revenueReceived - totalCost(x)).toFixed(2));
}
export function grossMarginPct(x: ProjectEconomics): number {
  return x.revenueReceived <= 0 ? 0 : Number(((grossProfit(x) / x.revenueReceived) * 100).toFixed(2));
}
export function runwayMonths(cash: number, monthlyBurn: number): number | null {
  return monthlyBurn <= 0 ? null : Number((cash / monthlyBurn).toFixed(2));
}
export function scenario(base: number, changePct: number): number {
  return Number((base * (1 + changePct / 100)).toFixed(2));
}
