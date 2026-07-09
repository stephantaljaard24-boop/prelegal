# Manual test checklist — Mutual NDA Creator

Automated tests cover markdown generation and component wiring. These steps cover
what only a real browser can verify: layout, print output, and visual correctness.

Run `npm run dev` and open http://localhost:3000.

## Golden path

1. Leave every field blank. Confirm the preview shows `[Fill in]` placeholders in
   every cover-page slot and `None.` under MNDA Modifications.
2. Fill in Purpose, Effective Date, Governing Law, Jurisdiction, and both parties'
   fields. Confirm the preview updates on every keystroke with no lag.
3. Toggle MNDA Term between "Expires" and "Continues until terminated". Confirm:
   - The correct checkbox (`[x]`) flips in the Cover Page preview.
   - The years input disables/enables and its value is ignored when disabled.
   - The Standard Terms section 5 wording changes accordingly.
4. Repeat step 3 for Term of Confidentiality.
5. Add MNDA Modifications text and confirm it replaces "None." in the preview.
6. Click "Download PDF". Confirm the browser print dialog opens, the form column
   is hidden (`print:hidden`), and the preview renders as a normal document
   (no clipped table, readable font size, no dark background bleeding into print).
7. Save/print to PDF and open the resulting file. Confirm the signature table,
   headings, and body text all render legibly on one or two pages.

## Edge cases

- Type a `|` character and a line break (paste multi-line text) into a party's
  Company field. Confirm the preview table doesn't break (pipes are escaped,
  newlines collapse to spaces).
- Enter a non-numeric value (e.g. "two") in the MNDA term years field. Confirm
  the preview just echoes it back rather than crashing.
- Resize the window to a narrow/mobile width. Confirm the form and preview stack
  vertically and remain usable.
- Toggle the OS/browser dark mode. Confirm both the form and preview remain
  legible (text contrast, borders).

## Regression watch

- Confirm the header and "Download PDF" button are excluded from the printed
  output (`print:hidden` on the header).
- Confirm switching between term types does not clear values already typed into
  the disabled years input (it should be preserved, just visually disabled, so
  toggling back and forth doesn't lose data).
