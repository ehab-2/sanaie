
type Props = {
    title: string,
    subTitle:string,
}

function PageHeader({title, subTitle}: Props) {
  return (
        <div className="space-y-5 lg:col-span-5 lg:pt-2">
          <h1 className="text-[33px] font-bold tracking-tight text-foreground mb-1.5 ">
            {title}<span className="text-primary">.</span>
          </h1>
          <p className="max-w-80 text-[15px] leading-relaxed text-muted-foreground sm:max-w-100 ">
            {subTitle}
          </p>
        </div>
  );
}

export default PageHeader;
