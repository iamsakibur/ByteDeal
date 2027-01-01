"use server";

import { getWheelProducts, getWinningIndex } from "@/lib/wheel";

export const getWheelOfFortuneConfiguration = async () => {
  const randomProducts = await getWheelProducts();
  return { randomProducts, winningIndex: getWinningIndex(randomProducts.length) };
};
