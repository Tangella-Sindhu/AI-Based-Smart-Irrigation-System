# 🌱 AI-Based Irrigation Management System

### Predictive Water Scheduling and Crop Optimization

An AI-powered web application designed to support data-driven irrigation planning by predicting crop water requirements and converting those predictions into practical irrigation quantities for agricultural fields.

The system combines **machine learning, web technologies, database management, weather information, analytics, notifications, Progressive Web App capabilities, and AI-powered language and voice functionality** into a unified irrigation management platform.

---

## 📌 Project Overview

Efficient irrigation management is important for reducing unnecessary water consumption while ensuring that crops receive an appropriate amount of water.

The **AI-Based Irrigation Management System** provides a software-based approach to irrigation planning by using field-related and environmental information to predict the water requirement of selected crops.

The system uses a **Gradient Boosting machine learning model** to predict the water requirement for **Rice, Maize, and Cotton**. The predicted requirement is represented in millimetres and is then converted into an estimated quantity of water based on the selected field area.

The platform provides a web-based interface through which users can manage their fields, access weather information, view irrigation predictions, analyze irrigation-related information, receive notifications, and interact with the system using regional-language and voice capabilities.

---

## 🎯 Objectives

The main objectives of the project are:

* Develop an AI-based system for irrigation water requirement prediction.
* Support data-driven irrigation planning.
* Predict water requirements for selected crops using machine learning.
* Convert predicted water requirements into practical irrigation quantities.
* Provide field, crop, weather, prediction, and notification management.
* Present irrigation-related information through analytics and visualizations.
* Provide notifications and alerts for relevant application conditions.
* Improve accessibility through regional-language and voice interaction.
* Provide a responsive Progressive Web App experience.

---

## ✨ Key Features

| Feature                              | Description                                               |
| ------------------------------------ | --------------------------------------------------------- |
| 🔐 **User Authentication**           | User registration and login functionality                 |
| 🌾 **Field Management**              | Add and manage agricultural field information             |
| 🌱 **Crop Management**               | Manage crop information associated with fields            |
| 🌦️ **Weather Information**          | Access weather information through API integration        |
| 🤖 **AI Irrigation Prediction**      | Predict crop water requirements using Gradient Boosting   |
| 💧 **Water Requirement Calculation** | Convert predicted water requirement into estimated litres |
| 📊 **Analytics**                     | Visualize irrigation and water-related information        |
| 🔔 **Notifications & Alerts**        | Provide application notifications and alerts              |
| 🗣️ **Sarvam AI**                    | Regional-language and voice interaction                   |
| 📱 **Progressive Web App**           | App-like experience using Serwist                         |
| 🧪 **Testing**                       | Backend and frontend testing                              |
| 📄 **Reports**                       | Generate application reports                              |

---

# 🏗️ System Architecture

The system follows a layered architecture where the frontend, backend, database, machine learning component, external services, and supporting services work together.

```text
                         ┌──────────────────────┐
                         │         USER         │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │    Next.js Frontend  │
                         │        + PWA         │
                         └──────────┬───────────┘
                                    │
                               API Requests
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │    FastAPI Backend   │
                         │  Application Logic   │
                         └───────┬───────┬──────┘
                                 │       │
                    ┌────────────┘       └─────────────┐
                    ▼                                  ▼
          ┌────────────────────┐             ┌────────────────────┐
          │    PostgreSQL      │             │  Machine Learning  │
          │      Database      │             │ Gradient Boosting  │
          └────────────────────┘             └─────────┬──────────┘
                                                       │
                                                       ▼
                                            Irrigation Prediction
                                                       │
                                                       ▼
                                            Water Calculation
                                                       │
                            ┌──────────────────────────┼─────────────────────────┐
                            ▼                          ▼                         ▼
                     ┌─────────────┐          ┌───────────────┐          ┌──────────────┐
                     │  Analytics  │          │ Notifications │          │  Sarvam AI   │
                     │             │          │   & Alerts    │          │ Language/Voice│
                     └─────────────┘          └───────────────┘          └──────────────┘
```

---

# 🔄 End-to-End Workflow

The complete application workflow can be represented as:

