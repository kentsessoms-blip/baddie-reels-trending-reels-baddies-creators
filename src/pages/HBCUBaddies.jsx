import React from 'react';
import { Link } from 'react-router-dom';

export default function HBCUBaddies() {
  return (
    <div className="min-h-screen bg-background text-foreground font-body">
      <header className="border-b border-border px-6 py-5">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4" aria-label="Main navigation">
          <Link to="/" className="text-lg font-bold">BaddieLink</Link>
          <Link to="/login" className="text-sm font-medium underline underline-offset-4">Log in</Link>
        </nav>
      </header>
      <main className="mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-center px-6 py-20">
        <p className="mb-5 text-sm font-semibold tracking-wide text-muted-foreground">Link to Bio For African Baddies</p>
        <h1 className="max-w-3xl text-5xl font-bold tracking-tight sm:text-7xl">HBCUBaddies</h1>
        <Link to="/register" className="mt-8 inline-flex min-h-12 w-fit items-center justify-center rounded-full bg-primary px-7 py-3 font-semibold text-primary-foreground hover:bg-primary/90">Create your profile</Link>
      </main>
    </div>
  );
}