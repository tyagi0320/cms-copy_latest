import { Turnstile } from '@marsidev/react-turnstile';

interface CaptchaProps {
  onVerify: (token: string) => void;
  onExpire: () => void;
}

export const Captcha = ({ onVerify, onExpire }: CaptchaProps) => {
  const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  if (!SITE_KEY) {
    console.error("Missing VITE_TURNSTILE_SITE_KEY in your frontend .env file");
    return null;
  }

  return (
    <div className="my-4 flex justify-center">
      <Turnstile
        siteKey={SITE_KEY}
        onSuccess={(token) => onVerify(token)}
        onExpire={onExpire}
      />
    </div>
  );
};
