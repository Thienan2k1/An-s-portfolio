// What the chat says in its own fixed words.
exports.REFUSE = {
  en: "That one is outside my habitat. I only answer questions about An: the work, the skills and the career. Try asking about a project!",
  vi: 'Câu này thì mình chịu rồi. Mình chỉ rành chuyện về An thôi: dự án, kỹ năng và công việc. Bạn hỏi thử về một dự án nhé!',
};
exports.SAY = {
  en: { busy: 'I have had a lot of questions. Please try again a little later, or email An.', down: "I can't answer right now. Please try again later, or email An." },
  vi: { busy: 'Mình đang nhận nhiều câu hỏi quá. Bạn thử lại sau một chút, hoặc gửi email cho An nhé.', down: 'Hiện mình chưa trả lời được. Bạn thử lại sau, hoặc gửi email cho An nhé.' },
};
// The link to a whole room
exports.ALL = { en: (room) => `All ${room} projects`, vi: (room) => `Tất cả dự án ${room}` };
