import { NextResponse } from 'next/server';

// [FIX] Interface agar tidak error 'any'
interface AnswerItem {
  category: string;
  isYes: boolean;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { answers } = body;

    let vScore = 0, aScore = 0, kScore = 0;

    if (Array.isArray(answers)) {
      // [FIX] Casting ke AnswerItem[]
      (answers as AnswerItem[]).forEach((item) => {
        if (item.isYes) {
          if (item.category === 'VISUAL') vScore++;
          if (item.category === 'AUDITORI') aScore++;
          if (item.category === 'KINESTETIK') kScore++;
        }
      });
    }

    let resultStyle = 'VISUAL';
    if (aScore > vScore && aScore > kScore) resultStyle = 'AUDITORI';
    if (kScore > vScore && kScore > aScore) resultStyle = 'KINESTETIK';

    return NextResponse.json({
      style: resultStyle,
      scores: { VISUAL: vScore, AUDITORI: aScore, KINESTETIK: kScore }
    });

  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}