import { BookOpen, Activity, Lightbulb, Music } from 'lucide-react';

export const RESULT_CONTENT = {
  VISUAL: {
    description: "Kamu adalah 'Si Pengamat'. Kamu lebih mudah mengingat apa yang kamu lihat daripada apa yang kamu dengar. Kamu suka kerapian, warna, dan gambaran besar.",
    quote: "Satu gambar bermakna seribu kata.",
    recommendations: [
      { icon: <BookOpen size={20} />, text: "Gunakan spidol warna-warni/stabilo saat mencatat." },
      { icon: <Activity size={20} />, text: "Buat Mind Mapping (Peta Konsep) visual." },
      { icon: <Lightbulb size={20} />, text: "Tonton video animasi pembelajaran." },
      { icon: <BookOpen size={20} />, text: "Tempel sticky notes materi di dinding." }
    ]
  },
  AUDITORI: {
    description: "Kamu adalah 'Si Pendengar'. Kamu belajar paling cepat dengan mendengarkan penjelasan dan berdiskusi. Telingamu tajam menangkap informasi.",
    quote: "Mendengar adalah kunci kebijaksanaan.",
    recommendations: [
      { icon: <Music size={20} />, text: "Rekam suaramu saat membaca materi, dengarkan ulang." },
      { icon: <Activity size={20} />, text: "Diskusi tanya-jawab dengan teman." },
      { icon: <Music size={20} />, text: "Ubah materi hafalan menjadi lagu/irama." },
      { icon: <Lightbulb size={20} />, text: "Hindari tempat bising saat belajar." }
    ]
  },
  KINESTETIK: {
    description: "Kamu adalah 'Si Penggerak'. Kamu tidak betah duduk diam. Kamu perlu bergerak, menyentuh, dan mempraktikkan langsung agar paham.",
    quote: "Pengetahuan sejati berasal dari pengalaman.",
    recommendations: [
      { icon: <Activity size={20} />, text: "Praktik langsung (Learning by Doing)." },
      { icon: <Activity size={20} />, text: "Belajar sambil berjalan atau ubah posisi duduk." },
      { icon: <Lightbulb size={20} />, text: "Gunakan alat peraga (globe, model 3D)." },
      { icon: <Activity size={20} />, text: "Istirahat singkat tiap 20 menit untuk bergerak." }
    ]
  }
};