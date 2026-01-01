type Scores = {
  VISUAL: number;
  AUDITORI: number;
  KINESTETIK: number;
};

// Interface untuk Tipe Data Soal
export interface Question {
  id: number;
  category: 'VISUAL' | 'AUDITORI' | 'KINESTETIK';
  question_text: string;
}

export class LearningStyleEngine {
  private scores: Scores = { VISUAL: 0, AUDITORI: 0, KINESTETIK: 0 };

  // Fungsi memproses jawaban
  processAnswer(category: string, isYes: boolean) {
    if (isYes) {
      // TypeScript akan komplain jika key salah, ini bagus untuk cegah bug
      if (category in this.scores) {
        this.scores[category as keyof Scores]++;
      }
    }
  }

  // Fungsi menyimpulkan hasil
  getResult() {
    const { VISUAL, AUDITORI, KINESTETIK } = this.scores;
    let result = 'VISUAL';

    if (AUDITORI > VISUAL && AUDITORI > KINESTETIK) result = 'AUDITORI';
    if (KINESTETIK > VISUAL && KINESTETIK > AUDITORI) result = 'KINESTETIK';

    return {
      style: result,
      scores: this.scores
    };
  }
}