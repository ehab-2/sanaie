import SupportRequestForm from "@/components/support/SupportRequestForm";
import PageHeader from "@/components/common/PageHeader";

export default function SupportPage() {
  return (
    <section className="w-full bg-background py-14 md:py-20">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-12 px-6 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-10">
        <div className="lg:col-span-5">
          <PageHeader
            title="Contact support"
            subTitle="Having trouble with your account? Describe what happened and include an email address where we can reach you."
          />
        </div>
        <div className="lg:col-span-7">
          <SupportRequestForm />
        </div>
      </div>
    </section>
  );
}
