import AuthForm from "@/components/auth/AuthForm";
import PageHeader from "@/components/common/PageHeader";
import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.role === "ADMIN" ? "/dashboard" : "/");
  }

  return (
    <section className="w-full bg-background py-14 md:py-20">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-12 px-6 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-10">
        <div className="lg:col-span-5">
          <PageHeader
            title="Welcome back"
            subTitle="Log in to leave verified reviews, submit feedback, or manage your craftsman profile."
          />
        </div>
        <div className="lg:col-span-7">
          <AuthForm mode="login" />
        </div>
      </div>
    </section>
  );
}
