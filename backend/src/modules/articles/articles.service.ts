import type { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { ApiError } from "../../utils/ApiError";
import type { ArticleType } from "./articles.constants";
import { kategoriUntukTipe } from "./articles.constants";
import type { ListArticlesQuery } from "./articles.schema";
import { ambilTeks, type Bahasa } from "../../utils/lokalisasi";

const PILIHAN_KARTU = {
  id: true,
  title: true,
  titleEn: true,
  slug: true,
  excerpt: true,
  excerptEn: true,
  category: true,
  thumbnailUrl: true,
  publishedAt: true,
  author: { select: { name: true, username: true } },
  game: { select: { id: true, title: true, titleEn: true, slug: true } },
} as const;

/**
 * Memetakan baris mentah (dengan kolom `*En`) menjadi bentuk publik yang
 * sudah disesuaikan dengan bahasa pengguna. Kolom `*En` dibuang dari hasil
 * agar respons tetap bersih dan frontend cukup memakai satu field.
 */
function lokalkanArtikel<T extends Record<string, unknown>>(baris: T, bahasa: Bahasa) {
  const { titleEn, excerptEn, contentEn, ...sisa } = baris as T & {
    titleEn?: string | null;
    excerptEn?: string | null;
    contentEn?: string | null;
    title?: string;
    excerpt?: string | null;
    content?: string;
    game?: { title?: string; titleEn?: string | null; [k: string]: unknown } | null;
  };

  const game = sisa.game
    ? (() => {
        const { titleEn: gameTitleEn, ...gameSisa } = sisa.game as {
          title?: string;
          titleEn?: string | null;
        };
        return { ...gameSisa, title: ambilTeks(sisa.game!.title, gameTitleEn, bahasa) };
      })()
    : null;

  return {
    ...sisa,
    title: ambilTeks(sisa.title, titleEn, bahasa),
    ...(sisa.excerpt !== undefined ? { excerpt: ambilTeks(sisa.excerpt, excerptEn, bahasa) } : {}),
    ...(sisa.content !== undefined ? { content: ambilTeks(sisa.content, contentEn, bahasa) } : {}),
    ...(sisa.game !== undefined ? { game } : {}),
  };
}

function syaratPublik(): Prisma.ArticleWhereInput {
  return {
    status: "PUBLISHED",
    publishedAt: { lte: new Date() },
  };
}

export async function daftarArtikel(
  query: ListArticlesQuery,
  bahasa: Bahasa = "id",
): Promise<{
  items: unknown[];
  total: number;
  page: number;
  limit: number;
}> {
  const where: Prisma.ArticleWhereInput = { ...syaratPublik() };

  if (query.category) {
    where.category = query.category;
  } else if (query.type) {
    where.category = { in: [...kategoriUntukTipe(query.type)] };
  }

  if (query.q) {
    // Pencarian mencakup judul Indonesia maupun Inggris.
    where.OR = [{ title: { contains: query.q } }, { titleEn: { contains: query.q } }];
  }

  const skip = (query.page - 1) * query.limit;

  const [total, items] = await prisma.$transaction([
    prisma.article.count({ where }),
    prisma.article.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip,
      take: query.limit,
      select: PILIHAN_KARTU,
    }),
  ]);

  return {
    items: items.map((item) => lokalkanArtikel(item, bahasa)),
    total,
    page: query.page,
    limit: query.limit,
  };
}

export async function detailArtikel(slug: string, tipe?: ArticleType, bahasa: Bahasa = "id") {
  const where: Prisma.ArticleWhereInput = { ...syaratPublik(), slug };

  if (tipe) {
    where.category = { in: [...kategoriUntukTipe(tipe)] };
  }

  const artikel = await prisma.article.findFirst({
    where,
    select: {
      id: true,
      title: true,
      titleEn: true,
      slug: true,
      excerpt: true,
      excerptEn: true,
      content: true,
      contentEn: true,
      category: true,
      thumbnailUrl: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
      author: { select: { name: true, username: true, avatarUrl: true } },
      game: {
        select: {
          id: true,
          title: true,
          titleEn: true,
          slug: true,
          genre: true,
          coverImageUrl: true,
        },
      },
    },
  });

  if (!artikel) {
    throw ApiError.notFound("Artikel tidak ditemukan.");
  }

  return lokalkanArtikel(artikel, bahasa);
}

export async function filterArtikel() {
  const baris = await prisma.article.groupBy({
    by: ["category"],
    where: syaratPublik(),
    _count: { _all: true },
    orderBy: { category: "asc" },
  });

  return {
    categories: baris.map((item) => ({
      value: item.category,
      count: item._count._all,
    })),
  };
}
