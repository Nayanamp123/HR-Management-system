# HR Management System - Stilli Ads

A comprehensive HR management system with MongoDB backend for employee task tracking, attendance monitoring, and user management.

## Features

- **User Roles**: Admin, Staff, HR, and Part-time Employee
- **User Approval System**: All new registrations require admin approval
- **Digital Marketing Tasks**: Organized by categories (DM Documentation, Lead Generation, Web Design)
- **Real-time Task Timer**: Track time with color-coded alerts
- **Attendance Tracking**: Check-in/out with automatic time calculation
- **Profile Management**: Upload and display employee profile images
- **Reports & Analytics**: View employee performance and attendance data

## Setup Instructions

### 1. MongoDB Setup

1. Create a free MongoDB Atlas account at https://www.mongodb.com/cloud/atlas
2. Create a new cluster
3. Create a database user with read/write permissions
4. Get your connection string from the "Connect" button
5. Whitelist your IP address or use 0.0.0.0/0 for development

### 2. Environment Variables

Create a `.env.local` file in the root directory:

```env
MONGODB_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/hr_system?retryWrites=true&w=majority
NODE_ENV=development
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Create First Admin User

1. Go to the Register page
2. Create an account with role "Admin"
3. Login with your admin credentials

The first admin user can approve subsequent registrations.

## User Roles

- **Admin**: Full access - assign tasks, approve users, view all reports
- **HR**: View-only access to all reports and attendance
- **Staff**: Regular employees - can add tasks, track time, view own records
- **Part-time**: Similar to staff with assigned hourly rate and allocated hours

## Tech Stack

- **Frontend**: Next.js 16, React 19, TailwindCSS
- **Backend**: Next.js API Routes (Node.js)
- **Database**: MongoDB with native driver
- **Authentication**: bcryptjs password hashing
- **UI Components**: Radix UI + shadcn/ui

## Deployment

Deploy to Vercel:

1. Push code to GitHub
2. Connect repository to Vercel
3. Add `MONGODB_URI` environment variable in Vercel dashboard
4. Deploy

The application will automatically build and deploy.
