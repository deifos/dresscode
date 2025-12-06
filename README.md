# DressCode

AI-powered virtual try-on app. Upload your photo, add clothing items, and see how they look on you.

## Features

- Upload or capture your photo
- Build a wardrobe with up to 20 clothing items
- Select up to 3 items to try on at once
- AI generates realistic try-on results
- Gallery saves generated images for 72 hours
- Use generated images as base for iterative styling

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file with your fal.ai API key:
```
FAL_KEY=your_api_key_here
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Tech Stack

- Next.js 16
- fal.ai (Kling Image model)
- Tailwind CSS
- shadcn/ui
