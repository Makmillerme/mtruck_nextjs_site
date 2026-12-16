'use server';

import db from '@/utils/db';
import {
  getAuthUser,
  getSession,
  getStaffUser,
  getUserRole,
  isAdminRole,
  isStaffRole,
  requireAdminMutation,
} from '@/utils/session';
import { redirect } from '@/i18n/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import {
  imageSchema,
  callbackInquirySchema,
  changePasswordSchema,
  partnershipInquirySchema,
  adminOrderSchema,
  adminCreateUserSchema,
  adminUpdateUserSchema,
  userRequestOrderSchema,
  productSchema,
  reviewSchema,
  updateAccountProfileSchema,
  validateWithZodSchema,
} from './schemas';
import {
  deleteAvatarImage,
  deleteImage,
  deleteImages,
  uploadAvatarImage,
  uploadImage,
  uploadProductImages,
} from './images';
import { PRODUCT_IMAGE_MAX } from '@/lib/catalog/product-image-limits';
import { assertProductCurrency } from '@/lib/finance/assert-product-currency';
import { parsePromoInput } from '@/lib/finance/promo';
import { auth } from '@/lib/auth';
import { cookies, headers } from 'next/headers';
import { revalidatePath, unstable_cache } from 'next/cache';
import { after } from 'next/server';
import { cache } from 'react';
import {
  CATALOG_CACHE_REVALIDATE_SECONDS,
  CATALOG_CACHE_TAGS,
} from '@/lib/catalog/cache-tags';
import { revalidatePublicCatalog } from '@/lib/catalog/cache';
import { ORDER_QUANTITY_MAX } from '@/lib/catalog/order-quantity';
import { resolveProductsAreUnique } from '@/lib/catalog/taxonomy';
import type { CatalogQuery, CatalogSort } from '@/utils/catalog-query';
import { catalogQueryToWhere } from '@/lib/catalog/public-filter';
import { fetchAllCardPreviewSpecKeys } from '@/lib/catalog/card-preview-keys';
import { buildProductListSelect } from '@/utils/product-list';
import {
  specsFromFormData,
  toPrismaSpecCreates,
} from '@/lib/catalog/product-specs';
import {
  applyFormationTemplates,
  mergeFormationIntoSpecs,
  resolveProductNameWithExtra,
} from '@/lib/catalog/display-group';
import {
  adminProductListInclude,
  adminProductSlimInclude,
  mapAdminProductRow,
  mapAdminProductSlimRow,
} from '@/lib/admin/product-row';
import {
  diffProductSpecs,
  isImageOrderUnchanged,
  type ImageOrderEntry,
} from '@/lib/admin/product-write';
import type { ActionState } from '@/utils/types';
import {
  adminOrderListInclude,
  mapAdminOrderRow,
} from '@/lib/admin/order-row';
import {
  adminUserListSelect,
  mapAdminUserRow,
} from '@/lib/admin/user-row';
import {
  deleteUserAdditionalPhone,
  rememberUserPhone,
  setUserPrimaryPhone,
} from '@/lib/user-phone';
import type { ProductAvailability, ProductStatus, Prisma } from '@prisma/client';

function parseImageOrder(raw: FormDataEntryValue | null): ImageOrderEntry[] {
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry): entry is ImageOrderEntry => {
      if (!entry || typeof entry !== 'object') return false;
      const t = (entry as { t?: string }).t;
      return t === 'e' || t === 'n' || t === 'c';
    });
  } catch {
    return [];
  }
}

const renderError = async (error: unknown): Promise<{ message: string }> => {
  console.error(error);
  const t = await getTranslations('Actions');
  return {
    message: t('error'),
  };
};

async function redirectLocalized(
  href:
    | "/"
    | "/products"
    | "/admin/products"
    | "/admin/sales"
    | "/admin/users"
    | "/account/orders"
    | `/admin/products?${string}`
): Promise<never> {
  const locale = await getLocale();
  redirect({ href, locale });
  throw new Error("Redirect failed");
}



async function productListSelectCached() {
  const keys = await fetchAllCardPreviewSpecKeys();
  return buildProductListSelect(keys);
}

/** Latest published products for homepage grid (no featured flag). */
export const fetchFeaturedProducts = async (take = 6) => {
  return unstable_cache(
    async () => {
      const select = await productListSelectCached();
      return db.product.findMany({
        where: {
          status: { in: ['PUBLISHED', 'RESERVED'] },
          archivedAt: null,
        },
        select,
        orderBy: { createdAt: 'desc' },
        take,
      });
    },
    ['featured-products-fx', String(take)],
    {
      revalidate: CATALOG_CACHE_REVALIDATE_SECONDS,
      tags: [CATALOG_CACHE_TAGS.root, CATALOG_CACHE_TAGS.products],
    }
  )();
};

async function fetchAllProductsUncached({
  search = "",
  sort = "newest",
  folders = [],
  facets = {},
  ranges = {},
  scopedFacets = {},
  scopedRanges = {},
  page = 1,
  pageSize = 10,
}: {
  search?: string;
  sort?: CatalogSort;
  folders?: string[];
  facets?: CatalogQuery["facets"];
  ranges?: CatalogQuery["ranges"];
  scopedFacets?: CatalogQuery["scopedFacets"];
  scopedRanges?: CatalogQuery["scopedRanges"];
  page?: number;
  pageSize?: number;
}) {
  const orderBy =
    sort === "price-asc"
      ? { price: "asc" as const }
      : sort === "price-desc"
        ? { price: "desc" as const }
        : sort === "name"
          ? { name: "asc" as const }
          : { createdAt: "desc" as const };

  const and = await catalogQueryToWhere({
    search,
    folders,
    facets,
    ranges,
    scopedFacets,
    scopedRanges,
  });

  const where = { AND: and };
  const skip = Math.max(0, (page - 1) * pageSize);
  const select = await productListSelectCached();

  const [products, total] = await Promise.all([
    db.product.findMany({
      where,
      select,
      orderBy,
      skip,
      take: pageSize,
    }),
    db.product.count({ where }),
  ]);

  return { products, total };
}

export const fetchAllProducts = async (args: {
  search?: string;
  sort?: CatalogSort;
  folders?: string[];
  facets?: CatalogQuery["facets"];
  ranges?: CatalogQuery["ranges"];
  scopedFacets?: CatalogQuery["scopedFacets"];
  scopedRanges?: CatalogQuery["scopedRanges"];
  page?: number;
  pageSize?: number;
}) => {
  const key = JSON.stringify({
    search: args.search ?? "",
    sort: args.sort ?? "newest",
    folders: args.folders ?? [],
    facets: args.facets ?? {},
    ranges: args.ranges ?? {},
    scopedFacets: args.scopedFacets ?? {},
    scopedRanges: args.scopedRanges ?? {},
    page: args.page ?? 1,
    pageSize: args.pageSize ?? 10,
  });
  return unstable_cache(
    () => fetchAllProductsUncached(args),
    ["catalog-products-fx", key],
    {
      revalidate: CATALOG_CACHE_REVALIDATE_SECONDS,
      tags: [CATALOG_CACHE_TAGS.root, CATALOG_CACHE_TAGS.products],
    }
  )();
};

/** Favorite ids for heart toggles. Pass `productIds` to avoid loading the full set. */
export const fetchUserFavoriteIds = async (productIds?: string[]) => {
  const session = await getSession();
  const userId = session?.user.id;
  if (!userId) {
    return {
      isAuthenticated: false as const,
      favoriteByProductId: new Map<string, string>(),
    };
  }
  if (productIds && productIds.length === 0) {
    return {
      isAuthenticated: true as const,
      favoriteByProductId: new Map<string, string>(),
    };
  }
  const rows = await db.favorite.findMany({
    where: {
      userId,
      ...(productIds ? { productId: { in: productIds } } : {}),
    },
    select: { id: true, productId: true },
  });
  return {
    isAuthenticated: true as const,
    favoriteByProductId: new Map(rows.map((row) => [row.productId, row.id])),
  };
};

