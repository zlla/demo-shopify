import jwt from "jsonwebtoken";

export function verifyShopifyToken(token) {
  try {
    const decoded = jwt.verify(token, process.env.SHOPIFY_API_SECRET);
    return decoded;
  } catch (err) {
    console.error("Invalid token", err);
    return null;
  }
}
