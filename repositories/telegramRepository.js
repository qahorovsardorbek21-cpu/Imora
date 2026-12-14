import crypto from "node:crypto";
import { prisma } from "./prismaClient.js";
import { hashPassword, toUserDto } from "./authRepository.js";
import { createListing, updateListingStatus } from "./marketplaceRepository.js";
import { listingTypeLabels } from "../data/buildaiCatalog.js";
import { listMarketKeyOptions } from "../services/marketplacePricing.js";
import { assertKnownRegion } from "../services/unitConversion.js";
import { asPositiveNumber, cleanText } from "../utils/validation.js";

/**
 * Normalizes phone numbers received from Telegram contact sharing or manual input.
 */
export function normalizeTelegramPhone(rawPhone) {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 9) return `+998${digits}`;
  if (digits.length === 12 && digits.startsWith("998")) return `+${digits}`;
  if (digits.length >= 9 && digits.length <= 15) return `+${digits}`;
  return "";
}

/**
 * Generates a readable 8-character password for website login.
 */
export function generateReadablePassword() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let result = "";
  for (let i = 0; i < 10; i += 1) {
    result += alphabet[crypto.randomInt(0, alphabet.length)];
  }
  return result;
}

/**
 * Looks up an existing user account by normalized phone number.
 */
export async function findProviderByPhone(rawPhone) {
  const phone = normalizeTelegramPhone(rawPhone);
  if (!phone) return null;
  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    city: user.city,
    hasPassword: Boolean(user.passwordHash),
    accountStatus: user.accountStatus,
    sellerVerificationStatus: user.sellerVerificationStatus
  };
}

/**
 * Registers or updates a PROVIDER account and publishes a VERIFIED equipment/service listing.
 */
export async function registerProviderListingFromTelegram(input) {
  const phone = normalizeTelegramPhone(input.phone);
  if (!phone) {
    const error = new Error("Telefon raqami noto‘g‘ri.");
    error.status = 400;
    throw error;
  }

  const type = input.type === "equipment" ? "equipment" : "service";
  const options = listMarketKeyOptions()[type] || [];
  const option = options.find(entry => entry.key === input.marketKey);
  if (!option) {
    const error = new Error("Kategoriya topilmadi.");
    error.status = 400;
    throw error;
  }

  const city = assertKnownRegion(input.city || "Toshkent");
  const name = cleanText(input.name, "") || cleanText(input.business, "Provider");
  const business = cleanText(input.business, "") || name;
  const title = cleanText(input.title, "") || option.label;
  const price = asPositiveNumber(input.price, "Narx", 1000, 100000000000);
  const stock = asPositiveNumber(input.stock, "Miqdor", 1, 100000);
  const baseNote = cleanText(input.note, "");
  const tgTag = input.telegramUsername ? `@${String(input.telegramUsername).replace(/^@/, "")}` : "";
  const fullNote = [baseNote, tgTag ? `Telegram: ${tgTag}` : "Telegram bot orqali ro‘yxatdan o‘tgan"]
    .filter(Boolean)
    .join(" | ")
    .slice(0, 500);

  const existing = await prisma.user.findUnique({ where: { phone } });
  if (existing?.accountStatus === "SUSPENDED") {
    const error = new Error("Bu hisob bloklangan. Admin bilan bog‘laning.");
    error.status = 403;
    throw error;
  }

  const passwordCreated = !existing?.passwordHash;
  let passwordHash = existing?.passwordHash || "";
  if (!passwordHash) {
    const rawPassword = String(input.password || "");
    if (rawPassword.length < 8) {
      const error = new Error("Parol kamida 8 ta belgi bo‘lishi kerak.");
      error.status = 400;
      throw error;
    }
    passwordHash = await hashPassword(rawPassword);
  }

  const nextRole = existing?.role === "ADMIN" ? "ADMIN" : "PROVIDER";
  const nextVerification = existing?.sellerVerificationStatus === "SUSPENDED" ? "SUSPENDED" : "VERIFIED";

  const user = await prisma.user.upsert({
    where: { phone },
    create: {
      name,
      phone,
      passwordHash,
      city,
      role: nextRole,
      phoneVerifiedAt: input.contactVerified ? new Date() : null,
      sellerVerificationStatus: nextVerification,
      sellerVerificationNote: "Telegram bot orqali tasdiqlangan",
      sellerVerifiedAt: new Date(),
      lastLoginAt: new Date()
    },
    update: {
      name: existing?.name || name,
      city,
      passwordHash,
      role: nextRole,
      phoneVerifiedAt: input.contactVerified ? new Date() : existing?.phoneVerifiedAt || null,
      sellerVerificationStatus: nextVerification,
      sellerVerifiedAt: existing?.sellerVerifiedAt || new Date(),
      lastLoginAt: new Date()
    }
  });

  const created = await createListing({
    business,
    type,
    typeLabel: listingTypeLabels[type],
    title,
    materialKey: "",
    marketKey: option.key,
    price,
    unit: option.unit,
    stock,
    phone,
    ownerPhone: phone,
    city,
    note: fullNote,
    ownerId: user.id
  });

  const verified = await updateListingStatus(created.id, "VERIFIED", {
    viewerId: user.id,
    reason: "Telegram bot orqali avtomatik tasdiqlandi",
    metadata: {
      source: "telegram_bot",
      telegramUserId: input.telegramUserId || null,
      telegramUsername: input.telegramUsername || null
    }
  });

  return {
    user: toUserDto(user),
    listing: verified,
    passwordCreated
  };
}

/**
 * Lists the most recent marketplace listings belonging to a phone number.
 */
export async function listProviderListingsByPhone(rawPhone) {
  const phone = normalizeTelegramPhone(rawPhone);
  if (!phone) return [];
  const rows = await prisma.listing.findMany({
    where: {
      OR: [
        { owner: { phone } },
        { phone },
        { ownerPhone: phone }
      ]
    },
    orderBy: { createdAt: "desc" },
    take: 10
  });
  return rows.map(row => ({
    id: row.id,
    title: row.title,
    type: row.type.toLowerCase(),
    status: row.status,
    price: row.price,
    unit: row.unit,
    stock: row.stock,
    city: row.city
  }));
}
