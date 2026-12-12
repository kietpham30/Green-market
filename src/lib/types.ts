import type { Prisma } from "@prisma/client";

export type ListingCardData = Prisma.ListingGetPayload<{
  include: {
    images: true;
    category: true;
    type: true;
    supplier: { include: { company: true } };
  };
}>;

export type ListingDetailData = Prisma.ListingGetPayload<{
  include: {
    images: true;
    attributes: true;
    category: true;
    type: true;
    supplier: { include: { company: true } };
  };
}>;