```text
User Registration / Login
            ↓
Field & Crop Information
            ↓
Weather Information
            ↓
Backend Processing
            ↓
Machine Learning Prediction
            ↓
Predicted Water Requirement
            ↓
Irrigation Water Calculation
            ↓
Irrigation Recommendation
            ↓
Analytics / Notifications / Alerts
            ↓
Regional Language & Voice Support
```

---

# 🤖 Machine Learning

Machine learning is the core component responsible for irrigation water requirement prediction.

The project explored suitable approaches during development, and **Gradient Boosting** was selected for the final implementation.

### Supported Crops

The final model supports:

* 🌾 Rice
* 🌽 Maize
* 🧵 Cotton

The model predicts the required water amount in **millimetres**.

### Machine Learning Workflow

```text
Dataset Selection
        ↓
Data Exploration
        ↓
Data Cleaning
        ↓
Data Preprocessing
        ↓
Feature Preparation
        ↓
Model Training
        ↓
Model Testing & Evaluation
        ↓
Gradient Boosting Selection
        ↓
Model Integration
        ↓
Irrigation Prediction
```

The trained model is integrated with the backend so that predictions can be generated as part of the application workflow.

---

# 💧 Irrigation Water Calculation

The system converts the machine learning prediction into an estimated water quantity for the selected field.

The field area is entered in acres and converted into hectares.

### Area Conversion

```text
Area (hectares) = Area (acres) × 0.404686
```

The predicted water requirement is then converted into litres using:

```text
Water Required (litres)
=
Water Requirement (mm)
×
Area (hectares)
×
10,000
```

This calculation allows the system to convert the ML prediction into a practical estimate of the amount of water required for the selected field.

---

# 🌦️ Weather Integration

Weather information is integrated into the application through weather API services.

The weather functionality allows users to access relevant weather information associated with their selected field location.

Weather-related information is also part of the data-driven irrigation decision process.

---

# 🌾 Field and Crop Management

The system provides functionality for managing agricultural field information and associated crop information.

Users can:

* Add field information.
* Manage existing fields.
* Associate crop information with fields.
* Access field-specific irrigation information.
* Use field area information for irrigation water calculations.

The field location is also used to obtain relevant weather information.

---

# 📊 Analytics

The application includes analytics functionality to help users understand irrigation-related information through graphical representations.

The frontend uses **Recharts** for data visualization.

Analytics can be used to present information such as:

* Irrigation-related trends.
* Water usage information.
* Historical application data.
* Prediction-related information.

The goal is to present information in a clear visual format rather than relying only on raw data.

---

# 🔔 Notifications and Alerts

The application includes a notification and alert system integrated with the backend.

**Firebase Cloud Messaging (FCM)** is used for push notification functionality.

### Notification Workflow

```text
Application Condition
        ↓
Backend Notification Logic
        ↓
Firebase Cloud Messaging
        ↓
User Device
        ↓
Push Notification
```

The notification system was integrated and tested as part of the complete application workflow.

---

# 🗣️ Sarvam AI Integration

**Sarvam AI** is integrated to improve accessibility through regional-language and voice interaction.

The project includes dedicated services for language and voice functionality.

The integration supports:

* Regional-language interaction.
* AI-generated irrigation information.
* Voice-based interaction.
* Voice output for relevant information.
* Improved accessibility for users who prefer regional languages.

Sarvam AI functionality was integrated and tested during the final stages of development.

---

# 📱 Progressive Web App

The application is developed with Progressive Web App capabilities using **Serwist**.

The PWA implementation includes:

* Service worker.
* Web app manifest.
* Application icons.
* Responsive interface.
* App-like experience on supported devices.

The project contains PWA resources including:

```text
frontend/
├── public/
│   ├── manifest.webmanifest
│   ├── sw.js
│   └── icons/
│
└── src/
    └── sw.ts
```

---

# 🛠️ Technology Stack

## Frontend

* **Next.js**
* **JavaScript / JSX**
* **Tailwind CSS**
* **Recharts**
* **Serwist**

## Backend

* **Python**
* **FastAPI**
* **Uvicorn**
* **SQLAlchemy**

## Database

* **PostgreSQL**

## Machine Learning

* **Python**
* **Scikit-learn**
* **Gradient Boosting**

## Services & Integrations

* Weather API
* Firebase Cloud Messaging
* Sarvam AI

## Testing

* Pytest
* Vitest

## Version Control

