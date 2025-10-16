import TurnstileWidget from "./turnstile-widget";

type Props = { 
  onVerify?: (token: string) => void; 
  theme?: "light" | "dark" | "auto";
  className?: string;
};

export default function TurnstileServer(props: Props) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
  return <TurnstileWidget siteKey={siteKey} {...props} />;
}
