import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#171717]">
      <SignUp appearance={{
        variables: {
          colorPrimary: "#10a37f",
          colorBackground: "#212121",
          colorText: "#ffffff",
          colorInputBackground: "#2f2f2f",
          colorInputText: "#ffffff",
        }
      }} />
    </div>
  );
}
