import { useRouter } from "next/navigation";
import { signOut, useSession } from "../lib/auth-client";

export default function Header() {
  const { data: session } = useSession();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };
  console.log(session?.user);
  return (
    <header className="sticky top-0 z-10 bg-white border-b border-gray-100">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <span className="font-medium text-gray-900 tracking-tight">
          ResourceSaver
        </span>
        {session && (
          <div className="flex items-center gap-4">
            {session?.user.image ? (
              <img
                src={session.user.image ?? ""}
                alt={session.user.name}
                className="w-7 h-7 rounded-full object-cover bg-gray-100"
              />
            ) : (
              <p className="w-7 h-7 rounded-full p-4">
                {session.user.name[0].toLocaleUpperCase()}
              </p>
            )}

            <span className="text-sm text-gray-600 hidden sm:block">
              {session.user.name}
            </span>
            <button
              onClick={handleSignOut}
              className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
