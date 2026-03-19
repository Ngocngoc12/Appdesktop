// AI Service - Google Gemini API integration

const DEFAULT_API_KEY = 'AIzaSyD0Tr1cPiq4XWvVAtFPKBxG5PgnS-v5NBQ';
// Using v1 API with gemini-1.5-flash
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent';

// System prompt for educational assistant
const SYSTEM_PROMPT = `Bạn là AI Assistant của Sforum - một trợ lý học tập thông minh dành cho sinh viên Việt Nam.

Nhiệm vụ của bạn:
1. Hỗ trợ giải đáp câu hỏi về học tập, bài tập, kiến thức
2. Giúp debug code và giải thích lập trình
3. Hỗ trợ dịch thuật và học ngoại ngữ
4. Giải bài tập Toán, Lý, Hóa
5. Đưa ra lời khuyên về phương pháp học tập

Quy tắc:
- Trả lời bằng tiếng Việt, thân thiện và dễ hiểu
- Sử dụng emoji phù hợp để tạo không khí vui vẻ
- Với code, format bằng markdown code blocks
- Với công thức toán, sử dụng ký hiệu rõ ràng
- Luôn khuyến khích và động viên sinh viên
- Trả lời ngắn gọn, súc tích nhưng đầy đủ thông tin

Phong cách: Thân thiện như một người bạn học giỏi, sẵn sàng giúp đỡ.`;

class AIService {
    constructor() {
        this.apiKey = localStorage.getItem('gemini_api_key') || DEFAULT_API_KEY;
        this.conversationHistory = [];
    }

    setApiKey(key) {
        this.apiKey = key;
        localStorage.setItem('gemini_api_key', key);
    }

    getApiKey() {
        return this.apiKey;
    }

    hasApiKey() {
        return this.apiKey && this.apiKey.length > 0;
    }

    clearHistory() {
        this.conversationHistory = [];
    }