async function fetchSingleProductUncached(productId: string) {
  return db.product.findUnique({
    where: {
      id: productId,
    },
    include: {
      taxonomyNode: { select: { id: true, name: true, slug: true } },
      images: { orderBy: { sortOrder: 'asc' } },
      specs: {
        include: {
          attribute: {
            select: {
              id: true,
              key: true,
              name: true,
              unit: true,
              sortOrder: true,
              type: true,
              textInput: true,
            },
          },
          option: { select: { id: true, label: true, slug: true } },
          selectedOptions: {
            include: {
              option: { select: { id: true, label: true, slug: true } },
            },
          },
        },
        orderBy: { attribute: { sortOrder: 'asc' } },
      },
    },
  });
}

export const fetchSingleProduct = async (productId: string) => {
  const product = await unstable_cache(
    () => fetchSingleProductUncached(productId),
    ['single-product', productId],
    {
      revalidate: CATALOG_CACHE_REVALIDATE_SECONDS,
      tags: [CATALOG_CACHE_TAGS.root, CATALOG_CACHE_TAGS.products],
    }
  )();
  if (!product || product.archivedAt) {
    return redirectLocalized('/products');
  }
  return product;
};

/** Same-folder published units for PDP related row (excludes current). */
export const fetchRelatedProducts = async ({
  productId,
  taxonomyNodeId,
  limit = 4,
}: {
  productId: string;
  taxonomyNodeId: string | null | undefined;
  limit?: number;
}) => {
  if (!taxonomyNodeId) return [];
  return unstable_cache(
    async () => {
      const select = await productListSelectCached();
      return db.product.findMany({
        where: {
          archivedAt: null,
          status: { in: ['PUBLISHED', 'RESERVED'] },
          taxonomyNodeId,
          id: { not: productId },
        },
        select,
        orderBy: { createdAt: 'desc' },
        take: limit,
      });
    },
    ['related-products-fx', productId, taxonomyNodeId, String(limit)],
    {
      revalidate: CATALOG_CACHE_REVALIDATE_SECONDS,
      tags: [CATALOG_CACHE_TAGS.root, CATALOG_CACHE_TAGS.products],
    }
  )();
};

const PRODUCT_STATUSES: ProductStatus[] = [
  'DRAFT',
  'PUBLISHED',
  'RESERVED',
  'SOLD',
];
const PRODUCT_AVAILABILITIES: ProductAvailability[] = [
  'IN_STOCK',
  'TRANSIT',
  'ON_ORDER',
];

