import React from "react";
import { definePlugin } from "sanity";
import SalesDashboard from "./SalesDashboard";

export const salesTool = definePlugin({
  name: "sales-tool",
  tools: [{ name: "sales", title: "Sales", component: SalesDashboard, icon: () => <span>📈</span> }],
});
