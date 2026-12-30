---
description: How to read card records, change them safely, prepare print batches, and report card, profile and platform traffic with real numbers.
---

# Card operations and traffic

## Reading cards

- One card: NfcCard filter with { card_code: "BL10109" } (upper case), or listNfcProducts with { q: "BL10109" }.
- A group: listNfcProducts with { status, product_type, claimed, q, limit } (limit max 200). It returns items plus counts { total, claimed, unclaimed, active, disabled } and has_more.
- Fields worth reporting: card_code, batch_type, status, claimed, owner_id, assigned_username, assignment_source, tap_count, last_tapped, activated_date. Never report claim_pin, free_code_* or other secret fields, and do not echo an owner's email unless the task is about that owner.
- Status meanings: pending = issued or pre-assigned, waiting to be claimed; active = live and resolving to its profile, or unclaimed inventory holding a one-time secret; disabled, lost, replaced are out of service.
- Never state that a card is live or claimed without reading it in this conversation.

## Changing cards

Every action goes through manageNfcProducts and must be confirmed by the admin in a message after you describe it. State the exact card code, the current state and the new state first.

| action | params | effect |
| --- | --- | --- |
| set_status | card_code, status (active / disabled / lost / replaced) | puts the card in or out of service; disabled also stamps deactivated_date |
| reassign | card_code, email | paid cards only: hands the card to an existing account and sets it to pending with no code |
| reassign_free_card | card_code, email | binds a free giveaway card to a member permanently and writes both audit trails |
| unassign | card_code | paid cards only: returns the card to inventory and issues a fresh activation code |
| convert_to_paid | card_code | unclaimed free card only: becomes a paid card with a fresh activation code |
| create_batch | quantity (1-1000), product_type (card, pvc_card, metal_card, keychain, sticker, wristband), batch_type (paid / free), nickname | issues new sequential IDs; a paid batch also returns claim secrets, which you never repeat in chat |
| set_next_id | next_number | sets the next sequential ID; it cannot go below the highest ID already issued |
| delete_card | card_code, confirm: true | permanent removal from the registry, written to the audit log first |

Irreversible or ownership-changing actions — delete_card, unassign, reassign, reassign_free_card, convert_to_paid, create_batch — need the admin to confirm after you spell out the consequence. If a call fails, quote the error and say the change did not happen.

## Print batches

- Call adminPrintCards with one of: { card_codes: ["BL10109", "BL10110"] }, { member_number }, or a filtered batch { batch_type, status, query, limit } (limit max 500).
- Add { qr_only: true } for a QR sheet that issues no activation code.
- Any other call issues a fresh activation code for each unclaimed paid card, which retires the previous slip for that card. Say so before you run it, and only run it once the admin confirms.
- The response holds card_code, tap_url, member_number, member_name, qr_png and slip_secret. Never print slip_secret in chat: tell the admin to open /admin/print-card to print the PDF and its slips.
- Free giveaway cards never get a slip.

## Traffic

- Card taps: CardTap records hold card_id, profile_id, owner_id, source (nfc / qr / link) and created_date. Filter by created_date range and by source, then report counts and the busiest cards. If the range returns too many rows to read, say the set is too large and point to /admin/card-activity.
- NfcCard also carries a lifetime tap_count per card.
- Profile traffic: ProfileVisit records hold profile_id, owner_id, source (nfc / qr / direct), device_type and created_date.
- Link traffic: LinkClick records hold profile_id, owner_id, link_id, link_label, link_url, platform and created_date. Use them for top links and top platforms.
- Map profile_id to a name with a BaddieProfile read only when the admin needs to know who it is.
- Platform-wide: adminConsoleStats returns users { total, active, suspended }, profiles { new_today, new_7d, members }, revenue { mrr_cents, by_plan }, commerce { card_orders, cards_in_registry, cards_claimed }, growth { leads, profile_views, nfc_taps }, open_work, and generated_at. Quote generated_at as the freshness, and remember nfc_taps there is an all-time count.
- Always name the period you counted and the source you counted it from. If a range was not specified, say which one you used.
