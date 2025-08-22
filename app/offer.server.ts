const OFFERS = [
  {
    id: 1,
    title: "One time offer",
    productTitle: "The S-Series Snowboard",
    productImageURL: "https://cdn.shopify.com/s/files/1/0", // Replace this with the product image's URL.
    productDescription: ["This PREMIUM snowboard is so SUPER DUPER awesome!"],
    originalPrice: "699.95",
    discountedPrice: "699.95",
    changes: [
      {
        type: "add_variant",
        variantID: 123456789, // Replace with the variant ID.
        quantity: 1,
        discount: {
          value: 15,
          valueType: "percentage",
          title: "15% off",
        },
      },
    ],
  },
];

/*
 * For testing purposes, product information is hardcoded.
 * In a production application, replace this function with logic to determine
 * what product to offer to the customer.
 */
export function getOffers() {
  return OFFERS;
}

/*
 * Retrieve discount information for the specific order on the backend instead of relying
 * on the discount information that is sent from the frontend.
 * This is to ensure that the discount information is not tampered with.
 */
export function getSelectedOffer(offerId) {
  return OFFERS.find((offer) => offer.id === offerId);
}

export async function getOffersCustom(shop: string, offline_token: string) {
  const endpoint = `https://${shop}/admin/api/2025-07/graphql.json`;

  const query = `
    query GetProducts {
      products(first: 1) {
        edges {
          node {
            id
            legacyResourceId
            title
            featuredMedia {
              preview {
                image {
                  url
                }
              }
            }
            description
            variants(first: 1) {
              edges {
                node {
                  price
                  compareAtPrice
                  id
                  legacyResourceId
                }
              }
            }
          }
        }
      }
    }
  `;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": offline_token,
    },
    body: JSON.stringify({ query }),
  });

  if (!response.ok) {
    throw new Error(
      `Shopify API error: ${response.status} ${response.statusText}`,
    );
  }

  const result = await response.json();

  const returnData = mapToOffer(result?.data?.products?.edges[0]);

  // Return only the useful data
  return [returnData];
}

function mapToOffer(product) {
  const variant = product.node.variants.edges[0]?.node;

  return {
    id: 1,
    title: "Hello world, data from grahpql",
    productTitle: product.node.title,
    productImageURL:
      product.node.featuredMedia?.preview?.image?.url ||
      "https://www.lamborghini.com/sites/it-en/files/DAM/lamborghini/facelift_2019/models_gw/2025/hero.jpg",
    productDescription: [product.node.description || ""],
    originalPrice: variant?.compareAtPrice || variant?.price,
    discountedPrice: variant?.price,
    changes: [
      {
        type: "add_variant",
        variantID: Number(variant?.legacyResourceId),
        quantity: 1,
        discount: {
          value: 15,
          valueType: "percentage",
          title: "15% off",
        },
      },
    ],
  };
}
