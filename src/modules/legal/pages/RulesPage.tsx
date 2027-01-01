import { LegalPageLayout } from "../components/LegalPageLayout";
import { rulesContent } from "../content/rules";
import { ROUTES } from "../../../config/routes.config";
import { env } from "../../../config/env";
export function RulesPage() {
  return (
    <LegalPageLayout
      title="Điều Khoản Dịch Vụ"
      description={`Thông tin cơ bản về tài khoản, xem phim và sử dụng dịch vụ ${env.appName}.`}
      path={ROUTES.RULES}
      sections={rulesContent}
    />
  );
}
