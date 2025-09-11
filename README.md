# Inventory App

## Description

This project is a modern web application designed for organizing and tracking your media consumption. Users can create custom lists to manage movies, TV shows, and more. The app uses the OMDB API to fetch media details and provides a clean, responsive interface for a seamless user experience.

---

## Features

- **User Authentication**: Secure user registration and login.
- **Personalized Dashboard**: A dashboard that displays random popular media and user-specific data.
- **Custom Lists**: Create, edit, and view personal media lists.
- **Search Functionality**: Search for movies and TV shows using the OMDB API.
- **Dynamic Modals**: Click on any media item to view detailed information in a responsive modal.
- **Data Persistence**: User lists and data are stored in a database.

---

## Technologies Used

- **Frontend**: EJS, JavaScript (ES6+), Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Authentication**: Passport.js, Express-session
- **API**: OMDb API

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/en)
- [npm](https://docs.npmjs.com/)
- [PostgreSQL](https://www.postgresql.org/)
- [An OMDb API Key](https://www.omdbapi.com/apikey.aspx/)

---

### Installation

1. Clone the repository

```bash
git clone https://github.com/josednl/inventory-application.git
cd inventory-application
```

2. Install dependencies

```bash
npm install
```

3. Create a .env file in the root directory with the following variables:

```bash
PGHOST=<Your DB host or localhost>
PGUSER=<Your DB user>
PGDATABASE=<Your DB name>
PGPASSWORD=<Your DB password>
PGPORT=<Your DB port>
SESSION_SECRET=<A long, random string>
OMDB_API_KEY=<Your OMDb API key>
```

4. Start development server

```bash
npm run dev
```

5. Start Tailwind

```bash
npm run build:css
```

6. Open your browser

Navigate to `http://localhost:3000` to view the application

---

### Running Tests

```bash
npm test
```
