import { SignInForm } from "./sign-in-form";

export default function LoginPage() {
  return (
    <div className="flex flex-col gap-5 pt-[calc(env(safe-area-inset-top)+88px)]">
      <div className="flex flex-col gap-0.5 px-1">
        <h1 className="text-large-title">Sign In</h1>
        <p className="text-secondary">You’ll stay signed in on this phone.</p>
      </div>
      <SignInForm />
    </div>
  );
}
