import logoIcon from '@/assets/home/HomePage.svg';
import { GoogleLoginButton } from '@/features/auth-google/ui/GoogleLoginButton';

export function WelcomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
      <section className="w-full max-w-110 rounded-xl bg-white px-10 py-14 shadow-md flex flex-col items-center gap-8">
        <div className="flex items-center gap-3.5">
          <img src={logoIcon} alt="" className="h-10 w-auto" aria-hidden="true" />
          <h1 className="text-[30px] font-medium text-[#323749]">WebCalendar</h1>
        </div>

        <GoogleLoginButton />
      </section>
    </main>
  );
}
