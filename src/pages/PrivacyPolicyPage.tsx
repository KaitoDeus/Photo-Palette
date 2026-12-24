import React, { useEffect } from "react";

const PrivacyPolicyPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-paper min-h-screen py-12 lg:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <article className="bg-surface border border-rule rounded-2xl p-8 sm:p-10 space-y-8">
          <header className="border-b border-rule pb-6">
            <h1 className="text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
              Chính sách &amp; Miễn trừ trách nhiệm
            </h1>
          </header>

          <div className="space-y-8 text-sm text-muted leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink">
                1. Mục đích dự án
              </h2>
              <p>
                Photo Palette là dự án cá nhân được phát triển bởi Võ Anh Khải
                với mục đích học hỏi, nghiên cứu và rèn luyện kỹ năng lập trình
                web.
              </p>
              <p>
                Website hoạt động phi lợi nhuận, không thu phí trực tuyến, không
                gắn quảng cáo và không sử dụng dữ liệu cho mục đích thương mại.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink">
                2. Miễn trừ trách nhiệm
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Một số hình ảnh, tài nguyên khung và ý tưởng thiết kế được
                  tham khảo từ các nguồn công khai (bao gồm{" "}
                  <strong className="text-ink font-medium">@photopalette_vn</strong>{" "}
                  và{" "}
                  <strong className="text-ink font-medium">@posepalette_vn</strong>
                  ) phục vụ mục đích học tập, nghiên cứu và minh họa giao diện.
                </li>
                <li>
                  Nếu bạn là chủ sở hữu nội dung và muốn gỡ bỏ hình ảnh, vui
                  lòng liên hệ qua email bên dưới để được xử lý ngay.
                </li>
                <li>
                  Dự án độc lập cho mục đích học tập, không đại diện thương mại
                  chính thức cho bất kỳ tổ chức nào.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink">
                3. Quyền riêng tư &amp; Dữ liệu ảnh/video
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Quá trình mở camera, áp filter màu, chụp ảnh và ghép khung
                  diễn ra hoàn toàn ngay trên trình duyệt của bạn.
                </li>
                <li>
                  Nếu bạn chỉ tải ảnh trực tiếp trên máy, hệ thống{" "}
                  <strong className="text-ink font-medium">không</strong> tải
                  bất kỳ tệp nào lên máy chủ.
                </li>
                <li>
                  Khi bạn chủ động bấm{" "}
                  <strong className="text-ink font-medium">
                    Tạo mã QR chia sẻ
                  </strong>
                  , ảnh thành phẩm (và video recap nếu có) sẽ được lưu tạm thời
                  trên máy chủ qua đường dẫn ngẫu nhiên để điện thoại quét tải
                  về. Các tệp và metadata này sẽ tự động xóa sau{" "}
                  <strong className="text-ink font-medium">24 giờ</strong>.
                </li>
              </ul>
            </section>

            <section className="bg-paper border border-rule rounded-xl p-5 space-y-1.5">
              <h2 className="text-sm font-semibold text-ink">
                Liên hệ tác giả
              </h2>
              <p className="text-xs text-muted">
                Võ Anh Khải ·{" "}
                <a
                  href="mailto:khaivo300605@gmail.com"
                  className="text-accent font-medium hover:underline"
                >
                  khaivo300605@gmail.com
                </a>
              </p>
            </section>

            <footer className="pt-4 border-t border-rule font-mono-meta text-xs text-meta">
              Cập nhật lần cuối: 24/12/2026 (Season 2)
            </footer>
          </div>
        </article>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
