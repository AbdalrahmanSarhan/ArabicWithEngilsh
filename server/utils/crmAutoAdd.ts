import { db } from "../db";
import { crmContacts, crmInteractions } from "@shared/schema";
import { eq, or } from "drizzle-orm";

interface AutoAddContact {
  name: string;
  email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  source: string;
  notes?: string;
  tags?: string[];
}

export async function autoAddToCrm(contact: AutoAddContact): Promise<void> {
  try {
    const conditions = [];
    if (contact.email) {
      conditions.push(eq(crmContacts.email, contact.email));
    }
    if (contact.phone) {
      conditions.push(eq(crmContacts.phone, contact.phone));
    }

    if (conditions.length > 0) {
      const existing = await db.select({ id: crmContacts.id })
        .from(crmContacts)
        .where(or(...conditions))
        .limit(1);

      if (existing.length > 0) {
        await db.insert(crmInteractions).values({
          contactId: existing[0].id,
          type: "note",
          subject: "تسجيل جديد من الموقع",
          details: contact.notes || `تسجيل جديد عبر: ${contact.source}`,
        });
        return;
      }
    }

    await db.insert(crmContacts).values({
      name: contact.name,
      email: contact.email || null,
      phone: contact.phone || null,
      whatsapp: contact.whatsapp || null,
      source: contact.source,
      stage: "lead",
      tags: contact.tags || [],
      notes: contact.notes || null,
      lastContactDate: new Date(),
    });
  } catch (error) {
    console.error("CRM auto-add error (non-blocking):", error);
  }
}
