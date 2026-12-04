// The only place pages read data from. Swap these for a database or API to go live.
import * as sample from "./sample-data";

export const getTransactions = async () => sample.transactions;
export const getTransaction = async (id: string) => sample.transactions.find((t) => t.id === id);
export const getSpendingHistory = async () => sample.spendingHistory;
export const getBills = async () => sample.bills;
export const getBillHistory = async () => sample.billHistory;
