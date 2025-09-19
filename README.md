# OpenMic AI Intake Agent

An AI-powered phone bot system that handles different types of calls automatically.

## What This Does

This app creates AI bots that can:
- Answer phone calls
- Get information from databases during calls
- Handle medical, legal, and receptionist calls
- Store call records and transcripts

## Quick Setup

1. **Install dependencies**
   npm install

2. **Set up environment**
   Copy `.env.example` to `.env` and add your keys:
   ```env
   OPENMIC_API_KEY=your_key_here
   NEXT_PUBLIC_NGROK_URL=your_ngrok_url_here
   DATABASE_URL="file:./prisma/dev.db"
   ```

3. **Start ngrok**
   ngrok http 3000
   

4. **Run the app**
   
   npm run dev
   

5. **Open browser**
   Go to `http://localhost:3000`

## How to Use

### Create a Bot
1. Click "Create Bot"
2. Pick a domain (Medical, Legal, or Receptionist)
3. Fill in the details
4. Save it

### Test the Bot
1. Go to OpenMic dashboard
2. Use "Test Call" feature
3. Talk to your bot
4. Check call logs in the app

## What Each Domain Does

**Medical Bot**
- Asks for patient Medical ID
- Looks up medical records
- Shows allergies and medications

**Legal Bot**
- Asks for case number
- Gets case details
- Shows court dates

**Receptionist Bot**
- Asks for employee name
- Finds where they are
- Helps with directions

## File Structure

```
app/
├── api/bots/          # Bot management
├── api/webhooks/      # Call handling
└── page.tsx           # Main page

components/
├── bot-form.tsx       # Bot creation form
├── bot-list.tsx       # Bot list
└── call-logs.tsx      # Call history

lib/
├── openmic.ts         # OpenMic API
├── prisma.ts          # Database
└── prompts/           # Bot prompts
```

## API Endpoints

**Bots**
- `GET /api/bots` - List all bots
- `POST /api/bots` - Create bot
- `PUT /api/bots/[id]` - Update bot
- `DELETE /api/bots/[id]` - Delete bot

**Webhooks**
- `POST /api/webhooks/pre-call` - Before call starts
- `POST /api/webhooks/function-call` - During call
- `POST /api/webhooks/post-call` - After call ends

## Troubleshooting

**Bot not working?**
- Check if ngrok is running
- Verify API keys are correct
- Make sure database is set up

**Database issues?**

npx prisma db push
npx prisma generate


**Webhook not receiving calls?**
- Check ngrok URL is updated in environment
- Verify OpenMic webhook configuration

## Tech Stack

- Next.js 14 (React framework)
- TypeScript (type safety)
- Prisma (database)
- SQLite (local database)
- Tailwind CSS (styling)
- OpenMic API (AI calls)

## Getting API Keys

1. Sign up at [OpenMic](https://chat.openmic.ai/signup)
2. Get API key from dashboard
3. Add to your `.env` file

![App Screenshot](images/images.png)
