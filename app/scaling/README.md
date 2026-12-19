
# CloudWise

CloudWise is a cloud workload recommendation and cost estimation platform developed for Cloud Hackathon 2026 - Problem 2.

## Features

- Workload input form
- 24-hour traffic templates and custom traffic curve
- Cloud service and deployment recommendations
- Monthly cost comparison for IaaS, Reserved IaaS, PaaS, SaaS and On-Premise
- Elastic scaling simulator
- Scenario saving and comparison
- REST API for cost estimation
- Health endpoint

## Technology Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Local Storage for current scenario saving

## Run Locally

1. Clone the repository.
2. Install dependencies:

   npm install

3. Start the development server:

   npm run dev

4. Open http://localhost:3000

## API Endpoints

### GET /health

Returns application health information.

### POST /api/estimate

Accepts workload details and returns cloud cost estimates.

### POST /api/recommend

Returns recommended cloud service and deployment models.

## Scaling Configuration

- Target utilisation: 70%
- Minimum instances: 1
- Scale-up delay: 1 hour
- Billing period: 720 hours per month

## Current Limitations

Scenario saving currently uses browser Local Storage.
Cloud database persistence and shareable scenario URLs are not yet implemented.

## Zero-Cost Deployment

The project is intended for deployment using free-tier hosting and database services. No paid services should be required.

## Project

Problem: Cloud Hackathon 2026 - Problem 2
Project Name: CloudWise