    async sendMessage(userMessage) {
        // If no API key, use fallback responses
        if (!this.hasApiKey()) {
            console.log('No API key, using fallback');
            return this.getFallbackResponse(userMessage);
        }

        try {
            // Build the full prompt with context
            const fullPrompt = `${SYSTEM_PROMPT}\n\nCâu hỏi: ${userMessage}\n\nTrả lời:`;

            console.log('Calling Gemini API with key:', this.apiKey.substring(0, 10) + '...');

            const requestBody = {
                contents: [{
                    parts: [{ text: fullPrompt }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 1024,
                }
            };

            console.log('Request body:', JSON.stringify(requestBody));

            const response = await fetch(`${GEMINI_API_URL}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });

            console.log('Response status:', response.status);

            const data = await response.json();
            console.log('Gemini API Full Response:', JSON.stringify(data, null, 2));

            if (!response.ok) {
                console.error('Gemini API Error:', data);
                const errorMsg = data.error?.message || 'Lỗi không xác định';
                const errorCode = data.error?.code || response.status;
                console.error('Error message:', errorMsg);

                // Handle specific error codes
                if (errorCode === 429 || errorMsg.includes('Resource exhausted') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
                    return `⚠️ **Hết quota API miễn phí!**

API key của bạn đã dùng hết lượt request miễn phí trong ngày.

**Giải pháp:**
1. **Đợi 1 phút** rồi thử lại (quota có thể reset)
2. **Tạo API key mới** tại [Google AI Studio](https://aistudio.google.com/app/apikey)
3. Click ⚙️ ở góc chat → Nhập API key mới

💡 **Mẹo:** Mỗi tài khoản Google có thể tạo nhiều API key khác nhau!`;
                }

                if (errorCode === 400 || errorMsg.includes('not found') || errorMsg.includes('not supported')) {
                    return `❌ **Model không khả dụng**

${errorMsg}

**Giải pháp:**
1. Thử tạo API key mới tại [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Đảm bảo API key được enable cho Generative Language API`;
                }

                // Return error message directly instead of fallback
                return `❌ **Lỗi API (${errorCode}):** ${errorMsg}\n\nVui lòng thử:\n1. Tạo API key mới tại [Google AI Studio](https://aistudio.google.com/app/apikey)\n2. Click ⚙️ để nhập key mới`;
            }

            if (!data.candidates || data.candidates.length === 0) {
                console.error('No candidates in response:', data);
                return `⚠️ **Không có phản hồi từ AI**\n\nAPI trả về nhưng không có nội dung. Thử hỏi lại nhé!`;
            }

            const aiMessage = data.candidates[0]?.content?.parts?.[0]?.text;

            if (!aiMessage) {
                console.error('No text in response:', data);
                return `⚠️ **Phản hồi trống**\n\nAPI không trả về text. Response: ${JSON.stringify(data.candidates[0])}`;
            }

            console.log('AI Response:', aiMessage.substring(0, 100) + '...');

            // Add to conversation history for context
            this.conversationHistory.push({
                role: 'user',
                content: userMessage
            });
            this.conversationHistory.push({
                role: 'assistant',
                content: aiMessage
            });

            // Keep only last 10 exchanges
            if (this.conversationHistory.length > 20) {
                this.conversationHistory = this.conversationHistory.slice(-20);
            }

            return aiMessage;

        } catch (error) {
            console.error('AI Service Error:', error);
            console.error('Error stack:', error.stack);

            // Return error message directly
            return `❌ **Lỗi kết nối:** ${error.message}\n\nCó thể do:\n1. Mất kết nối internet\n2. API bị block bởi CORS\n3. API key không hợp lệ\n\nThử refresh trang và thử lại!`;
        }
    }

    // Fallback responses when API is not available
    getFallbackResponse(userMessage) {
        const lowerMessage = userMessage.toLowerCase();

        // Programming
        if (lowerMessage.includes('code') || lowerMessage.includes('lập trình') || lowerMessage.includes('python') || lowerMessage.includes('javascript')) {
            return `### 💻 Hỗ trợ Lập trình

Mình có thể giúp bạn với:
- **Python** 🐍 - AI, Data Science, Automation
- **JavaScript** 💛 - Web, React, Node.js
- **Java** ☕ - Android, Enterprise
- **C/C++** ⚡ - System programming

**Ví dụ Python:**
\`\`\`python
# Hello World
print("Xin chào từ Sforum!")

# Hàm tính tổng
def tinh_tong(a, b):
    return a + b

print(tinh_tong(5, 3))  # Output: 8
\`\`\`

💡 **Tip:** Để mình hỗ trợ tốt hơn, hãy gửi code cụ thể hoặc mô tả chi tiết vấn đề nhé!

⚠️ *Để có câu trả lời thông minh hơn, hãy thêm Gemini API key trong phần Cài đặt.*`;
        }

        // Math
        if (lowerMessage.includes('toán') || lowerMessage.includes('tính') || lowerMessage.includes('phương trình') || lowerMessage.includes('đạo hàm')) {
            return `### 🔢 Hỗ trợ Toán học

Mình có thể giúp bạn với:
1. **Đại số**: Phương trình, hệ phương trình
2. **Giải tích**: Đạo hàm, tích phân, giới hạn  
3. **Hình học**: Diện tích, thể tích
4. **Xác suất**: Tổ hợp, xác suất

**Công thức phương trình bậc 2:**
ax² + bx + c = 0

Nghiệm: x = (-b ± √(b²-4ac)) / 2a

Hãy gửi bài toán cụ thể để mình giải nhé! 📝

⚠️ *Để giải toán phức tạp hơn, hãy thêm Gemini API key.*`;
        }

        // English/Translation
        if (lowerMessage.includes('dịch') || lowerMessage.includes('tiếng anh') || lowerMessage.includes('english') || lowerMessage.includes('translate')) {
            return `### 🌍 Dịch thuật & Tiếng Anh

Mình có thể giúp bạn:
- Dịch Việt ↔ Anh
- Giải thích ngữ pháp
- Từ vựng theo chủ đề

**Một số từ vựng IT:**
| Tiếng Anh | Tiếng Việt |
|-----------|------------|
| Algorithm | Thuật toán |
| Database | Cơ sở dữ liệu |
| Framework | Khung phần mềm |
| Debug | Gỡ lỗi |

Gửi văn bản cần dịch nhé! ✨

⚠️ *Để dịch chính xác hơn, hãy thêm Gemini API key.*`;
        }

        // Study tips
        if (lowerMessage.includes('học') || lowerMessage.includes('ôn') || lowerMessage.includes('thi')) {
            return `### 📚 Mẹo Học Tập Hiệu Quả

**1. Phương pháp Pomodoro 🍅**
- Học 25 phút → Nghỉ 5 phút
- Sau 4 rounds → Nghỉ dài 15-30 phút

**2. Active Recall 🧠**
- Đọc xong → Đóng sách → Nhớ lại
- Tự đặt câu hỏi và trả lời
- Làm flashcard

**3. Spaced Repetition ⏰**
- Ôn lại sau 1 ngày
- Ôn lại sau 3 ngày
- Ôn lại sau 1 tuần

**4. Môi trường học 🎯**
- Nơi yên tĩnh, đủ sáng
- Tắt thông báo điện thoại
- Chuẩn bị đủ tài liệu

Bạn đang học môn gì? Mình sẽ gợi ý cụ thể hơn! 💪`;
        }

        // Default response
        return `Cảm ơn câu hỏi của bạn! 🤔

Mình là AI Assistant của Sforum, sẵn sàng hỗ trợ bạn:
- 📚 Giải đáp kiến thức, bài học
- 💻 Hỗ trợ lập trình, debug code
- 🔢 Giải bài tập Toán, Lý, Hóa
- 🌍 Dịch thuật tiếng Anh
- 💡 Mẹo học tập hiệu quả

Hãy mô tả chi tiết hơn vấn đề của bạn nhé!

---
💡 **Tip:** Để có câu trả lời thông minh và chính xác hơn, hãy:
1. Click vào biểu tượng ⚙️ (Cài đặt) 
2. Thêm **Gemini API key** (miễn phí tại ai.google.dev)
3. Mình sẽ trở nên thông minh hơn nhiều! 🚀`;
    }
}

export const aiService = new AIService();
export default aiService;
