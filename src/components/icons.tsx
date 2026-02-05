import { cn } from "@/lib/utils";

type IconProps = React.HTMLAttributes<SVGElement>;

export const Icons = {
  visa: (props: IconProps) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12Z" fill="#1A1F71" />
      <path d="M7.25 12L6.5 15.5H8.375L9.125 12H7.25Z" fill="white"/>
      <path d="M13.25 15.5L14.75 8.5H12.75L11.25 15.5H13.25Z" fill="white"/>
      <path d="M18.25 15.5L17.5 12L16.75 15.5H18.25Z" fill="white"/>
      <path d="M16.75 8.5L15 12L15.375 10.25L16.75 8.5Z" fill="white"/>
    </svg>
  ),
  mastercard: (props: IconProps) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="8.5" cy="12" r="4.5" fill="#EB001B" />
      <circle cx="15.5" cy="12" r="4.5" fill="#F79E1B" />
      <path d="M12 12C12 10.3431 11.1716 9 10 9C8.82843 9 8 10.3431 8 12C8 13.6569 8.82843 15 10 15C11.1716 15 12 13.6569 12 12Z" fill="#FF5F00"/>
    </svg>
  ),
  amex: (props: IconProps) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect width="20" height="14" x="2" y="5" rx="2" fill="#0077A8" />
      <path d="M12 8.5V15.5" stroke="white" strokeWidth="1.5" />
      <path d="M9.5 12H14.5" stroke="white" strokeWidth="1.5" />
      <path d="M9.5 9.5H11.5" stroke="white" strokeWidth="1.5" />
      <path d="M9.5 14.5H11.5" stroke="white" strokeWidth="1.5" />
      <path d="M12.5 9.5H14.5" stroke="white" strokeWidth="1.5" />
      <path d="M12.5 14.5H14.5" stroke="white" strokeWidth="1.5" />
      <path d="M7 12H8" stroke="white" strokeWidth="1.5" />
      <path d="M16 12H17" stroke="white" strokeWidth="1.5" />
    </svg>
  ),
  unknown: (props: IconProps) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <line x1="2" x2="22" y1="10" y2="10" />
    </svg>
  ),
};

export function getCardBrandIcon(brand: keyof typeof Icons) {
  return Icons[brand] || Icons.unknown;
}

export function CardIcon({
  brand,
  className,
}: {
  brand: keyof typeof Icons;
  className?: string;
}) {
  const IconComponent = getCardBrandIcon(brand);
  return <IconComponent className={cn("h-6 w-6", className)} />;
}
