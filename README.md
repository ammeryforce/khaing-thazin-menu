# SmartDine for Khaing Thazin

Run the app with Node.js 22.13 or newer.

```sh
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000). Customers can order at `/menu` without signing in. A link like `/menu?table=4` preselects Table 04. Customers see the status of orders placed in the same browser for up to seven days.

## Staff and admin sign-in

Set two different, randomly generated passwords of at least 16 characters in `.env.local`, then restart the app. The staff password opens `/staff`. The admin password opens both `/admin` and `/staff`.

```dotenv
SMARTDINE_STAFF_PASSWORD=
SMARTDINE_ADMIN_PASSWORD=
```

Staff can progress orders from Pending to Preparing, Ready, and Served, then record a payment collected in person. Admins can also edit prices and availability and view table links and payment totals. The initial menu prices, availability, and 12 table numbers come from the prototype. Confirm them with the restaurant before taking real orders.

Orders, menu changes, and staff sessions are stored in `.smartdine/restaurant.sqlite`. To use another persistent disk location, set `SMARTDINE_DB_PATH` to an absolute file path. Run the app on one Node.js host with persistent storage. A multi-instance or serverless deployment needs a shared database and HTTPS.

For a production build on the local host, run `npm run build` followed by `npm start`.
If the environment blocks Turbopack from opening a local worker socket, use
`npm run dev -- --webpack` or `npm run build -- --webpack`.
