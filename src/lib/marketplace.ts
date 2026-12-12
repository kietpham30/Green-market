import "server-only";

import { Prisma } from "@prisma/client";
import { db } from "./db";

export const PAGE_SIZE = 12;

export type MarketplaceParams = {
  q?: string;
  category?: string;
  province?: string;
  minPrice?: string;
  maxPrice?: string;
  minQty?: string;
  page?: string;
};

function parseOptionalNumber(value?: string): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export async function searchListings(raw: MarketplaceParams) {
  const q = raw.q?.trim().slice(0, 120) || "";
  const category = raw.category?.trim() || "";
  const province = raw.province?.trim() || "";
  const minPrice = parseOptionalNumber(raw.minPrice);
  const maxPrice = parseOptionalNumber(raw.maxPrice);
  const minQty = parseOptionalNumber(raw.minQty);
  const page = Math.max(1, Math.floor(Number(raw.page) || 1));

  const conditions: Prisma.ListingWhereInput[] = [];

  if (q) {
    conditions.push({
      OR: [
        { title: { contains: q } },
        { description: { contains: q } },
        { applications: { contains: q } },
        { supplier: { company: { name: { contains: q } } } },
      ],
    });
  }
  if (category) {
    conditions.push({ category: { slug: category } });
  }
  if (province) {
    conditions.push({ province });
  }

  const hasPriceFilter = (minPrice != null && minPrice > 0) || (maxPrice != null && maxPrice > 0);
  if (hasPriceFilter) {
    conditions.push({
      OR: [
        {
          unit: "kg",
          price: {
            gte: minPrice ?? undefined,
            lte: maxPrice && maxPrice > 0 ? maxPrice : undefined,
          },
        },
        {
          unit: "tấn",
          price: {
            gte: minPrice ? Math.round(minPrice * 1000) : undefined,
            lte: maxPrice && maxPrice > 0 ? Math.round(maxPrice * 1000) : undefined,
          },
        },
      ],
    });
  }

  if (minQty != null && minQty > 0) {
    conditions.push({
      OR: [
        { unit: "tấn", quantity: { gte: minQty } },
        { unit: "kg", quantity: { gte: Math.round(minQty * 1000) } },
      ],
    });
  }

  const where: Prisma.ListingWhereInput = {
    status: "ACTIVE",
    moderationStatus: "VISIBLE",
    supplier: { isActive: true },
    ...(conditions.length ? { AND: conditions } : {}),
  };

  const [listings, total] = await Promise.all([
    db.listing.findMany({
      where,
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        category: true,
        type: true,
        supplier: { include: { company: true } },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    db.listing.count({ where }),
  ]);

  return {
    listings,
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function getMarketplaceCategories() {
  const [categories, groups] = await Promise.all([
    db.materialCategory.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.listing.groupBy({
      by: ["categoryId"],
      where: { status: "ACTIVE", moderationStatus: "VISIBLE" },
      _count: { _all: true },
    }),
  ]);

  const counts = new Map(groups.map((group) => [group.categoryId, group._count._all]));
  return categories.map((category) => ({
    ...category,
    listingCount: counts.get(category.id) ?? 0,
  }));
}

export async function getCategoriesWithTypes() {
  return db.materialCategory.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: {
      types: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function getLatestListings(limit = 8) {
  return db.listing.findMany({
    where: { status: "ACTIVE", moderationStatus: "VISIBLE", supplier: { isActive: true } },
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      category: true,
      type: true,
      supplier: { include: { company: true } },
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
}

export async function getHomeStats() {
  const [listingCount, verifiedCompanies, categoryCount] = await Promise.all([
    db.listing.count({ where: { status: "ACTIVE", moderationStatus: "VISIBLE" } }),
    db.company.count({ where: { verificationStatus: "VERIFIED" } }),
    db.materialCategory.count({ where: { isActive: true } }),
  ]);
  return { listingCount, verifiedCompanies, categoryCount };
}
