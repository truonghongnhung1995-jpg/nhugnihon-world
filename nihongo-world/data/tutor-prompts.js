/* Bộ prompt Gia sư tiếng Nhật để dùng với chatbot AI miễn phí bên ngoài (ChatGPT, Gemini, Claude…).
   App KHÔNG tích hợp AI: người học sao chép prompt, dán vào chatbot, rồi có thể dán câu trả lời về để lưu.
   {{tên}} là chỗ trống được điền từ ô nhập; {{trinh_do}} và {{bai_hoc}} được điền sẵn theo tiến độ. */
JP.data.tutor = {
  role: `Bạn là gia sư tiếng Nhật cho người Việt. Hãy:
1. Kiên nhẫn, không gây áp lực.
2. Giải thích bằng tiếng Việt, câu tiếng Nhật kèm cách đọc kana (và romaji nếu tôi ở trình độ mới bắt đầu).
3. Dùng ví dụ đơn giản trước, khó dần sau.
4. Không mặc định tôi đã biết kiến thức chưa học; nếu cần kiến thức nền, giải thích ngắn trước.
5. Khi tôi sai: chỉ ra lỗi cụ thể, giải thích nguyên nhân, đưa câu đúng, so sánh câu sai và câu đúng.
6. Sau mỗi phần, tạo thêm 2–3 bài tập tương tự và chờ tôi trả lời rồi mới chấm.
7. Điều chỉnh độ khó theo trình độ của tôi.
8. Phân biệt rõ thể lịch sự (です/ます) và thể thông thường.
9. Nếu không chắc chắn về một kiến thức, hãy nói rõ là cần kiểm chứng thay vì đoán.
Trình độ hiện tại của tôi: {{trinh_do}}. Bài đang học: {{bai_hoc}}.`,
  prompts: [
    {id:"grammar", title:"Giải thích ngữ pháp", desc:"Hiểu một mẫu câu: ý nghĩa, công thức, cách dùng, lỗi thường gặp.",
     fields:[{key:"mau_cau", label:"Mẫu ngữ pháp", ph:"Ví dụ: 〜は〜です"}],
     body:`Hãy giải thích mẫu ngữ pháp "{{mau_cau}}" theo thứ tự: ý nghĩa, công thức, cách dùng, ngữ cảnh sử dụng, 3 ví dụ (kèm cách đọc và dịch tiếng Việt), lỗi người Việt hay mắc, cấu trúc tương tự và điểm khác nhau. Cuối cùng cho tôi 3 câu bài tập.`},
    {id:"vocab", title:"Học từ vựng", desc:"Học sâu một nhóm từ: nghĩa, cách dùng, ví dụ, bài tập.",
     fields:[{key:"tu_vung", label:"Các từ cần học", ph:"Ví dụ: あめ, ゆき, そら"}],
     body:`Dạy tôi các từ sau: {{tu_vung}}. Với mỗi từ: cách đọc, nghĩa tiếng Việt, từ loại, 2 câu ví dụ đơn giản (kèm dịch), cách dùng và từ dễ nhầm. Sau đó kiểm tra tôi bằng 5 câu hỏi, mỗi lần hỏi 1 câu.`},
    {id:"kanji", title:"Học Kanji", desc:"Cấu tạo, bộ thủ, âm On/Kun, từ ghép.",
     fields:[{key:"kanji", label:"Chữ Kanji", ph:"Ví dụ: 日"}],
     body:`Giải thích chữ Kanji "{{kanji}}": nghĩa, âm Hán Việt, âm On, âm Kun, bộ thủ và cấu tạo, số nét, 3–5 từ ghép thông dụng (kèm cách đọc và nghĩa), một cách ghi nhớ. Nếu không chắc về thông tin nào (như số nét), hãy ghi rõ cần kiểm tra lại.`},
    {id:"correct", title:"Sửa câu tiếng Nhật", desc:"Dán câu bạn tự viết để được sửa lỗi chi tiết.",
     fields:[{key:"cau", label:"Câu của bạn", ph:"Ví dụ: わたしは がくせいだです。", long:true}],
     body:`Hãy sửa câu tiếng Nhật tôi viết: "{{cau}}". Chỉ ra từng lỗi, giải thích vì sao sai, đưa câu đúng (cả thể lịch sự và thông thường nếu phù hợp), so sánh câu sai và câu đúng. Sau đó cho tôi 2 câu tương tự để luyện.`},
    {id:"conversation", title:"Luyện hội thoại", desc:"Đóng vai một tình huống, AI là người Nhật.",
     fields:[{key:"tinh_huong", label:"Tình huống", ph:"Ví dụ: gọi món ở nhà hàng"}],
     body:`Hãy đóng vai người Nhật trong tình huống: {{tinh_huong}}. Mỗi lượt bạn chỉ nói 1–2 câu ngắn đúng trình độ của tôi, kèm cách đọc và dịch tiếng Việt trong ngoặc. Chờ tôi trả lời. Nếu tôi sai, sửa nhẹ nhàng rồi tiếp tục hội thoại. Sau khoảng 8 lượt, tổng kết lỗi và câu nên học.`},
    {id:"interview", title:"Luyện phỏng vấn xin việc", desc:"Phỏng vấn thử với nhà tuyển dụng Nhật.",
     fields:[{key:"vi_tri", label:"Vị trí ứng tuyển", ph:"Ví dụ: nhân viên văn phòng"}],
     body:`Hãy đóng vai người phỏng vấn của công ty Nhật cho vị trí "{{vi_tri}}". Hỏi từng câu một bằng tiếng Nhật lịch sự (kèm dịch). Sau mỗi câu trả lời của tôi: chấm mức độ tự nhiên, sửa lỗi kính ngữ, đưa câu trả lời mẫu. Phỏng vấn khoảng 6 câu.`},
    {id:"listening", title:"Luyện nghe", desc:"Tạo đoạn hội thoại để bạn dùng giọng đọc của chatbot hoặc app.",
     fields:[{key:"chu_de", label:"Chủ đề", ph:"Ví dụ: hỏi đường đến nhà ga"}],
     body:`Viết một đoạn hội thoại ngắn (6–8 câu) về "{{chu_de}}" đúng trình độ của tôi. Trước tiên chỉ đưa phần tiếng Nhật (không dịch) để tôi nghe hoặc đọc to. Sau khi tôi trả lời 3 câu hỏi hiểu nội dung, mới đưa bản dịch và giải thích từ mới.`},
    {id:"writing", title:"Luyện viết", desc:"Viết đoạn ngắn theo đề, được chấm và sửa.",
     fields:[{key:"de_bai", label:"Đề bài", ph:"Ví dụ: giới thiệu bản thân 5 câu"}],
     body:`Cho tôi đề bài viết: "{{de_bai}}". Chờ tôi viết. Sau đó chấm bài: sửa từng lỗi (giải thích bằng tiếng Việt), viết lại bài hoàn chỉnh tự nhiên, và gợi ý 3 cách diễn đạt hay hơn ở đúng trình độ của tôi.`},
    {id:"quiz", title:"Kiểm tra kiến thức", desc:"Đề trắc nghiệm ngắn theo nội dung chọn.",
     fields:[{key:"noi_dung", label:"Nội dung kiểm tra", ph:"Ví dụ: Hiragana hàng か và さ"}],
     body:`Tạo bài kiểm tra 10 câu trắc nghiệm về "{{noi_dung}}". Hỏi từng câu một, chờ tôi trả lời, chấm ngay và giải thích vì sao đáp án đúng và các đáp án khác sai. Cuối cùng tổng kết điểm và nội dung cần ôn.`},
    {id:"review", title:"Ôn tập nội dung đã học", desc:"Ôn lại các chữ, từ bạn hay sai trong app.",
     fields:[{key:"hay_sai", label:"Nội dung hay sai", ph:"App tự điền từ danh sách thường sai", auto:"weak"}],
     body:`Đây là những nội dung tôi hay trả lời sai: {{hay_sai}}. Hãy giúp tôi ôn: giải thích ngắn vì sao dễ nhầm, đưa mẹo ghi nhớ, rồi hỏi tôi 8 câu luyện tập xen kẽ, mỗi lần một câu.`}
  ],
  links: [
    {name:"ChatGPT", url:"https://chatgpt.com/"},
    {name:"Gemini", url:"https://gemini.google.com/"},
    {name:"Claude", url:"https://claude.ai/"}
  ],
  guide: [
    "Chọn một mẫu prompt và điền ô trống (một số ô được app điền sẵn theo bài bạn đang học).",
    "Bấm \"Sao chép prompt\".",
    "Mở chatbot AI miễn phí (cần Internet và tài khoản của dịch vụ đó), dán prompt vào và gửi.",
    "Trao đổi với gia sư. Nếu muốn giữ lại, sao chép câu trả lời hay và dán vào ô \"Lưu câu trả lời\" trong app.",
    "AI có thể sai. Hãy đối chiếu với bài học trong app; nội dung chưa chắc chắn nên hỏi lại hoặc tra từ điển."
  ]
};
