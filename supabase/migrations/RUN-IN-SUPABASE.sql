-- PCBDukaan update 038: official purchase orders for vendors.
-- Vendors get GSTIN, address and state (printed on the purchase order); the vendor's private order view
-- also returns the vendor's details and each item's HSN code. Safe to run more than once.

alter table public.vendors add column if not exists gstin   text check (gstin is null or gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$');
alter table public.vendors add column if not exists address text check (address is null or length(address) <= 400);
alter table public.vendors add column if not exists state   text check (state is null or length(state) <= 60);

create or replace function public.vendor_order(p_token uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'status', a.status, 'assigned_at', a.assigned_at, 'accepted_at', a.accepted_at, 'dispatched_at', a.dispatched_at,
    'courier', a.courier, 'tracking_number', a.tracking_number, 'tracking_url', a.tracking_url,
    'vendor_note', a.vendor_note, 'admin_note', a.admin_note,
    'vendor', v.company_name,
    'vendor_details', jsonb_build_object('company_name', v.company_name, 'contact_name', v.contact_name, 'gstin', v.gstin,
                                         'address', v.address, 'city', v.city, 'state', v.state, 'email', v.email, 'phone', v.phone),
    'order_number', o.order_number, 'order_date', o.created_at, 'order_status', o.status,
    'ship_to', jsonb_build_object('name', o.customer_name, 'phone', o.phone, 'address', o.address_line,
                                  'city', o.city, 'state', o.state, 'pincode', o.pincode,
                                  'company', o.buyer_company, 'gstin', o.buyer_gstin),
    'notes', o.notes,
    'cod_amount', case when o.payment_method = 'cod' and o.payment_status <> 'paid' then o.total end,
    'items', (select coalesce(jsonb_agg(jsonb_build_object('name', i.name, 'sku', i.sku, 'quantity', i.quantity, 'hsn', i.hsn_code) order by i.name), '[]')
              from public.order_items i where i.order_id = o.id))
  from public.vendor_assignments a
  join public.vendors v on v.id = a.vendor_id
  join public.orders o on o.id = a.order_id
  where a.token = p_token;
$$;
revoke all on function public.vendor_order(uuid) from public;
grant execute on function public.vendor_order(uuid) to anon, authenticated;
