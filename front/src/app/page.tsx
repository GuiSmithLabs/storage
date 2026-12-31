import { Redirect } from "@/components/redirect";
import { ROUTES } from "@/lib/routes";

export default function IndexPage() {
  return <Redirect to={ROUTES.home} />;
}
