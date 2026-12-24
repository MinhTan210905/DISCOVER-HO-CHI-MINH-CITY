export const GAME_DEFS = [
  // ── ĐỊA LÝ ──
  {
    id: "tro-choi-vi-tri",
    title: "Cuộc Phiêu Lưu Của Táo Đỏ",
    category: "Địa lí",
    description:
      "Kiểm tra kiến thức của bạn về vị trí địa lí mới nhất của TP.HCM sau sáp nhập qua 5 câu hỏi thú vị.",
    image: "/images/tro_choi/vi_tri/tao_do.png",
    totalQuestions: 5,
    route: "/tro-choi-vi-tri",
    lesson: "/vi-tri",
    nameKey: "learning_page.quiz.games.vi_tri.title",
    storageKey: "tc_vi_tri_state",
  },
  {
    id: "tro-choi-kinh-te",
    title: "Truy Tìm Ô Chữ",
    category: "Địa lí",
    description:
      "Tìm 5 từ khóa về địa lí kinh tế được ẩn giấu trong bảng chữ cái.",
    image: "/images/dia_ly_3.webp",
    totalQuestions: 5,
    route: "/tro-choi-kinh-te",
    lesson: "/kinh-te",
    nameKey: "learning_page.quiz.games.kinh_te.title",
    storageKey: "tc_kinh_te_state_v3",
  },
  {
    id: "tro-choi-dia-li-tu-nhien",
    title: "Truy Tìm Bí Ẩn Tự Nhiên",
    category: "Địa lí",
    description:
      "Xé túi mù khám phá 10 câu hỏi địa lí tự nhiên về TP.HCM. Chọn đáp án đúng để ghi điểm!",
    image: "/images/tro_choi/dia_li_tu_nhien/tui_mu_hong.png",
    totalQuestions: 10,
    route: "/tro-choi-dia-li-tu-nhien",
    lesson: "/tu-nhien",
    nameKey: "learning_page.quiz.games.tu_nhien.title",
    storageKey: "tc_dia_li_tu_nhien_state_v2",
  },
  {
    id: "tro-choi-dan-cu",
    title: "Quán Ăn Hạnh Phúc",
    category: "Địa lí",
    description:
      "Chọn món ăn và trả lời 5 câu hỏi về dân cư TP.HCM. Đúng thì hoàn thiện món, sai thì… khay vỡ!",
    image: "/images/tro_choi/dan_cu/dau_bep_1.webp",
    totalQuestions: 5,
    route: "/tro-choi-dan-cu",
    lesson: "/dan-cu",
    nameKey: "learning_page.quiz.games.dan_cu.title",
    storageKey: "tc_dan_cu_state",
  },

  // ── LỊCH SỬ ──
  {
    id: "tro-choi-di-tich-lich-su",
    title: "Phân Loại Di Tích",
    category: "Lịch sử",
    description:
      "Phân loại 9 di tích lịch sử vào đúng thời kì. Rèn luyện kiến thức lịch sử qua trò chơi tương tác!",
    image: "/images/tro_choi/di_tich_lich_su/ĐÌNH THẦN THẮNG TAM.webp",
    totalQuestions: 9,
    route: "/tro-choi-di-tich-lich-su",
    lesson: "/di-tich",
    nameKey: "learning_page.quiz.games.di_tich.title",
    storageKey: "tc_ditichlichsu_state",
  },
  {
    id: "tro-choi-nhan-vat-lich-su",
    title: "Giải Mã Bí Ẩn",
    category: "Lịch sử",
    description:
      "Đọc các gợi ý gợi nhớ lịch sử hào hùng và sắp xếp lại các chữ cái bị xáo trộn để tìm ra tên nhân vật.",
    image: "/images/lich_su_3.webp",
    totalQuestions: 14,
    route: "/tro-choi-nhan-vat-lich-su",
    lesson: "/nhan-vat",
    nameKey: "learning_page.quiz.games.nhan_vat.title",
    storageKey: "tc_nhanvatlichsu_state_v2",
  },

  // ── VĂN HÓA ──
  {
    id: "tro-choi-am-thuc",
    title: "Đuổi Hình Bắt Chữ",
    category: "Văn hóa",
    description:
      "Nhìn hình ảnh món ăn Sài Gòn và đoán tên chính xác. Thử thách vốn hiểu biết ẩm thực của bạn!",
    image: "/images/tro_choi/am_thuc/p01_a7m2q.jpg",
    totalQuestions: 10,
    route: "/tro-choi-am-thuc",
    lesson: "/am-thuc",
    nameKey: "learning_page.quiz.games.am_thuc.title",
    storageKey: "tc_amthuc_state",
  },
  {
    id: "tro-choi-lang-nghe",
    title: "Tìm Đúng Làng - Đoán Đúng Nghề",
    category: "Văn hóa",
    description:
      "Ghép hình ảnh làng nghề và tên nghề truyền thống. Càng nhiều cặp đúng, điểm càng cao!",
    image: "/images/tro_choi/lang_nghe/lang_nghe_01.webp",
    totalQuestions: 5,
    route: "/tro-choi-lang-nghe",
    lesson: "/lang-nghe",
    nameKey: "learning_page.quiz.games.lang_nghe.title",
    storageKey: "tc_lang_nghe_state_v3",
  },
  {
    id: "tro-choi-le-hoi",
    title: "Dấu Ấn Lễ Hội Địa Phương Em",
    category: "Văn hóa",
    description:
      "Chọn từ khóa đúng cho 8 lễ hội truyền thống. Ôn tập kiến thức văn hóa lễ hội Việt Nam!",
    image: "/images/tro_choi/le_hoi/Lễ hội Yang Va.webp",
    totalQuestions: 8,
    route: "/tro-choi-le-hoi",
    lesson: "/le-hoi",
    nameKey: "learning_page.quiz.games.le_hoi.title",
    storageKey: "tc_le_hoi_state_v2",
  },
];
