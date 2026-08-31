"use client";

import Link from "next/link";

type NavLinkProps = {
  href: string;
  active?: boolean;
  children: React.ReactNode;
  dataCursor?: string;
  onClick?: () => void;
};

export default function NavLink({
  href,
  active = false,
  children,
  dataCursor,
  onClick,
}: NavLinkProps) {
  if (href.startsWith("https://") || href === "/Miracle_Agada_Resume.pdf") {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="hover:!opacity-100 "
        data-cursor={dataCursor}
        onClick={onClick}
      >
        <h4
          className={`${
            active && "!text-primary !opacity-100 cursor-default"
          } cursor-pointer !opacity-100 hover:!text-primary`}
        >
          {children}
        </h4>
      </a>
    );
  }

  return (
    <Link
      href={href}
      data-cursor="pointer"
      className="w-full text-left !opacity-100"
      prefetch
      onClick={onClick}
    >
      <h4
        className={`${
          active
            ? "!text-primary !opacity-100 cursor-default"
            : "hover:!text-primary !opacity-100"
        } hover:cursor-pointer`}
      >
        {children}
      </h4>
    </Link>
  );
}
