// Purchase order number for a vendor order: our order PD261216A3F9C → PO-261216A3F9C (same everywhere:
// vendor page, PDF, email, WhatsApp).
export const poNumber = (orderNumber: string) => `PO-${orderNumber.replace(/^(PD|PO)-?/i, "")}`;
