import { createContext, useContext } from "react";

export const ShopContext = createContext(null);

export const useShop = () => {
    return useContext(ShopContext);
};