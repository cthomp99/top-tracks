import Image from "next/image";
import styles from "./page.module.css";
import Link from "next/link";
import SignInButton from "./SignInButton";
import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";

export default async function Home() {
  const session = await getServerSession(authOptions);
  const isAuthed = Boolean(session);
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1 className={styles.title}>Discover Your Top Tracks of 2025</h1>
        <p className={styles.subtitle}>
          Pull your favourites straight from your listening history.
        </p>
        {isAuthed ? (
          <Link href="/top" className={styles.spotifyButton}>
           Find My Top Songs
          </Link>
        ) : (
          <SignInButton />
        )}
      </main>
    </div>
  );
}
