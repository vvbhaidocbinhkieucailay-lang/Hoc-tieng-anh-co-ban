/* =====================================================================
   DỮ LIỆU BÀI HỌC – do giáo viên chỉnh sửa
   Cách sửa dễ nhất: mở teacher.html → sửa → bấm "Tải lessons.js"
   → tải tệp lên GitHub thay cho tệp này (data/lessons.js).

   Cấu trúc 1 chủ đề:
   {
     id: "ma-khong-dau",          // dùng trong đường dẫn, không trùng
     color: "#ff8a3d",            // màu của chủ đề
     title: "Greetings", vi: "Chào hỏi", icon: "👋",
     level: "Pre-A1",              // khung CEFR
     words: [ { en, vi, ipa, img, example, exampleVi } ],   // nên 8–12 từ
     listening: {
       title, audio: "audio/ten-tep.mp3" hoặc "" (để trống → máy đọc),
       lines: [ { speaker: "A", text: "..." } ],
       questions: [ { q, options: [..], answer: chỉ số đáp án đúng (0,1,2..) } ]
     }
   }
   "img" có thể là emoji (👋) hoặc đường dẫn ảnh "images/ten-anh.png".
   ===================================================================== */
window.LESSONS = {
  version: 1,
  updated: "2026-10-06",
  topics: [
    {
      id: "greetings",
      color: "#ff8a3d",
      title: "Greetings",
      vi: "Chào hỏi",
      icon: "👋",
      level: "Pre-A1",
      words: [
        { en: "hello", vi: "xin chào", ipa: "/həˈləʊ/", img: "👋", example: "Hello, I'm Lan.", exampleVi: "Xin chào, mình là Lan." },
        { en: "hi", vi: "chào (thân mật)", ipa: "/haɪ/", img: "🙋", example: "Hi, Nam!", exampleVi: "Chào Nam!" },
        { en: "good morning", vi: "chào buổi sáng", ipa: "/ɡʊd ˈmɔːnɪŋ/", img: "🌅", example: "Good morning, teacher.", exampleVi: "Chào buổi sáng cô ạ." },
        { en: "good afternoon", vi: "chào buổi chiều", ipa: "/ɡʊd ˌɑːftəˈnuːn/", img: "☀️", example: "Good afternoon, Mr Brown.", exampleVi: "Chào buổi chiều thầy Brown." },
        { en: "good evening", vi: "chào buổi tối", ipa: "/ɡʊd ˈiːvnɪŋ/", img: "🌆", example: "Good evening, everyone.", exampleVi: "Chào buổi tối mọi người." },
        { en: "goodbye", vi: "tạm biệt", ipa: "/ɡʊdˈbaɪ/", img: "🚶", example: "Goodbye! See you tomorrow.", exampleVi: "Tạm biệt! Hẹn gặp ngày mai." },
        { en: "thank you", vi: "cảm ơn", ipa: "/ˈθæŋk juː/", img: "🙏", example: "Thank you very much.", exampleVi: "Cảm ơn rất nhiều." },
        { en: "sorry", vi: "xin lỗi", ipa: "/ˈsɒri/", img: "😔", example: "Sorry, I'm late.", exampleVi: "Xin lỗi, em đến muộn." },
        { en: "please", vi: "làm ơn, vui lòng", ipa: "/pliːz/", img: "🤲", example: "Sit down, please.", exampleVi: "Mời ngồi xuống." },
        { en: "nice to meet you", vi: "rất vui được gặp bạn", ipa: "/naɪs tə ˈmiːt juː/", img: "🤝", example: "Nice to meet you, Mai.", exampleVi: "Rất vui được gặp bạn, Mai." }
      ],
      listening: {
        title: "Meeting a teacher at school",
        audio: "",
        lines: [
          { speaker: "A", text: "Good morning, Lan." },
          { speaker: "B", text: "Good morning, Mr Brown. How are you?" },
          { speaker: "A", text: "I'm fine, thank you. And you?" },
          { speaker: "B", text: "I'm very well, thanks. This is my friend, Nam. He is in class ten A." },
          { speaker: "A", text: "Nice to meet you, Nam." },
          { speaker: "B", text: "Sorry, we are late for class. Goodbye, Mr Brown!" },
          { speaker: "A", text: "Goodbye. See you this afternoon." }
        ],
        questions: [
          { q: "What time of the day is it?", options: ["Morning", "Afternoon", "Evening"], answer: 0 },
          { q: "How is Mr Brown?", options: ["He is tired.", "He is fine.", "He is sad."], answer: 1 },
          { q: "Who is Nam?", options: ["Lan's brother", "Lan's teacher", "Lan's friend"], answer: 2 },
          { q: "Which class is Nam in?", options: ["10A", "10B", "11A"], answer: 0 },
          { q: "When will they meet again?", options: ["This evening", "This afternoon", "Tomorrow"], answer: 1 }
        ]
      }
    },
    {
      id: "family",
      color: "#e8559b",
      title: "Family",
      vi: "Gia đình",
      icon: "👨‍👩‍👧",
      level: "Pre-A1",
      words: [
        { en: "father", vi: "bố, cha", ipa: "/ˈfɑːðə/", img: "👨", example: "My father is a doctor.", exampleVi: "Bố mình là bác sĩ." },
        { en: "mother", vi: "mẹ", ipa: "/ˈmʌðə/", img: "👩", example: "My mother cooks very well.", exampleVi: "Mẹ mình nấu ăn rất ngon." },
        { en: "brother", vi: "anh/em trai", ipa: "/ˈbrʌðə/", img: "👦", example: "I have one brother.", exampleVi: "Mình có một anh trai." },
        { en: "sister", vi: "chị/em gái", ipa: "/ˈsɪstə/", img: "👧", example: "My sister is twelve.", exampleVi: "Em gái mình mười hai tuổi." },
        { en: "grandfather", vi: "ông", ipa: "/ˈɡrænfɑːðə/", img: "👴", example: "My grandfather likes tea.", exampleVi: "Ông mình thích uống trà." },
        { en: "grandmother", vi: "bà", ipa: "/ˈɡrænmʌðə/", img: "👵", example: "My grandmother lives in Can Tho.", exampleVi: "Bà mình sống ở Cần Thơ." },
        { en: "baby", vi: "em bé", ipa: "/ˈbeɪbi/", img: "👶", example: "The baby is sleeping.", exampleVi: "Em bé đang ngủ." },
        { en: "parents", vi: "bố mẹ", ipa: "/ˈpeərənts/", img: "👫", example: "My parents are teachers.", exampleVi: "Bố mẹ mình là giáo viên." },
        { en: "uncle", vi: "chú, bác, cậu", ipa: "/ˈʌŋkl/", img: "🧔", example: "My uncle has a big farm.", exampleVi: "Chú mình có một trang trại lớn." },
        { en: "aunt", vi: "cô, dì, thím", ipa: "/ɑːnt/", img: "👩‍🦱", example: "My aunt is very kind.", exampleVi: "Dì mình rất tốt bụng." }
      ],
      listening: {
        title: "Mai's family",
        audio: "",
        lines: [
          { speaker: "A", text: "Hi, I'm Mai. There are five people in my family: my father, my mother, my brother, my baby sister and me." },
          { speaker: "A", text: "My father is a doctor. My mother is a teacher." },
          { speaker: "A", text: "My brother is twelve years old. My baby sister is only one." },
          { speaker: "A", text: "On Sundays, we visit my grandmother and grandfather." }
        ],
        questions: [
          { q: "How many people are there in Mai's family?", options: ["Four", "Five", "Six"], answer: 1 },
          { q: "What does Mai's father do?", options: ["He is a doctor.", "He is a teacher.", "He is a farmer."], answer: 0 },
          { q: "What does Mai's mother do?", options: ["She is a nurse.", "She is a doctor.", "She is a teacher."], answer: 2 },
          { q: "How old is Mai's brother?", options: ["Ten", "Twelve", "Twenty"], answer: 1 },
          { q: "Who do they visit on Sundays?", options: ["Their uncle", "Their teacher", "Their grandparents"], answer: 2 }
        ]
      }
    },
    {
      id: "school",
      color: "#3b82f6",
      title: "School",
      vi: "Trường học",
      icon: "🏫",
      level: "Pre-A1",
      words: [
        { en: "teacher", vi: "giáo viên", ipa: "/ˈtiːtʃə/", img: "🧑‍🏫", example: "Our teacher is friendly.", exampleVi: "Cô giáo của chúng mình rất thân thiện." },
        { en: "student", vi: "học sinh", ipa: "/ˈstjuːdnt/", img: "🧑‍🎓", example: "There are forty students in my class.", exampleVi: "Lớp mình có bốn mươi học sinh." },
        { en: "book", vi: "quyển sách", ipa: "/bʊk/", img: "📘", example: "Open your book, please.", exampleVi: "Các em mở sách ra nhé." },
        { en: "notebook", vi: "quyển vở", ipa: "/ˈnəʊtbʊk/", img: "📓", example: "Write it in your notebook.", exampleVi: "Hãy viết vào vở." },
        { en: "pen", vi: "bút mực", ipa: "/pen/", img: "🖊️", example: "Can I borrow your pen?", exampleVi: "Mình mượn bút của bạn được không?" },
        { en: "pencil", vi: "bút chì", ipa: "/ˈpensl/", img: "✏️", example: "I draw with a pencil.", exampleVi: "Mình vẽ bằng bút chì." },
        { en: "ruler", vi: "thước kẻ", ipa: "/ˈruːlə/", img: "📏", example: "My ruler is on the desk.", exampleVi: "Thước của mình ở trên bàn." },
        { en: "school bag", vi: "cặp sách", ipa: "/ˈskuːl bæɡ/", img: "🎒", example: "My school bag is heavy.", exampleVi: "Cặp sách của mình nặng." },
        { en: "classroom", vi: "phòng học", ipa: "/ˈklɑːsruːm/", img: "🏫", example: "Our classroom is on the second floor.", exampleVi: "Lớp học của mình ở tầng hai." },
        { en: "computer", vi: "máy tính", ipa: "/kəmˈpjuːtə/", img: "💻", example: "We use computers in IT lessons.", exampleVi: "Chúng mình dùng máy tính trong giờ Tin học." }
      ],
      listening: {
        title: "Anna's school bag",
        audio: "",
        lines: [
          { speaker: "A", text: "Hi Anna. Is this your school bag?" },
          { speaker: "B", text: "Yes, it is. Thank you, Tom!" },
          { speaker: "A", text: "What's in it?" },
          { speaker: "B", text: "Two books, a notebook and three pencils." },
          { speaker: "A", text: "Do you have a ruler?" },
          { speaker: "B", text: "No, I don't. My ruler is on my desk in the classroom." },
          { speaker: "A", text: "Look, our teacher is here. Let's go!" }
        ],
        questions: [
          { q: "Whose school bag is it?", options: ["Tom's", "Anna's", "The teacher's"], answer: 1 },
          { q: "How many pencils are in the bag?", options: ["Two", "Three", "Four"], answer: 1 },
          { q: "Is there a ruler in the bag?", options: ["Yes, there is.", "No, there isn't."], answer: 1 },
          { q: "Where is Anna's ruler?", options: ["On her desk in the classroom", "In Tom's bag", "At home"], answer: 0 },
          { q: "Who is coming?", options: ["Anna's mother", "A student", "Their teacher"], answer: 2 }
        ]
      }
    },
    {
      id: "animals",
      color: "#1fa971",
      title: "Animals",
      vi: "Con vật",
      icon: "🐾",
      level: "Pre-A1",
      words: [
        { en: "dog", vi: "con chó", ipa: "/dɒɡ/", img: "🐶", example: "My dog is very friendly.", exampleVi: "Con chó của mình rất thân thiện." },
        { en: "cat", vi: "con mèo", ipa: "/kæt/", img: "🐱", example: "The cat is sleeping on the chair.", exampleVi: "Con mèo đang ngủ trên ghế." },
        { en: "bird", vi: "con chim", ipa: "/bɜːd/", img: "🐦", example: "A bird can fly.", exampleVi: "Con chim biết bay." },
        { en: "fish", vi: "con cá", ipa: "/fɪʃ/", img: "🐟", example: "Fish live in water.", exampleVi: "Cá sống dưới nước." },
        { en: "rabbit", vi: "con thỏ", ipa: "/ˈræbɪt/", img: "🐰", example: "The rabbit likes carrots.", exampleVi: "Con thỏ thích cà rốt." },
        { en: "duck", vi: "con vịt", ipa: "/dʌk/", img: "🦆", example: "The ducks swim in the pond.", exampleVi: "Đàn vịt bơi trong ao." },
        { en: "cow", vi: "con bò", ipa: "/kaʊ/", img: "🐄", example: "The cow gives us milk.", exampleVi: "Con bò cho chúng ta sữa." },
        { en: "monkey", vi: "con khỉ", ipa: "/ˈmʌŋki/", img: "🐵", example: "The monkey is eating a banana.", exampleVi: "Con khỉ đang ăn chuối." },
        { en: "tiger", vi: "con hổ", ipa: "/ˈtaɪɡə/", img: "🐯", example: "A tiger is big and strong.", exampleVi: "Con hổ to và khỏe." },
        { en: "elephant", vi: "con voi", ipa: "/ˈelɪfənt/", img: "🐘", example: "The elephant has big ears.", exampleVi: "Con voi có đôi tai to." }
      ],
      listening: {
        title: "A visit to Green Farm",
        audio: "",
        lines: [
          { speaker: "A", text: "Welcome to Green Farm! Here we have three cows and ten ducks." },
          { speaker: "A", text: "The cows are big and brown. The ducks swim in the pond." },
          { speaker: "A", text: "Look at the rabbits. They are white, and they love carrots." },
          { speaker: "A", text: "We also have a dog. His name is Max. Max is friendly, and he likes playing with children." },
          { speaker: "A", text: "But there are no tigers or elephants here!" }
        ],
        questions: [
          { q: "How many cows are there on the farm?", options: ["Two", "Three", "Ten"], answer: 1 },
          { q: "What colour are the cows?", options: ["Brown", "White", "Black"], answer: 0 },
          { q: "What do the rabbits love?", options: ["Bananas", "Fish", "Carrots"], answer: 2 },
          { q: "What is the dog's name?", options: ["Max", "Tom", "Sam"], answer: 0 },
          { q: "Which animal is NOT on the farm?", options: ["Duck", "Tiger", "Rabbit"], answer: 1 }
        ]
      }
    }
  ]
};
