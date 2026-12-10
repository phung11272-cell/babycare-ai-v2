# BabyCare AI V2

Ứng dụng web/PWA tiếng Việt để ghi nhận chăm sóc bé. Bản khởi tạo gồm hồ sơ bé, nhật ký sữa/giấc ngủ/ăn dặm/tăng trưởng, checklist tiêm chủng tham khảo, gợi ý ăn dặm và chat Gemini.

## Triển khai Cloudflare Pages
1. Kết nối repository này với Cloudflare Pages.
2. Framework preset: **None**.
3. Build command: để trống.
4. Build output directory: `/` (thư mục gốc).
5. Trong Settings → Variables and Secrets, thêm biến bí mật `GEMINI_API_KEY` với API key từ Google AI Studio.
6. Deploy lại. Chat AI gọi endpoint `/api/chat`.

## Lưu ý dữ liệu
Dữ liệu hiện lưu trên trình duyệt bằng localStorage của thiết bị. Xóa dữ liệu trình duyệt có thể làm mất dữ liệu; bản này chưa có đồng bộ tài khoản/đám mây. Không dùng ứng dụng thay cho hồ sơ y tế chính thức.

## AI
Backend nằm tại `functions/api/chat.js`, sử dụng Gemini Interactions API. API key chỉ được đọc ở phía máy chủ qua biến môi trường, không đưa vào JavaScript phía trình duyệt.

## An toàn
Lịch tiêm chủng và thực đơn chỉ mang tính tham khảo; cần đối chiếu lịch tiêm hiện hành, loại vắc xin, tiền sử và tư vấn chuyên môn. BabyCare AI không chẩn đoán hoặc kê đơn.
    Update deployment.
