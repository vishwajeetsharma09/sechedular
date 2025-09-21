# Quiet Hours Scheduler

A study block management system built with Next.js, Supabase, and MongoDB that helps you schedule study sessions and receive email reminders.

## Features

- **User Authentication**: Secure login/signup using Supabase Auth
- **Study Block Management**: Create, edit, and delete study blocks
- **Overlap Prevention**: System prevents overlapping study blocks for the same user
- **Email Reminders**: Automated email notifications 10 minutes before study blocks start
- **Reminder Logs**: Track the status of all reminder notifications in MongoDB
- **Responsive Design**: Modern UI built with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Authentication**: Supabase Auth
- **Database**: Supabase PostgreSQL (primary), MongoDB (logs)
- **Email**: Supabase Edge Functions with cron jobs
- **Deployment**: Vercel (recommended)

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
cd quiet-hours-scheduler
npm install
```

### 2. Set up Supabase

1. Go to [Supabase](https://supabase.com) and create a new project
2. Copy your project URL and anon key
3. Run the SQL schema from `supabase-schema.sql` in your Supabase SQL editor
4. Update `.env.local` with your Supabase credentials

### 3. Set up MongoDB

1. Create a MongoDB database (local or cloud)
2. Update the `MONGODB_URI` in `.env.local`

### 4. Configure Email Service

1. Set up your email service credentials in `.env.local`
2. Update the email sending logic in `supabase/functions/send-reminders/index.ts`

### 5. Deploy Supabase Edge Function

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref YOUR_PROJECT_REF

# Deploy the edge function
supabase functions deploy send-reminders
```

### 6. Set up Cron Job

1. Go to your Supabase project dashboard
2. Navigate to Database > Functions
3. Set up a cron job to call the `send-reminders` function every minute

### 7. Run the Application

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## Environment Variables

Create a `.env.local` file with the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
MONGODB_URI=your_mongodb_connection_string
EMAIL_HOST=your_email_host
EMAIL_PORT=your_email_port
EMAIL_USER=your_email_username
EMAIL_PASS=your_email_password
```

## Database Schema

### Supabase (PostgreSQL)

- **study_blocks**: Stores user study blocks with RLS policies
- **Row Level Security**: Users can only access their own data
- **Overlap Prevention**: Database constraints prevent overlapping blocks

### MongoDB

- **reminder_logs**: Stores all reminder notification attempts and results

## API Endpoints

- `GET /api/study-blocks?user_id={id}` - Get user's study blocks
- `POST /api/study-blocks` - Create a new study block
- `PUT /api/study-blocks/[id]` - Update a study block
- `DELETE /api/study-blocks/[id]` - Delete a study block
- `GET /api/reminder-logs?user_id={id}` - Get user's reminder logs

## Features in Detail

### Study Block Management
- Create study blocks with start and end times
- Edit existing study blocks
- Delete study blocks
- Visual status indicators (Upcoming, Active, Completed)
- Overlap prevention with user-friendly error messages

### Email Reminders
- Automated cron job runs every minute
- Checks for study blocks starting in the next 10 minutes
- Sends email reminders to users
- Marks reminders as sent to prevent duplicates
- Logs all reminder attempts in MongoDB

### Security
- Row Level Security (RLS) ensures data isolation
- User authentication required for all operations
- Input validation and sanitization
- Error handling and logging

## Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Other Platforms

The application can be deployed to any platform that supports Next.js applications.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details