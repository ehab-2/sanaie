import AuthForm from "@/components/auth/AuthForm";
import PageHeader from "@/components/common/PageHeader";
import { Suspense } from "react";

type SignUpPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

function SignUpContent({ returnTo }: { returnTo?: string }) {
  return (
    <section className="w-full bg-background py-14 md:py-20">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-12 px-6 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-10">
        <div className="lg:col-span-5">
          <PageHeader
            title="Create an account"
            subTitle="Sign up to rate and review trusted craftspeople across Egypt, or apply to list your own trade."
          />
        </div>
        <div className="lg:col-span-7">
          <AuthForm mode="signup" returnTo={returnTo} />
        </div>
      </div>
    </section>
  );
}

async function SignUpPageContent({ searchParams }: SignUpPageProps) {
  const { next } = await searchParams;
  const returnTo = next === "/join" ? "/join" : undefined;

  return <SignUpContent returnTo={returnTo} />;
}

export default function SignUpPage(props: SignUpPageProps) {
  return (
    <Suspense fallback={<SignUpContent />}>
      <SignUpPageContent searchParams={props.searchParams} />
    </Suspense>
  );
}
