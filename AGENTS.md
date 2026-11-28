# Repository Guidelines

## Project Structure

ShopLedger is a Node.js and Express point of sale with inventory, Khata credit, and printable GST invoices. `server.js` serves the browser UI, mounts the API, and handles the printable invoice route. `routes/` contains HTTP handlers. `lib/` contains pricing, tax, coupons, inventory, orders, ledger, invoice, reporting, and storage logic. `public/` holds the HTML, CSS, and browser JavaScript. `config.js` defines shop settings, GST slabs, and coupon rules. `data/db.json` stores application state and is rewritten when records change.

## Local Development

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`. Open `http://localhost:3000`, or use the port set through `PORT`.
- `npm test` runs a placeholder that exits with an error. Use the manual checks below.

The browser assets are served directly, with no build step. Use a disposable checkout or back up `data/db.json` before exercising endpoints that write data.

## Coding Style

Match nearby code. Use two-space indentation, single quotes, and semicolons in JavaScript. Follow the existing CommonJS style with `require()`, `exports`, or `module.exports`. Use camelCase for functions and variables and lowercase module names such as `pricing.js`. Keep HTTP handling in `routes/` and reusable business logic in `lib/`. The repository defines no formatter or linter command.

## Testing and Verification

There is no configured test framework or coverage target. For pricing changes, compare checkout, the saved order, and the printable invoice using a mixed-GST cart and a coupon. Record the expected subtotal, discount, GST, and total for each path. For inventory or Khata changes, verify stock and customer balances before and after placing and cancelling a sale. Confirm that settlement updates both the balance and settlement history when changing that workflow.

## Commits and Pull Requests

Use short, mostly lowercase subjects that describe the change, following history such as `support hsn gst slabs and coupon maxDiscount caps`. In the pull request, explain the behavior change and how you verified it. Link the ticket when available and include screenshots for visible UI or invoice changes. Keep local sales and customer data out of the diff.
