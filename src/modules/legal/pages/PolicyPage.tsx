import { LegalPageLayout } from "../components/LegalPageLayout";
import { policyContent } from "../content/policy";
import { ROUTES } from "../../../config/routes.config";
import { env } from "../../../config/env";
export function PolicyPage() {
  return (
    <LegalPageLayout
      title="Chính Sách Bảo Mật"
      description={`Tìm hiểu các mục thông tin tài khoản và công cụ quản lý dữ liệu của bạn trên ${env.appName}.`}
      path={ROUTES.POLICY}
      sections={policyContent}
    />
  );
}
