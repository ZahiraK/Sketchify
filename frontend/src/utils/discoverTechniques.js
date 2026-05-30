const FALLBACK_TAGS = ["Pen", "Watercolor", "Pencil", "Digital", "Ink"];

const FEATURED_PRIORITY = ["Pen", "Watercolor", "Pencil"];

const STATIC_IMAGES = {
  pen: () => import("../assets/images/Discover/pen.jpg"),
  pencil: () => import("../assets/images/Discover/pencil.jpg"),
  watercolor: () => import("../assets/images/Discover/Watercolor.png"),
};

const GENERIC_COVER =
  "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800";

export function techniqueTranslationKey(tag) {
  const map = {
    pen: "artists.pen",
    pencil: "artists.pencil",
    watercolor: "artists.watercolor",
    digital: "artists.digital",
    oil: "artists.oil",
    acrylic: "artists.acrylic",
  };
  return map[String(tag).toLowerCase()] ?? null;
}

export function pickFeaturedTags(apiTags, limit = 3) {
  const source = apiTags?.length ? apiTags : FALLBACK_TAGS;
  const byLower = new Map(source.map((tag) => [tag.toLowerCase(), tag]));
  const picked = [];

  for (const preferred of FEATURED_PRIORITY) {
    const match = byLower.get(preferred.toLowerCase());
    if (match && !picked.includes(match)) {
      picked.push(match);
    }
  }

  for (const tag of source) {
    if (picked.length >= limit) break;
    if (!picked.some((item) => item.toLowerCase() === tag.toLowerCase())) {
      picked.push(tag);
    }
  }

  for (const tag of FALLBACK_TAGS) {
    if (picked.length >= limit) break;
    if (!picked.some((item) => item.toLowerCase() === tag.toLowerCase())) {
      picked.push(tag);
    }
  }

  return picked.slice(0, limit);
}

async function resolveTechniqueImage(tag, apiCoverUrl) {
  if (apiCoverUrl) return apiCoverUrl;

  const loader = STATIC_IMAGES[String(tag).toLowerCase()];
  if (loader) {
    const module = await loader();
    return module.default;
  }

  return GENERIC_COVER;
}

export function resolveDiscoverCardImage(image, getImageUrl) {
  if (!image) return GENERIC_COVER;
  if (typeof image !== "string") return image;

  if (
    image.startsWith("http") ||
    image.startsWith("/storage") ||
    image.includes("/storage/")
  ) {
    return getImageUrl(image) || GENERIC_COVER;
  }

  return image;
}

async function fetchDiscoverCardsLegacy(axiosInstance, limit = 3) {
  let tags = FALLBACK_TAGS;

  try {
    const res = await axiosInstance.get("/marketplace/tags");
    if (res.data?.tags?.length) {
      tags = res.data.tags;
    }
  } catch {
    // Use fallback tags.
  }

  const featured = pickFeaturedTags(tags, limit);

  return Promise.all(
    featured.map(async (tag) => {
      let count = 0;
      let image = null;

      try {
        const res = await axiosInstance.get("/sketchbooks/by-technique", {
          params: { technique: tag, per_page: 1, sort: "popular" },
        });

        count = res.data?.meta?.total ?? 0;
        const first = res.data?.data?.[0];
        const cover = first?.cover_image || first?.cover?.image || null;
        image = await resolveTechniqueImage(tag, cover);
      } catch {
        image = await resolveTechniqueImage(tag, null);
      }

      return { key: tag, label: tag, count, image };
    }),
  );
}

export async function fetchDiscoverCards(axiosInstance, limit = 3) {
  try {
    const res = await axiosInstance.get("/landing/discover", {
      params: { limit },
    });

    if (res.data?.success && res.data?.cards?.length) {
      return Promise.all(
        res.data.cards.map(async (card) => ({
          key: card.key,
          label: card.label,
          count: card.count ?? 0,
          image: await resolveTechniqueImage(card.key, card.cover_image),
        })),
      );
    }
  } catch {
    // Fall back to legacy multi-request flow.
  }

  return fetchDiscoverCardsLegacy(axiosInstance, limit);
}
