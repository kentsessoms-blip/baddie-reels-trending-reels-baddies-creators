import React from 'react';
import { Link } from 'react-router-dom';

export default function LandingSignupButton() {
  return <Link to="/register" className="landing-signup-button inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-florida-hot px-4 py-2 text-xs font-bold text-africa-ink hover:opacity-90">Sign Up&nbsp;<strong className="text-signup-free font-black">Free</strong></Link>;
}