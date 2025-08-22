import { json } from "@remix-run/node";

import { authenticate } from "../shopify.server";
import { getOffers, getOffersCustom } from "app/offer.server";
import { verifyShopifyToken } from "app/supports/decoded-token";
import prisma from "app/db.server";

// The loader responds to preflight requests from Shopify
export const loader = async ({ request }) => {
  await authenticate.public.checkout(request);
};

// The action responds to the POST request from the extension. Make sure to use the cors helper for the request to work.
export const action = async ({ request }) => {
  const { cors } = await authenticate.public.checkout(request);

  const authHeader = request.headers.get("Authorization");
  if (!authHeader) {
    return json({ error: "Missing Authorization header" }, { status: 401 });
  }

  const token = authHeader.replace("Bearer ", "").trim();
  const decodedToken = verifyShopifyToken(token);

  const shop = decodedToken.input_data.shop.domain ?? "";
  const shopDb = await prisma.session.findFirst({
    where: {
      shop: shop,
    },
  });

  const offers = await getOffersCustom(
    shopDb?.shop ?? "",
    shopDb?.accessToken ?? "",
  );

  // const offers = getOffers();
  return cors(json({ offers }));
};
