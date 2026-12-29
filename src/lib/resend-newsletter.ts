import type { Resend } from "resend";

export type ResendErrorLike = {
  message?: string;
  name?: string;
  statusCode?: number | null;
};

function errorMessage(error: ResendErrorLike | null | undefined): string {
  return (error?.message ?? "").toLowerCase();
}

export function isNotFoundError(
  error: ResendErrorLike | null | undefined,
): boolean {
  if (!error) return false;
  const message = errorMessage(error);
  return (
    error.statusCode === 404 ||
    error.name === "not_found" ||
    message.includes("not found")
  );
}

export function isAlreadyExistsError(
  error: ResendErrorLike | null | undefined,
): boolean {
  if (!error) return false;
  const message = errorMessage(error);
  return (
    error.statusCode === 409 ||
    message.includes("already exists") ||
    message.includes("already been added") ||
    message.includes("duplicate")
  );
}

export function isAlreadyRemovedFromSegmentError(
  error: ResendErrorLike | null | undefined,
): boolean {
  if (!error) return false;
  if (isNotFoundError(error)) return true;
  const message = errorMessage(error);
  return (
    message.includes("not in segment") ||
    message.includes("not a member") ||
    message.includes("does not belong") ||
    message.includes("already removed")
  );
}

export async function contactIsInSegment(
  resend: Resend,
  email: string,
  segmentId: string,
): Promise<boolean> {
  const { data, error } = await resend.contacts.segments.list({
    email,
    limit: 100,
  });

  if (error) {
    if (isNotFoundError(error)) return false;
    throw new Error(error.message || "Unable to list contact segments.");
  }

  return Boolean(data?.data?.some((segment) => segment.id === segmentId));
}

export async function isActiveNewsletterSubscriber(
  resend: Resend,
  email: string,
  segmentId: string,
): Promise<boolean> {
  const existing = await resend.contacts.get(email);

  if (existing.error && !isNotFoundError(existing.error)) {
    throw new Error(existing.error.message || "Unable to look up contact.");
  }

  if (!existing.data || existing.data.unsubscribed === true) {
    return false;
  }

  return contactIsInSegment(resend, email, segmentId);
}

async function addContactToSegment(
  resend: Resend,
  email: string,
  segmentId: string,
): Promise<void> {
  const { error } = await resend.contacts.segments.add({ email, segmentId });
  if (!error || isAlreadyExistsError(error)) return;
  throw new Error(error.message || "Unable to add contact to segment.");
}

export async function removeContactFromSegment(
  resend: Resend,
  email: string,
  segmentId: string,
): Promise<void> {
  const { error } = await resend.contacts.segments.remove({ email, segmentId });
  if (!error || isAlreadyRemovedFromSegmentError(error)) return;
  throw new Error(error.message || "Unable to remove contact from segment.");
}

export async function ensureActiveContact(
  resend: Resend,
  email: string,
  segmentId: string,
): Promise<{ alreadySubscribed: boolean }> {
  const existing = await resend.contacts.get(email);

  if (existing.error && !isNotFoundError(existing.error)) {
    throw new Error(existing.error.message || "Unable to look up contact.");
  }

  if (!existing.data) {
    const created = await resend.contacts.create({
      email,
      unsubscribed: false,
      segments: [{ id: segmentId }],
    });

    if (!created.error) {
      return { alreadySubscribed: false };
    }

    if (!isAlreadyExistsError(created.error)) {
      throw new Error(created.error.message || "Unable to create contact.");
    }
  }

  const contact = existing.data ?? (await resend.contacts.get(email)).data;

  if (!contact) {
    throw new Error("Unable to load contact after create.");
  }

  const inSegment = await contactIsInSegment(resend, email, segmentId);
  const alreadySubscribed = inSegment && contact.unsubscribed !== true;

  if (contact.unsubscribed) {
    const updated = await resend.contacts.update({
      email,
      unsubscribed: false,
    });
    if (updated.error) {
      throw new Error(updated.error.message || "Unable to update contact.");
    }
  }

  if (!inSegment) {
    await addContactToSegment(resend, email, segmentId);
  }

  return { alreadySubscribed };
}

export async function countActiveSegmentSubscribers(
  resend: Resend,
  segmentId: string,
): Promise<number | null> {
  try {
    let after: string | undefined;
    let total = 0;

    for (let page = 0; page < 100; page += 1) {
      const { data, error } = await resend.contacts.list({
        segmentId,
        limit: 100,
        ...(after ? { after } : {}),
      });

      if (error || !data) return null;

      const contacts = data.data ?? [];
      for (const contact of contacts) {
        if (contact.unsubscribed !== true) total += 1;
      }

      if (!data.has_more || contacts.length === 0) {
        return total;
      }

      const lastId = contacts[contacts.length - 1]?.id;
      if (!lastId || lastId === after) return total;
      after = lastId;
    }

    return total;
  } catch {
    return null;
  }
}