* Git
* GitHub

---

# 🗄️ Database

PostgreSQL is used as the primary database for storing and managing application information.

The application maintains data related to areas such as:

* Users
* States
* Districts
* Villages
* Fields
* Weather history
* Prediction history
* Notifications
* Predictions

The backend uses SQLAlchemy for database interaction.

The project also contains a dedicated `database/` directory for supporting database scripts.

---

# 🔌 Backend

The backend is developed using **FastAPI** and handles the server-side functionality of the application.

The backend is responsible for:

* Authentication.
* Application logic.
* Database communication.
* Field management.
* Irrigation functionality.
* Prediction functionality.
* Weather integration.
* Notification handling.
* Report generation.
* Sarvam AI services.
* Communication between the frontend and ML components.

### Backend API Areas

The backend contains routes for major application functionality, including:

```text
backend/app/routes/

├── auth.py
├── fields.py
├── irrigation.py
├── locations.py
├── lookups.py
├── notifications.py
├── prediction.py
├── reports.py
└── weather.py
```

---

# 🎨 Frontend

The frontend is developed using **Next.js** and provides the main user interface for the application.

Major application areas include:

* Login
* Registration
* Dashboard
* Field Management
* AI Prediction
* Irrigation
* Analytics
* Weather
* Notifications
* Profile
* Offline/PWA functionality

The frontend also contains reusable components for:

* Dashboard
* AI features
* Analytics
* Notifications
* Weather
* PWA
* Common UI elements

---

# 🧪 Testing

Testing was performed throughout development to verify individual components as well as the complete application workflow.

## Backend Testing

The backend contains tests for:

* Authentication
* Fields
* Irrigation
* Notifications
* Reports
* Weather

```text
backend/tests/

├── test_auth.py
├── test_fields.py
├── test_irrigation.py
├── test_notifications.py
├── test_reports.py
└── test_weather.py
```

## Frontend Testing

Frontend tests are included for UI and common components.

```text
frontend/tests/

├── common-components.test.jsx
├── setup.js
└── ui-components.test.jsx
```

## End-to-End Verification

The integrated application was tested to verify that the major components worked together correctly.

The workflow included:

```text
Frontend
   ↓
Backend API
   ↓
Database
   ↓
ML Prediction
   ↓
Irrigation Calculation
   ↓
Frontend Result
   ↓
Notifications / Supporting Services
```

Testing and debugging were performed to identify integration issues and verify the final application workflow.

---

# 📂 Project Structure

The major project structure is organized as follows:

```text
ai-irrigation-system/
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   ├── auth.py
│   │   │   ├── fields.py
│   │   │   ├── irrigation.py
│   │   │   ├── locations.py
│   │   │   ├── lookups.py
│   │   │   ├── notifications.py
│   │   │   ├── prediction.py
│   │   │   ├── reports.py
│   │   │   └── weather.py
│   │   │
│   │   ├── auth.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── firebase_admin.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── notification_rules.py
│   │   ├── notification_scheduler.py
│   │   ├── sarvam_service.py
│   │   ├── sarvam_voice_service.py
│   │   └── schemas.py
│   │
│   ├── ml/
│   │   ├── datasets/
│   │   │   └── irrigation_dataset.csv
│   │   ├── models/
│   │   │   └── gradient_boosting_irrigation_model.pkl
│   │   ├── compare_models.py
│   │   ├── predict.py
│   │   ├── preprocess.py
│   │   └── train_gradient_boosting.py
│   │
│   └── tests/
│
├── database/
│   ├── insert_test_field.py
│   └── seed_location_masters.py
│
├── frontend/
│   ├── public/
│   │   ├── manifest.webmanifest
│   │   ├── sw.js
│   │   └── icons/
│   │
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── services/
│   │   └── utils/
│   │
│   └── tests/
│
├── video/
├── SmartIrrigation_TestCases.xlsx
├── SmartIrrigation.docx
└── README.md
```

---

# ⚙️ Installation and Setup

## Prerequisites

Make sure the following are installed:

* Python
* Node.js
* npm
* PostgreSQL
* Git

---

## 1. Clone the Repository

```bash
git clone <repository-url>
cd ai-irrigation-system
```

---

## 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate the environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install the Python dependencies according to the dependency configuration used by the project.

