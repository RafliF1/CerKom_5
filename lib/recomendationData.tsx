import { 
  BookOpen, Activity, Lightbulb, Music, User, 
  Video, PenTool, Mic, Headphones, Map, 
  Scissors, MonitorPlay, Users, Layers, Highlighter 
} from 'lucide-react';

export const RECOMMENDATIONS = {
  VISUAL: [
    { 
      icon: <Highlighter size={20} />, 
      text: "Gunakan stabilo warna-warni untuk menandai kata kunci penting." 
    },
    { 
      icon: <Layers size={20} />, 
      text: "Buat Mind Mapping (Peta Konsep) dengan banyak gambar dan cabang warna." 
    },
    { 
      icon: <Video size={20} />, 
      text: "Belajar lewat video animasi atau YouTube (seperti Kok Bisa? atau Ruangguru)." 
    },
    { 
      icon: <MonitorPlay size={20} />, 
      text: "Gunakan flashcards (kartu kilat) bergambar untuk menghafal istilah." 
    },
    { 
      icon: <BookOpen size={20} />, 
      text: "Tempel poster, diagram, atau sticky notes rangkuman di dinding kamar." 
    },
    { 
      icon: <PenTool size={20} />, 
      text: "Cobalah menggambar ulang materi pelajaran dalam bentuk komik atau sketsa." 
    }
  ],

  
  AUDITORI: [
    { 
      icon: <Mic size={20} />, 
      text: "Rekam suaramu saat membaca materi, lalu dengarkan ulang di waktu senggang." 
    },
    { 
      icon: <Users size={20} />, 
      text: "Ajak teman atau orang tua diskusi tanya-jawab (mini quiz lisan)." 
    },
    { 
      icon: <Music size={20} />, 
      text: "Ubah materi hafalan menjadi lirik lagu dengan irama favoritmu." 
    },
    { 
      icon: <Headphones size={20} />, 
      text: "Dengarkan podcast pendidikan atau audiobook daripada membaca buku tebal." 
    },
    { 
      icon: <Mic size={20} />, 
      text: "Bacalah materi dengan suara lantang (jangan dalam hati)." 
    },
    { 
      icon: <Lightbulb size={20} />, 
      text: "Hindari tempat bising. Gunakan musik instrumental lembut untuk fokus." 
    }
  ],


  KINESTETIK: [
    { 
      icon: <Activity size={20} />, 
      text: "Lakukan eksperimen atau praktik langsung (Learning by Doing)." 
    },
    { 
      icon: <User size={20} />, 
      text: "Belajar sambil berjalan-jalan santai, jangan duduk diam terlalu lama." 
    },
    { 
      icon: <Layers size={20} />, 
      text: "Gunakan alat peraga fisik seperti globe, balok, lego, atau model 3D." 
    },
    { 
      icon: <Scissors size={20} />, 
      text: "Buat kerajinan tangan atau proyek mading yang berkaitan dengan materi." 
    },
    { 
      icon: <Activity size={20} />, 
      text: "Gunakan teknik Pomodoro: Belajar 20 menit, lalu bergerak/istirahat 5 menit." 
    },
    { 
      icon: <Map size={20} />, 
      text: "Kunjungi museum, taman, atau laboratorium alam untuk belajar di lapangan." 
    }
  ]
};