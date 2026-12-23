// 3.4 Bài kiểm tra trước/sau thực nghiệm – 4 câu cho mỗi tiêu chí của Bảng 3.6.
export const CRITERIA = {
  meaning: 'Hiểu nghĩa của từ',
  system: 'Hệ thống hoá vốn từ',
  usage: 'Sử dụng từ',
};

export const QUESTIONS = [
  {
    c: 'meaning',
    q: '“Bát ngát” có nghĩa là gì?',
    options: ['Rất cao và dốc', 'Rộng lớn đến mức tầm mắt không nhìn hết', 'Nhỏ và hẹp', 'Có nhiều màu sắc'],
    answer: 1,
  },
  {
    c: 'meaning',
    q: 'Từ “hùng vĩ” dùng để tả sự vật nào hợp nhất?',
    options: ['Một giọt sương', 'Chiếc lá nhỏ', 'Dãy núi cao lớn', 'Cây bút chì'],
    answer: 2,
  },
  {
    c: 'meaning',
    q: 'Từ “chân” trong “chân núi” có nghĩa là gì?',
    options: [
      'Bộ phận để đi của người',
      'Đỉnh cao nhất của núi',
      'Phần dưới cùng của núi, tiếp giáp với mặt đất',
      'Cây cối mọc trên núi',
    ],
    answer: 2,
  },
  {
    c: 'meaning',
    q: '“Học hỏi” có nghĩa là gì?',
    options: [
      'Tìm tòi, hỏi han để học tập',
      'Chỉ đọc sách giáo khoa',
      'Hỏi bài bạn trong giờ kiểm tra',
      'Học thuộc lòng',
    ],
    answer: 0,
  },
  {
    c: 'system',
    q: 'Nhóm nào gồm các từ đồng nghĩa?',
    options: [
      'bao la, chật hẹp, rộng rãi',
      'xanh ngắt, đỏ thắm, vàng hoe',
      'bao la, mênh mông, bát ngát',
      'róc rách, um tùm, lấp lánh',
    ],
    answer: 2,
  },
  {
    c: 'system',
    q: 'Từ nào KHÔNG cùng nhóm với các từ còn lại?',
    options: ['xách', 'ngắm', 'vác', 'khiêng'],
    answer: 1,
  },
  {
    c: 'system',
    q: 'Câu nào có từ “mắt” dùng theo nghĩa chuyển?',
    options: ['Đôi mắt em long lanh.', 'Bé nhắm mắt ngủ.', 'Quả dứa có nhiều mắt.', 'Mắt bà đã mờ.'],
    answer: 2,
  },
  {
    c: 'system',
    q: 'Nhóm từ nào cùng chủ điểm “Trên con đường học tập”?',
    options: [
      'trùng điệp, bát ngát, hùng vĩ',
      'học hành, học tập, học hỏi',
      'xách, vác, đội',
      'mũi thuyền, miệng bát, lưng ghế',
    ],
    answer: 1,
  },
  {
    c: 'usage',
    q: 'Chọn từ thích hợp: “Hai bạn cùng ___ thùng nước nặng.”',
    options: ['đội', 'cõng', 'khiêng', 'bế'],
    answer: 2,
  },
  {
    c: 'usage',
    q: 'Chọn từ thích hợp: “Các anh hùng liệt sĩ đã ___ vì độc lập dân tộc.”',
    options: ['chết', 'hi sinh', 'ốm', 'ngủ'],
    answer: 1,
  },
  {
    c: 'usage',
    q: 'Chọn từ thích hợp: “Mặt hồ ___ dưới ánh trăng.”',
    options: ['um tùm', 'cuồn cuộn', 'róc rách', 'lấp lánh'],
    answer: 3,
  },
  {
    c: 'usage',
    q: 'Câu nào dùng từ đúng?',
    options: [
      'Mẹ đội nón lá ra đồng.',
      'Bé đội chiếc cặp trên tay.',
      'Anh cõng cái cuốc trên vai.',
      'Chị bế thúng gạo trên đầu.',
    ],
    answer: 0,
  },
];

export const ESSAY = 'Đặt một câu có từ “chân” dùng theo nghĩa chuyển.';

// Phiếu hỏi học sinh (chỉ ở bài sau thực nghiệm) – thang 1–5.
export const SURVEY = [
  'Em thích học từ ngữ bằng e-flashcard.',
  'Hình ảnh trên thẻ giúp em hiểu nghĩa của từ.',
  'Em tự tin hơn khi đặt câu, viết đoạn.',
  'Em muốn tiếp tục ôn tập bằng e-flashcard ở nhà.',
];
export const LIKERT = ['Rất không đồng ý', 'Không đồng ý', 'Phân vân', 'Đồng ý', 'Rất đồng ý'];

export function score(answers) {
  const s = { meaning: 0, system: 0, usage: 0 };
  QUESTIONS.forEach((q, i) => {
    if (answers[i] === q.answer) s[q.c]++;
  });
  return s;
}

// Thang điểm 10 dùng cho thống kê.
export const toTen = (r) => Math.round(((r.s_meaning + r.s_system + r.s_usage) / 12) * 100) / 10;
