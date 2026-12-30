import { LegalPageLayout } from "../components/LegalPageLayout";
import { faqContent } from "../content/faq";
import { ROUTES } from "../../../config/routes.config";

export function FaqPage() {
  return (
    <LegalPageLayout
      title="Câu hỏi thường gặp (FAQ)"
      description="Giải đáp cách sử dụng tài khoản, xem phim và các tính năng cá nhân."
      path={ROUTES.FAQ}
      sections={faqContent.map(({ question, answer }) => ({
        title: question,
        body: answer,
      }))}
    />
  );
}
