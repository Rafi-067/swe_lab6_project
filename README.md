# Food Delivery Clone

## Project layout

### Frontend

- `frontend/src/App.jsx` sets up the shared theme, authentication, cart, and favorites providers.
- `frontend/src/routes/` connects the storefront routes.
- `frontend/src/pages/` contains the storefront pages.
- `frontend/src/components/layout/` contains the shared `Navbar` and `Footer`.
- `frontend/src/components/home/`, `components/cart/`, and `components/order/` group UI by feature.
- `frontend/src/context/`, `services/`, and `utils/` contain shared state, API calls, and helpers.

The existing page design and behavior are kept in the page and component files; routes connect them in `frontend/src/routes/AppRoutes.jsx`.

### Backend

- `backend/src/routes/` defines API endpoints.
- `backend/src/controllers/` handles endpoint logic.
- `backend/src/config/` configures the database connection.
- `backend/prisma/schema.prisma` defines the SQLite database models and relationships.
- `backend/docs/database-sample.json` is a display-only example of an order request and related stored records.

## Running locally

Start the backend from `backend/` with `npm run dev`. Start the customer site from `frontend/` with `npm run dev:user`.

## Testing

Run the frontend unit tests and backend API integration tests from their package directories:

```sh
(cd frontend && npm test)
(cd backend && npm test)
```

Generate HTML and terminal coverage reports with:

```sh
(cd frontend && npm run test:coverage)
(cd backend && npm run test:coverage)
```

The reports are written to `frontend/coverage/index.html` and `backend/coverage/index.html`. Coverage includes statement, branch, function, and line metrics.

## Database JSON example

See [`backend/docs/database-sample.json`](./backend/docs/database-sample.json). It shows the order request sent by the client and the related restaurant, food, order, and order-item records. The API gets the user ID from the authenticated user and calculates item prices and the order total on the server; the JSON is illustrative, not an import or seed file.
