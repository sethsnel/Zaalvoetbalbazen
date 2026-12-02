import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Paginatitel. De klassen t/s zijn de namen van het decision board, zodat de retro-thema's de titel herkennen.
 * Wat de retro-thema's op desktop anders doen (grotere titel, embleem, stralen tot de rand) staat hier als
 * md:r2000:/md:r2002:-klassen; de lange achtergronden zijn tokens in public/themes/retro-2000.css.
 * hero = de titel van het overzicht (h1 met embleem), session = de datum op de sessiepagina, section = de rest.
 */
const pageTitleVariants = cva("page-title m-0 font-bold md:r2000:mx-0! md:r2000:text-[32px]!", {
  variants: {
    variant: {
      hero: cn(
        "t text-[30px] leading-tight tracking-tight",
        "md:r2000:min-h-[120px]! md:r2000:pl-[118px]! md:r2000:[background:var(--r2k-hero-bg-md)]! md:r2000:[mask-image:linear-gradient(transparent,#000_16px)]",
        "md:r2000:before:-mt-[42px]! md:r2000:before:left-5! md:r2000:before:size-[84px]! md:r2000:after:-mt-7! md:r2000:after:left-[34px]! md:r2000:after:size-14!",
        "md:r2002:min-h-[190px]! md:r2002:pl-[200px]! md:r2002:text-[34px]!",
        "md:r2002:before:-mt-[88px]! md:r2002:before:-left-2.5! md:r2002:before:size-[176px]! md:r2002:after:left-[174px]! md:r2002:[&+*]:before:-right-[26px]!"
      ),
      session: "session-title s text-2xl",
      section: "s text-xl",
    },
  },
  compoundVariants: [
    {
      variant: ["session", "section"],
      className: cn(
        "md:r2000:min-h-24! md:r2000:pl-6! md:r2000:[background:var(--r2k-title-bg-md)]!",
        "md:r2000:[mask-image:linear-gradient(transparent,#000_16px),linear-gradient(90deg,transparent,#000_20px),linear-gradient(#000,#000)] md:r2000:[mask-size:100%_100%,100%_calc(100%_-_11px),100%_11px] md:r2000:[mask-position:0_0,0_0,0_100%] md:r2000:[mask-repeat:no-repeat] md:r2000:[mask-composite:intersect,add]",
        "md:r2002:after:-right-[26px]!"
      ),
    },
  ],
  defaultVariants: { variant: "section" },
})

type PageTitleProps = React.HTMLAttributes<HTMLHeadingElement> & VariantProps<typeof pageTitleVariants>

const PageTitle = ({ variant, className, ...props }: PageTitleProps) => {
  const Comp = variant === "hero" ? "h1" : "h3"
  return <Comp data-el={variant === "hero" ? "title" : undefined} className={cn(pageTitleVariants({ variant }), className)} {...props} />
}

export { PageTitle, pageTitleVariants }
