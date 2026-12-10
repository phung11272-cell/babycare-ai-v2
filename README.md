# BabyCare AI V2

Ứng dụng web/PWA tiếng Việt để ghi nhận chăm sóc bé. Bản khởi tạo gồm hồ sơ bé, nhật ký sữa/giấc ngủ/ăn dặm/tăng trưởng, checklist tiêm chủng tham khảo, gợi ý ăn dặm và chat Gemini.

## Triển khai Cloudflare Pages
1. Kết nối repository này với Cloudflare Pages.
2. Framework preset: **None**.
3. Build command: để trống.
4. Build output directory: `/` (thư mục gốc).
5. Trong Settings → Variables and Secrets, thêm biến bí mật `GEMINI_API_KEY` với API key từ Google AI Studio.
6. Deploy lại. Chat AI gọi endpoint `/api/chat`.

## Đồng bộ dữ liệu bằng Cloudflare D1
Ứng dụng hỗ trợ đồng bộ thủ công và tự động sau khi cấu hình D1. Cần thực hiện một lần:
1. Trong Cloudflare Dashboard, mở **Workers & Pages → D1 SQL Database** và tạo database, ví dụ `babycare-db`.
2. Mở database vừa tạo, vào **Console** và chạy toàn bộ nội dung file `schema.sql` trong repository.
3. Mở **Workers & Pages → Pages → babycare-ai-v2 → Settings → Bindings → Add → D1 database bindings**.
4. Thêm binding với **Variable name: `DB`**, chọn database `babycare-db`, lưu lại và redeploy Pages.
5. Mở ứng dụng trên thiết bị đang có dữ liệu, vào **Tiện ích → Sao lưu dữ liệu**, tạo khóa đồng bộ 64 ký tự và bấm **Lưu dữ liệu lên Cloud**.
6. Trên thiết bị còn lại, nhập đúng khóa đồng bộ rồi bấm **Tải dữ liệu từ Cloud**. Sau lần tải đầu, các thay đổi mới sẽ tự đồng bộ sau khoảng 2 giây.

API: `/api/sync`. Dữ liệu được mã hóa ngay trên thiết bị bằng AES-GCM trước khi gửi lên D1; máy chủ chỉ lưu bản mã. Khóa đồng bộ là bí mật giải mã, không gửi cho người khác và không làm mất khóa. Hệ thống dùng kiểm tra phiên bản để tránh ghi đè dữ liệu Cloud mới hơn. Nếu báo xung đột, hãy tải dữ liệu Cloud trước khi tiếp tục.

Dữ liệu vẫn được lưu cục bộ trên thiết bị. Hãy tải bản sao JSON định kỳ. Dung lượng mỗi lần đồng bộ hiện giới hạn 700 KB; ảnh/video lớn trong album có thể cần bỏ khỏi dữ liệu đồng bộ và lưu riêng. Không dùng ứng dụng thay cho hồ sơ y tế chính thức.

## AI
Backend nằm tại `functions/api/chat.js`, sử dụng Gemini Interactions API. API key chỉ được đọc ở phía máy chủ qua biến môi trường, không đưa vào JavaScript phía trình duyệt.

## An toàn
Lịch tiêm chủng và thực đơn chỉ mang tính tham khảo; cần đối chiếu lịch tiêm hiện hành, loại vắc xin, tiền sử và tư vấn chuyên môn. BabyCare AI không chẩn đoán hoặc kê đơn.
    Update deployment.
