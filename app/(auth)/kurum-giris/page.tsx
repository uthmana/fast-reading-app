import LoginClient from "../components/LoginClient";

export const metadata = {
  title: "Kurum / Eğitmen Girişi | Etkin Hızlı Okuma",
};

export default function Page() {
  return <LoginClient isAdmin={true} />;
}
