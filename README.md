# 🍕 PizzaHub — Online Pizza Marketplace

PizzaHub is a full-stack online pizza marketplace that connects customers with pizza vendors. Customers can discover pizzas and place orders, vendors can manage their products and incoming orders, and administrators can manage users and review product submissions.

## 🌐 Live Application

- **Live Website:** https://pizzahub-ruby-eta.vercel.app/
- **Client Repository:** https://github.com/kmnayeem/PizzaHub-PH-B14-A9-Client
- **Server Repository:** https://github.com/kmnayeem/PizzaHub-PH-B14-A9-Server

## ✨ Key Features

### 🔐 Authentication
- User registration and sign-in.
- Email and password authentication.
- Google authentication integration when configured.
- Authenticated sessions and protected pages.
- Role-based access for customers, vendors, and administrators.

### 🍕 Pizza Marketplace
- Browse available pizza products.
- View pizza names, descriptions, prices, images, and locations.
- Search for products and filter the menu.
- Sort products by price.
- Explore product details and vendor information.

### 🛒 Customer Dashboard
- Explore available pizzas.
- Place orders through the marketplace.
- View order information and order history.
- Follow order status updates.
- Access customer-specific dashboard functionality.

### 🏪 Vendor Dashboard
- Add and publish pizza products.
- Update product information and prices.
- Submit products for administrative approval.
- Manage incoming customer orders.
- Update order statuses according to the available workflow.
- Access eligible premium membership features.

### 🛡️ Admin Dashboard
- Manage users and user roles.
- Review pending product submissions.
- Approve or reject products.
- Access administrative order and payment information where supported.

### 💳 Premium Membership
- Stripe-powered premium checkout.
- Premium membership status management.
- Access premium features according to membership eligibility.

### 🎨 User Interface
- Responsive design for desktop, tablet, and mobile.
- Light and dark theme support.
- Interactive navigation and dashboards.
- Toast notifications for user feedback.
- Reusable UI components and consistent styling.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | React framework and routing |
| React 19 | User interface |
| TypeScript | Static type checking |
| Tailwind CSS 4 | Styling |
| HeroUI | UI styling and components |
| Better Auth | Authentication integration |
| Stripe | Payment integration |
| Lucide React | Icons |
| React Hot Toast | Notifications |
| Vercel | Frontend deployment |

## 📁 Project Structure

```text
PizzaHub-PH-B14-A9-Client/
├── public/
├── src/
├── .gitignore
├── AGENTS.md
├── next.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

The `src/` directory contains the application source code, including routes, components, assets, and supporting modules. The exact nested structure is maintained in the repository.

## ⚙️ Installation and Setup

### Prerequisites

- Node.js compatible with the project's dependencies.
- npm.
- Git.
- A running PizzaHub backend.

### 1. Clone the repository

```bash
git clone https://github.com/kmnayeem/PizzaHub-PH-B14-A9-Client.git
cd PizzaHub-PH-B14-A9-Client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

For local development:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

For production, use your deployed backend URL:

```env
NEXT_PUBLIC_API_URL=https://server-side-kmabdullah.vercel.app
```

Use the exact URL expected by the existing API configuration. If additional environment variables are required, configure them according to the application code.

**Security:** Never expose private credentials or Stripe secret keys through `NEXT_PUBLIC_` variables.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for production

```bash
npm run build
```

### 6. Start the production server

```bash
npm run start
```

## 🔗 Backend Integration

The frontend communicates with the PizzaHub backend for supported authentication, product management, ordering, dashboard, and payment operations.

**Backend Repository:**  
https://github.com/kmnayeem/PizzaHub-PH-B14-A9-Server

Make sure the configured API URL points to the correct backend environment.

## 🚀 Deployment

The frontend can be deployed through Vercel.

1. Import the client repository into Vercel.
2. Configure the required environment variables.
3. Set `NEXT_PUBLIC_API_URL` to the correct backend URL.
4. Configure the backend to allow requests from the deployed frontend.
5. Deploy the application.
6. Test authentication, product browsing, ordering, and payment-related workflows.

Redeploy the application when necessary after changing production environment variables.

## 🔒 Security

- Keep credentials out of source control.
- Protect vendor and administrator routes.
- Enforce authorization on the backend.
- Validate user input and API responses.
- Use HTTPS for production deployments.
- Configure authentication origins and cookies correctly.

## 👨‍💻 Author

**K. M. Nayeem**

- GitHub: https://github.com/kmnayeem

