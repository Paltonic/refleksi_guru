import Image from "next/image";
import { HEADER } from "@/lib/form-config";
import Instructions from "./components/Instructions";
import ReflectionForm from "./components/ReflectionForm";

export default function Home() {
  return (
    <main>
      <header>
        <Image className="logo" src="/logo-nakamura.png" alt="Nakamura School" width={249} height={221} priority unoptimized />
        <div>
          <h1>{HEADER.title}</h1>
          <p>
            {HEADER.level}
            <br />
            {HEADER.period}
          </p>
        </div>
      </header>
      <Instructions />
      <ReflectionForm />
      <footer>
        <b>@ Erick Sensei</b>© 2026 Nakamura School · {HEADER.title}
      </footer>
    </main>
  );
}
