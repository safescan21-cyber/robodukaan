# SMC pneumatics – first batch

`smc-pneumatics-batch-1.csv` holds 23 SMC product families for the new **Pneumatics** category
(cylinders, rotary actuators, solenoid valves, speed controllers, FRL units, fittings, tubing, vacuum, switches).

* Prices are `on request`: the site shows "Price on request" and a **Request price** form instead of Add to cart.
* Specs were read from SMC's own catalogue PDFs on 2026-12-15; each product links its catalogue under "documents".
* Descriptions are our own wording. No SMC photos are included.

## How to load them

1. Merge the PR (this adds the empty Pneumatics category and the price-on-request guard; migration 033 runs on deploy).
2. Admin → Products → Bulk upload → choose `smc-pneumatics-batch-1.csv` → check the preview → import.
3. Add photos later through the same upload or product by product.

## Where price requests go

Set `PRICE_REQUEST_EMAIL=sonugiri@pcbdukaan.in` in the server's env file and restart the app.
Without it, requests go to `ADMIN_EMAIL` (or the SMTP user). Every request is also saved in Admin → Quotes,
marked `[Price request]`.

## To confirm before going live

* SMC (or SMC India) allows a dealer to use its specs, catalogue links and, later, product photos.
* HSN code and country of origin for each family (left empty).
* Spot-check the specs against the catalogue; CJ2 maximum pressure and VF3000 response time/flow were left out because the source was unclear.
