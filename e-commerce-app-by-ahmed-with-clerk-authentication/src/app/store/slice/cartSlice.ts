import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

/** One row of the `add` table: a product in this shopper's cart (price = line total, whole dollars). */
export type CartRow = {
  id: number;
  user_id: string;
  product_id: string;
  quantity: number;
  size: string;
  price: number;
  type: string;
  category: string;
  productname: string;
};

export interface CartState {
  /** Server cart rows (source of truth), kept in sync by src/lib/cartClient.ts. */
  anItem: CartRow[];
  /** Number of units in the cart (drives the navbar badge). */
  totalQuantity: number;
  /** True once the first server fetch has finished. */
  loaded: boolean;
}

const initialState: CartState = { anItem: [], totalQuantity: 0, loaded: false };

const countUnits = (rows: CartRow[]) =>
  rows.reduce((n, r) => n + (Number(r.quantity) || 0), 0);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    setCart(state, action: PayloadAction<CartRow[]>) {
      state.anItem = action.payload;
      state.totalQuantity = countUnits(action.payload);
      state.loaded = true;
    },
    clearCart() {
      return { ...initialState, loaded: true };
    },
  },
});

export const cartActions = cartSlice.actions;

export default cartSlice.reducer;
