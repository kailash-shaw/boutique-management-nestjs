Backend API for **VidyatechLabs**, a boutique management application.

Website: [https://www.vidyatechlabs.in/](https://www.vidyatechlabs.in/)

## Overview

The vidyatechlabs backend is built with NestJS and MySQL. It provides APIs for managing boutique operations, including:

- Authentication and user management
- Roles and permissions
- Companies and clients
- Products, categories, collections, and media
- Vendors and procurement
- Orders, shipments, and deliveries
- Payments and payment methods
- Shipping providers
- Cancellations and deduction reasons
- Shopify integration
- GST classes and settings

## Technology Stack

- Node.js
- NestJS
- TypeScript
- MySQL
- TypeORM
- Multer
- Nodemailer

## Prerequisites

- Node.js 18 or later
- npm
- MySQL
- An FTP server for media storage, if FTP uploads are enabled

## Installation

```bash
npm install
```

Create a `.env` file from the provided environment template:

```bash
cp env.sample .env
```

Configure the database, API, FTP, and storage values in `.env`.

## Environment Variables

| Variable            | Description                        |
| ------------------- | ---------------------------------- |
| `DATABASE_Host`     | MySQL host                         |
| `DATABASE_PORT`     | MySQL port                         |
| `DATABASE_USER`     | MySQL username                     |
| `DATABASE_PASSWORD` | MySQL password                     |
| `DATABASE_NAME`     | MySQL database name                |
| `API_PORT`          | Port used by the API server        |
| `FTP_HOST`          | FTP server host                    |
| `FTP_USER`          | FTP username                       |
| `FTP_PASSWORD`      | FTP password                       |
| `BASE_URL`          | Base URL for application resources |
| `STORAGE_URL`       | Public storage URL                 |

## Running the Application

```bash
# Development
npm run start

# Watch mode
npm run start:dev

# Debug mode
npm run start:debug

# Production
npm run start:prod
```

## Building

```bash
npm run build
```

The compiled application is generated in the `dist` directory.

## Testing

```bash
# Unit tests
npm run test

# End-to-end tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Code Formatting and Linting

```bash
npm run format
npm run lint
```

## License

This project is proprietary and private.
