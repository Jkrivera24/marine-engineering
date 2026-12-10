"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <div className="atmosphere" aria-hidden="true" />
      <main className="gate">
        <p className="eyebrow">Marine engineering</p>
        <h1>Engine Journal</h1>
        <p>The journal could not be opened.</p>
        <button className="btn" type="button" onClick={() => reset()}>
          Try again
        </button>
      </main>
    </>
  );
}
