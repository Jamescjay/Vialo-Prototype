import analyticsJson from '../data/analytics.json';
import customersJson from '../data/customers.json';
import dashboardJson from '../data/dashboard.json';
import ledgerJson from '../data/ledger.json';
import medicinesJson from '../data/medicines.json';
import reportsJson from '../data/reports.json';
import salesJson from '../data/sales.json';
import staffJson from '../data/staff.json';
import suppliersJson from '../data/suppliers.json';
import { read } from './client';
import type {
  Customer,
  Kpi,
  LedgerEntry,
  Medicine,
  PurchaseOrder,
  ReportItem,
  ReportTemplate,
  Sale,
  StaffMember,
  Supplier,
} from './types';

/**
 * Endpoint layer. Each function is the shape a real REST/GraphQL call would take,
 * so pages never import JSON directly.
 */
export const api = {
  medicines: {
    list: () => read(medicinesJson.medicines as Medicine[]),
  },
  customers: {
    list: () => read(customersJson.customers as Customer[]),
  },
  suppliers: {
    list: () => read(suppliersJson.suppliers as Supplier[]),
    orders: () => read(suppliersJson.purchaseOrders as PurchaseOrder[]),
  },
  sales: {
    list: () => read(salesJson.sales as Sale[]),
    paymentMix: () => read(salesJson.paymentMix),
    hourlyTakings: () => read(salesJson.hourlyTakings),
  },
  staff: {
    list: () => read(staffJson.staff as StaffMember[]),
    roles: () => read(staffJson.roles),
    branches: () => read(staffJson.branches),
    auditLog: () => read(staffJson.auditLog),
  },
  finance: {
    entries: () => read(ledgerJson.entries as LedgerEntry[]),
    expenseBreakdown: () => read(ledgerJson.expenseBreakdown),
    cashflow: () => read(ledgerJson.cashflow),
  },
  analytics: {
    kpis: () => read(analyticsJson.kpis as Kpi[]),
    revenueTrend: () => read(analyticsJson.revenueTrend),
    inventoryDistribution: () => read(analyticsJson.inventoryDistribution),
    meta: () =>
      read({
        totalStock: analyticsJson.totalStock,
        periods: analyticsJson.periods,
        activePeriod: analyticsJson.activePeriod,
      }),
  },
  reports: {
    list: () => read(reportsJson.reports as ReportItem[]),
    templates: () => read(reportsJson.templates as ReportTemplate[]),
  },
  dashboard: {
    admin: () => read(dashboardJson.admin),
    cashier: () => read(dashboardJson.cashier),
    watchList: () => read(dashboardJson.watchList),
    revenueTrend: () => read(dashboardJson.revenueTrend),
  },
};

/** Synchronous seed access — used once to hydrate the in-session store. */
export const seed = {
  medicines: medicinesJson.medicines as Medicine[],
  customers: customersJson.customers as Customer[],
  suppliers: suppliersJson.suppliers as Supplier[],
  purchaseOrders: suppliersJson.purchaseOrders as PurchaseOrder[],
  sales: salesJson.sales as Sale[],
  paymentMix: salesJson.paymentMix,
  hourlyTakings: salesJson.hourlyTakings,
  staff: staffJson.staff as StaffMember[],
  roles: staffJson.roles,
  branches: staffJson.branches,
  auditLog: staffJson.auditLog,
  ledger: ledgerJson.entries as LedgerEntry[],
  expenseBreakdown: ledgerJson.expenseBreakdown,
  cashflow: ledgerJson.cashflow,
  kpis: analyticsJson.kpis as Kpi[],
  revenueTrend: analyticsJson.revenueTrend,
  inventoryDistribution: analyticsJson.inventoryDistribution,
  analyticsMeta: {
    totalStock: analyticsJson.totalStock,
    periods: analyticsJson.periods,
    activePeriod: analyticsJson.activePeriod,
  },
  reports: reportsJson.reports as ReportItem[],
  reportTemplates: reportsJson.templates as ReportTemplate[],
  dashboardAdmin: dashboardJson.admin,
  dashboardCashier: dashboardJson.cashier,
  watchList: dashboardJson.watchList,
  dashboardRevenue: dashboardJson.revenueTrend,
};
