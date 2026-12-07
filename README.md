# 🌱 FarmLink
### Connecting Farmers to Markets, Reducing Food Loss.

**A Multi-Role Smart Agriculture Supply-Chain Marketplace with Weather-Aware Harvest Alerts for Reducing Post-Harvest Losses Among Smallholder Farmers.**

![FarmLink](https://img.shields.io/badge/FarmLink-Smart%20Agriculture-166534?style=for-the-badge)
![Status](https://img.shields.io/badge/Project-In%20Development-orange?style=for-the-badge)
![Platform](https://img.shields.io/badge/Platform-Web%20Application-22C55E?style=for-the-badge)

---

## 📖 About FarmLink

FarmLink is a smart agricultural supply-chain marketplace designed to connect smallholder farmers directly with wholesalers, retailers, vendors, restaurants, and individual consumers.

The platform addresses the challenges of post-harvest food losses, unpredictable weather conditions, limited market access, and the lack of reliable information between farmers and potential buyers.

Traditionally, many smallholder farmers harvest agricultural produce without confirmed buyers. This often results in food spoilage, financial losses, and the sale of produce at significantly reduced prices.

FarmLink introduces a digital marketplace where farmers can list their expected harvests in advance, allowing buyers to discover available produce and place pre-orders before harvesting takes place.

Additionally, the platform integrates weather forecasting services and a rule-based alert engine to identify potentially unfavourable weather conditions that could affect listed crops and harvested produce.

By combining advance harvest listing, pre-ordering, inventory management, location-based discovery, and weather-aware notifications, FarmLink aims to improve agricultural market accessibility and reduce post-harvest losses.

## 🎯 Project Aim

To design and develop a multi-role agricultural marketplace that reduces post-harvest losses by enabling advance harvest listing, pre-ordering, and weather-aware harvest alerts.

## 🎯 Project Objectives

1. Design a role-based system architecture supporting Farmers, Buyers, and Administrators.
2. Develop a farmer dashboard for managing agricultural produce, expected harvest dates, quantities, and prices.
3. Develop a buyer interface with location-based product discovery and pre-order functionality.
4. Implement real-time inventory management and order tracking.
5. Integrate an external weather API to provide location-based weather forecasts.
6. Develop a rule-based alert engine that identifies weather conditions that may threaten agricultural produce.
7. Implement automated notifications for orders, harvest reminders, weather alerts, and delivery updates.
8. Evaluate the system using usability and simulated post-harvest loss reduction metrics.

---

## ✨ Key Features

### 1. Multi-Role Authentication and Authorization

FarmLink supports three primary user roles, each with dedicated dashboards and permissions.

- **Farmers:** Manage farms, agricultural products, harvest schedules, inventory, and incoming orders.
- **Buyers:** Discover agricultural produce, communicate with farmers, and purchase or pre-order products.
- **Administrators:** Manage users, products, orders, platform activities, and system configurations.

### 2. Farmer Dashboard

Provides farmers with tools to manage their agricultural activities.

Features include:
- Farm profile management.
- Agricultural product listing.
- Expected harvest management.
- Harvest calendar.
- Incoming order management.
- Inventory tracking.
- Weather forecasting.
- Weather-aware alerts.
- Sales reports and analytics.
- Notifications and messaging.

### 3. Agricultural Marketplace

A digital marketplace that allows buyers to discover agricultural produce directly from farmers.

Features include:
- Browse available agricultural products.
- Search and filter products.
- View product descriptions and images.
- Discover nearby farmers.
- Compare product prices.
- View expected harvest dates.
- Add products to cart.
- Place orders and pre-orders.

### 4. Advance Harvest Listing and Pre-Ordering

One of FarmLink's core features is its advance harvest listing system.

Farmers can advertise agricultural produce before harvesting by specifying:

- Product name.
- Expected harvest date.
- Estimated harvest quantity.
- Price per unit.
- Farm location.
- Product description.

Buyers can reserve or pre-order produce before it becomes available.

This improves demand visibility and helps farmers coordinate harvesting with confirmed buyer interest.

### 5. Real-Time Inventory Management

FarmLink provides inventory management capabilities for tracking agricultural produce.

The system tracks:
- Total harvested quantity.
- Reserved quantity.
- Available stock.
- Sold quantity.
- Remaining inventory.

Inventory is updated as orders are processed to prevent overbooking and overselling.

### 6. Weather Forecast Integration

FarmLink integrates with the OpenWeatherMap API to provide weather information based on farmers' registered farm locations.

Weather information includes:
- Current temperature.
- Weather conditions.
- Humidity.
- Rain probability, where available.
- Wind speed.
- Five-day weather forecasts.

Weather data is cached and periodically refreshed to improve performance and reduce unnecessary API requests.

### 7. Rule-Based Weather Alert Engine

FarmLink implements a backend rule-based alert engine that evaluates weather forecasts against crop listings, harvest dates, and inventory conditions.

The alert engine uses predefined IF/THEN conditions to identify potentially unfavourable weather situations.

**Examples of weather rules:**

| Condition | System Response |
|---|---|
| Rain forecast within 48 hours + ripe crop listed | Generate a priority harvest alert |
| High temperatures + harvested unsold produce | Generate a heat-risk reminder |
| Harvest date approaching within three days | Generate a harvest preparation reminder |
| Crop ready for harvest + pending pre-orders | Notify farmer to coordinate harvesting and collection |

Alert priorities include:
- Critical
- High
- Medium
- Low

Each alert contains the affected crop, forecast condition, priority level, date generated, and recommended action.

The system provides advisory recommendations, allowing farmers to make their own harvesting and storage decisions.

### 8. Notification System

The platform supports notifications for important agricultural and marketplace activities.

Notification categories include:
- New orders.
- Order confirmations.
- Order cancellations.
- Harvest reminders.
- Weather alerts.
- Pre-order updates.
- Delivery notifications.
- Payment updates.

Supported notification channels include in-app notifications, SMS integration, and push notification architecture.

### 9. Location-Based Discovery

Buyers can discover agricultural products and farmers based on geographical location.

Features include:
- Location-based product filtering.
- Nearby farmer discovery.
- Farm location mapping.
- Regional product searches.
- Approximate distance calculations where coordinates are available.

### 10. Administrator Dashboard

The administrative dashboard provides centralized platform management.

Administrators can:
- Manage registered users.
- Manage farmer and buyer accounts.
- Monitor agricultural listings.
- Manage product categories.
- Monitor orders and transactions.
- Monitor weather alerts.
- View system analytics.
- Generate reports.

### 11. Reports and Analytics

FarmLink provides analytical information to support decision-making.

Reports include:
- Agricultural product listings.
- Sales and revenue.
- Order completion rates.
- Harvest performance.
- Pre-order performance.
- Inventory status.
- User registration trends.
- Regional agricultural activity.

The prototype can also simulate post-harvest loss indicators to demonstrate the potential impact of advance ordering and weather-aware alerts.

---

## 🛠️ Technology Stack

The project is designed around the following technologies:

| Component | Technology |
|---|---|
| Frontend | React.js |
| Styling | Tailwind CSS |
| Icons | Lucide Icons |
| Charts | Recharts |
| Backend | Node.js |
| API Framework | Express.js |
| Database | PostgreSQL |
| Database Management | Supabase (optional) |
| Authentication | Supabase Auth or secure backend authentication |
| Real-Time Updates | WebSockets / Supabase Realtime |
| Weather API | OpenWeatherMap |
| Maps | Leaflet / OpenStreetMap |
| SMS Notifications | Twilio / Ghana-compatible SMS Gateway |
| Payment Integration | Paystack / Hubtel |
| Background Jobs | Cron / Scheduled Tasks |
| Version Control | Git and GitHub |

---

## 🏗️ System Architecture

FarmLink follows a client-server architecture.

The frontend communicates with the backend through API endpoints. The backend handles authentication, business logic, inventory operations, order processing, weather integration, and notification management.

PostgreSQL stores application data, while external services provide weather information, mapping, SMS, and payment capabilities.

### Main System Components

1. **Presentation Layer:** React-based user interfaces for Farmers, Buyers, and Administrators.
2. **Application Layer:** Node.js and Express.js backend services.
3. **Data Layer:** PostgreSQL relational database.
4. **Integration Layer:** External weather, mapping, payment, and notification services.
5. **Alert Processing Layer:** Scheduled background processes that evaluate weather conditions and generate alerts.

---

## 👥 User Roles

| Role | Main Responsibilities |
|---|---|
| Farmer | Manage farms, listings, harvests, inventory, and orders |
| Buyer | Discover produce, place orders, pre-order crops, and communicate with farmers |
| Administrator | Manage users, products, orders, reports, and platform settings |

---

## 🚀 Getting Started

Follow these instructions to set up the project locally.

### Prerequisites

Ensure that the following tools are installed:

- Node.js (LTS version recommended).
- npm.
- PostgreSQL.
- Git.
- A code editor such as Visual Studio Code.

External API accounts may also be required for weather, payment, mapping, and SMS integrations.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/farmlink.git
```

### 2. Navigate to the Project Directory

```bash
cd farmlink
```

### 3. Install Dependencies

Install the frontend and backend dependencies according to the project's directory structure.

For example:

```bash
npm install
```

If the frontend and backend are maintained separately, install dependencies inside each application directory.

### 4. Configure Environment Variables

Create a `.env` file in the appropriate application directory.

Example configuration:

```env
# Application
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL=your_postgresql_connection_string

# Authentication
JWT_SECRET=your_secure_jwt_secret

# Weather API
OPENWEATHER_API_KEY=your_openweathermap_api_key

# SMS Integration
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_phone_number

# Payment Integration
PAYSTACK_SECRET_KEY=your_paystack_secret_key

# Frontend
FRONTEND_URL=http://localhost:5173
```

**Important:** Replace placeholder values with actual credentials. Never commit your `.env` file or expose secret API keys in frontend code.

### 5. Configure the Database

Create a PostgreSQL database and configure the database connection.

Run the project's database migrations or schema initialization scripts.

Ensure that all required tables, relationships, constraints, and indexes are created.

### 6. Start the Development Server

Run the frontend and backend using the scripts defined in their respective `package.json` files.

For example:

```bash
npm run dev
```

The actual commands may differ depending on the project configuration.

---

## 🌦️ Weather API Configuration

FarmLink uses OpenWeatherMap to retrieve weather information.

To configure the integration:

1. Create an account with OpenWeatherMap.
2. Obtain an API key.
3. Add the key to your backend environment variables.
4. Configure the weather service to retrieve forecasts using farm location coordinates.
5. Implement caching and scheduled forecast updates.
6. Connect forecast results to the rule-based alert engine.

Weather information should only be presented as live data when successfully retrieved from the external API.

---

## 🗄️ Database Structure

The proposed database includes the following major entities:

| Table | Description |
|---|---|
| Users | Stores user authentication and account information |
| Farmer Profiles | Stores farmer-specific information |
| Buyer Profiles | Stores buyer-specific information |
| Farms | Stores farm details and geographical locations |
| Products | Stores agricultural product information |
| Product Categories | Organizes agricultural products |
| Harvest Listings | Stores expected harvest information |
| Inventory | Tracks product quantities and availability |
| Orders | Stores buyer orders |
| Order Items | Stores individual products associated with orders |
| Payments | Tracks payment records |
| Weather Records | Stores retrieved weather information |
| Weather Alerts | Stores generated weather alerts |
| Notifications | Stores user notifications |
| Conversations | Stores messaging conversations |
| Messages | Stores individual messages |
| Delivery Records | Tracks delivery information |
| Reviews | Stores buyer feedback |

---

## 🧪 Testing and Evaluation

FarmLink should be evaluated using functional testing, usability testing, and simulated post-harvest loss reduction scenarios.

### Functional Testing

- User registration and authentication.
- Role-based access control.
- Product listing and management.
- Harvest scheduling.
- Buyer pre-ordering.
- Order processing.
- Inventory updates.
- Weather API integration.
- Rule-based alert generation.
- Notification delivery.

### Evaluation Metrics

The prototype can be evaluated using:

- Number of successful pre-orders.
- Percentage of orders completed.
- Inventory accuracy.
- Weather alert generation accuracy.
- User satisfaction.
- Task completion time.
- Simulated post-harvest loss reduction.

Any simulated improvements should be clearly distinguished from actual field measurements.

---

## 🔐 Security Considerations

FarmLink is designed with security and data protection in mind.

Security considerations include:

- Secure password hashing.
- Role-based access control.
- Server-side authorization.
- Input validation.
- API rate limiting.
- Secure database connections.
- Environment variable protection.
- Transactional inventory updates.
- Protection against unauthorized data access.
- Secure payment verification.

---

## 🌍 Project Impact

FarmLink aims to contribute to a more efficient agricultural supply chain by:

- Connecting farmers directly with potential buyers.
- Improving access to agricultural markets.
- Encouraging advance ordering.
- Improving harvest planning.
- Providing weather-related risk notifications.
- Reducing unnecessary delays between harvesting and selling.
- Supporting better inventory management.
- Improving visibility across the agricultural supply chain.

The platform is initially designed with smallholder farmers and agricultural markets in Ghana in mind, while maintaining the flexibility to support other regions.

---

## 🔮 Future Enhancements

Potential future improvements include:

- Dedicated Android and iOS applications.
- AI-assisted crop demand forecasting.
- Crop disease detection.
- Advanced agricultural price monitoring.
- Digital logistics and delivery tracking.
- Farmer verification.
- Multilingual support.
- Offline-first functionality for rural communities.
- Expanded agricultural analytics.
- Integration with additional agricultural information services.

---

## 🤝 Contribution

Contributions, suggestions, and improvements are welcome.

To contribute:

1. Fork the repository.
2. Create a new feature branch.
3. Implement your changes.
4. Test your implementation.
5. Submit a pull request.

---

## 📄 License

This project is developed for academic and research purposes.

A suitable open-source license can be added when the project licensing terms have been established.

---

## 👨‍💻 Project Information

**Project Name:** FarmLink

**Project Category:** Agricultural Technology / Software Engineering

**Project Type:** Multi-Role Web-Based Agricultural Marketplace

**Primary Focus:** Agricultural Supply-Chain Management and Post-Harvest Loss Reduction

**Target Users:** Smallholder Farmers, Wholesalers, Retailers, Vendors, Restaurants, and Consumers.

**Core Innovation:** Advance Harvest Listing, Buyer Pre-Ordering, and Rule-Based Weather-Aware Harvest Alerts.

---

### 🌱 FarmLink

**Grow More. Waste Less. Sell Smarter.**

*Connecting Farmers to Markets, Reducing Food Loss.*