Configure the backend environment variables and PostgreSQL connection.

Start the FastAPI application using the configured Uvicorn entry point.

---

## 3. Database Setup

Make sure PostgreSQL is installed and running.

Create the required database and configure the database connection used by the backend.

The project contains database-related scripts under:

```text
database/
```

Run the required database initialization or data setup scripts according to the project configuration.

---

## 4. Frontend Setup

Open a new terminal and navigate to the frontend:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Configure the required frontend environment variables.

Start the development server:

```bash
npm run dev
```

The Next.js application will then be available through the local development URL provided by the development server.

---

# 🔐 Environment Variables

The application uses environment variables for configuration and external services.

Depending on the project environment, configuration may include:

* PostgreSQL database connection
* Backend API URL
* Weather API credentials
* Firebase configuration
* Sarvam AI credentials

The frontend contains an `.env.local` configuration file.

> **Important:** Never commit passwords, API keys, database credentials, Firebase private keys, or other sensitive information to GitHub.

---

# 🔄 Development Workflow

The project was developed through a structured process:

```text
Requirement Analysis
        ↓
Project Architecture
        ↓
Workflow & Database Design
        ↓
Frontend / Backend / Database Setup
        ↓
Authentication & Dashboard
        ↓
Dataset Selection
        ↓
Data Cleaning & Preprocessing
        ↓
ML Model Training & Testing
        ↓
Gradient Boosting Selection
        ↓
Backend API Integration
        ↓
Database & Frontend Integration
        ↓
PWA Development
        ↓
Notifications & Alerts
        ↓
Sarvam AI Integration
        ↓
Testing & Debugging
        ↓
End-to-End Verification
        ↓
Final Review & Documentation
```

---

# 📈 Project Development Highlights

The project development involved progressive integration of different technologies.

### Initial Development

The project began with understanding the irrigation problem, defining the system architecture and workflow, designing the database structure, and setting up the frontend, backend, and database environments.

### Machine Learning Development

Suitable datasets were explored and prepared. The machine learning component was developed and evaluated, leading to the selection of Gradient Boosting for the final irrigation prediction implementation.

### Application Integration

The trained ML model was integrated with the FastAPI backend, database, and Next.js frontend so that irrigation predictions could be accessed through the application.

### Feature Integration

Additional functionality such as analytics, PWA capabilities, notifications, alerts, and Sarvam AI language and voice support was integrated into the application.

### Testing and Finalization

Test cases were prepared and executed, application modules were tested individually and together, integration issues were resolved, and the complete workflow was verified before final project review and demonstration.

---

# 🔮 Future Scope

The project can be extended in several directions:

* Support additional crops after obtaining and validating suitable training datasets.
* Improve prediction performance using larger and more diverse datasets.
* Enhance irrigation analytics and historical comparisons.
* Expand regional-language support.
* Improve voice-based interaction.
* Improve notification personalization.
* Further optimize the application for low-connectivity environments.
* Add additional monitoring and deployment capabilities.

---

# 👥 Team

Developed as part of the **Infosys Springboard Virtual Internship 7.0**.

The project involved collaborative work across:

* Frontend Development
* Backend Development
* Machine Learning
* Database Management
* API Integration
* Testing
* Notifications
* AI Language and Voice Integration
* Documentation
* Project Presentation
* Project Demonstration

---

# 🙏 Acknowledgements

We would like to express our sincere gratitude to **Infosys Springboard** for providing us with the opportunity to participate in Virtual Internship 7.0 and gain practical experience through this project.


---

# 📄 Project Information

**Project:** AI-Based Irrigation Management System for Predictive Water Scheduling and Crop Optimization

**Program:** Infosys Springboard Virtual Internship 7.0

**Primary Domain:** Artificial Intelligence, Machine Learning, Data-Driven Agriculture

**Final ML Model:** Gradient Boosting

**Supported Crops:** Rice, Maize, Cotton

**Frontend:** Next.js

**Backend:** FastAPI

**Database:** PostgreSQL

**PWA:** Serwist

**AI Language & Voice:** Sarvam AI

**Notifications:** Firebase Cloud Messaging

---

## 📌 Note

This project was developed as an educational and internship project to explore the application of machine learning, web technologies, databases, APIs, analytics, and AI-powered interaction in agricultural irrigation management.

---
