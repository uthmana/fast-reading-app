import LandingClient from "./(utils)/components/LandingClient";

// Title and description come from the landing layout defaults.
export const metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <LandingClient />;
}