export const createProductAction = async (
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> => {
  const { user } = await getStaffUser();
  try {
    const rawData = Object.fromEntries(formData);
    const taxonomyNodeId = String(formData.get('taxonomyNodeId') ?? '').trim();
    if (!taxonomyNodeId) {
      const catalogT = await getTranslations('CatalogAdmin');
      throw new Error(catalogT('productFolderRequired'));
    }
    const currencyCode = String(formData.get('currency') ?? '')
      .trim()
      .toUpperCase();
    const activeCurrency = currencyCode
      ? await db.currency.findFirst({
          where: { code: currencyCode, isActive: true },
          select: { code: true },
        })
      : null;
    if (!activeCurrency) {
      const adminT = await getTranslations('Admin');
      throw new Error(adminT('priceNeedsCurrency'));
    }
    let specCreates: ReturnType<typeof toPrismaSpecCreates> = [];
    const node = await db.taxonomyNode.findUnique({
      where: { id: taxonomyNodeId },
      select: { id: true },
    });
    if (!node) {
      const catalogT = await getTranslations('CatalogAdmin');
      throw new Error(catalogT('parentMissing'));
    }
    const parsed = await specsFromFormData(taxonomyNodeId, formData);
    const formation = await applyFormationTemplates(
      taxonomyNodeId,
      parsed.specs
    );
    const mergedSpecs = mergeFormationIntoSpecs(
      parsed.specs,
      formation.attributeTextValues
    );
    specCreates = toPrismaSpecCreates(mergedSpecs);
    // Name comes from the classic form input (template only auto-fills on the client).
    const formName = String(formData.get('name') ?? '').trim();
    if (formName) {
      rawData.name = formName;
    } else {
      const composedName =
        formation.name ??
        (await resolveProductNameWithExtra(taxonomyNodeId, mergedSpecs));
      if (composedName) rawData.name = composedName;
    }
    const validatedFields = validateWithZodSchema(productSchema, rawData);
    const files = formData
      .getAll('images')
      .filter((item): item is File => item instanceof File && item.size > 0);
    const legacy = formData.get('image');
    if (legacy instanceof File && legacy.size > 0 && files.length === 0) {
      files.push(legacy);
    }
    if (files.length > PRODUCT_IMAGE_MAX) {
      throw new Error(`Maximum ${PRODUCT_IMAGE_MAX} images allowed`);
    }
    for (const file of files) {
      validateWithZodSchema(imageSchema, { image: file });
    }
    const imageUrls = files.length ? await uploadProductImages(files) : [];
    const cover = imageUrls[0] ?? '/logo_mtruck.svg';
    const statusRaw = String(formData.get('status') ?? 'DRAFT');
    const availabilityRaw = String(formData.get('availability') ?? 'IN_STOCK');
    const status = PRODUCT_STATUSES.includes(statusRaw as ProductStatus)
      ? (statusRaw as ProductStatus)
      : 'DRAFT';
    const availability = PRODUCT_AVAILABILITIES.includes(
      availabilityRaw as ProductAvailability
    )
      ? (availabilityRaw as ProductAvailability)
      : 'IN_STOCK';

    const { generateUniqueProductCode } = await import("@/lib/codes");
    const productCode = await generateUniqueProductCode();
    const currency = await assertProductCurrency(
      validatedFields.currency ?? 'USD'
    );
    let promo: ReturnType<typeof parsePromoInput> = null;
    try {
      promo = parsePromoInput(formData.get('promo'));
    } catch {
      throw new Error('Invalid promo discount');
    }
    const created = await db.product.create({
      data: {
        name: validatedFields.name,
        price: validatedFields.price,
        currency,
        promoKind: promo?.kind ?? null,
        promoValue: promo?.value ?? null,
        description: validatedFields.description ?? "",
        image: cover,
        productCode,
        userId: user.id,
        taxonomyNodeId,
        status,
        availability,
        specs: specCreates.length ? { create: specCreates } : undefined,
        images: {
          create: imageUrls.map((url, sortOrder) => ({ url, sortOrder })),
        },
      },
      include: adminProductListInclude,
    });
    after(() => {
      revalidatePublicCatalog({ productId: created.id, scope: 'product' });
    });
    const t = await getTranslations('Admin');
    return {
      message: t('productSaved'),
      ok: true,
      product: mapAdminProductRow(created),
    };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const fetchAdminProducts = async (args?: {
  page?: number;
  pageSize?: number;
  q?: string;
  /** Sidebar root subtree (UUID ids). */
  subtreeIds?: string[] | null;
  folders?: string[];
  scopedFacets?: CatalogQuery["scopedFacets"];
  scopedRanges?: CatalogQuery["scopedRanges"];
}): Promise<{ items: ReturnType<typeof mapAdminProductSlimRow>[]; total: number }> => {
  await getStaffUser();
  const page = Math.max(1, args?.page ?? 1);
  const pageSize = Math.min(75, Math.max(1, args?.pageSize ?? 25));
  const skip = (page - 1) * pageSize;
  const q = args?.q?.trim() ?? "";
  const folders = args?.folders ?? [];
  const scopedFacets = args?.scopedFacets ?? {};
  const scopedRanges = args?.scopedRanges ?? {};
  const subtreeIds = args?.subtreeIds?.length
    ? [...args.subtreeIds]
    : null;

  const and = await catalogQueryToWhere(
    {
      search: q,
      folders,
      facets: {},
      ranges: {},
      scopedFacets,
      scopedRanges,
    },
    {
      requirePublished: false,
      taxonomyNodeIds: subtreeIds,
    }
  );
  const where = { AND: and };

  const [products, total] = await Promise.all([
    db.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
      include: adminProductSlimInclude,
    }),
    db.product.count({ where }),
  ]);

  return {
    items: products.map(mapAdminProductSlimRow),
    total,
  };
};

export const archiveProductAction = async (prevState: { productId: string }) => {
  const { productId } = prevState;
  try {
    await requireAdminMutation();
    await db.product.update({
      where: { id: productId },
      data: { archivedAt: new Date() },
    });
    revalidatePath('/admin/products');
    revalidatePath('/admin/archive');
    revalidatePublicCatalog({ productId, scope: 'product' });
    const t = await getTranslations('Actions');
    return { message: t('productArchived'), ok: true };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const restoreProductAction = async (prevState: { productId: string }) => {
  const { productId } = prevState;
  try {
    await requireAdminMutation();
    await db.product.update({
      where: { id: productId },
      data: { archivedAt: null },
    });
    revalidatePath('/admin/products');
    revalidatePath('/admin/archive');
    revalidatePublicCatalog({ productId, scope: 'product' });
    const t = await getTranslations('Actions');
    return { message: t('productRestored'), ok: true };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const deleteProductAction = async (prevState: { productId: string }) => {
  const { productId } = prevState;
  try {
    await requireAdminMutation();
    const existing = await db.product.findUnique({
      where: { id: productId },
      select: { id: true, image: true, archivedAt: true },
    });
    if (!existing?.archivedAt) {
      const t = await getTranslations('Admin');
      throw new Error(t('deleteOnlyFromArchive'));
    }
    const gallery = await db.productImage.findMany({
      where: { productId },
      select: { url: true },
    });
    const product = await db.product.delete({
      where: { id: productId },
    });
    const urls = new Set([product.image, ...gallery.map((item) => item.url)]);
    await deleteImages([...urls]);
    revalidatePath('/admin/products');
    revalidatePath('/admin/archive');
    revalidatePublicCatalog({ productId, scope: 'product' });
    const t = await getTranslations('Actions');
    return { message: t('productRemoved'), ok: true };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const fetchAdminProductDetails = async (productId: string) => {
  await getStaffUser();
  const product = await db.product.findUnique({
    where: {
      id: productId,
    },
  });
  if (!product) return redirectLocalized('/admin/products');
  return product;
};

export const updateProductAction = async (
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> => {
  await getStaffUser();
  try {
    const productId = String(formData.get('id') ?? '').trim();
    if (!productId) {
      throw new Error('Product id is required');
    }
    const existing = await db.product.findUnique({
      where: { id: productId },
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        specs: {
          include: {
            selectedOptions: { select: { optionId: true } },
          },
        },
      },
    });
    if (!existing) {
      const t = await getTranslations('Actions');
      return { message: t('error'), ok: false };
    }

    const rawData = Object.fromEntries(formData);
    const taxonomyNodeId = String(formData.get('taxonomyNodeId') ?? '').trim();
    if (!taxonomyNodeId) {
      const catalogT = await getTranslations('CatalogAdmin');
      throw new Error(catalogT('productFolderRequired'));
    }
    const node = await db.taxonomyNode.findUnique({
      where: { id: taxonomyNodeId },
      select: { id: true },
    });
    if (!node) {
      const catalogT = await getTranslations('CatalogAdmin');
      throw new Error(catalogT('parentMissing'));
    }
    const parsed = await specsFromFormData(taxonomyNodeId, formData);
    const formation = await applyFormationTemplates(
      taxonomyNodeId,
      parsed.specs
    );
    const previousTexts = new Map(
      existing.specs.map((spec) => [spec.attributeId, spec.textValue])
    );
    const mergedSpecs = mergeFormationIntoSpecs(
      parsed.specs,
      formation.attributeTextValues,
      previousTexts
    );
    const formName = String(formData.get('name') ?? '').trim();
    if (formName) {
      rawData.name = formName;
    } else {
      const composedName =
        formation.name ??
        (await resolveProductNameWithExtra(taxonomyNodeId, mergedSpecs));
      if (composedName) rawData.name = composedName;
    }
    const validatedFields = validateWithZodSchema(productSchema, rawData);
    const statusRaw =
      String(formData.get('status') ?? '').trim() || existing.status;
    const availabilityRaw =
      String(formData.get('availability') ?? '').trim() ||
      existing.availability;
    const status = PRODUCT_STATUSES.includes(statusRaw as ProductStatus)
      ? (statusRaw as ProductStatus)
      : existing.status;
    const availability = PRODUCT_AVAILABILITIES.includes(
      availabilityRaw as ProductAvailability
    )
      ? (availabilityRaw as ProductAvailability)
      : existing.availability;

    const files = formData
      .getAll('images')
      .filter((item): item is File => item instanceof File && item.size > 0);
    const imageOrderRaw = formData.get('imageOrder');
    const hasImageOrderField = typeof imageOrderRaw === 'string';
    const imageOrder = parseImageOrder(imageOrderRaw);
    const existingCount = existing.images.length;
    const projected = hasImageOrderField
      ? imageOrder.length
      : existingCount + files.length;
    if (projected > PRODUCT_IMAGE_MAX) {
      throw new Error(`Maximum ${PRODUCT_IMAGE_MAX} images allowed`);
    }
    for (const file of files) {
      validateWithZodSchema(imageSchema, { image: file });
    }

    const skipImages =
      hasImageOrderField &&
      isImageOrderUnchanged(
        existing.images.map((image) => image.id),
        imageOrder,
        files.length
      );

    let newUrls: string[] = [];
    if (!skipImages && files.length > 0) {
      newUrls = await uploadProductImages(files);
    }

    let cover = existing.image;
    const imageCreates: { url: string; sortOrder: number }[] = [];
    const imageSortUpdates: { id: string; sortOrder: number }[] = [];
    let imagesTouched = false;

    if (!skipImages && hasImageOrderField) {
      imagesTouched = true;
      const byId = new Map(existing.images.map((image) => [image.id, image]));
      const keptIds = new Set<string>();
      let newIdx = 0;
      let sortOrder = 0;
      for (const entry of imageOrder) {
        if (entry.t === 'e' && entry.id && byId.has(entry.id)) {
          const row = byId.get(entry.id)!;
          keptIds.add(row.id);
          if (row.sortOrder !== sortOrder) {
            imageSortUpdates.push({ id: row.id, sortOrder });
          }
          if (sortOrder === 0) cover = row.url;
          sortOrder += 1;
          continue;
        }
        if (entry.t === 'c' && existing.image) {
          imageCreates.push({ url: existing.image, sortOrder });
          if (sortOrder === 0) cover = existing.image;
          sortOrder += 1;
          continue;
        }
        if (entry.t === 'n') {
          const url = newUrls[newIdx++];
          if (!url) continue;
          imageCreates.push({ url, sortOrder });
          if (sortOrder === 0) cover = url;
          sortOrder += 1;
        }
      }
      const removed = existing.images.filter((image) => !keptIds.has(image.id));
      if (removed.length > 0) {
        await db.productImage.deleteMany({
          where: { id: { in: removed.map((image) => image.id) } },
        });
        await deleteImages(removed.map((image) => image.url));
      }
      if (imageSortUpdates.length > 0) {
        await db.$transaction(
          imageSortUpdates.map((row) =>
            db.productImage.update({
              where: { id: row.id },
              data: { sortOrder: row.sortOrder },
            })
          )
        );
      }
      if (sortOrder === 0 && imageCreates.length === 0) {
        cover = '/logo_mtruck.svg';
      }
    } else if (!skipImages && newUrls.length > 0) {
      imagesTouched = true;
      const startOrder = existing.images.length;
      for (let index = 0; index < newUrls.length; index += 1) {
        imageCreates.push({ url: newUrls[index]!, sortOrder: startOrder + index });
      }
      if (!existing.image && newUrls[0]) cover = newUrls[0];
    }

    const currency = await assertProductCurrency(
      validatedFields.currency ?? 'USD',
      existing.currency
    );
    const description = validatedFields.description ?? '';
    const data: Prisma.ProductUpdateInput = {};
    if (validatedFields.name !== existing.name) data.name = validatedFields.name;
    if (validatedFields.price !== existing.price) data.price = validatedFields.price;
    if (currency !== existing.currency) {
      data.currencyRef = { connect: { code: currency } };
    }
    let promo: ReturnType<typeof parsePromoInput> = null;
    try {
      promo = parsePromoInput(formData.get('promo'));
    } catch {
      throw new Error('Invalid promo discount');
    }
    const nextPromoKind = promo?.kind ?? null;
    const nextPromoValue = promo?.value ?? null;
    if (nextPromoKind !== existing.promoKind) data.promoKind = nextPromoKind;
    const existingPromo = existing.promoValue?.toString() ?? null;
    const nextPromoStr = nextPromoValue?.toString() ?? null;
    if (nextPromoStr !== existingPromo) {
      data.promoValue = nextPromoValue;
    }
    if (description !== existing.description) data.description = description;
    if (cover !== existing.image) data.image = cover;
    if (taxonomyNodeId !== (existing.taxonomyNodeId ?? '')) {
      data.taxonomyNode = { connect: { id: taxonomyNodeId } };
    }
    if (status !== existing.status) data.status = status;
    if (availability !== existing.availability) data.availability = availability;

    const existingForDiff = existing.specs.map((spec) => ({
      id: spec.id,
      attributeId: spec.attributeId,
      optionId: spec.optionId,
      numberValue: spec.numberValue,
      textValue: spec.textValue,
      booleanValue: spec.booleanValue,
      selectedOptionIds: spec.selectedOptions.map((row) => row.optionId),
    }));
    const specDiff = diffProductSpecs(existingForDiff, mergedSpecs);
    if (specDiff.changed) {
      if (specDiff.deleteIds.length > 0) {
        await db.productSpec.deleteMany({
          where: { id: { in: specDiff.deleteIds } },
        });
      }
      if (specDiff.updates.length > 0) {
        await db.$transaction(async (tx) => {
          for (const row of specDiff.updates) {
            await tx.productSpec.update({
              where: { id: row.id },
              data: row.data,
            });
            if (row.optionIds !== undefined) {
              await tx.productSpecOption.deleteMany({
                where: { productSpecId: row.id },
              });
              if (row.optionIds.length > 0) {
                await tx.productSpecOption.createMany({
                  data: row.optionIds.map((optionId) => ({
                    productSpecId: row.id,
                    optionId,
                  })),
                });
              }
            }
          }
        });
      }
      if (specDiff.creates.length > 0) {
        data.specs = { create: specDiff.creates };
      }
    }

    if (imageCreates.length > 0) {
      data.images = { create: imageCreates };
    }

    const needsProductUpdate =
      Object.keys(data).length > 0 || imagesTouched || specDiff.changed;
    if (needsProductUpdate && Object.keys(data).length > 0) {
      await db.product.update({ where: { id: productId }, data });
    } else if (needsProductUpdate) {
      // touch updatedAt when only side-table writes happened
      await db.product.update({
        where: { id: productId },
        data: { updatedAt: new Date() },
      });
    }

    const fresh = await db.product.findUniqueOrThrow({
      where: { id: productId },
      include: adminProductListInclude,
    });
    after(() => {
      revalidatePublicCatalog({ productId, scope: 'product' });
    });
    const t = await getTranslations('Admin');
    return {
      message: t('productSaved'),
      ok: true,
      product: mapAdminProductRow(fresh),
    };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};
export const updateProductImageAction = async (
  prevState: { message: string },
  formData: FormData
) => {
  await getStaffUser();
  try {
    const image = formData.get('image') as File;
    const productId = formData.get('id') as string;
    const oldImageUrl = formData.get('url') as string;

    const product = await db.product.findUnique({
      where: { id: productId },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!product) {
      const t = await getTranslations('Actions');
      return { message: t('error') };
    }

    const validatedFile = validateWithZodSchema(imageSchema, { image });
    const fullPath = await uploadImage(validatedFile.image);
    await deleteImage(oldImageUrl);
    const firstGallery = product.images[0];
    await db.$transaction([
      db.product.update({
        where: { id: productId },
        data: { image: fullPath },
      }),
      firstGallery
        ? db.productImage.update({
            where: { id: firstGallery.id },
            data: { url: fullPath },
          })
        : db.productImage.create({
            data: { productId, url: fullPath, sortOrder: 0 },
          }),
    ]);
    revalidatePath(`/admin/products/${productId}/edit`);
    revalidatePublicCatalog({ productId, scope: 'product' });
    const t = await getTranslations('Actions');
    return { message: t('imageUpdated') };
  } catch (error) {
    return renderError(error);
  }
};

export const fetchFavoriteId = async ({ productId }: { productId: string }) => {
  const session = await getSession();
  const userId = session?.user.id;
  if (!userId) return null;
  const favorite = await db.favorite.findUnique({
    where: {
      userId_productId: { userId, productId },
    },
    select: {
      id: true,
    },
  });
  return favorite?.id || null;
};

export const toggleFavoriteAction = async (prevState: {
  productId: string;
  favoriteId: string | null;
  pathname: string;
}) => {
  const user = await getAuthUser();
  const { productId, favoriteId, pathname } = prevState;

  try {
    let nextFavoriteId: string | null = null;
    if (favoriteId) {
      await db.favorite.delete({
        where: {
          id: favoriteId,
        },
      });
    } else {
      const created = await db.favorite.create({
        data: {
          productId,
          userId: user.id,
        },
        select: { id: true },
      });
      nextFavoriteId = created.id;
    }
    revalidatePath(pathname);
    revalidatePath('/account');
    const t = await getTranslations('Actions');
    return {
      message: favoriteId ? t('removedFromFavorites') : t('addedToFavorites'),
      ok: true as const,
      favoriteId: nextFavoriteId,
    };
  } catch (error) {
    return { ...(await renderError(error)), ok: false as const };
  }
};

/** Removes every favorite for the signed-in user. */
export const clearAllUserFavoritesAction = async (): Promise<{
  message: string;
  ok: boolean;
}> => {
  const user = await getAuthUser();
  try {
    await db.favorite.deleteMany({
      where: { userId: user.id },
    });
    revalidatePath('/account');
    revalidatePath('/account/favorites');
    const t = await getTranslations('Actions');
    return { message: t('favoritesCleared'), ok: true };
  } catch (error) {
    return { ...(await renderError(error)), ok: false };
  }
};

const ACCOUNT_FAVORITES_TAKE = 100;

export const fetchUserFavorites = async () => {
  const user = await getAuthUser();
  const select = await productListSelectCached();
  const favorites = await db.favorite.findMany({
    where: {
      userId: user.id,
      product: { archivedAt: null },
    },
    include: {
      product: { select },
    },
    orderBy: { createdAt: 'desc' },
    take: ACCOUNT_FAVORITES_TAKE,
  });
  return favorites;
};

export const createReviewAction = async (
  prevState: { message: string },
  formData: FormData
) => {
  const user = await getAuthUser();
  try {
    const rawData = Object.fromEntries(formData);
    const validatedFields = validateWithZodSchema(reviewSchema, rawData);
    const existing = await db.review.findUnique({
      where: {
        userId_productId: {
          userId: user.id,
          productId: validatedFields.productId,
        },
      },
      select: { id: true },
    });
    if (existing) {
      const t = await getTranslations('Actions');
      return { message: t('reviewAlreadyExists') };
    }
    await db.review.create({
      data: {
        ...validatedFields,
        authorImageUrl: validatedFields.authorImageUrl || user.image || '',
        userId: user.id,
      },
    });
    revalidatePath(`/products/${validatedFields.productId}`);
    const t = await getTranslations('Actions');
    return { message: t('reviewSubmitted') };
  } catch (error) {
    return renderError(error);
  }
};

export const submitPartnershipInquiryAction = async (
  prevState: { message: string },
  formData: FormData
) => {
  try {
    validateWithZodSchema(partnershipInquirySchema, {
      name: formData.get('name'),
      email: formData.get('email'),
      company: formData.get('company'),
      message: formData.get('message'),
    });
    const t = await getTranslations('Actions');
    return { message: t('partnershipSubmitted') };
  } catch (error) {
    return renderError(error);
  }
};

export const submitCallbackInquiryAction = async (
  prevState: { message: string },
  formData: FormData
) => {
  try {
    const session = await getSession();
    let phoneRaw = String(formData.get('phone') ?? '').trim();
    if (!phoneRaw && session?.user?.id) {
      const profile = await db.user.findUnique({
        where: { id: session.user.id },
        select: { phone: true },
      });
      phoneRaw = profile?.phone?.trim() || '';
    }
    const data = validateWithZodSchema(callbackInquirySchema, {
      phone: phoneRaw,
      productId: formData.get('productId') ?? '',
      productName: formData.get('productName') ?? '',
      productCode: formData.get('productCode') ?? '',
      note: formData.get('note') ?? '',
    });
    const productId = data.productId?.trim() || null;
    let productName = data.productName?.trim() || null;
    let productCode = data.productCode?.trim() || null;
    const note = data.note?.trim() || null;
    if (productId) {
      const product = await db.product.findUnique({
        where: { id: productId },
        select: { id: true, name: true, productCode: true },
      });
      if (product) {
        productName = product.name;
        productCode = product.productCode;
      }
    }
    const inquiry = await db.callbackInquiry.create({
      data: {
        phone: data.phone,
        productId: productId,
        productName,
        productCode,
        note,
      },
    });
    if (session?.user?.id) {
      await rememberUserPhone(session.user.id, data.phone);
    }
    const { publishInquiryCreated } = await import(
      "@/lib/realtime/pusher-server"
    );
    await publishInquiryCreated({
      id: inquiry.id,
      phone: inquiry.phone,
      productName: inquiry.productName,
      productCode: inquiry.productCode,
      createdAt: inquiry.createdAt.toISOString(),
    });
    revalidatePath('/admin/sales/inquiries');
    const t = await getTranslations('Actions');
    return { message: t('callbackSubmitted'), ok: true as const };
  } catch (error) {
    return { ...(await renderError(error)), ok: false as const };
  }
};

export const fetchAdminCallbackInquiries = async () => {
  await getStaffUser();
  return db.callbackInquiry.findMany({
    where: { archivedAt: null },
    orderBy: { createdAt: 'desc' },
    include: {
      product: { select: { id: true, name: true, productCode: true } },
    },
  });
};

export const countUnreadCallbackInquiries = async () => {
  await getStaffUser();
  return db.callbackInquiry.count({
    where: { archivedAt: null, readAt: null },
  });
};

export const fetchRecentUnreadCallbackInquiries = async (limit = 5) => {
  await getStaffUser();
  return db.callbackInquiry.findMany({
    where: { archivedAt: null, readAt: null },
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: {
      id: true,
      phone: true,
      productName: true,
      productCode: true,
      createdAt: true,
    },
  });
};

export type StaffNavbarNotificationItem = {
  id: string;
  kind: 'inquiry' | 'vehicle-request';
  phone: string;
  productName: string | null;
  productCode: string | null;
  createdAt: Date;
};

/** Unread callback inquiries + unread USER REQUEST orders. */
export const loadNavbarStaffNotifications = cache(async () => {
  await getStaffUser();
  const requestWhere = {
    archivedAt: null as null,
    kind: 'REQUEST' as const,
    origin: 'USER' as const,
    readAt: null as null,
  };
  const [inquiryCount, requestCount] = await Promise.all([
    db.callbackInquiry.count({
      where: { archivedAt: null, readAt: null },
    }),
    db.order.count({ where: requestWhere }),
  ]);
  const count = inquiryCount + requestCount;
  if (count === 0) {
    return { count: 0, items: [] as StaffNavbarNotificationItem[] };
  }
  const [inquiries, requests] = await Promise.all([
    inquiryCount > 0
      ? db.callbackInquiry.findMany({
          where: { archivedAt: null, readAt: null },
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: {
            id: true,
            phone: true,
            productName: true,
            productCode: true,
            createdAt: true,
          },
        })
      : Promise.resolve([]),
    requestCount > 0
      ? db.order.findMany({
          where: requestWhere,
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: {
            id: true,
            note: true,
            createdAt: true,
            user: { select: { phone: true, name: true } },
          },
        })
      : Promise.resolve([]),
  ]);
  const items: StaffNavbarNotificationItem[] = [
    ...inquiries.map((row) => ({
      id: row.id,
      kind: 'inquiry' as const,
      phone: row.phone,
      productName: row.productName,
      productCode: row.productCode,
      createdAt: row.createdAt,
    })),
    ...requests.map((row) => ({
      id: row.id,
      kind: 'vehicle-request' as const,
      phone: row.user.phone?.trim() || row.user.name,
      productName: row.note?.trim() || null,
      productCode: null,
      createdAt: row.createdAt,
    })),
  ]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 5);
  return { count, items };
});

export const markCallbackInquiriesReadAction = async () => {
  try {
    await getStaffUser();
    await db.callbackInquiry.updateMany({
      where: { archivedAt: null, readAt: null },
      data: { readAt: new Date() },
    });
    // Defer revalidation so concurrent soft-nav is not raced/reverted (Next 16.3.1).
    after(() => {
      revalidatePath('/admin/sales/inquiries');
      revalidatePath('/', 'layout');
    });
    return { ok: true as const, message: '' };
  } catch (error) {
    return { ...(await renderError(error)), ok: false as const };
  }
};

/** Mark one USER REQUEST notification as read (navbar / sales sheet). */
export const markOrderRequestReadAction = async (orderId: string) => {
  try {
    await getStaffUser();
    const id = orderId.trim();
    if (!id) return { ok: false as const, message: '' };
    await db.order.updateMany({
      where: {
        id,
        kind: 'REQUEST',
        origin: 'USER',
        archivedAt: null,
        readAt: null,
      },
      data: { readAt: new Date() },
    });
    after(() => {
      revalidatePath('/admin/sales');
      revalidatePath('/', 'layout');
    });
    return { ok: true as const, message: '' };
  } catch (error) {
    return { ...(await renderError(error)), ok: false as const };
  }
};

export const updateCallbackInquiryStatusAction = async (
  prevState: { message: string },
  formData: FormData
) => {
  try {
    await getStaffUser();
    const id = String(formData.get('id') ?? '').trim();
    const status = String(formData.get('status') ?? '').trim();
    if (!id || !['NEW', 'IN_PROGRESS', 'CLOSED'].includes(status)) {
      throw new Error('Invalid inquiry update');
    }
    await db.callbackInquiry.update({
      where: { id },
      data: {
        status: status as 'NEW' | 'IN_PROGRESS' | 'CLOSED',
        readAt: new Date(),
      },
    });
    revalidatePath('/admin/sales/inquiries');
    const t = await getTranslations('Admin');
    return { message: t('productSaved'), ok: true as const };
  } catch (error) {
    return { ...(await renderError(error)), ok: false as const };
  }
};

export const fetchProductReviews = async (productId: string) => {
  const reviews = await db.review.findMany({
    where: {
      productId,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
  return reviews;
};
export const fetchProductRating = async (productId: string) => {
  const result = await db.review.groupBy({
    by: ['productId'],
    _avg: {
      rating: true,
    },
    _count: {
      rating: true,
    },
    where: { productId },
  });
  return {
    rating: result[0]?._avg.rating?.toFixed(1) ?? 0,
    count: result[0]?._count.rating ?? 0,
  };
};

export const fetchProductReviewsByUser = async () => {
  const user = await getAuthUser();
  const reviews = await db.review.findMany({
    where: {
      userId: user.id,
    },
    select: {
      id: true,
      rating: true,
      comment: true,
      product: {
        select: {
          image: true,
          name: true,
        },
      },
    },
  });
  return reviews;
};
export const deleteReviewAction = async (prevState: { reviewId: string }) => {
  const { reviewId } = prevState;
  const user = await getAuthUser();
  try {
    await db.review.delete({
      where: {
        id: reviewId,
        userId: user.id,
      },
    });
    revalidatePath('/reviews');
    const t = await getTranslations('Actions');
    return { message: t('reviewDeleted') };
  } catch (error) {
    return renderError(error);
  }
};
export const findExistingReview = async (userId: string, productId: string) => {
  return db.review.findUnique({
    where: {
      userId_productId: { userId, productId },
    },
  });
};

const fetchProduct = async (productId: string) => {
  const product = await db.product.findUnique({
    where: {
      id: productId,
    },
  });
  if (!product) {
    throw new Error('Product not found');
  }
  return product;
};

export const fetchOpenCatalogOrderForProduct = async ({
  productId,
  userId,
}: {
  productId: string;
  userId: string;
}) => {
  return db.order.findFirst({
    where: {
      userId,
      productId,
      kind: 'CATALOG',
      archivedAt: null,
      status: { in: ['NEW', 'IN_PROGRESS'] },
    },
    select: { id: true, products: true },
  });
};

export const createCatalogOrderAction = async (
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> => {
  const user = await getAuthUser();
  try {
    const productId = String(formData.get('productId') ?? '').trim();
    if (!productId) {
      throw new Error('Product id is required');
    }
    const product = await fetchProduct(productId);
    const openOrder = await fetchOpenCatalogOrderForProduct({
      productId: product.id,
      userId: user.id,
    });
    if (openOrder) {
      const t = await getTranslations('Actions');
      return { message: t('orderAlreadyOpen'), ok: false };
    }
    const unique = await resolveProductsAreUnique(product.taxonomyNodeId);
    const rawQty = Number(formData.get('quantity'));
    let quantity = 1;
    if (!unique && Number.isFinite(rawQty)) {
      quantity = Math.min(
        ORDER_QUANTITY_MAX,
        Math.max(1, Math.trunc(rawQty))
      );
    }
    const order = await db.order.create({
      data: {
        userId: user.id,
        email: user.email,
        kind: 'CATALOG',
        status: 'NEW',
        origin: 'USER',
        productId: product.id,
        products: quantity,
        orderTotal: product.price * quantity,
        tax: 0,
        shipping: 0,
        isPaid: false,
      },
    });
    revalidatePath('/account/orders');
    revalidatePath('/admin/sales');
    // Flash cookie survives the Server Action soft-refresh remount so the
    // PDP can reopen the order-added Sheet (client state is wiped).
    const jar = await cookies();
    jar.set('mtruck-order-added', product.id, {
      path: '/',
      maxAge: 120,
      sameSite: 'lax',
      httpOnly: false,
    });
    return { message: '', ok: true, orderId: order.id };
  } catch (error) {
    return { ...(await renderError(error)), ok: false };
  }
};

const ACCOUNT_ORDERS_TAKE = 100;

export const fetchUserOrders = async () => {
  const user = await getAuthUser();
  const orders = await db.order.findMany({
    where: {
      userId: user.id,
      archivedAt: null,
      // REQUEST leads are inquiries, not cabinet order cards
      kind: 'CATALOG',
    },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          image: true,
          productCode: true,
          price: true,
          taxonomyNodeId: true,
        },
      },
      taxonomyNode: {
        select: { id: true, name: true },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: ACCOUNT_ORDERS_TAKE,
  });

  const productIds = [
    ...new Set(
      orders
        .map((order) => order.productId)
        .filter((id): id is string => Boolean(id))
    ),
  ];

  const favorites =
    productIds.length > 0
      ? await db.favorite.findMany({
          where: {
            userId: user.id,
            productId: { in: productIds },
          },
          select: { id: true, productId: true },
        })
      : [];

  const favoriteByProductId = new Map(
    favorites.map((favorite) => [favorite.productId, favorite.id])
  );

  return orders.map((order) => ({
    ...order,
    favoriteId: order.productId
      ? (favoriteByProductId.get(order.productId) ?? null)
      : null,
  }));
};

export const createUserRequestOrderAction = async (
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> => {
  const user = await getAuthUser();
  try {
    const data = validateWithZodSchema(
      userRequestOrderSchema,
      Object.fromEntries(formData)
    );
    const profile = await db.user.findUnique({
      where: { id: user.id },
      select: { phone: true },
    });
    const phoneInput = String(formData.get('phone') ?? '').trim();
    let phone = profile?.phone?.trim() || '';
    if (!phone) {
      const phoneData = validateWithZodSchema(
        callbackInquirySchema.pick({ phone: true }),
        { phone: formData.get('phone') }
      );
      phone = phoneData.phone;
      await rememberUserPhone(user.id, phone);
    } else if (phoneInput) {
      phone = phoneInput;
      await rememberUserPhone(user.id, phoneInput);
    }

    // Free-form product request = inquiry (заявка), not an Order card.
    const inquiry = await db.callbackInquiry.create({
      data: {
        phone,
        productId: null,
        productName: null,
        productCode: null,
        note: data.note,
      },
    });

    const { publishInquiryCreated } = await import(
      '@/lib/realtime/pusher-server'
    );
    await publishInquiryCreated({
      id: inquiry.id,
      phone: inquiry.phone,
      productName: inquiry.productName,
      productCode: inquiry.productCode,
      createdAt: inquiry.createdAt.toISOString(),
    });

    revalidatePath('/account');
    revalidatePath('/admin/sales/inquiries');
    const t = await getTranslations('Actions');
    return { message: t('orderCreated'), ok: true };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const updateUserOrderAction = async (
  prevState: { message: string },
  formData: FormData
): Promise<{ message: string }> => {
  const user = await getAuthUser();
  try {
    const orderId = String(formData.get('orderId') ?? '').trim();
    if (!orderId) {
      throw new Error('Order id is required');
    }
    const existing = await db.order.findFirst({
      where: { id: orderId, userId: user.id },
    });
    if (!existing) {
      throw new Error('Order not found');
    }
    if (existing.status !== 'NEW') {
      const t = await getTranslations('Actions');
      return { message: t('orderLocked') };
    }
    const note = String(formData.get('note') ?? '').trim().slice(0, 2000);
    if (existing.kind === 'REQUEST') {
      const data = validateWithZodSchema(
        userRequestOrderSchema,
        Object.fromEntries(formData)
      );
      await db.order.update({
        where: { id: existing.id },
        data: {
          taxonomyNodeId: null,
          note: data.note,
        },
      });
    } else {
      await db.order.update({
        where: { id: existing.id },
        data: { note: note || null },
      });
    }
    revalidatePath('/account/orders');
    revalidatePath('/admin/sales');
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message };
    }
    return renderError(error);
  }
  return redirectLocalized('/account/orders');
};

export const updateCatalogOrderQuantityAction = async (
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> => {
  const user = await getAuthUser();
  try {
    const orderId = String(formData.get('orderId') ?? '').trim();
    const rawQty = Number(formData.get('quantity'));
    if (!orderId || !Number.isFinite(rawQty)) {
      throw new Error('Invalid quantity');
    }
    const t = await getTranslations('Actions');
    const order = await db.order.findFirst({
      where: { id: orderId, userId: user.id, archivedAt: null },
      include: {
        product: {
          select: { id: true, price: true, taxonomyNodeId: true },
        },
      },
    });
    if (!order) throw new Error('Order not found');
    if (order.kind !== 'CATALOG' || !order.product) {
      return { message: t('orderQtyNotAllowed'), ok: false };
    }
    if (order.status !== 'NEW' && order.status !== 'IN_PROGRESS') {
      return { message: t('orderLocked'), ok: false };
    }
    const unique = await resolveProductsAreUnique(order.product.taxonomyNodeId);
    let quantity = Math.trunc(rawQty);
    if (unique) {
      quantity = 1;
    } else {
      quantity = Math.min(
        ORDER_QUANTITY_MAX,
        Math.max(1, quantity)
      );
    }
    const orderTotal = order.product.price * quantity;
    await db.order.update({
      where: { id: order.id },
      data: { products: quantity, orderTotal },
    });
    // Do not revalidate /account here — optimistic qty UI must not flash
    // back to an intermediate RSC payload while the user keeps clicking.
    revalidatePath('/admin/sales');
    return { message: '', ok: true };
  } catch (error) {
    return { ...(await renderError(error)), ok: false };
  }
};

export const deleteUserOrderAction = async (prevState: {
  orderId: string;
}) => {
  const user = await getAuthUser();
  const { orderId } = prevState;
  try {
    const existing = await db.order.findFirst({
      where: { id: orderId, userId: user.id },
      select: { id: true, status: true },
    });
    if (!existing) {
      throw new Error('Order not found');
    }
    if (existing.status !== 'NEW') {
      const t = await getTranslations('Actions');
      return { message: t('orderLocked'), ok: false as const };
    }
    await db.order.delete({ where: { id: existing.id } });
    revalidatePath('/account');
    revalidatePath('/account/orders');
    revalidatePath('/admin/sales');
    revalidatePath('/products');
    const t = await getTranslations('Actions');
    return { message: t('orderRemoved'), ok: true as const };
  } catch (error) {
    return { ...(await renderError(error)), ok: false as const };
  }
};

/** Deletes every NEW order the user can still cancel (same rule as single delete). */
export const deleteAllDeletableUserOrdersAction = async (): Promise<{
  message: string;
  ok: boolean;
}> => {
  const user = await getAuthUser();
  try {
    await db.order.deleteMany({
      where: {
        userId: user.id,
        status: 'NEW',
        archivedAt: null,
      },
    });
    revalidatePath('/account');
    revalidatePath('/account/orders');
    revalidatePath('/admin/sales');
    const t = await getTranslations('Actions');
    return { message: t('ordersCleared'), ok: true };
  } catch (error) {
    return { ...(await renderError(error)), ok: false };
  }
};

export const fetchAdminOrders = async () => {
  await getStaffUser();

  const orders = await db.order.findMany({
    where: { archivedAt: null },
    include: adminOrderListInclude,
    orderBy: {
      createdAt: 'desc',
    },
  });
  return orders.map(mapAdminOrderRow);
};

export const fetchAdminOrderFormOptions = async () => {
  const { role: actorRole } = await getStaffUser();
  const [users, products] = await Promise.all([
    db.user.findMany({
      where: {
        archivedAt: null,
        ...(isAdminRole(actorRole) ? {} : { role: { not: 'ADMIN' as const } }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        userCode: true,
      },
      orderBy: { email: 'asc' },
    }),
    db.product.findMany({
      where: { archivedAt: null },
      select: {
        id: true,
        name: true,
        price: true,
        productCode: true,
        status: true,
      },
      orderBy: { updatedAt: 'desc' },
    }),
  ]);
  return { users, products };
};

export const createAdminOrderAction = async (
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> => {
  await getStaffUser();
  try {
    const raw = Object.fromEntries(formData);
    const data = validateWithZodSchema(adminOrderSchema, {
      ...raw,
      isPaid: formData.get('isPaid') === 'on',
    });
    const user = await db.user.findUnique({
      where: { id: data.userId },
      select: { id: true, email: true, archivedAt: true },
    });
    if (!user || user.archivedAt) {
      throw new Error('User not found');
    }
    let productId: string | null = data.productId || null;
    let orderTotal = data.orderTotal;
    let productsCount = data.products;
    if (productId) {
      const product = await db.product.findUnique({
        where: { id: productId },
        select: { id: true, price: true },
      });
      if (!product) {
        throw new Error('Product not found');
      }
      if (!orderTotal) {
        orderTotal = product.price;
      }
      if (!productsCount) {
        productsCount = 1;
      }
    } else {
      productId = null;
    }
    const created = await db.order.create({
      data: {
        userId: user.id,
        email: user.email,
        kind: 'CATALOG',
        status: 'NEW',
        origin: 'ADMIN',
        productId,
        products: productsCount,
        orderTotal,
        tax: data.tax,
        shipping: data.shipping,
        isPaid: data.isPaid,
      },
      include: adminOrderListInclude,
    });
    revalidatePath('/admin/sales');
    revalidatePath('/account/orders');
    const t = await getTranslations('Actions');
    return {
      message: t('orderCreated'),
      ok: true,
      order: mapAdminOrderRow(created),
    };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const updateAdminOrderAction = async (
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> => {
  await getStaffUser();
  try {
    const orderId = String(formData.get('orderId') ?? '').trim();
    if (!orderId) {
      throw new Error('Order id is required');
    }
    const raw = Object.fromEntries(formData);
    const data = validateWithZodSchema(adminOrderSchema, {
      ...raw,
      isPaid: formData.get('isPaid') === 'on',
    });
    const user = await db.user.findUnique({
      where: { id: data.userId },
      select: { id: true, email: true, archivedAt: true },
    });
    if (!user || user.archivedAt) {
      throw new Error('User not found');
    }
    let productId: string | null = data.productId || null;
    if (productId) {
      const product = await db.product.findUnique({
        where: { id: productId },
        select: { id: true },
      });
      if (!product) {
        throw new Error('Product not found');
      }
    } else {
      productId = null;
    }
    const updated = await db.order.update({
      where: { id: orderId },
      data: {
        userId: user.id,
        email: user.email,
        productId,
        products: data.products,
        orderTotal: data.orderTotal,
        tax: data.tax,
        shipping: data.shipping,
        isPaid: data.isPaid,
      },
      include: adminOrderListInclude,
    });
    revalidatePath('/admin/sales');
    revalidatePath('/account/orders');
    const t = await getTranslations('Actions');
    return {
      message: t('orderUpdated'),
      ok: true,
      order: mapAdminOrderRow(updated),
    };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const archiveAdminOrderAction = async (prevState: {
  orderId: string;
}) => {
  const { orderId } = prevState;
  try {
    await requireAdminMutation();
    await db.order.update({
      where: { id: orderId },
      data: { archivedAt: new Date() },
    });
    revalidatePath('/admin/sales');
    revalidatePath('/admin/archive');
    revalidatePath('/account/orders');
    const t = await getTranslations('Actions');
    return { message: t('orderArchived'), ok: true };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const restoreAdminOrderAction = async (prevState: {
  orderId: string;
}) => {
  const { orderId } = prevState;
  try {
    await requireAdminMutation();
    await db.order.update({
      where: { id: orderId },
      data: { archivedAt: null },
    });
    revalidatePath('/admin/sales');
    revalidatePath('/admin/archive');
    revalidatePath('/account/orders');
    const t = await getTranslations('Actions');
    return { message: t('orderRestored'), ok: true };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const deleteAdminOrderAction = async (prevState: {
  orderId: string;
}) => {
  const { orderId } = prevState;
  try {
    await requireAdminMutation();
    const existing = await db.order.findUnique({
      where: { id: orderId },
      select: { id: true, archivedAt: true },
    });
    if (!existing?.archivedAt) {
      const t = await getTranslations('Admin');
      throw new Error(t('deleteOnlyFromArchive'));
    }
    await db.order.delete({ where: { id: orderId } });
    revalidatePath('/admin/sales');
    revalidatePath('/admin/archive');
    revalidatePath('/account/orders');
    const t = await getTranslations('Actions');
    return { message: t('orderRemoved'), ok: true };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const userHasCredentialAccount = async () => {
  const user = await getAuthUser();
  const account = await db.account.findFirst({
    where: {
      userId: user.id,
      providerId: 'credential',
    },
    select: { id: true },
  });
  return Boolean(account);
};

export const updateAccountProfileAction = async (
  prevState: { message: string },
  formData: FormData
) => {
  const user = await getAuthUser();
  try {
    const raw = Object.fromEntries(formData);
    const { name, phone } = validateWithZodSchema(
      updateAccountProfileSchema,
      raw
    );
    await auth.api.updateUser({
      body: { name },
      headers: await headers(),
    });
    await setUserPrimaryPhone(user.id, phone || null);
    revalidatePath('/account');
    revalidatePath('/account/settings');
    const t = await getTranslations('Actions');
    return { message: t('profileUpdated') };
  } catch (error) {
    return renderError(error);
  }
};

export const changePasswordAction = async (
  prevState: { message: string },
  formData: FormData
) => {
  await getAuthUser();
  try {
    const hasCredential = await userHasCredentialAccount();
    if (!hasCredential) {
      const t = await getTranslations('AccountCabinet');
      return { message: t('passwordUnavailable') };
    }
    const raw = Object.fromEntries(formData);
    const { currentPassword, newPassword } = validateWithZodSchema(
      changePasswordSchema,
      raw
    );
    await auth.api.changePassword({
      body: {
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      },
      headers: await headers(),
    });
    const t = await getTranslations('Actions');
    return { message: t('passwordUpdated') };
  } catch (error) {
    return renderError(error);
  }
};

export const updateAvatarAction = async (
  prevState: { message: string },
  formData: FormData
) => {
  const user = await getAuthUser();
  try {
    const file = formData.get('image') as File;
    const validatedFile = validateWithZodSchema(imageSchema, { image: file });
    const fullPath = await uploadAvatarImage(validatedFile.image);
    const previousImage = user.image;
    await auth.api.updateUser({
      body: { image: fullPath },
      headers: await headers(),
    });
    if (previousImage) {
      await deleteAvatarImage(previousImage);
    }
    revalidatePath('/account');
    revalidatePath('/account/settings');
    const t = await getTranslations('Actions');
    return { message: t('avatarUpdated') };
  } catch (error) {
    return renderError(error);
  }
};



export const fetchAdminUsers = async () => {
  const { role: actorRole } = await getStaffUser();
  return db.user.findMany({
    where: {
      archivedAt: null,
      ...(isAdminRole(actorRole) ? {} : { role: { not: 'ADMIN' as const } }),
    },
    select: adminUserListSelect,
    orderBy: { createdAt: 'desc' },
  });
};

export const fetchAdminUserById = async (userId: string) => {
  const { role: actorRole } = await getStaffUser();
  const user = await db.user.findUnique({
    where: { id: userId },
    select: adminUserListSelect,
  });
  if (!user) return null;
  if (!isAdminRole(actorRole) && user.role === 'ADMIN') return null;
  return user;
};

export const createAdminUserAction = async (
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> => {
  const { user: actor } = await getStaffUser();
  try {
    const raw = Object.fromEntries(formData);
    const data = validateWithZodSchema(adminCreateUserSchema, raw);
    const actorRole = await getUserRole(actor.id);
    const role =
      isAdminRole(actorRole) && data.role ? data.role : 'USER';
    const email = data.email.toLowerCase();
    const existing = await db.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existing) {
      const t = await getTranslations('Admin');
      throw new Error(t('userEmailExists'));
    }
    const { hashPassword } = await import('better-auth/crypto');
    const { generateId } = await import('@better-auth/core/utils/id');
    const { generateUniqueUserCode } = await import('@/lib/codes');
    const userId = generateId();
    const userCode = await generateUniqueUserCode();
    const now = new Date();
    const created = await db.user.create({
      data: {
        id: userId,
        name: data.name,
        email,
        emailVerified: false,
        phone: data.phone || null,
        userCode,
        role,
        createdAt: now,
        updatedAt: now,
        accounts: {
          create: {
            id: generateId(),
            accountId: userId,
            providerId: 'credential',
            issuer: 'local:credential',
            password: await hashPassword(data.password),
            createdAt: now,
            updatedAt: now,
          },
        },
      },
      select: adminUserListSelect,
    });
    after(() => {
      revalidatePath('/admin/users');
    });
    const t = await getTranslations('Admin');
    return {
      message: t('productSaved'),
      ok: true,
      user: mapAdminUserRow(created),
    };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const updateAdminUserAction = async (
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> => {
  const { user: actor } = await getStaffUser();
  try {
    const raw = Object.fromEntries(formData);
    const data = validateWithZodSchema(adminUpdateUserSchema, raw);
    const actorRole = await getUserRole(actor.id);
    const email = data.email.toLowerCase();
    const clash = await db.user.findFirst({
      where: { email, NOT: { id: data.id } },
      select: { id: true },
    });
    if (clash) {
      const t = await getTranslations('Admin');
      throw new Error(t('userEmailExists'));
    }
    const existing = await db.user.findUnique({
      where: { id: data.id },
      select: { role: true },
    });
    if (!existing) {
      const t = await getTranslations('Actions');
      return { message: t('error'), ok: false };
    }
    if (
      !isAdminRole(actorRole) &&
      (existing.role === 'ADMIN' || existing.role === 'MANAGER')
    ) {
      const t = await getTranslations('Admin');
      throw new Error(t('forbiddenEditStaff'));
    }
    await db.user.update({
      where: { id: data.id },
      data: {
        name: data.name,
        email,
        role:
          isAdminRole(actorRole) && data.role ? data.role : existing.role,
      },
    });
    await setUserPrimaryPhone(data.id, data.phone || null);
    const updated = await db.user.findUniqueOrThrow({
      where: { id: data.id },
      select: adminUserListSelect,
    });
    after(() => {
      revalidatePath('/admin/users');
    });
    const t = await getTranslations('Admin');
    return {
      message: t('productSaved'),
      ok: true,
      user: mapAdminUserRow(updated),
    };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const deleteAdminUserAdditionalPhoneAction = async (
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> => {
  const { user: actor } = await getStaffUser();
  try {
    const userId = String(formData.get('userId') ?? '').trim();
    const phone = String(formData.get('phone') ?? '').trim();
    if (!userId || !phone) {
      const t = await getTranslations('Actions');
      return { message: t('error'), ok: false };
    }
    const actorRole = await getUserRole(actor.id);
    const existing = await db.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });
    if (!existing) {
      const t = await getTranslations('Actions');
      return { message: t('error'), ok: false };
    }
    if (
      !isAdminRole(actorRole) &&
      (existing.role === 'ADMIN' || existing.role === 'MANAGER')
    ) {
      const t = await getTranslations('Admin');
      throw new Error(t('forbiddenEditStaff'));
    }
    const removed = await deleteUserAdditionalPhone(userId, phone);
    if (!removed) {
      const t = await getTranslations('Admin');
      return { message: t('additionalPhoneMissing'), ok: false };
    }
    const updated = await db.user.findUniqueOrThrow({
      where: { id: userId },
      select: adminUserListSelect,
    });
    after(() => {
      revalidatePath('/admin/users');
    });
    const t = await getTranslations('Admin');
    return {
      message: t('additionalPhoneRemoved'),
      ok: true,
      user: mapAdminUserRow(updated),
    };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

async function assertUserArchiveMutationAllowed(
  userId: string,
  actorId: string
) {
  const target = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });
  if (!target) {
    const t = await getTranslations('Actions');
    throw new Error(t('error'));
  }
  const t = await getTranslations('Admin');
  if (target.role === 'ADMIN') {
    throw new Error(t('userArchiveAdminProtected'));
  }
  if (target.id === actorId && isStaffRole(target.role)) {
    throw new Error(t('userDeleteSelf'));
  }
}

export const archiveAdminUserAction = async (prevState: {
  userId: string;
}) => {
  const { userId } = prevState;
  try {
    const admin = await requireAdminMutation();
    await assertUserArchiveMutationAllowed(userId, admin.id);
    await db.$transaction([
      db.session.deleteMany({ where: { userId } }),
      db.user.update({
        where: { id: userId },
        data: { archivedAt: new Date() },
      }),
    ]);
    revalidatePath('/admin/users');
    revalidatePath('/admin/archive');
    revalidatePath('/admin/sales');
    const t = await getTranslations('Actions');
    return { message: t('userArchived'), ok: true };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const restoreAdminUserAction = async (prevState: {
  userId: string;
}) => {
  const { userId } = prevState;
  try {
    const admin = await requireAdminMutation();
    await assertUserArchiveMutationAllowed(userId, admin.id);
    await db.user.update({
      where: { id: userId },
      data: { archivedAt: null },
    });
    revalidatePath('/admin/users');
    revalidatePath('/admin/archive');
    revalidatePath('/admin/sales');
    const t = await getTranslations('Actions');
    return { message: t('userRestored'), ok: true };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const deleteAdminUserAction = async (prevState: {
  userId: string;
}) => {
  const { userId } = prevState;
  try {
    const admin = await requireAdminMutation();
    await assertUserArchiveMutationAllowed(userId, admin.id);
    const target = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
        archivedAt: true,
        _count: { select: { products: true, orders: true } },
      },
    });
    if (!target) {
      const t = await getTranslations('Actions');
      return { message: t('error') };
    }
    if (!target.archivedAt) {
      const t = await getTranslations('Admin');
      throw new Error(t('deleteOnlyFromArchive'));
    }
    if (target._count.products > 0 || target._count.orders > 0) {
      const t = await getTranslations('Admin');
      throw new Error(t('userDeleteHasRelations'));
    }
    await db.user.delete({ where: { id: userId } });
    revalidatePath('/admin/users');
    revalidatePath('/admin/archive');
    revalidatePath('/admin/sales');
    const t = await getTranslations('Actions');
    return { message: t('userRemoved'), ok: true };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { message: error.message, ok: false };
    }
    return { ...(await renderError(error)), ok: false };
  }
};

export const fetchArchivedAdminUsers = async () => {
  const { role: actorRole } = await getStaffUser();
  return db.user.findMany({
    where: {
      archivedAt: { not: null },
      ...(isAdminRole(actorRole) ? {} : { role: { not: 'ADMIN' as const } }),
    },
    select: adminUserListSelect,
    orderBy: { archivedAt: 'desc' },
  });
};

export const fetchArchivedAdminProducts = async () => {
  await getStaffUser();
  return db.product.findMany({
    where: { archivedAt: { not: null } },
    orderBy: { archivedAt: 'desc' },
    select: {
      id: true,
      name: true,
      price: true,
      productCode: true,
      status: true,
      createdAt: true,
      archivedAt: true,
    },
  });
};

export const fetchArchivedAdminOrders = async () => {
  await getStaffUser();
  return db.order.findMany({
    where: { archivedAt: { not: null } },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
      product: {
        select: { id: true, name: true, price: true },
      },
    },
    orderBy: { archivedAt: 'desc' },
  });
};
